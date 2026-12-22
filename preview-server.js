const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 5173;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.mp4':  'video/mp4',
  '.json': 'application/json; charset=utf-8',
  '.ico':  'image/x-icon',
};

// Local dev only: run .php files with php-cgi (if installed). Emails are written to a log file, never sent.
const DEV_MAIL_LOG = path.join(os.tmpdir(), 'highlands-dev-mail.log');
const SENDMAIL_STUB = path.join(os.tmpdir(), 'highlands-dev-sendmail.sh');
fs.writeFileSync(SENDMAIL_STUB, `#!/bin/sh\n{ echo "===== $(date) ====="; cat; echo; } >> "${DEV_MAIL_LOG}"\n`, { mode: 0o755 });

function runPhp(req, res, filePath) {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const body = Buffer.concat(chunks);
    const env = {
      ...process.env,
      REDIRECT_STATUS: '200', GATEWAY_INTERFACE: 'CGI/1.1', SERVER_PROTOCOL: 'HTTP/1.1',
      REQUEST_METHOD: req.method, SCRIPT_FILENAME: filePath, SCRIPT_NAME: req.url.split('?')[0],
      REQUEST_URI: req.url, QUERY_STRING: req.url.split('?')[1] || '',
      CONTENT_TYPE: req.headers['content-type'] || '', CONTENT_LENGTH: String(body.length),
      REMOTE_ADDR: req.socket.remoteAddress || '', SERVER_NAME: 'localhost', SERVER_PORT: String(PORT),
    };
    for (const [k, v] of Object.entries(req.headers)) env['HTTP_' + k.toUpperCase().replace(/-/g, '_')] = String(v);
    const php = spawn('php-cgi', ['-d', `sendmail_path=${SENDMAIL_STUB}`], { env });
    const out = [];
    php.on('error', () => { res.writeHead(501, { 'Content-Type': 'text/plain' }); res.end('php-cgi is not installed, so PHP files cannot run in the local preview.'); });
    php.stdout.on('data', (c) => out.push(c));
    php.on('close', () => {
      if (res.headersSent) return;
      const raw = Buffer.concat(out);
      const split = raw.indexOf('\r\n\r\n');
      const head = split >= 0 ? raw.slice(0, split).toString() : '';
      const headers = {}; let status = 200;
      head.split('\r\n').forEach((line) => {
        const i = line.indexOf(':'); if (i < 0) return;
        const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
        if (k.toLowerCase() === 'status') status = parseInt(v, 10) || 200; else headers[k] = v;
      });
      res.writeHead(status, headers);
      res.end(split >= 0 ? raw.slice(split + 4) : raw);
      if (req.method === 'POST') console.log(`[dev] ${req.url} -> ${status}  (emails are logged to ${DEV_MAIL_LOG}, not sent)`);
    });
    php.stdin.end(body);
  });
}

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(ROOT, urlPath);
  if (!filePath.startsWith(ROOT)) { res.writeHead(403).end('Forbidden'); return; }
  if (path.extname(filePath).toLowerCase() === '.php' && fs.existsSync(filePath)) { runPhp(req, res, filePath); return; }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    // Byte-range support so videos can stream and seek (Safari requires it)
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range) {
      let start = range[1] === '' ? stat.size - Number(range[2]) : Number(range[1]);
      let end = range[1] !== '' && range[2] !== '' ? Number(range[2]) : stat.size - 1;
      end = Math.min(end, stat.size - 1);
      if (start < 0 || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end(); return; }
      res.writeHead(206, {
        'Content-Type': type, 'Accept-Ranges': 'bytes',
        'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Content-Length': end - start + 1,
      });
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': stat.size });
    fs.createReadStream(filePath).pipe(res);
  });
}).listen(PORT, () => {
  console.log(`Highlands Solutions preview → http://localhost:${PORT}`);
});
