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
