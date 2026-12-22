// Highlands Solutions — interactions

// Sticky navbar shrink on scroll
const header = document.querySelector('.site-header');
const onScroll = () => {
  if (window.scrollY > 24) header.classList.add('is-scrolled');
  else header.classList.remove('is-scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile nav toggle
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('site-nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );
}

// Reveal on scroll
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));


// Floating chat launcher → scroll to contact for now (placeholder)
const launcher = document.querySelector('.chat-launcher');
if (launcher) {
  launcher.addEventListener('click', () => {
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// Year in footer
const yr = document.getElementById('yr');
if (yr) yr.textContent = String(new Date().getFullYear());

// Sticky scroll showcase — sync left text + right image with scroll position
(function initScrollShowcase() {
  const tracks = document.querySelectorAll('.scroll-tracks .scroll-track');
  const panels = document.querySelectorAll('.scroll-showcase-left .scroll-panel');
  const imgs = document.querySelectorAll('.scroll-showcase-right .scroll-img');
  if (!tracks.length || !panels.length || !imgs.length) return;
  const setActive = (idx) => {
    const key = String(idx);
    panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === key));
    imgs.forEach((img) => img.classList.toggle('active', img.dataset.panel === key));
  };
  const obs = new IntersectionObserver(
    (entries) => {
      // Use the entry whose center is closest to the viewport center
      let best = null;
      let bestRatio = 0;
      entries.forEach((e) => {
        if (e.isIntersecting && e.intersectionRatio >= bestRatio) {
          best = e.target;
          bestRatio = e.intersectionRatio;
        }
      });
      if (best) setActive(best.dataset.panel);
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.5, 1] }
  );
  tracks.forEach((t) => obs.observe(t));
})();

// Mobile scroll showcase: flatten into paired text + image blocks
(function initMobileShowcase() {
  if (window.innerWidth >= 900) return;
  document.querySelectorAll('.scroll-showcase').forEach((showcase) => {
    const panels = [...showcase.querySelectorAll('.scroll-panel')];
    const imgs   = [...showcase.querySelectorAll('.scroll-img')];
    if (!panels.length || !imgs.length) return;

    const wrap = document.createElement('div');
    wrap.className = 'scroll-mobile-pairs';

    panels.forEach((panel, i) => {
      const pair = document.createElement('div');
      pair.className = 'scroll-mobile-pair';

      const textClone = panel.cloneNode(true);
      textClone.classList.remove('active');
      pair.appendChild(textClone);

      if (imgs[i]) {
        const imgClone = imgs[i].cloneNode(true);
        imgClone.classList.remove('active');
        pair.appendChild(imgClone);
      }
      wrap.appendChild(pair);
    });

    showcase.insertBefore(wrap, showcase.firstChild);
  });
})();

// Hero chat — chip toggle (VA mock)
document.querySelectorAll('.hero-mock .chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    document
      .querySelectorAll('.hero-mock .chip')
      .forEach((c) => c.classList.remove('chip-active'));
    chip.classList.add('chip-active');
  });
});

// Hero mocks — vertical slide cycle
(function initHeroMocks() {
  const mocks = document.querySelectorAll('.hero-mock');
  if (!mocks.length) return;

  let current = 0;

  const show = (idx) => {
    const prev = current;
    mocks[prev].classList.remove('hero-mock-active');
    mocks[prev].classList.add('hero-mock-exit');
    setTimeout(() => mocks[prev].classList.remove('hero-mock-exit'), 560);
    mocks[idx].classList.add('hero-mock-active');
    current = idx;
  };

  setInterval(() => show((current + 1) % mocks.length), 4500);
})();

// Case study metrics — count up when the results rail scrolls into view
(function initCaseCounters() {
  const els = document.querySelectorAll('[data-count-to]');
  if (!els.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const format = (value, decimals) => {
    const [int, frac] = value.toFixed(decimals).split('.');
    const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return frac ? `${grouped}.${frac}` : grouped;
  };

  const run = (el) => {
    const target = parseFloat(el.dataset.countTo);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (Number.isNaN(target)) return;
    if (reduced) {
      el.textContent = format(target, decimals);
      return;
    }

    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      el.textContent = format(target * eased, decimals);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = format(0, decimals);
    requestAnimationFrame(step);
  };

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        run(e.target);
      });
    },
    { threshold: 0.4 }
  );

  els.forEach((el) => obs.observe(el));
})();

