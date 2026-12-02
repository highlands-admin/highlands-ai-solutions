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
      const c = card.getBoundingClientRect(); const r = el.getBoundingClientRect();
      card.style.setProperty('--cx', `${r.left - c.left + r.width * 0.55}px`);
      card.style.setProperty('--cy', `${r.top - c.top + r.height * 0.6}px`);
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
