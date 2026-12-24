<?php
/**
 * Demo request form handler (homepage "Get In Touch" form).
 * Validates the submission again on the server and emails it to the Highlands team.
 * Responds with JSON: { "ok": true } or { "ok": false, "errors": { field: message }, "message": "..." }.
 */

declare(strict_types=1);

// Never print PHP notices into the JSON response; log them instead.
ini_set('display_errors', '0');
ini_set('log_errors', '1');

const RECIPIENTS   = ['admin@highlands.today'];
const FROM_NAME    = 'Highlands Website';
// Sender address. Its domain (highlands.today) must be verified in Resend, so Gmail trusts the mail.
const FROM_ADDRESS = 'no-reply@highlands.today';
const MIN_SECONDS  = 3;   // faster than this is suspicious: still delivered, but flagged in the subject

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'message' => 'Method not allowed.']);
}

// Only accept posts from this site's own pages
$host   = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '');
if ($origin !== '' && strtolower((string) parse_url($origin, PHP_URL_HOST)) !== preg_replace('/:\d+$/', '', $host)) {
    respond(403, ['ok' => false, 'message' => 'Forbidden.']);
}

$field = static fn (string $k, int $max): string =>
    mb_substr(trim(str_replace(["\r\n", "\r"], "\n", (string) ($_POST[$k] ?? ''))), 0, $max);

$name      = $field('name', 120);
$community = $field('community', 160);
$email     = $field('email', 254);
$phone     = $field('phone', 40);
$message   = $field('message', 5000);
$page      = $field('page', 300);

// Spam trap: a hidden field people never see (and autofill does not recognise).
// Bots that fill it get a normal-looking success so they do not retry.
if (trim((string) ($_POST['hp_extra'] ?? '')) !== '') {
    respond(200, ['ok' => true]);
}
// Sent within a few seconds of the page loading: probably a bot, but never drop a real lead. Flag it instead.
$started  = (float) ($_POST['started'] ?? 0);
$tooQuick = $started > 0 && (microtime(true) * 1000 - $started) < MIN_SECONDS * 1000;

// ---- validation (mirrors the checks in script.js) ----
function valid_nanp(string $d): bool
{
    if (strlen($d) !== 10) return false;
    $area = substr($d, 0, 3); $exch = substr($d, 3, 3); $line = substr($d, 6);
    if (!preg_match('/^[2-9]\d\d$/', $area) || !preg_match('/^[2-9]\d\d$/', $exch)) return false;
    if (preg_match('/^[2-9]11$/', $area) || preg_match('/^[2-9]11$/', $exch)) return false;
    if ($exch === '555' && preg_match('/^01\d\d$/', $line)) return false;
    if (preg_match('/^(\d)\1+$/', $d)) return false;
    if (str_contains('01234567890123456789', $d) || str_contains('98765432109876543210', $d)) return false;
    return true;
}

function valid_phone(string $v): bool
{
    if ($v === '') return false; // required
    if (preg_match('/[^\d\s().+-]/', $v) || substr_count($v, '+') > 1 || (str_contains($v, '+') && $v[0] !== '+')) return false;
    $d = preg_replace('/\D/', '', $v);
    if ($v[0] === '+') {
        if ($d[0] === '1') return valid_nanp(substr($d, 1));
        return strlen($d) >= 8 && strlen($d) <= 15 && !preg_match('/^(\d)\1+$/', $d);
    }
    if (strlen($d) === 11 && $d[0] === '1') $d = substr($d, 1);
    return valid_nanp($d);
}

$errors = [];
if (mb_strlen(preg_replace('/[^\p{L}]/u', '', $name)) < 2) $errors['name'] = 'Please enter your name.';
if (mb_strlen($community) < 2)                           $errors['community'] = 'Please enter your community name.';
if ($email === '')                                        $errors['email'] = 'Please enter your email address.';
elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || !preg_match('/\.[A-Za-z]{2,}$/', $email))
                                                          $errors['email'] = 'Please enter a valid email address.';
if ($phone === '')                                        $errors['phone'] = 'Please enter your phone number.';
elseif (!valid_phone($phone))                             $errors['phone'] = 'Please enter a valid phone number.';

if ($errors) {
    respond(422, ['ok' => false, 'errors' => $errors, 'message' => 'Please fix the highlighted fields.']);
}

// ---- compose the email ----
$oneLine = static fn (string $s): string => trim(preg_replace('/[\r\n\t]+/', ' ', $s)); // no header injection