// Screenshot showcase lightbox — click any shot card to view full size
(function initShotLightbox() {
  const cards = [...document.querySelectorAll('.shot-card')];
  if (!cards.length) return;

  const overlay = document.createElement('div');
  overlay.className = 'lb-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Screenshot viewer');
  overlay.innerHTML = `
    <button class="lb-close" type="button" aria-label="Close">
      <svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
    </button>
    <div class="lb-stage">
      <button class="lb-prev" type="button" aria-label="Previous screenshot">
        <svg viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <img alt="" />
      <button class="lb-next" type="button" aria-label="Next screenshot">
        <svg viewBox="0 0 24 24" fill="none"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
    <div class="lb-caption"><span class="lb-title"></span><span class="lb-counter"></span></div>
  `;
  document.body.appendChild(overlay);

  const lbImg = overlay.querySelector('.lb-stage img');
  const lbTitle = overlay.querySelector('.lb-title');
  const lbCounter = overlay.querySelector('.lb-counter');
  let current = 0;
  let lastFocus = null;

  const show = (idx) => {
    current = (idx + cards.length) % cards.length;
    const card = cards[current];
    const img = card.querySelector('img');
    const title = card.querySelector('.shot-cap h4');
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || '';
    lbTitle.textContent = title ? title.textContent : (img.alt || '');
    lbCounter.textContent = `${current + 1} / ${cards.length}`;
  };

  const open = (idx) => {
    lastFocus = document.activeElement;
    show(idx);
    overlay.classList.add('is-open');
    document.body.classList.add('lb-lock');
    overlay.querySelector('.lb-close').focus();
  };

  const close = () => {
    overlay.classList.remove('is-open');
    document.body.classList.remove('lb-lock');
    if (lastFocus) lastFocus.focus();
  };

  cards.forEach((card, i) => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('click', () => open(i));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  overlay.querySelector('.lb-close').addEventListener('click', close);
  overlay.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
  overlay.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();

// Solutions menu: brand-panel preview + gliding highlight
//  - menu open, nothing hovered: a reel plays through every solution in turn
//  - product hovered: that product's own screenshots play one after another
document.querySelectorAll('.nav-mega').forEach((menu) => {
  const panel = menu.querySelector('.nav-mega-panel');
  const grid = menu.querySelector('.nav-mega-grid');
  const items = [...menu.querySelectorAll('.nav-dd-item')];
  if (!panel || !grid) return;

  const eyebrow = panel.querySelector('[data-p="eyebrow"]');
  const title = panel.querySelector('[data-p="title"]');
  const text = panel.querySelector('[data-p="text"]');
  const visual = panel.querySelector('.nav-mega-visual');
  const shots = panel.querySelectorAll('.nav-mega-shot');
  const mono = panel.querySelector('.nav-mega-mono');
  const caption = panel.querySelector('.nav-mega-caption');
  const initial = { eyebrow: eyebrow.textContent, title: title.innerHTML, text: text.textContent };
  const SLIDE_MS = 2600;
  const REEL_MS = 2200;
  const imgsOf = (item) => (item.dataset.imgs ? item.dataset.imgs.split('|') : []);
  const plain = (html) => { const t = document.createElement('textarea'); t.innerHTML = html; return t.value; };

  // Fetch each product's first frame the first time the menu is approached
  let preloaded = false;
  const preload = () => {
    if (preloaded) return;
    preloaded = true;
    items.forEach((item) => { const [first] = imgsOf(item); if (first) new Image().src = first; });
  };

  // Every new playback gets a session id; late image loads from an old session are ignored,
  // so one product's screenshot can never appear under another product's name.
  let session = 0;
  let timer = null;
  let front = 0;
  const stop = () => { session += 1; clearTimeout(timer); timer = null; };
  const clearShots = () => shots.forEach((img) => img.classList.remove('is-active'));

  // The screenshots play in one fixed-size browser window. Each screenshot covers the screen
  // at its own proportions, then pans slowly so the part that doesn't fit comes into view,
  // while a cursor glides to a spot and clicks, like a short product demo.
  const win = document.createElement('span');
  win.className = 'nav-mega-window';
  win.innerHTML = '<span class="win-bar"><i></i><i></i><i></i><b></b></span><span class="win-screen"></span>'
    + '<span class="win-shine"></span><span class="win-load"></span>'
    + '<span class="win-cursor"><svg viewBox="0 0 16 16"><path d="M2 1.5 13.5 9 8 9.6 5.4 14.6Z" fill="#fff" stroke="#16323b" stroke-width="1.3" stroke-linejoin="round"/></svg></span>';
  const screen = win.querySelector('.win-screen');
  const cursor = win.querySelector('.win-cursor');
  const address = win.querySelector('.win-bar b');
  shots.forEach((img) => screen.appendChild(img));
  visual.appendChild(win);
  const BAR = 14;
  const WIN_RATIO = 1.75; // screen shape, close to the screenshots' own
  let winW = 0;
  let winH = 0;
  const fitWindow = () => {
    const W = visual.clientWidth;
    const H = visual.clientHeight;
    if (!W || !H) return;
    winW = Math.floor(Math.min(W, (H - BAR) * WIN_RATIO));
    winH = Math.round(winW / WIN_RATIO) + BAR;
    win.style.width = `${winW}px`;
    win.style.height = `${winH}px`;
    win.style.top = `${Math.max(0, Math.round((H - winH) / 2))}px`;
  };
  if ('ResizeObserver' in window) new ResizeObserver(fitWindow).observe(visual);
  const replay = (cls) => { win.classList.remove(cls); void win.offsetWidth; win.classList.add(cls); };
  // Cover the screen with the image at its own ratio and pan across whatever overflows
  const frame = (img, ms) => {
    const sw = winW;
    const sh = winH - BAR;
    const r = img.naturalWidth / img.naturalHeight;
    const w = Math.max(sw, Math.ceil(sh * r));
    const h = Math.max(sh, Math.ceil(sw / r));
    img.style.width = `${w}px`;
    img.style.height = `${h}px`;
    img.style.setProperty('--pan-x', `${sw - w}px`);
    img.style.setProperty('--pan-y', `${sh - h}px`);
    img.style.setProperty('--pan-ms', `${Math.max(1200, ms - 500)}ms`);
    win.style.setProperty('--load-ms', `${ms}ms`);
    cursor.style.setProperty('--cx', `${Math.round(sw * (0.3 + Math.random() * 0.5))}px`);
    cursor.style.setProperty('--cy', `${Math.round(BAR + sh * (0.3 + Math.random() * 0.45))}px`);
  };

  const showImage = (src, id, done) => {
    const next = shots[1 - front];
    const reveal = () => {
      if (id !== session) return;
      next.onload = null;
      fitWindow();
      frame(next, visual.dataset.mode === 'reel' ? REEL_MS : SLIDE_MS);
      if (visual.dataset.state !== 'shot') replay('is-enter'); // window tips in when it first appears
      shots[front].classList.remove('is-active');
      void next.offsetWidth; // restart the wipe animation
      next.classList.add('is-active');
      replay('is-new');
      front = 1 - front;
      visual.dataset.state = 'shot';
      done();
    };
    next.onload = reveal;
    next.src = src;
    if (next.complete && next.naturalWidth) reveal();
  };
  const showMono = (word, done) => {
    clearShots();
    mono.textContent = word;
    visual.dataset.state = 'mono';
    mono.classList.remove('is-in');
    void mono.offsetWidth;
    mono.classList.add('is-in');
    done();
  };
  // The line under the image: name, "n / total", and a progress track for the current frame
  const setCaption = (name, index, total, ms) => {
    caption.querySelector('.cap-name').textContent = name;
    caption.querySelector('.cap-count').innerHTML =
      total > 1 ? `<b>${String(index + 1).padStart(2, '0')}</b> / ${String(total).padStart(2, '0')}` : '';
    caption.classList.toggle('no-track', total < 2);
    caption.style.setProperty('--slide', `${ms}ms`);
    caption.classList.remove('is-in');
    void caption.offsetWidth; // restart the text rise + track fill
    caption.classList.add('is-in');
  };

  // Hovered product: its own screenshots, one after another
  const playProduct = (item) => {
    stop();
    const id = session;
    visual.dataset.mode = 'product';
    address.textContent = '';
    items.forEach((el) => el.classList.remove('is-reel'));
    const list = imgsOf(item);
    const name = plain(item.dataset.name);
    if (!list.length) { setCaption(name, 0, 1, SLIDE_MS); showMono(item.dataset.mono || '', () => {}); return; }
    clearShots(); // never leave a previous product's frame on screen while this one loads
    visual.dataset.state = 'loading';
    win.classList.remove('is-enter');
    list.slice(1).forEach((src) => { new Image().src = src; });
    let i = 0;
    if (list.length < 2) setCaption(name, 0, 1, SLIDE_MS);
    const step = () => showImage(list[i], id, () => {
      if (list.length > 1) setCaption(name, i, list.length, SLIDE_MS);
      if (list.length > 1) timer = setTimeout(() => { i = (i + 1) % list.length; step(); }, SLIDE_MS);
    });
    step();
  };

  // Nothing hovered: a reel through every solution
  const playReel = () => {
    stop();
    const id = session;
    visual.dataset.mode = 'reel';
    let i = 0;
    const step = () => {
      if (id !== session) return;
      const item = items[i];
      const [first] = imgsOf(item);
      address.textContent = plain(item.dataset.name);
      const next = () => {
        items.forEach((el) => el.classList.toggle('is-reel', el === item));
        setCaption(plain(item.dataset.name), i, items.length, REEL_MS);
        timer = setTimeout(() => { i = (i + 1) % items.length; step(); }, REEL_MS);
      };
      if (first) showImage(first, id, next);
      else showMono(item.dataset.mono || '', next);
    };
    step();
  };

  let shown = null;
  const swapCopy = (key, apply) => {
    if (shown === key) return;
    shown = key;
    apply();
    panel.classList.remove('is-swapping');
    void panel.offsetWidth; // restart the fade
    panel.classList.add('is-swapping');
  };
  const show = (item) => {
    if (shown === item) return;
    swapCopy(item, () => {
      eyebrow.textContent = item.dataset.cat;
      title.textContent = item.dataset.name;
      text.textContent = item.dataset.blurb;
    });
    playProduct(item);
  };
  const reset = () => {
    swapCopy(null, () => {
      eyebrow.textContent = initial.eyebrow;
      title.innerHTML = initial.title;
      text.textContent = initial.text;
    });
    playReel();
  };

  const trigger = menu.closest('.nav-has-dropdown');
  const desktop = window.matchMedia('(min-width: 1101px)');
  const clickable = window.matchMedia('(min-width: 961px)'); // below this the menu lives inside the mobile nav
  const link = trigger && trigger.querySelector('.nav-trigger');
  const isPinned = () => trigger.classList.contains('is-open');
  const startPreview = () => {
    preload();
    if (desktop.matches && shown === null && visual.dataset.mode !== 'reel') playReel();
  };
  const stopPreview = () => {
    stop(); // pause everything while the menu is closed, and reopen on the reel
    visual.dataset.mode = '';
    items.forEach((el) => el.classList.remove('is-reel'));
    shown = null;
    eyebrow.textContent = initial.eyebrow;
    title.innerHTML = initial.title;
    text.textContent = initial.text;
  };
  const setPinned = (open) => {
    trigger.classList.toggle('is-open', open);
    link.setAttribute('aria-expanded', String(open));
    if (open) { trigger.classList.remove('is-dismissed'); startPreview(); return; }
    if (trigger.contains(document.activeElement)) document.activeElement.blur();
    // closed on purpose: stay closed even though the pointer is still over it, until it leaves
    if (trigger.matches(':hover')) trigger.classList.add('is-dismissed');
    stopPreview();
  };
  if (trigger && link) {
    trigger.addEventListener('mouseenter', () => { if (!trigger.classList.contains('is-dismissed')) startPreview(); });
    trigger.addEventListener('focusin', preload);
    trigger.addEventListener('mouseleave', () => {
      trigger.classList.remove('is-dismissed');
      if (!isPinned()) stopPreview();
    });

    // Clicking "Solutions" keeps the menu open (instead of jumping to #solutions)
    link.addEventListener('click', (e) => {
      if (!clickable.matches) return;
      e.preventDefault();
      setPinned(!isPinned());
    });
    // ...until a click outside it, or Escape
    document.addEventListener('click', (e) => {
      if (isPinned() && !trigger.contains(e.target)) setPinned(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && (isPinned() || trigger.contains(document.activeElement))) {
        setPinned(false);
        link.focus({ preventScroll: true });
        link.blur();
      }
    });
    // choosing a product closes it
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
      if (isPinned()) trigger.classList.remove('is-open');
    }));
  }

  // One highlight that glides to whichever product is hovered
  const hl = document.createElement('span');
  hl.className = 'nav-mega-hl';
  hl.setAttribute('aria-hidden', 'true');
  grid.prepend(hl);
  const moveHighlight = (item) => {
    const g = grid.getBoundingClientRect();
    const r = item.getBoundingClientRect();
    if (!grid.classList.contains('has-hl')) {
      hl.style.transition = 'none'; // first appearance: place it, don't slide in from 0,0
      requestAnimationFrame(() => { hl.style.transition = ''; });
    }
    hl.style.width = `${r.width}px`;
    hl.style.height = `${r.height}px`;
    hl.style.transform = `translate(${r.left - g.left}px, ${r.top - g.top}px)`;
    grid.classList.add('has-hl');
  };

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => { show(item); moveHighlight(item); });
    item.addEventListener('focus', () => show(item));
  });
  grid.addEventListener('mouseleave', () => grid.classList.remove('has-hl'));
  menu.addEventListener('mouseleave', () => { if (trigger && trigger.matches(':hover')) reset(); });
});

// ==========================================================
// Highlands CRM page (solutions/highlands-crm.html)
// ==========================================================
(function crmPage() {
  if (!document.body.classList.contains('crm2-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const whenVisible = (el, onChange, threshold = 0.25) => {
    if (!('IntersectionObserver' in window)) { onChange(true); return; }
    new IntersectionObserver((entries) => onChange(entries.some((en) => en.isIntersecting)), { threshold }).observe(el);
  };

  // Hero: the live My Day screen. A new inquiry arrives, the count ticks up,
  // and the first tour request gets accepted; then it all resets and plays again.
  const app = document.querySelector('[data-crm-app]');
  if (app) {
    const count = app.querySelector('[data-crm-count]');
    const stat = count.closest('.crm2-stat');
    const base = parseInt(count.textContent, 10);
    let timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const play = () => {
      at(900, () => {
        app.classList.add('is-toast');
        count.textContent = String(base + 1);
        stat.classList.remove('is-bump'); void stat.offsetWidth; stat.classList.add('is-bump');
      });
      at(3000, () => app.classList.add('is-press'));
      at(3350, () => { app.classList.remove('is-press'); app.classList.add('is-accepted'); });
      at(5600, () => app.classList.remove('is-toast'));
      at(8200, () => { app.classList.remove('is-accepted'); count.textContent = String(base); });
      at(9200, play);
    };
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    if (reduce) { app.classList.add('is-accepted'); }
    else whenVisible(app, (on) => { stop(); if (on) play(); });

    // the app tilts toward the pointer and straightens as you scroll
    if (!reduce) {
      const hero = app.closest('.crm2-hero');
      const wide = window.matchMedia('(min-width: 1101px)');
      let mx = 0, my = 0, frame = 0;
      const render = () => {
        frame = 0;
        if (!wide.matches) { app.style.transform = ''; return; }
        const p = Math.min(Math.max(window.scrollY / 560, 0), 1);
        const ry = -8 * (1 - p) + mx * 4;
        const rx = 3 * (1 - p) - my * 4;
        app.style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      };
      const queue = () => { if (!frame) frame = requestAnimationFrame(render); };
      window.addEventListener('scroll', queue, { passive: true });
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - 0.5;
        my = (e.clientY - r.top) / r.height - 0.5;
        queue();
      });
      hero.addEventListener('mouseleave', () => { mx = 0; my = 0; queue(); });
      wide.addEventListener('change', queue);
    }
  }

  // Pipeline board: the Hayes family's card moves column to column, inquiry to move-in
  const board = document.querySelector('[data-crm-board]');
  if (board) {
    const cols = [...board.querySelectorAll('.crm2-col')];
    const slots = cols.map((c) => c.querySelector('.crm2-slot'));
    const mover = board.querySelector('.crm2-mover');
    const line = mover.querySelector('[data-mover-line]');
    const score = mover.querySelector('[data-mover-score]');
    const steps = [
      ['Website · Schedule a Tour', 'New'],
      ['First call logged', 'Warm'],
      ['Tour Saturday 10:30 AM', 'Warm'],
      ['Follow-up call booked', 'Hot'],
      ['Deposit received · Suite 204', 'Hot'],
      ['Welcome home', 'Moved in'],
    ];
    let i = 0;
    let timer = null;
    const place = () => {
      const s = slots[i];
      mover.style.width = `${s.offsetWidth}px`;
      mover.style.transform = `translate(${s.offsetLeft}px, ${s.offsetTop}px)`;
    };
    const set = (n, animate) => {
      i = n;
      cols.forEach((c, k) => c.classList.toggle('is-here', k === n));
      line.textContent = steps[n][0];
      line.classList.remove('is-swap'); void line.offsetWidth; line.classList.add('is-swap');
      score.textContent = steps[n][1];
      score.dataset.score = steps[n][1];
      if (animate) { mover.classList.remove('is-lift'); void mover.offsetWidth; mover.classList.add('is-lift'); }
      place();
    };
    const tick = () => {
      if (i < steps.length - 1) { timer = setTimeout(() => { set(i + 1, true); tick(); }, 2100); return; }
      timer = setTimeout(() => {
        mover.classList.add('is-jump');
        setTimeout(() => {
          mover.style.transition = 'none';
          set(0, false);
          void mover.offsetWidth;
          mover.style.transition = '';
          mover.classList.remove('is-jump');
          tick();
        }, 350);
      }, 3200);
    };
    set(reduce ? steps.length - 1 : 0, false);
    window.addEventListener('resize', place);
    if (!reduce) whenVisible(board, (on) => { clearTimeout(timer); if (on) tick(); }, 0.3);
  }

  // Scroll story: the chapter in the middle of the screen picks the pinned screenshot
  const story = document.querySelector('[data-crm-story]');
  if (story) {
    const chapters = [...story.querySelectorAll('.crm2-ch')];
    const screens = [...story.querySelectorAll('.crm2-screens img')];
    const dots = [...story.querySelectorAll('.crm2-pin-dots i')];
    const label = story.querySelector('[data-story-label]');
    const activate = (n) => {
      chapters.forEach((c, k) => c.classList.toggle('is-active', k === n));
      screens.forEach((s, k) => s.classList.toggle('is-active', k === n));
      dots.forEach((d, k) => d.classList.toggle('is-active', k === n));
      if (label) label.textContent = `${story.dataset.app || 'Highlands CRM'} · ${chapters[n].dataset.label}`;
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) activate(chapters.indexOf(en.target)); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      chapters.forEach((c) => io.observe(c));
    }
  }
})();

// Highlands CRM page: motion & polish layer
(function crmMotion() {
  if (!document.body.classList.contains('crm2-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };

  // headings rise in word by word (works through <em> and <br>)
  if (!reduce) {
    document.querySelectorAll('.crm2-hero h1, .crm2-page .section-head h2, .crm2-calls-copy h2, .crm2-cta h2').forEach((h) => {
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              const w = document.createElement('span');
              w.className = 'crm2-w';
              w.innerHTML = '<span></span>';
              w.firstChild.textContent = part;
              w.style.setProperty('--wi', i++);
              frag.appendChild(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      };
      walk(h);
      // headings not inside a .reveal block start their own reveal
      if (!h.closest('.reveal')) onView(h, (on) => { if (on) h.classList.add('crm2-words-in'); }, 0.4);
    });
  }

  // scroll progress bar
  const bar = document.querySelector('.crm2-progress');
  if (bar) {
    let f = 0;
    const set = () => { f = 0; const max = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--sp', max > 0 ? (scrollY / max).toFixed(4) : 0); };
    addEventListener('scroll', () => { if (!f) f = requestAnimationFrame(set); }, { passive: true });
    set();
  }

  // hero: a cursor glides to Accept just before it is pressed
  const app = document.querySelector('[data-crm-app]');
  if (app && !reduce) {
    const cursor = app.querySelector('.crm2-cursor');
    const acc = app.querySelector('.crm2-req.is-first .acc');
    const park = () => { app.style.setProperty('--cx', `${app.clientWidth * 0.62}px`); app.style.setProperty('--cy', `${app.clientHeight * 0.95}px`); };
    const aim = () => {
      const a = app.getBoundingClientRect(); const b = acc.getBoundingClientRect();
      const sx = a.width / app.offsetWidth || 1; // the app may be tilted/scaled
      app.style.setProperty('--cx', `${(b.left - a.left + b.width * 0.55) / sx}px`);
      app.style.setProperty('--cy', `${(b.top - a.top + b.height * 0.6) / sx}px`);
    };
    cursor.style.transform = 'translate(var(--cx), var(--cy))';
    park();
    new MutationObserver(() => {
      if (app.classList.contains('is-toast') && !app.classList.contains('is-accepted') && !app.classList.contains('is-cursor')) {
        app.classList.add('is-cursor'); park();
        setTimeout(aim, 700);
      }
      if (!app.classList.contains('is-accepted') && !app.classList.contains('is-toast') && app.classList.contains('is-cursor')) {
        app.classList.remove('is-cursor'); park();
      }
    }).observe(app, { attributes: true, attributeFilter: ['class'] });
  }

  // CTAs drift gently toward the pointer
  if (fine && !reduce) {
    document.querySelectorAll('.crm2-page .cta, .crm2-ghost').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 8}px, ${((e.clientY - r.top) / r.height - 0.5) * 6}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });
  }

  // before / after and the board start when they come into view
  ['.crm2-compare', '.crm2-board'].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) onView(el, (on) => { if (on) el.classList.add('is-visible'); }, 0.3);
  });

  // calls: timer runs, transcript writes itself, then AI fills the notes and saves
  const stage = document.querySelector('[data-crm-call]');
  if (stage) {
    const lines = [...stage.querySelectorAll('.crm2-transcript p')];
    const notes = stage.querySelector('.crm2-ainotes');
    const rows = [...notes.querySelectorAll('.crm2-note')];
    const timer = stage.querySelector('[data-crm-timer]');
    let ts = [];
    let clock = null;
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    const stop = () => { ts.forEach(clearTimeout); ts = []; clearInterval(clock); };
    const play = () => {
      lines.forEach((l) => l.classList.remove('is-on'));
      rows.forEach((r) => r.classList.remove('is-on'));
      notes.classList.remove('is-in', 'is-writing', 'is-saved');
      let s = 0;
      timer.textContent = '00:00';
      clearInterval(clock);
      clock = setInterval(() => { s += 1; timer.textContent = `00:${String(s).padStart(2, '0')}`; }, 1000);
      let t = 600;
      lines.forEach((l) => { at(t, () => l.classList.add('is-on')); t += 1200; });
      at(t, () => notes.classList.add('is-in', 'is-writing'));
      t += 600;
      rows.forEach((r) => { at(t, () => r.classList.add('is-on')); t += 650; });
      at(t, () => { notes.classList.remove('is-writing'); notes.classList.add('is-saved'); clearInterval(clock); });
      at(t + 4000, play);
    };
    if (reduce) { lines.forEach((l) => l.classList.add('is-on')); rows.forEach((r) => r.classList.add('is-on')); notes.classList.add('is-in', 'is-saved'); }
    else onView(stage, (on) => { stop(); if (on) play(); }, 0.35);
  }

  // story: rail fills with scroll; the window sweeps when its screen changes
  const story = document.querySelector('[data-crm-story]');
  if (story) {
    const chapters = story.querySelector('.crm2-chapters');
    const win = story.querySelector('.crm2-window');
    let f = 0;
    const fill = () => {
      f = 0;
      const r = chapters.getBoundingClientRect();
      const p = Math.min(Math.max((innerHeight * 0.5 - r.top) / r.height, 0), 1);
      chapters.style.setProperty('--story-p', p.toFixed(4));
    };
    addEventListener('scroll', () => { if (!f) f = requestAnimationFrame(fill); }, { passive: true });
    fill();
    if (win && !reduce) {
      let last = null;
      new MutationObserver(() => {
        const active = story.querySelector('.crm2-screens img.is-active');
        if (active === last) return;
        if (last) { win.classList.remove('is-flip'); void win.offsetWidth; win.classList.add('is-flip'); }
        last = active;
      }).observe(story.querySelector('.crm2-screens'), { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }

  // feature tiles: a soft spotlight follows the pointer
  if (fine && !reduce) {
    document.querySelectorAll('.crm2-tile').forEach((tile) => {
      tile.addEventListener('mousemove', (e) => {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }
})();

// Highlands Survey page: the hero survey answers itself; the service-area grid fills in
(function surveyPage() {
  if (!document.body.classList.contains('sv-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };

  const card = document.querySelector('[data-sv-live]');
  if (card) {
    const q = card.querySelector('[data-sv-q]');
    const step = card.querySelector('[data-sv-step]');
    const dots = [...card.querySelectorAll('.sv-scale span')];
    const steps = [
      ['Section 2 of 5', 'In recommending this community to your friends and family, how would you rate it overall?', 5, 0.4],
      ['Section 2 of 5', 'Overall, how would you rate the staff?', 4, 0.5],
      ['Section 2 of 5', 'How would you rate the care your family member receives?', 5, 0.6],
      ['Section 4 of 5', 'Overall satisfaction with the community experience', 5, 0.85],
    ];
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    const aim = (el) => {
      // position from layout offsets, so the card's float animation can't throw the cursor off
      let x = el.offsetWidth * 0.55, y = el.offsetHeight * 0.6, n = el;
      while (n && n !== card) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      card.style.setProperty('--cx', `${x}px`);
      card.style.setProperty('--cy', `${y}px`);
    };
    const park = () => { card.style.setProperty('--cx', `${card.clientWidth * 0.85}px`); card.style.setProperty('--cy', `${card.clientHeight * 0.95}px`); };
    const show = (i) => {
      const [label, text, , p] = steps[i];
      step.textContent = label;
      q.textContent = text;
      q.classList.remove('is-swap'); void q.offsetWidth; q.classList.add('is-swap');
      card.style.setProperty('--sv-p', `${p * 100}%`);
      dots.forEach((d) => d.classList.remove('is-picked'));
    };
    const play = () => {
      card.classList.remove('is-done');
      park();
      let t = 300;
      steps.forEach(([, , pick], i) => {
        at(t, () => { show(i); card.classList.add('is-cursor'); });
        at(t + 700, () => aim(dots[pick - 1]));
        at(t + 1700, () => card.classList.add('is-press'));
        at(t + 1900, () => { card.classList.remove('is-press'); dots[pick - 1].classList.add('is-picked'); });
        t += 3000;
      });
      at(t, () => { card.classList.remove('is-cursor'); card.style.setProperty('--sv-p', '100%'); card.classList.add('is-done'); });
      at(t + 3500, play);
    };
    if (reduce) { show(1); dots[3].classList.add('is-picked'); }
    else onView(card, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(); });
  }

  const grid = document.querySelector('[data-sv-grid]');
  if (grid) {
    const rows = [...grid.querySelectorAll('.sv-row')];
    // columns run Excellent → Poor, as in the real survey, so a pick of 5 (Excellent) is the first circle
    const fill = () => rows.forEach((row, k) => {
      const pick = parseInt(row.dataset.pick, 10);
      setTimeout(() => row.querySelectorAll('i')[5 - pick].classList.add('is-on'), reduce ? 0 : 200 + k * 160);
    });
    onView(grid, (on) => { if (on) fill(); }, 0.35);
  }
})();

// Records Portal page
(function recordsPage() {
  if (!document.body.classList.contains('rp-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };

  // Hero: a rule is applied, due dates are computed one by one, the first item is clicked done
  const engine = document.querySelector('[data-rp-engine]');
  if (engine) {
    const rows = [...engine.querySelectorAll('.rp-reqs li')];
    const pills = rows.map((r) => r.querySelector('.rp-pill'));
    const finals = pills.map((p) => p.textContent);
    const count = engine.querySelector('[data-rp-count]');
    const cursor = engine.querySelector('.rp-cursor');
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    const aim = (el) => {
      const c = engine.getBoundingClientRect(); const r = el.getBoundingClientRect();
      engine.style.setProperty('--cx', `${r.left - c.left + r.width * 0.45}px`);
      engine.style.setProperty('--cy', `${r.top - c.top + r.height * 0.55}px`);
    };
    const park = () => { engine.style.setProperty('--cx', `${engine.clientWidth * 0.9}px`); engine.style.setProperty('--cy', `${engine.clientHeight + 10}px`); };
    const play = () => {
      engine.classList.remove('is-closed', 'is-cursor');
      rows.forEach((r, i) => { r.classList.remove('is-in', 'is-done', 'is-press', 'is-resolved'); pills[i].textContent = 'Computing'; });
      count.textContent = '0';
      park();
      engine.classList.add('is-computing');
      rows.forEach((r, i) => {
        at(250 + i * 380, () => { r.classList.add('is-in'); count.textContent = String(i + 1); });
        at(850 + i * 380, () => { r.classList.add('is-resolved'); pills[i].textContent = finals[i]; });
      });
      at(850 + rows.length * 380, () => engine.classList.remove('is-computing'));
      at(2700, () => { engine.classList.add('is-cursor'); aim(pills[0]); });
      at(3700, () => rows[0].classList.add('is-press'));
      at(3950, () => { rows[0].classList.remove('is-press'); rows[0].classList.add('is-done'); pills[0].textContent = 'Done'; engine.classList.add('is-closed'); });
      at(4700, () => { engine.classList.remove('is-cursor'); park(); });
      at(7600, play);
    };
    if (reduce) { rows.forEach((r) => r.classList.add('is-in', 'is-resolved')); count.textContent = String(rows.length); }
    else onView(engine, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(); });

    // the card tilts gently toward the pointer
    const wrap = engine.closest('.rp-engine-wrap');
    if (wrap && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const hero = engine.closest('.rp-hero');
      hero.addEventListener('mousemove', (e) => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        wrap.style.transform = `perspective(1400px) rotateY(${(x * 6).toFixed(2)}deg) rotateX(${(-y * 5).toFixed(2)}deg)`;
      });
      hero.addEventListener('mouseleave', () => { wrap.style.transform = ''; });
    }
  }

  // Five papers become one record
  const replace = document.querySelector('[data-rp-replace]');
  if (replace) {
    if (reduce) replace.classList.add('is-merged');
    else {
      let loop = null;
      const cycle = () => {
        replace.classList.add('is-merged');
        loop = setTimeout(() => { replace.classList.remove('is-merged'); loop = setTimeout(cycle, 2600); }, 4200);
      };
      onView(replace, (on) => { clearTimeout(loop); if (on) loop = setTimeout(cycle, 400); else replace.classList.remove('is-merged'); }, 0.35);
    }
  }

  // A day: stops play through on their own until someone picks one
  const day = document.querySelector('[data-rp-day]');
  if (day) {
    const stops = [...day.querySelectorAll('.rp-stop')];
    const cards = [...day.querySelectorAll('.rp-moment')];
    let cur = 0, timer = null, auto = !reduce;
    const select = (n) => {
      cur = n;
      clearTimeout(timer);
      day.style.setProperty('--d', n);
      stops.forEach((s, k) => {
        s.classList.toggle('is-active', k === n);
        s.classList.toggle('is-past', k < n);
        s.setAttribute('aria-selected', String(k === n));
        s.tabIndex = k === n ? 0 : -1;
      });
      cards.forEach((c, k) => c.classList.toggle('is-active', k === n));
      if (auto) timer = setTimeout(() => select((n + 1) % stops.length), 2400);
    };
    stops.forEach((s, k) => {
      s.addEventListener('click', () => select(k));
      s.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        select((cur + d + stops.length) % stops.length);
        stops[cur].focus({ preventScroll: true });
      });
    });
    select(0);
    onView(day, (on) => { clearTimeout(timer); if (on && auto) select(cur); }, 0.4);
  }

  // Binder: click a tab and the page turns to that module
  const binder = document.querySelector('[data-rp-binder]');
  if (binder) {
    const tabs = [...binder.querySelectorAll('.rp-tab')];
    const pages = [...binder.querySelectorAll('.rp-pages img')];
    const cap = binder.querySelector('.rp-binder-caption');
    const num = binder.querySelector('[data-rp-num]');
    const title = binder.querySelector('[data-rp-title]');
    const text = binder.querySelector('[data-rp-text]');
    let cur = 0;
    const open = (n) => {
      if (n === cur) return;
      const prev = pages[cur];
      pages.forEach((p) => p.classList.remove('is-turning'));
      pages[n].classList.add('is-active');
      if (!reduce) {
        prev.classList.add('is-turning');
        prev.addEventListener('animationend', () => prev.classList.remove('is-turning'), { once: true });
      }
      prev.classList.remove('is-active');
      tabs.forEach((t, k) => {
        t.classList.toggle('is-active', k === n);
        t.setAttribute('aria-selected', String(k === n));
        t.tabIndex = k === n ? 0 : -1;
      });
      num.textContent = String(n + 1).padStart(2, '0');
      title.textContent = tabs[n].textContent;
      text.textContent = tabs[n].dataset.text;
      cap.classList.remove('is-swap'); void cap.offsetWidth; cap.classList.add('is-swap');
      cur = n;
    };
    // automatic: turn to the next module every 2 seconds while the binder is on screen,
    // with a line filling along the open tab so it's clear the next page is coming
    let auto = null, binderInView = false;
    const runBar = () => { tabs.forEach((x) => x.classList.remove('is-run')); if (!binderInView || reduce) return; void tabs[cur].offsetWidth; tabs[cur].classList.add('is-run'); };
    const schedule = () => { clearTimeout(auto); if (binderInView && !reduce) auto = setTimeout(() => { open((cur + 1) % tabs.length); schedule(); }, 2000); runBar(); };
    if ('IntersectionObserver' in window) new IntersectionObserver((en) => { binderInView = en.some((e) => e.isIntersecting); schedule(); }, { threshold: 0.25 }).observe(binder);
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => { open(k); schedule(); });
      t.addEventListener('keydown', (e) => {
        const d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        open((cur + d + tabs.length) % tabs.length);
        tabs[cur].focus({ preventScroll: true });
      });
    });
  }
})();

// Survey page: hero notifications, card tilt, five-section progress and travelling chip highlight
(function surveyMotion() {
  if (!document.body.classList.contains('sv-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };
  const loop = (el, step, ms, threshold) => {
    let timer = null;
    const run = () => { step(); timer = setTimeout(run, ms); };
    onView(el, (on) => { clearTimeout(timer); if (on) run(); }, threshold);
  };

  const steps = document.querySelector('[data-sv3-steps]');
  if (steps) {
    const items = [...steps.querySelectorAll('.sv2-steps li')];
    let i = -1;
    const show = (n) => {
      items.forEach((li, k) => { li.classList.toggle('is-lit', k === n); li.classList.toggle('is-done', k <= n); });
      steps.style.setProperty('--sv3-p', (n / (items.length - 1)).toFixed(3));
    };
    if (reduce) show(items.length - 1);
    else loop(steps, () => { i = (i + 1) % (items.length + 1); if (i === items.length) { show(-1); steps.style.setProperty('--sv3-p', 0); } else show(i); }, 1600, 0.3);
  }

  const chips = document.querySelector('[data-sv3-chips]');
  if (chips && !reduce) {
    const list = [...chips.querySelectorAll('span')];
    let c = -1;
    loop(chips, () => { list.forEach((s) => s.classList.remove('is-lit')); c = (c + 1) % list.length; list[c].classList.add('is-lit'); }, 900, 0.4);
  }
})();

// CareLedger page: a shift being documented, the MAR filling in, the screen deck and the insight
(function careLedgerPage() {
  if (!document.body.classList.contains('cl-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };

  // hero: the cursor documents each task; the ring fills; MAR doses tick in
  const tasks = document.querySelector('[data-cl-tasks]');
  const mar = document.querySelector('[data-cl-mar]');
  if (tasks) {
    const rows = [...tasks.querySelectorAll('.cl-task-list li')];
    const doneEl = tasks.querySelector('[data-cl-done]');
    const cells = mar ? [...mar.querySelectorAll('.cl-mar-row i')] : [];
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    const aim = (el) => {
      let x = el.offsetWidth * 0.5, y = el.offsetHeight * 0.6, n = el;
      while (n && n !== tasks) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      tasks.style.setProperty('--cx', `${x}px`); tasks.style.setProperty('--cy', `${y}px`);
    };
    const set = (n) => { doneEl.textContent = String(n); tasks.style.setProperty('--cl-p', (n / rows.length).toFixed(3)); };
    const play = () => {
      rows.forEach((r) => r.classList.remove('is-done', 'is-press'));
      cells.forEach((c) => c.classList.remove('is-on'));
      set(0);
      tasks.classList.add('is-cursor');
      let t = 400;
      rows.forEach((r, i) => {
        const btn = r.querySelector('.cl-done-btn');
        at(t, () => aim(btn));
        at(t + 750, () => r.classList.add('is-press'));
        at(t + 950, () => { r.classList.remove('is-press'); r.classList.add('is-done'); set(i + 1); });
        t += 1150;
      });
      at(t, () => tasks.classList.remove('is-cursor'));
      cells.forEach((c, i) => at(t + 200 + i * 90, () => c.classList.add('is-on')));
      at(t + 200 + cells.length * 90 + 2600, play);
    };
    if (reduce) { rows.forEach((r) => r.classList.add('is-done')); cells.forEach((c) => c.classList.add('is-on')); set(rows.length); }
    else onView(tasks, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(); });
  }

  // deck: arrows, keyboard, drag, and the active slide tracks the scroll position
  const deck = document.querySelector('[data-cl-deck]');
  if (deck) {
    const slides = [...deck.querySelectorAll('.cl-slide')];
    const cur = document.querySelector('[data-cl-cur]');
    const total = document.querySelector('[data-cl-total]');
    const bar = document.querySelector('.cl-deck-bar');
    total.textContent = String(slides.length).padStart(2, '0');
    if (bar) bar.style.setProperty('--cl-n', slides.length);
    let idx = 0;
    const mark = (n) => {
      idx = n;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === n));
      cur.textContent = String(n + 1).padStart(2, '0');
      if (bar) bar.style.setProperty('--cl-i', n);
    };
    // scroll only the deck sideways (never the page), wrapping round at the ends
    const go = (n) => {
      n = (n + slides.length) % slides.length;
      const s = slides[n];
      deck.scrollTo({ left: s.offsetLeft - (deck.clientWidth - s.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      mark(n);
    };
    document.querySelector('[data-cl-prev]').addEventListener('click', () => go(idx - 1));
    document.querySelector('[data-cl-next]').addEventListener('click', () => go(idx + 1));
    deck.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
    let f = 0;
    deck.addEventListener('scroll', () => {
      if (f) return;
      f = requestAnimationFrame(() => {
        f = 0;
        const mid = deck.scrollLeft + deck.clientWidth / 2;
        let best = 0, d = Infinity;
        slides.forEach((s, k) => { const c = s.offsetLeft + s.offsetWidth / 2; if (Math.abs(c - mid) < d) { d = Math.abs(c - mid); best = k; } });
        if (best !== idx) mark(best);
      });
    }, { passive: true });
    // drag to scroll with a mouse
    let down = false, sx = 0, sl = 0, moved = false;
    deck.addEventListener('mousedown', (e) => { down = true; moved = false; sx = e.pageX; sl = deck.scrollLeft; deck.style.scrollSnapType = 'none'; deck.style.scrollBehavior = 'auto'; deck.style.cursor = 'grabbing'; });
    window.addEventListener('mousemove', (e) => { if (!down) return; const dx = e.pageX - sx; if (Math.abs(dx) > 3) moved = true; deck.scrollLeft = sl - dx; });
    window.addEventListener('mouseup', () => { if (!down) return; down = false; deck.style.cursor = ''; deck.style.scrollBehavior = ''; deck.style.scrollSnapType = ''; if (moved) go(idx); });
    mark(0);

    // automatic sliding while the deck is on screen; it only waits while someone is dragging it
    if (!reduce) {
      let timer = null, inView = false;
      const schedule = () => { clearTimeout(timer); if (inView) timer = setTimeout(() => { if (!down) go(idx + 1); schedule(); }, 3000); };
      onView(deck, (on) => { inView = on; schedule(); }, 0.25);
      deck.addEventListener('touchend', () => schedule(), { passive: true });
      window.addEventListener('mouseup', () => schedule());
      document.querySelectorAll('[data-cl-prev], [data-cl-next]').forEach((b) => b.addEventListener('click', schedule));
    }
  }

  // insight: the evidence lines arrive one by one, on a loop
  const sig = document.querySelector('[data-cl-signal]');
  if (sig) {
    const items = [...sig.querySelectorAll('li')];
    let ts = [];
    const play = () => {
      items.forEach((li) => li.classList.remove('is-on'));
      items.forEach((li, i) => ts.push(setTimeout(() => li.classList.add('is-on'), 400 + i * 700)));
      ts.push(setTimeout(play, 400 + items.length * 700 + 4000));
    };
    if (reduce) items.forEach((li) => li.classList.add('is-on'));
    else onView(sig, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(); }, 0.4);
  }
})();

// Highlands Ordering page: the cart check, the AI judge, the rebate switch and the steps
(function orderingPage() {
  if (!document.body.classList.contains('or-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };
  const looper = (el, play, threshold) => {
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    onView(el, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(at); }, threshold);
  };

  // hero: press Find savings, items get checked, two swaps are approved and the saving adds up
  const panel = document.querySelector('[data-or-panel]');
  if (panel) {
    const items = [...panel.querySelectorAll('.or-item')];
    const status = panel.querySelector('[data-or-status]');
    const saved = panel.querySelector('[data-or-saved]');
    const find = panel.querySelector('.or-find');
    const aim = (el) => {
      let x = el.offsetWidth * 0.5, y = el.offsetHeight * 0.6, n = el;
      while (n && n !== panel) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      panel.style.setProperty('--cx', `${x}px`); panel.style.setProperty('--cy', `${y}px`);
    };
    let total = 0;
    const count = (to) => {
      const from = total; total = to; const t0 = performance.now();
      const step = (now) => { const p = Math.min((now - t0) / 600, 1); saved.textContent = (from + (to - from) * p).toFixed(2); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const play = (at) => {
      panel.classList.remove('is-list', 'is-press');
      items.forEach((i) => i.classList.remove('is-in', 'is-done', 'is-press'));
      total = 0; saved.textContent = '0.00'; status.textContent = 'Ready to check'; panel.style.setProperty('--or-p', 0);
      panel.classList.add('is-cursor');
      at(300, () => aim(find));
      at(1200, () => panel.classList.add('is-press'));
      at(1450, () => { panel.classList.remove('is-press'); panel.classList.add('is-list'); });
      let checked = 0;
      for (let k = 1; k <= 19; k++) at(1450 + k * 90, () => { checked = k * 2; panel.style.setProperty('--or-p', checked / 38); status.textContent = `Checking ${checked} of 38 items`; });
      items.forEach((it, i) => at(1700 + i * 420, () => it.classList.add('is-in')));
      at(3300, () => { status.textContent = 'All 38 items checked'; });
      [0, 2].forEach((n, k) => {
        const it = items[n];
        at(3700 + k * 1500, () => aim(it.querySelector('.or-act')));
        at(4500 + k * 1500, () => it.classList.add('is-press'));
        at(4700 + k * 1500, () => {
          it.classList.remove('is-press'); it.classList.add('is-done'); it.querySelector('.or-act').textContent = 'Undo';
          // a "+$x" chip flies from the row into the Saved total
          const fly = panel.querySelector('.or-fly'); const tgt = panel.querySelector('.or-saved');
          const pos = (el) => { let x = 0, y = 0, n = el; while (n && n !== panel) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return [x, y]; };
          const [x0, y0] = pos(it.querySelector('.or-save')); const [x1, y1] = pos(tgt);
          fly.textContent = '+$' + it.dataset.save;
          fly.style.setProperty('--fx0', x0 + 'px'); fly.style.setProperty('--fy0', y0 + 'px');
          fly.style.setProperty('--fx1', x1 + 'px'); fly.style.setProperty('--fy1', (y1 + 4) + 'px');
          fly.classList.remove('is-go'); void fly.offsetWidth; fly.classList.add('is-go');
          setTimeout(() => { count(total + parseFloat(it.dataset.save)); tgt.classList.remove('is-bump'); void tgt.offsetWidth; tgt.classList.add('is-bump'); }, 800);
        });
      });
      at(7000, () => panel.classList.remove('is-cursor'));
      at(10200, () => { items.forEach((it) => { it.querySelector('.or-act').textContent = it.classList.contains('or-close') ? 'Compare' : 'Approve'; }); play(at); });
    };
    if (reduce) { panel.classList.add('is-list'); items.forEach((i) => i.classList.add('is-in')); }
    else looper(panel, play, 0.3);
  }

  // problems: cards rise in one after another
  document.querySelectorAll('.or-problems article').forEach((a) => onView(a, (on) => { if (on) a.classList.add('is-visible'); }, 0.2));

  // cost chart: bars grow, the replacement looks dearer, the rebate peels off, the saving counts up
  const scale = document.querySelector('[data-or-scale]');
  if (scale) {
    const diff = scale.querySelector('[data-or-diff]');
    const countTo = (to) => { const t0 = performance.now(); const step = (now) => { const p = Math.min((now - t0) / 700, 1); diff.textContent = '$' + (to * p).toFixed(2); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const play = (at) => {
      scale.classList.remove('is-in', 'is-drop', 'is-rebate'); diff.textContent = '$0.00';
      at(300, () => scale.classList.add('is-in'));
      at(2600, () => scale.classList.add('is-drop'));
      at(3500, () => { scale.classList.add('is-rebate'); countTo(4.5); });
      at(8000, () => play(at));
    };
    if (reduce) { scale.classList.add('is-in', 'is-drop', 'is-rebate'); diff.textContent = '$4.50'; }
    else looper(scale, play, 0.35);
  }

  // judge: each option is scanned and gets its verdict
  const judge = document.querySelector('[data-or-judge]');
  if (judge) {
    const cands = [...judge.querySelectorAll('.or-cands li')];
    const play = (at) => {
      cands.forEach((c) => c.classList.remove('is-scan', 'is-judged'));
      cands.forEach((c, i) => {
        at(500 + i * 1300, () => c.classList.add('is-scan'));
        at(1200 + i * 1300, () => { c.classList.remove('is-scan'); c.classList.add('is-judged'); });
      });
      at(500 + cands.length * 1300 + 3500, () => play(at));
    };
    if (reduce) cands.forEach((c) => c.classList.add('is-judged'));
    else looper(judge, play, 0.4);
  }

  // compare: the rebate switch flips between plain price and after-rebate cost
  const cmp = document.querySelector('[data-or-cmp]');
  if (cmp) {
    if (reduce) cmp.classList.add('is-rebate');
    else looper(cmp, (at) => { const flip = () => { cmp.classList.toggle('is-rebate'); at(2600, flip); }; at(900, flip); }, 0.4);
  }

  // steps: the line fills and each step lights in turn
  const steps = document.querySelector('[data-or-steps]');
  if (steps) {
    const lis = [...steps.querySelectorAll('li')];
    const show = (n) => { lis.forEach((li, k) => { li.classList.toggle('is-on', k <= n); li.classList.toggle('is-cur', k === n); }); steps.style.setProperty('--or-s', Math.max(n, 0) / (lis.length - 1)); };
    if (reduce) show(lis.length - 1);
    else looper(steps, (at) => { let i = -1; const tick = () => { i = (i + 1) % (lis.length + 1); show(i === lis.length ? -1 : i); at(1300, tick); }; tick(); }, 0.3);
  }
})();

// Highlands Hub page: the search types and filters, apps settle in, Save to Hub plays, folders filter
(function hubPage() {
  if (!document.body.classList.contains('hb-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };
  const looper = (el, play, threshold) => {
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    onView(el, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(at); }, threshold);
  };

  // command palette: type a query; matches rise to the top with letters highlighted,
  // the matching app icon outside lights up, and Enter shows it opening
  const pal = document.querySelector('[data-hb-palette]');
  if (pal) {
    const typed = pal.querySelector('[data-hb-typed]');
    const list = pal.querySelector('[data-hb-results]');
    const group = document.querySelector('[data-hb-group]');
    const opening = pal.querySelector('[data-hb-opening]');
    const items = [...list.querySelectorAll('li')];
    const orbs = [...document.querySelectorAll('.hb-orb')];
    items.forEach((li) => { const b = li.querySelector('b'); li.dataset.name = b.textContent; });
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    // a flowing beam from the lit floating icon into the matching result row
    const beam = document.querySelector('[data-hb-beam]');
    const stage = beam && beam.parentElement;
    const drawBeam = (orb, row) => {
      if (!beam) return;
      if (!orb || !row || getComputedStyle(orb.parentElement).display === 'none') { beam.classList.remove('is-on'); return; }
      requestAnimationFrame(() => {
        const st = stage.getBoundingClientRect(), o = orb.getBoundingClientRect(), r = row.getBoundingClientRect();
        const left = o.left + o.width / 2 < r.left;
        const x1 = (left ? o.right : o.left) - st.left, y1 = o.top + o.height / 2 - st.top;
        const x2 = (left ? r.left + 6 : r.right - 6) - st.left, y2 = r.top + r.height / 2 - st.top;
        const mx = (x1 + x2) / 2, d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
        beam.querySelectorAll('path').forEach((pth) => pth.setAttribute('d', d));
        const dot = beam.querySelector('.hb-beam-dot'); dot.setAttribute('cx', x2); dot.setAttribute('cy', y2);
        beam.classList.add('is-on');
      });
    };
    const filter = (q) => {
      const hits = [], rest = [];
      items.forEach((li) => {
        const name = li.dataset.name, i = q ? name.toLowerCase().indexOf(q) : -1;
        const hit = !q || i >= 0 || li.dataset.k.includes(q);
        li.querySelector('b').innerHTML = i >= 0 ? esc(name.slice(0, i)) + '<mark>' + esc(name.slice(i, i + q.length)) + '</mark>' + esc(name.slice(i + q.length)) : esc(name);
        li.classList.toggle('is-hidden', !hit);
        li.classList.remove('is-sel', 'is-open');
        (hit ? hits : rest).push(li);
      });
      [...hits, ...rest].forEach((li) => list.appendChild(li));
      if (hits[0]) hits[0].classList.add('is-sel');
      group.textContent = q && hits.length ? 'Top result' : 'Applications & bookmarks';
      const sel = q && hits[0] ? hits[0].dataset.name : '';
      orbs.forEach((o) => o.classList.toggle('is-hot', sel !== '' && o.dataset.n === sel));
      drawBeam(sel ? orbs.find((o) => o.dataset.n === sel) : null, hits[0]);
      return hits[0];
    };
    const queries = ['care', 'sched', 'benefits', 'crm', 'snap'];
    const play = (at) => {
      let t = 0;
      queries.forEach((q) => {
        at(t, () => { typed.textContent = ''; pal.classList.remove('has-q', 'is-opening'); filter(''); });
        t += 900;
        [...q].forEach((ch, i) => at(t + i * 130, () => { typed.textContent = q.slice(0, i + 1); pal.classList.add('has-q'); filter(q.slice(0, i + 1)); }));
        t += q.length * 130 + 800;
        at(t, () => { const s = list.querySelector('li.is-sel'); if (s) { s.classList.add('is-open'); opening.textContent = 'Opening ' + s.dataset.name + '…'; pal.classList.add('is-opening'); } });
        t += 1600;
      });
      at(t, () => play(at));
    };
    if (reduce) filter('');
    else looper(pal, play, 0.3);
  }

  // applications: tiles settle in one by one, then a soft highlight walks across them
  const apps = document.querySelector('[data-hb-apps]');
  if (apps) {
    const tiles = [...apps.querySelectorAll('.hb-app')];
    tiles.forEach((t, i) => { t.style.transitionDelay = `${i * 70}ms, ${i * 70}ms, 0ms`; });
    onView(apps, (on) => { if (on) apps.classList.add('is-in'); }, 0.25);
    if (!reduce) looper(apps, (at) => { let i = 0; const step = () => { tiles.forEach((t) => t.classList.remove('is-lit')); tiles[i % tiles.length].classList.add('is-lit'); i++; at(1400, step); }; at(1200, step); }, 0.3);
  }

  // save to hub: drag the button to the bar, click it, fill the form, save
  const br = document.querySelector('[data-hb-save]');
  if (br) {
    const steps = [...document.querySelectorAll('.hb-steps li')];
    const fills = [...br.querySelectorAll('[data-hb-fill]')];
    const btn = br.querySelector('.hb-savebtn');
    const save = br.querySelector('.hb-saved');
    const aim = (el, fx = 0.5, fy = 0.6) => { let x = el.offsetWidth * fx, y = el.offsetHeight * fy, n = el; while (n && n !== br) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } br.style.setProperty('--cx', x + 'px'); br.style.setProperty('--cy', y + 'px'); };
    const step = (n) => steps.forEach((li, k) => li.classList.toggle('is-on', k === n));
    const type = (at, el, text, t0) => [...text].forEach((ch, i) => at(t0 + i * 55, () => { el.textContent = text.slice(0, i + 1); }));
    const play = (at) => {
      br.className = 'hb-browser reveal is-visible'; fills.forEach((f) => { f.textContent = ''; }); save.textContent = 'Save'; step(0);
      at(400, () => { br.classList.add('s1', 'has-cursor'); aim(btn, 0.5, 0.5 + 70 / btn.offsetHeight); });
      at(1300, () => { step(1); br.classList.add('s2'); aim(btn); });
      at(2700, () => { step(2); br.classList.add('s3'); });
      at(2950, () => { br.classList.remove('s3'); br.classList.add('s4'); });
      type(at, fills[0], fills[0].dataset.hbFill, 3300);
      type(at, fills[1], fills[1].dataset.hbFill, 3300 + 22 * 55 + 200);
      at(5300, () => aim(save));
      at(6200, () => { br.classList.add('s5'); save.textContent = 'Saved to your Hub'; });
      at(6500, () => br.classList.remove('has-cursor'));
      at(9000, () => play(at));
    };
    if (reduce) { br.classList.add('s2', 's4', 's5'); fills.forEach((f) => { f.textContent = f.dataset.hbFill; }); }
    else looper(br, play, 0.35);
  }

  // bookmarks: folders switch on their own and the cards filter
  const marks = document.querySelector('[data-hb-marks]');
  if (marks) {
    const tabs = [...marks.querySelectorAll('.hb-folders span')];
    const cards = [...marks.querySelectorAll('.hb-mark')];
    const show = (n) => { tabs.forEach((t, k) => t.classList.toggle('on', k === n)); const f = tabs[n].textContent; cards.forEach((c) => c.classList.toggle('is-out', f !== 'All' && c.dataset.f !== f)); };
    if (!reduce) looper(marks, (at) => { let i = 0; const tick = () => { show(i % tabs.length); i++; at(2200, tick); }; tick(); }, 0.3);
  }
})();

// StaffGuard page: the week auto-fills and overtime is caught, coverage by the hour,
// pass/fail stamps, scheduled vs actual, and the screenshot tabs
(function staffGuardPage() {
  if (!document.body.classList.contains('sg-page')) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, cb, threshold = 0.3) => {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver((en) => cb(en.some((e) => e.isIntersecting)), { threshold }).observe(el);
  };
  const looper = (el, play, threshold) => {
    let ts = [];
    const at = (ms, fn) => ts.push(setTimeout(fn, ms));
    onView(el, (on) => { ts.forEach(clearTimeout); ts = []; if (on) play(at); }, threshold);
  };
  const band = (h) => (h >= 40 ? 'r' : h >= 30 ? 'o' : 'g');

  // hero: Auto fills the week column by column, hours count up,
  // then adding one more shift triggers the overtime warning and it's cancelled
  const board = document.querySelector('[data-sg-board]');
  if (board) {
    const rows = [...board.querySelectorAll('.sg-row[data-h]')];
    const cells = rows.map((r) => [...r.querySelectorAll('.c')]);
    const cursor = board.querySelector('.sg-cursor');
    const aim = (el) => {
      let x = 0, y = 0, n = el;
      while (n && n !== board) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      cursor.style.setProperty('--cx', (x + el.offsetWidth * 0.55) + 'px');
      cursor.style.setProperty('--cy', (y + el.offsetHeight * 0.55) + 'px');
    };
    const setHrs = (r, h) => { const b = r.querySelector('.sg-hrs'); b.textContent = h + 'h'; b.className = 'sg-hrs ' + (h ? band(h) : ''); };
    const countHrs = (r, to) => { const t0 = performance.now(); const step = (now) => { const p = Math.min((now - t0) / 900, 1); setHrs(r, Math.round(to * p)); if (p < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const reset = () => {
      board.className = 'sg-board';
      cells.flat().forEach((c) => c.classList.remove('is-on', 'is-pop', 'is-press'));
      rows.forEach((r) => setHrs(r, 0));
    };
    const fillAll = () => { cells.flat().forEach((c) => c.classList.add('is-on')); rows.forEach((r) => setHrs(r, +r.dataset.h)); };
    const play = (at) => {
      reset();
      const auto = board.querySelector('.sg-auto');
      at(300, () => { aim(auto); board.classList.add('is-cursor'); });
      at(1300, () => board.classList.add('is-auto'));
      at(1550, () => board.classList.remove('is-auto'));
      for (let d = 0; d < 7; d++) {
        at(1700 + d * 170, () => cells.forEach((row) => { row[d].classList.add('is-on', 'is-pop'); }));
      }
      at(2900, () => rows.forEach((r) => countHrs(r, +r.dataset.h)));
      const target = board.querySelector('[data-sg-click]');
      at(4300, () => aim(target));
      at(5200, () => target.classList.add('is-press'));
      at(5450, () => { target.classList.remove('is-press'); board.classList.add('is-warn'); });
      at(6700, () => aim(board.querySelector('.sg-cancel')));
      at(7600, () => board.classList.add('is-cancel'));
      at(7850, () => { board.classList.remove('is-warn', 'is-cancel'); board.classList.add('is-toast'); });
      at(8300, () => board.classList.remove('is-cursor'));
      at(10000, () => board.classList.remove('is-toast'));
      at(11000, () => play(at));
    };
    if (reduce) fillAll(); else looper(board, play, 0.3);
  }

  // build steps: auto-advance along the rail, click any step
  const build = document.querySelector('[data-sg-build]');
  if (build) {
    const dots = [...build.querySelectorAll('.sg-rail li')];
    const steps = [...build.querySelectorAll('.sg-step')];
    const rail = build.querySelector('.sg-rail');
    let cur = 0, timer = null, inView = false;
    const show = (n) => {
      cur = n;
      dots.forEach((d, k) => { d.classList.toggle('is-on', k === n); d.classList.toggle('is-done', k < n); });
      steps.forEach((s, k) => s.classList.toggle('is-on', k === n));
      rail.style.setProperty('--p', n / (dots.length - 1));
      // restart the countdown bar so it's clear the next step is coming
      const bar = build.querySelector('.sg-build-bar');
      bar.classList.remove('is-run'); void bar.offsetWidth; if (inView && !reduce) bar.classList.add('is-run');
    };
    const DUR = 1900;
    build.style.setProperty('--dur', DUR + 'ms');
    const schedule = () => { clearTimeout(timer); if (inView && !reduce) timer = setTimeout(() => { show((cur + 1) % dots.length); schedule(); }, DUR); };
    dots.forEach((d, k) => d.addEventListener('click', () => { show(k); schedule(); }));
    show(0);
    onView(build, (on) => { inView = on; if (on) show(cur); schedule(); }, 0.35);
  }

  // staffing health: each day's 24 hour tiles light up, a gap is found, cover is suggested
  const hc = document.querySelector('[data-sg-health]');
  if (hc) {
    const wrap = hc.querySelector('[data-sg-tiles]');
    const days = [...hc.querySelectorAll('.sg-days span')];
    const gapLabel = hc.querySelector('[data-sg-gap]');
    for (let i = 0; i < 24; i++) wrap.appendChild(document.createElement('i'));
    const tiles = [...wrap.children];
    // hour index 0 = 7 AM; [yellow hours], [red hours]
    const pattern = [[[12], [13]], [[5], [11, 12]], [[0, 23], [12]], [[18], [6, 7]], [[13], [12]], [[11], [19]], [[6, 12], [0]]];
    const label = (i) => { const h = (7 + i) % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); };
    const showDay = (at, d) => {
      days.forEach((s, k) => s.classList.toggle('is-on', k === d));
      hc.classList.remove('is-suggest');
      tiles.forEach((t) => { t.className = ''; });
      const [ys, rs] = pattern[d];
      tiles.forEach((t, i) => at(120 + i * 35, () => { t.classList.add('is-on'); if (ys.includes(i)) t.classList.add('y'); if (rs.includes(i)) t.classList.add('r'); }));
      at(1300, () => { tiles[rs[0]].classList.add('is-hit'); gapLabel.textContent = 'Short at ' + label(rs[0]); hc.classList.add('is-suggest'); });
    };
    const play = (at) => { let d = 0; const tick = () => { showDay(at, d % 7); d++; at(3800, tick); }; tick(); };
    if (reduce) { days[0].classList.add('is-on'); tiles.forEach((t, i) => { t.classList.add('is-on'); if (pattern[0][0].includes(i)) t.classList.add('y'); if (pattern[0][1].includes(i)) t.classList.add('r'); }); hc.classList.add('is-suggest'); }
    else looper(hc, play, 0.3);
  }

  // compliance: stamps land one by one, the fail is fixed on the grid and flips to PASS
  const rep = document.querySelector('[data-sg-report]');
  if (rep) {
    const items = [...rep.querySelectorAll('.sg-shifts li')];
    const fail = rep.querySelector('[data-fail]');
    const play = (at) => {
      rep.classList.remove('is-fix', 'is-dept');
      items.forEach((li) => li.classList.remove('is-on', 'is-fixed'));
      fail.querySelector('em').textContent = 'FAIL';
      items.forEach((li, k) => at(300 + k * 380, () => li.classList.add('is-on')));
      at(600, () => rep.classList.add('is-dept'));
      at(3300, () => rep.classList.add('is-fix'));
      at(4300, () => { fail.classList.add('is-fixed'); fail.querySelector('em').textContent = 'PASS'; });
      at(8500, () => play(at));
    };
    if (reduce) { items.forEach((li) => li.classList.add('is-on')); rep.classList.add('is-dept'); }
    else looper(rep, play, 0.3);
  }

  // scheduled vs actual: Paychex hours arrive, the new starter's name is matched
  const pa = document.querySelector('[data-sg-pay]');
  if (pa) {
    const rows = [...pa.querySelectorAll('.sg-pa-row')];
    const ago = pa.querySelector('[data-sg-ago]');
    const land = (r) => { const a = r.querySelector('b.a'); a.textContent = r.dataset.a + 'h'; a.className = 'a ' + (+r.dataset.a > +r.dataset.s + 2 || +r.dataset.a >= 40 ? 'r' : 'g'); r.classList.remove('is-land'); void r.offsetWidth; r.classList.add('is-land'); };
    const play = (at) => {
      rows.forEach((r) => { r.classList.remove('is-land', 'is-matched'); const a = r.querySelector('b.a'); a.textContent = '—'; a.className = 'a'; });
      pa.classList.remove('is-sync'); ago.textContent = '1 hour ago';
      at(700, () => { pa.classList.add('is-sync'); ago.textContent = 'just now'; });
      rows.slice(0, 3).forEach((r, k) => at(1000 + k * 300, () => land(r)));
      at(2900, () => rows[3].classList.add('is-matched'));
      at(3800, () => land(rows[3]));
      at(8000, () => play(at));
    };
    if (reduce) rows.forEach(land); else looper(pa, play, 0.3);
  }

  // screenshots: tabs auto-advance with a progress line; click to pick
  const shots = document.querySelector('[data-sg-shots]');
  if (shots) {
    const tabs = [...shots.querySelectorAll('.sg-shot-tabs button')];
    const imgs = [...shots.querySelectorAll('.sg-shot-frame img')];
    let cur = 0, timer = null, inView = false;
    const DUR = 4000;
    shots.style.setProperty('--dur', DUR + 'ms');
    const show = (n) => {
      cur = n;
      tabs.forEach((t, k) => { t.classList.remove('is-on'); if (k === n) { void t.offsetWidth; t.classList.add('is-on'); } });
      imgs.forEach((im, k) => im.classList.toggle('is-on', k === n));
    };
    const schedule = () => { clearTimeout(timer); shots.classList.toggle('is-paused', !inView || reduce); if (inView && !reduce) timer = setTimeout(() => { show((cur + 1) % tabs.length); schedule(); }, DUR); };
    tabs.forEach((t, k) => t.addEventListener('click', () => { show(k); schedule(); }));
    onView(shots, (on) => { inView = on; if (on) show(cur); schedule(); }, 0.35);
  }
})();

/* ===== Solution demo videos (self-hosted MP4) =====
   Markup: .video-showcase-player[data-video] > video.video-showcase-video[data-src], .video-showcase-poster .video-play, .video-sound
   Starts loading as it nears the screen, plays muted on a loop once half visible, pauses when scrolled away.
   "Tap for sound" / the play button restart it from the beginning with the voiceover. Minimal control bar added here. */
(() => {
  const boxes = [...document.querySelectorAll('.video-showcase-player[data-video]')];
  if (!boxes.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    sound: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    muted: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    exit: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const fmt = (t) => { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };

  boxes.forEach((box) => {
    const video = box.querySelector('video');
    if (!video) return;
    const canFull = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || video.webkitEnterFullscreen);
    let inView = false, userPaused = false, idle = 0, raf = 0;

    const shield = document.createElement('div');
    shield.className = 'video-shield';
    const bar = document.createElement('div');
    bar.className = 'video-controls';
    // Corner pills + a hairline progress bar on the bottom edge, so the captions burned into the videos stay visible
    bar.innerHTML =
      '<div class="vc-group vc-left">' +
        '<button type="button" class="vc-btn vc-play" aria-label="Play">' + ICON.play + '</button>' +
        '<span class="vc-time"><span class="vc-cur">0:00</span> / <span class="vc-dur">0:00</span></span>' +
      '</div>' +
      '<div class="vc-group vc-right">' +
        '<button type="button" class="vc-btn vc-mute" aria-label="Turn sound on">' + ICON.muted + '</button>' +
        (canFull ? '<button type="button" class="vc-btn vc-full" aria-label="Full screen">' + ICON.full + '</button>' : '') +
      '</div>' +
      '<div class="vc-track" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="vc-fill"></span><span class="vc-knob"></span></div>';
    video.after(shield, bar);
    const q = (s) => bar.querySelector(s);
    const playBtn = q('.vc-play'), muteBtn = q('.vc-mute'), fullBtn = q('.vc-full'), track = q('.vc-track');

    const load = () => { if (!video.src) { video.src = video.getAttribute('data-src'); video.preload = 'auto'; } };
    const tryPlay = () => { load(); const p = video.play(); if (p) p.catch(() => box.classList.remove('is-loading')); };

    const sync = () => {
      const d = video.duration || 0, c = video.currentTime || 0, pct = d ? (c / d) * 100 : 0;
      box.style.setProperty('--vc-pct', pct + '%');
      box.style.setProperty('--vc-p', (pct / 100).toFixed(4));
      track.setAttribute('aria-valuenow', Math.round(pct));
      q('.vc-cur').textContent = fmt(c); q('.vc-dur').textContent = fmt(d);
    };
    const syncSound = () => {
      box.classList.toggle('is-muted', video.muted);
      muteBtn.innerHTML = video.muted ? ICON.muted : ICON.sound;
      muteBtn.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Mute');
    };
    const loop = () => { if (box.classList.contains('is-active') || box.classList.contains('is-paused')) sync(); raf = requestAnimationFrame(loop); };
    const wake = () => { box.classList.add('is-active'); clearTimeout(idle); idle = setTimeout(() => { if (!video.paused) box.classList.remove('is-active'); }, 2500); };

    const withSound = () => {
      video.muted = false; video.loop = false; video.volume = 1;
      if (video.readyState) video.currentTime = 0;
      userPaused = false; tryPlay(); syncSound(); wake();
    };
    const toggle = () => {
      if (!video.src || (video.muted && !video.paused)) return withSound(); // first click on the silent preview = start with sound
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    };

    const reveal = () => { box.classList.remove('is-loading'); box.classList.add('is-playing', 'is-started'); };
    video.addEventListener('playing', () => {
      box.classList.remove('is-paused');
      if (!box.classList.contains('is-playing') && 'requestVideoFrameCallback' in video) video.requestVideoFrameCallback(reveal);
      else reveal();
      playBtn.innerHTML = ICON.pause; playBtn.setAttribute('aria-label', 'Pause');
      cancelAnimationFrame(raf); loop(); wake();
    });
    video.addEventListener('waiting', () => box.classList.add('is-loading'));
    video.addEventListener('pause', () => {
      box.classList.add('is-paused', 'is-active');
      playBtn.innerHTML = ICON.play; playBtn.setAttribute('aria-label', 'Play');
      cancelAnimationFrame(raf); sync();
    });
    video.addEventListener('ended', () => { userPaused = true; box.classList.remove('is-playing'); });
    video.addEventListener('loadedmetadata', sync);
    video.addEventListener('volumechange', syncSound);

    const seekTo = (clientX) => {
      if (!video.duration) return;
      const r = track.getBoundingClientRect();
      video.currentTime = Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * video.duration; sync();
    };
    track.addEventListener('pointerdown', (e) => {
      track.setPointerCapture(e.pointerId); seekTo(e.clientX);
      const move = (ev) => seekTo(ev.clientX);
      const up = () => { track.removeEventListener('pointermove', move); track.removeEventListener('pointerup', up); };
      track.addEventListener('pointermove', move); track.addEventListener('pointerup', up);
    });
    track.addEventListener('keydown', (e) => {
      if (!video.duration || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      e.preventDefault(); video.currentTime += e.key === 'ArrowRight' ? 5 : -5; sync();
    });

    playBtn.addEventListener('click', toggle);
    shield.addEventListener('click', toggle);
    muteBtn.addEventListener('click', () => {
      if (video.muted) { video.muted = false; video.loop = false; video.volume = 1; } else video.muted = true;
    });
    if (fullBtn) {
      fullBtn.addEventListener('click', () => {
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl) return (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        if (box.requestFullscreen || box.webkitRequestFullscreen) (box.requestFullscreen || box.webkitRequestFullscreen).call(box);
        else video.webkitEnterFullscreen(); // iPhone
      });
      const onFs = () => {
        const on = (document.fullscreenElement || document.webkitFullscreenElement) === box;
        box.classList.toggle('is-fullscreen', on);
        fullBtn.innerHTML = on ? ICON.exit : ICON.full;
        fullBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
      };
      document.addEventListener('fullscreenchange', onFs);
      document.addEventListener('webkitfullscreenchange', onFs);
    }
    box.addEventListener('pointermove', wake);
    box.addEventListener('focusin', wake);
    box.querySelector('.video-sound')?.addEventListener('click', withSound);
    box.querySelector('.video-play')?.addEventListener('click', withSound);

    // silent preview loops until someone turns the sound on
    video.muted = true; video.loop = true;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting && !reduce) load(); // start buffering a little before it is in view
      }), { rootMargin: '400px 0px' }).observe(box);
      new IntersectionObserver((entries) => entries.forEach((e) => {
        inView = e.intersectionRatio >= 0.5;
        if (inView && !userPaused && !reduce) { if (video.paused) { box.classList.add('is-loading'); tryPlay(); } }
        if (!inView && !video.paused && !box.classList.contains('is-fullscreen')) { video.pause(); box.classList.remove('is-active'); }
      }), { threshold: [0, 0.5] }).observe(box);
    }
  });
})();

/* ===== SeniorChat widget: shrink its frame to the launcher while closed =====
   The widget's iframe is 320×560 and transparent, so while the chat is closed it
   silently blocks clicks on anything in the bottom-right corner of the page.
   The widget posts {type: 'vsa-resize', open} when it opens/closes; size the frame to match. */
// script.js is included before the widget's <iframe>, so wait for the whole document.
const fitChatWidget = () => {
  const frame = document.getElementById('seniorchat-widget');
  if (!frame) return;
  const CLOSED_HEIGHT = '110px'; // launcher card (≈66px) + its margin and shadow
  const setOpen = (open) => { frame.style.height = open ? '' : CLOSED_HEIGHT; };
  setOpen(false);
  window.addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || !e.data || e.data.type !== 'vsa-resize') return;
    setOpen(!!e.data.open);
  });
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitChatWidget);
else fitChatWidget();

/* ===== Demo request form: validation =====
   Checks every field on blur and on submit, shows a red message under any field that is wrong,
   and clears it as soon as the value becomes valid. */
(() => {
  const form = document.getElementById('demo-form');
  if (!form) return;

  const EMAIL_TYPOS = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
    'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmaill.com': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.con': 'hotmail.com',
    'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com',
    'outlok.com': 'outlook.com', 'outloo.com': 'outlook.com', 'outlook.con': 'outlook.com',
    'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com'
  };
  const BAD_TLDS = ['con', 'cmo', 'cpm', 'comm', 'om', 'c'];

  const checkEmail = (raw) => {
    const v = raw.trim();
    if (!v) return 'Please enter your email address.';
    const m = /^([A-Za-z0-9._%+'-]+)@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.([A-Za-z]{2,}))$/.exec(v);
    if (!m || /\.\./.test(v) || /^\.|\.@|@-|-\./.test(v) || m[2].split('.').some((l) => !l || l.startsWith('-') || l.endsWith('-'))) {
      return 'Please enter a valid email address.';
    }
    const domain = m[2].toLowerCase();
    if (EMAIL_TYPOS[domain]) return `Please enter a valid email address. Did you mean ${m[1]}@${EMAIL_TYPOS[domain]}?`;
    if (BAD_TLDS.includes(m[3].toLowerCase())) return 'Please enter a valid email address.';
    return '';
  };

  // US/Canada numbers are checked against real numbering rules; international numbers need a leading +
  const usDigits = (d) => (d.length === 11 && d[0] === '1' ? d.slice(1) : d);
  const validNanp = (d) => {
    if (d.length !== 10) return false;
    const area = d.slice(0, 3), exch = d.slice(3, 6), line = d.slice(6);
    if (!/^[2-9]\d\d$/.test(area) || !/^[2-9]\d\d$/.test(exch)) return false;
    if (/^[2-9]11$/.test(area) || /^[2-9]11$/.test(exch)) return false;          // 211–911 service codes
    if (exch === '555' && /^01\d\d$/.test(line)) return false;                       // fictional 555-01xx
    if (/^(\d)\1+$/.test(d)) return false;                                          // 2222222222
    if ('01234567890123456789'.includes(d) || '98765432109876543210'.includes(d)) return false; // 2345678901
    return true;
  };
  const checkPhone = (raw) => {
    const v = raw.trim();
    if (!v) return 'Please enter your phone number.';
    if (/[^\d\s().+-]/.test(v) || (v.match(/\+/g) || []).length > 1 || (v.includes('+') && !v.startsWith('+'))) {
      return 'Please enter a valid phone number.';
    }
    const d = v.replace(/\D/g, '');
    if (v.startsWith('+')) {
      if (d.startsWith('1')) return validNanp(d.slice(1)) ? '' : 'Please enter a valid phone number.';
      return d.length >= 8 && d.length <= 15 && !/^(\d)\1+$/.test(d) ? '' : 'Please enter a valid phone number.';
    }
    return validNanp(usDigits(d)) ? '' : 'Please enter a valid phone number.';
  };
  const formatPhone = (raw) => {
    const v = raw.trim();
    if (v.startsWith('+') && !v.startsWith('+1')) return v;
    const d = usDigits(v.replace(/\D/g, ''));
    return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : v;
  };

  const RULES = {
    name: (v) => (v.trim().replace(/[^\p{L}]/gu, '').length >= 2 ? '' : 'Please enter your name.'),
    community: (v) => (v.trim().length >= 2 ? '' : 'Please enter your community name.'),
    email: checkEmail,
    phone: checkPhone
  };

  const fields = Object.keys(RULES).map((name) => form.elements[name]).filter(Boolean);
  fields.forEach((input) => {
    const msg = document.createElement('span');
    msg.className = 'field-error';
    msg.id = 'err-' + input.name;
    msg.setAttribute('aria-live', 'polite');
    input.after(msg);
    input.setAttribute('aria-describedby', msg.id);
  });

  const validate = (input) => {
    const error = RULES[input.name](input.value);
    const label = input.closest('label');
    label.classList.toggle('has-error', !!error);
    input.setAttribute('aria-invalid', error ? 'true' : 'false');
    label.querySelector('.field-error').textContent = error;
    return !error;
  };

  fields.forEach((input) => {
    input.addEventListener('blur', () => {
      if (input.name === 'phone' && !checkPhone(input.value)) input.value = formatPhone(input.value);
      if (input.value.trim() || input.dataset.touched) validate(input);
      input.dataset.touched = '1';
    });
    input.addEventListener('input', () => { if (input.closest('label').classList.contains('has-error')) validate(input); });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((input) => !validate(input));
    if (bad.length) {
      bad[0].focus();
      form.classList.remove('is-shake'); void form.offsetWidth; form.classList.add('is-shake');
      return;
    }
    send();
  });

  // ---- sending ----
  const started = Date.now();
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button[type="submit"]');
  const buttonText = button.querySelector('.cta-text');
  const FALLBACK = 'Sorry, we couldn\u2019t send your request. Please email admin@highlands.care or call +1 (678) 313-3034.';

  const showStatus = (text, kind) => { status.textContent = text; status.className = 'form-status' + (kind ? ' is-' + kind : ''); };

  const send = async () => {
    const data = new FormData(form);
    data.set('started', String(started));
    data.set('page', location.href);
    form.classList.add('is-sending');
    button.disabled = true;
    buttonText.textContent = 'Sending\u2026';
    showStatus('', '');
    try {
      const res = await fetch(form.getAttribute('data-endpoint') || 'api/demo-request.php', { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        const first = String(data.get('name') || '').trim().split(/\s+/)[0];
        form.classList.add('is-sent');
        form.innerHTML =
          '<div class="form-success" tabindex="-1">' +
            '<span class="form-success-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
            '<h3>Thank you' + (first ? ', ' + first.replace(/[<>&"]/g, '') : '') + '!</h3>' +
            '<p>Your demo request is in. Our team will get back to you shortly to find a time that works.</p>' +
          '</div>';
        form.querySelector('.form-success').focus();
        return;
      }
      if (json.errors) {
        // the server found something the browser did not: show it on the field
        Object.entries(json.errors).forEach(([name, msg]) => {
          const input = form.elements[name];
          if (!input) return;
          const label = input.closest('label');
          label.classList.add('has-error');
          input.setAttribute('aria-invalid', 'true');
          label.querySelector('.field-error').textContent = msg;
        });
        const firstBad = form.querySelector('.has-error input, .has-error textarea');
        if (firstBad) firstBad.focus();
        showStatus(json.message || 'Please fix the highlighted fields.', 'error');
      } else {
        showStatus(FALLBACK, 'error');
      }
    } catch {
      showStatus(FALLBACK, 'error');
    }
    form.classList.remove('is-sending');
    button.disabled = false;
    buttonText.textContent = 'Request a Demo';
  };
})();