$siteHost = preg_replace('/:\d+$/', '', $host) ?: 'highlands.today';
$fromAddr = FROM_ADDRESS;
// Quoted display name, so characters like : , @ in a visitor's name cannot break the address line
$displayName = static fn (string $s): string => '"' . addcslashes($oneLine($s), '"\\') . '"';
// RFC 2047: encode the whole value (in short UTF-8-safe chunks) when it has non-ASCII characters
$encodeHeader = static function (string $s): string {
    if (!preg_match('/[^\x20-\x7E]/', $s)) return $s;
    $parts = [];
    foreach (mb_str_split($s, 12, 'UTF-8') as $chunk) $parts[] = '=?UTF-8?B?' . base64_encode($chunk) . '?=';
    return implode("\r\n ", $parts);
};
$subject  = ($tooQuick ? '[Check: possible spam] ' : '') . 'New demo request: ' . $oneLine($name) . ' (' . $oneLine($community) . ')';

$lines = [
    'A new demo request came in from the website.',
    '',
    'Name:       ' . $oneLine($name),
    'Community:  ' . $oneLine($community),
    'Email:      ' . $oneLine($email),
    'Phone:      ' . $oneLine($phone),
    '',
    'What they are looking to solve:',
    $message !== '' ? $message : '(left blank)',
    '',
    '--',
    'Submitted:  ' . gmdate('D, j M Y H:i') . ' UTC',
    'Page:       ' . ($page !== '' ? $oneLine($page) : 'https://' . $siteHost . '/'),
    'IP address: ' . $oneLine((string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown')),
    '',
    'Reply to this email to answer ' . $oneLine($name) . ' directly.',
];
$body = implode("\r\n", $lines);

$headers = [
    'From: ' . FROM_NAME . ' <' . $fromAddr . '>',
    'Reply-To: ' . (preg_match('/[^\x20-\x7E]/', $name) ? $encodeHeader($oneLine($name)) : $displayName($name)) . ' <' . $oneLine($email) . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'X-Mailer: Highlands website',
];

// ---- send ----
// Preferred: Resend (authenticated and DKIM-signed, so it reliably reaches Google Workspace inboxes).
// The API key lives in api/mail-config.php, written on the server at deploy time from the
// RESEND_API_KEY GitHub secret (never committed). Without a key, fall back to PHP mail().
function resend_key(): string
{
    $env = getenv('RESEND_API_KEY');
    if (is_string($env) && $env !== '') return $env;
    $file = __DIR__ . '/mail-config.php';
    if (is_file($file)) {
        $cfg = include $file;
        if (is_array($cfg) && !empty($cfg['resend_key'])) return (string) $cfg['resend_key'];
    }
    return '';
}

function send_with_resend(string $key, array $payload): bool
{
    $json    = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    $headers = ['Authorization: Bearer ' . $key, 'Content-Type: application/json'];
    if (function_exists('curl_init')) {
        $ch = curl_init('https://api.resend.com/emails');
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_HTTPHEADER     => $headers,
            CURLOPT_POSTFIELDS     => $json,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT        => 15,
        ]);
        $res    = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $err    = curl_error($ch);
    } else {
        $ctx = stream_context_create(['http' => [
            'method' => 'POST', 'header' => implode("\r\n", $headers), 'content' => $json,
            'timeout' => 15, 'ignore_errors' => true,
        ]]);
        $res    = @file_get_contents('https://api.resend.com/emails', false, $ctx);
        $status = preg_match('#^HTTP/\S+ (\d{3})#', $http_response_header[0] ?? '', $m) ? (int) $m[1] : 0;
        $err    = '';
    }
    if ($status >= 200 && $status < 300) return true;
    error_log('demo-request: Resend failed (HTTP ' . $status . ') ' . $err . ' ' . substr((string) $res, 0, 300));
    return false;
}

$sent = false;
$key  = resend_key();
if ($key !== '') {
    $sent = send_with_resend($key, [
        'from'     => FROM_NAME . ' <' . $fromAddr . '>',
        'to'       => RECIPIENTS,
        'subject'  => $subject,
        'text'     => $body,
        'reply_to' => [$oneLine($email)],
    ]);
}
if (!$sent) {
    $sent = mail(
        implode(', ', RECIPIENTS),
        $encodeHeader($subject),
        $body,
        implode("\r\n", $headers),
        '-f' . $fromAddr
    );
}

if (!$sent) {
    error_log('demo-request: could not send submission from ' . $oneLine($email));
    respond(500, ['ok' => false, 'message' => 'We could not send your request right now.']);
}

respond(200, ['ok' => true]);
