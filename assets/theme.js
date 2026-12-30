/* Mardøl theme script. No build step: this file is served as it is. */
const FONT_BASE = 16, BASE_W = 1920, COEF = 0.6666;
const MIN_VISIBLE_MS = 700, MAX_VISIBLE_MS = 2600, EXIT_MS = 850;
const COLLECTION_MS = 3800;
const EASE = {
  outExpo: 'cubic-bezier(0.16,1,0.3,1)',
  outQuart: 'cubic-bezier(0.25,1,0.5,1)',
  inOutCubic: 'cubic-bezier(0.65,0,0.35,1)'
};
const T = window.theme, S = T.strings;
const $ = (sel, root = document) => root.querySelector(sel);
/* also matches the root itself, so a section can be set up again in the theme editor */
const $$ = (sel, root = document) => [...(root.matches?.(sel) ? [root] : []), ...root.querySelectorAll(sel)];
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => innerWidth <= 768;
const cfg = s => s.split(',').map(Number);

/* ============================ adaptive rem ============================= */
function adapt() {
  const reduction = ((BASE_W - innerWidth) / BASE_W) * 100 * COEF;
  const size = FONT_BASE - (FONT_BASE * reduction) / 100;
  if (size > FONT_BASE) html.style.fontSize = size + 'px';
  else html.style.removeProperty('font-size');
}
adapt();
addEventListener('resize', adapt);

/* ============================ spring engine ============================ */
const REST = { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 };
const active = new Set();

function state(el) {
  return el._spring ??= { v: { ...REST }, to: { ...REST }, vel: { x: 0, y: 0, scale: 0, rotate: 0, opacity: 0 }, k: 170, c: 26, timer: 0, rest: null };
}
function paint(el) {
  const { x, y, scale, rotate, opacity } = el._spring.v;
  const still = x === 0 && y === 0 && scale === 1 && rotate === 0;
  el.style.transform = still ? '' : `translate3d(${x}px,${y}px,0) scale(${scale}) rotate(${rotate}deg)`;
  el.style.opacity = opacity === 1 ? '' : Math.min(1, Math.max(0, opacity));
}
function setNow(el, values) {
  const s = state(el);
  clearTimeout(s.timer);
  active.delete(el);
  for (const p in values) { s.v[p] = s.to[p] = values[p]; s.vel[p] = 0; }
  paint(el);
}
function spring(el, to, [k, c], delay = 0, onRest = null) {
  const s = state(el);
  clearTimeout(s.timer);
  const go = () => {
    Object.assign(s.to, to);
    s.k = k; s.c = c; s.rest = onRest;
    active.add(el);
  };
  if (delay) s.timer = setTimeout(go, delay); else go();
}
function stepSprings(dt) {
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
  for (const el of active) {
    const s = el._spring;
    let moving = false;
    for (const p in REST) {
      let x = s.v[p], v = s.vel[p];
      const t = s.to[p];
      if (x === t && v === 0) continue;
      for (let i = 0; i < n; i++) { v += (-s.k * (x - t) - s.c * v) * h; x += v * h; }
      const eps = p === 'scale' || p === 'opacity' ? 0.0005 : 0.02;
      if (Math.abs(x - t) < eps && Math.abs(v) < eps * 10) { x = t; v = 0; } else moving = true;
      s.v[p] = x; s.vel[p] = v;
    }
    paint(el);
    if (!moving) { active.delete(el); s.rest?.(); }
  }
}

/* ============================ text reveals ============================= */
const HIDDEN = { transform: 'translateY(115%)', opacity: 0 };
const SHOWN = { transform: 'translateY(0)', opacity: 1 };
const hide = (els, from = HIDDEN) => els.forEach(e => Object.assign(e.style, from));
function reveal(els, { delay = 0, stagger = 0, duration, easing = EASE.outExpo, from = HIDDEN }) {
  els.forEach((el, i) => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([from, SHOWN], { duration, delay: delay + i * stagger, easing, fill: 'both' });
  });
}
const lineSpans = el => $$('.line > span', el);
function splitWords(el, clip) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  return words.map((w, i) => {
    if (i) el.append(' ');
    const inner = document.createElement('span');
    inner.textContent = w;
    if (clip) {
      const box = document.createElement('span');
      box.className = 'word';
      box.append(inner);
      el.append(box);
    } else {
      inner.className = 'fade-word';
      el.append(inner);
    }
    return inner;
  });
}

/* ============================== in-view ================================ */
const viewCallbacks = new WeakMap();
const io = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) {
    io.unobserve(e.target);
    viewCallbacks.get(e.target)?.();
  }
}, { threshold: 0.1 });
function onView(el, fn) { viewCallbacks.set(el, fn); io.observe(el); }

/* ========================= Lenis + scroll lock ========================= */
let lenis = null;
const locks = new Set();
function applyLock() {
  if (locks.size) {
    lenis?.stop();
    html.style.position = 'relative'; html.style.overflow = 'hidden'; html.style.height = '100%';
  } else {
    ['position', 'overflow', 'height'].forEach(p => html.style.removeProperty(p));
    lenis?.start();
  }
}
const lock = k => { locks.add(k); applyLock(); };
const unlock = k => { locks.delete(k); applyLock(); };
if (T.smooth && window.Lenis && !reduced) lenis = new window.Lenis({ smoothWheel: true });

function goTo(target) {
  if (lenis) lenis.scrollTo(target, { offset: -2.25 * parseFloat(getComputedStyle(html).fontSize) });
  else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href*="#"]');
  if (!a || a.pathname !== location.pathname || a.host !== location.host || a.hash.length < 2) return;
  const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
  if (!target) return;
  e.preventDefault();
  openOverlay?.close(false);
  if (a.classList.contains('skip')) { target.focus(); return; }
  history.replaceState(null, '', a.hash);
  goTo(target);
});

/* ========================= parallax + rAF loop ========================= */
let plates = [], ghosts = [];
function progress(el) {
  const r = el.getBoundingClientRect(), p = (innerHeight - r.top) / (innerHeight + r.height);
  return r.bottom < -50 || r.top > innerHeight + 50 ? null : Math.min(1, Math.max(0, p));
}
function parallax() {
  if (reduced) return;
  for (const { box, el } of plates) {
    const p = progress(box);
    if (p !== null) el.style.transform = `translate3d(0,${12 * p}%,0)`;
  }
  for (const { box, el, range: [a, b] } of ghosts) {
    const p = progress(box);
    if (p !== null) el.style.transform = `translate3d(${a + (b - a) * p}%,0,0)`;
  }
}
let last = performance.now();
function raf(t) {
  const dt = Math.min(0.25, Math.max(0, (t - last) / 1000));
  last = t;
  lenis?.raf(t);
  stepSprings(dt);
  parallax();
  requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

/* ======================== shared section set-up ======================== */
function initEffects(root) {
  $$('[data-inview]', root).forEach(el => {
    if (reduced) return;
    setNow(el, { opacity: 0, ...JSON.parse(el.dataset.inview) });
    onView(el, () => spring(el, REST, cfg(el.dataset.spring), +(el.dataset.delay || 0)));
  });
  $$('[data-lines]', root).forEach(el => {
    if (reduced) return;
    const spans = lineSpans(el);
    hide(spans);
    onView(el, () => reveal(spans, { stagger: 120, duration: 950 }));
  });
  $$('[data-words]', root).forEach(el => {
    if (reduced) return;
    const from = { transform: 'translateY(18px)', opacity: 0 }, words = splitWords(el, false);
    hide(words, from);
    onView(el, () => reveal(words, { delay: 250, stagger: 28, duration: 700, easing: EASE.outQuart, from }));
  });
  $$('[data-hover]', root).forEach(el => {
    const target = el.querySelector('[data-target]'), to = JSON.parse(el.dataset.hover), c = cfg(el.dataset.hspring);
    const from = Object.fromEntries(Object.keys(to).map(k => [k, REST[k]]));
    if (!target || reduced) return;
    el.addEventListener('pointerenter', () => { if (!isMobile()) spring(target, to, c); });
    el.addEventListener('pointerleave', () => spring(target, from, c));
  });
}

function makeDots(root, count, onPick) {
  if (!root || count < 2) return () => {};
  root.textContent = '';
  const dots = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', `${S.showItem} ${i + 1}`);
    b.append(document.createElement('i'));
    b.addEventListener('click', () => onPick(i));
    root.append(b);
    return b;
  });
  return i => dots.forEach((d, n) => n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
}

/* ================================= hero ================================ */
/* The headline is sized to fill the width. Longer words are scaled down until they fit. */
function fitTitle(title) {
  title.style.setProperty('--title-fit', 1);
  const room = title.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(title.parentElement).paddingLeft);
  const range = document.createRange();
  range.selectNodeContents(title);
  const width = Math.max(title.scrollWidth, range.getBoundingClientRect().width);
  if (width > room + 1) title.style.setProperty('--title-fit', (room / width * 0.995).toFixed(4));
}
const titles = new Set();
const fitAll = () => titles.forEach(t => t.isConnected ? fitTitle(t) : titles.delete(t));
addEventListener('resize', fitAll);
document.fonts?.ready.then(fitAll);

let started = false;
const waiting = [];
const whenStarted = fn => started ? fn() : waiting.push(fn);

function initHero(hero) {
  const title = $('[data-hero-title]', hero), tag = $('[data-tagline]', hero), cta = $('[data-hero-cta]', hero);
  const member = $('[data-hero-member]', hero), group = $('[data-hero-cards]', hero), plate = $('[data-plate]', hero);
  titles.add(title); fitTitle(title);
  plates.push({ box: hero, el: plate });
  const words = reduced ? [] : splitWords(title, true), lines = reduced || !tag ? [] : lineSpans(tag);
  hide(words); hide(lines);
  if (!reduced) {
    if (group) setNow(group, { opacity: 0, y: 28 });
    if (member) setNow(member, { opacity: 0, y: 28 });
    if (cta) setNow(cta, { opacity: 0, y: 20 });
  }

  let autoplay = () => {};
  if (group) {
    const cards = [...$('.stack', group).children];
    const OUT = { opacity: 0, y: 16, scale: 0.96 };
    let idx = 0, timer = 0;
    cards.forEach((c, i) => { if (i) { setNow(c, OUT); c.inert = true; } });
    const show = i => {
      if (i === idx) return;
      cards[idx].inert = true; cards[i].inert = false;
      spring(cards[idx], OUT, [210, 24]);
      spring(cards[i], REST, [210, 24]);
      idx = i; mark(i);
    };
    autoplay = () => {
      clearInterval(timer);
      if (reduced || cards.length < 2) return;
      timer = setInterval(() => {
        if (!group.isConnected) return clearInterval(timer);
        if (!document.hidden && !group.matches(':hover,:focus-within')) show((idx + 1) % cards.length);
      }, COLLECTION_MS);
    };
    const mark = makeDots($('[data-dots]', group), cards.length, i => { show(i); autoplay(); });
    mark(0);
  }
  whenStarted(() => {
    autoplay();
    if (reduced) return;
    reveal(words, { stagger: 140, duration: 1100 });
    reveal(lines, { delay: 350, stagger: 110, duration: 900 });
    if (group) onView(group, () => spring(group, REST, [200, 26], 650));
    if (member) onView(member, () => spring(member, REST, [200, 26], 780));
    if (cta) spring(cta, REST, [200, 26], 520);
  });
}

/* =============================== spotlight ============================== */
function initSpotlight(box) {
  const spots = $$('[data-spot]', box), gw = $$('.gw', box), inner = gw.map(g => $('.clip > span', g));
  gw.forEach(el => ghosts.push({ box, el, range: cfg(el.dataset.px) }));
  if (!reduced) {
    hide(inner);
    gw.forEach((el, i) => onView(el, () => reveal([inner[i]], { duration: 700 })));
  }
  if (!spots.length) return;
  let idx = 0;
  const show = i => {
    i = (i + spots.length) % spots.length;
    if (i === idx) return;
    spots[idx].hidden = true;
    spots[i].hidden = false;
    if (!reduced) { setNow(spots[i], { opacity: 0 }); spots[i].style.transform = ''; spring(spots[i], { opacity: 1 }, [260, 26]); }
    idx = i;
    const words = spots[i].dataset.wordsList.split('|');
    inner.forEach((s, n) => { s.textContent = words[n] || ''; });
    if (!reduced) reveal(inner, { duration: 700 });
    const no = $('[data-spot-no]', box);
    if (no) no.textContent = `#0${i + 1}`;
    mark(i);
  };
  const mark = makeDots($('[data-dots]', box), spots.length, show);
  mark(0);
  $('[data-prev]', box)?.addEventListener('click', () => show(idx - 1));
  $('[data-next]', box)?.addEventListener('click', () => show(idx + 1));
  box.addEventListener('shopify:block:select', e => { const i = spots.indexOf(e.target); if (i >= 0) show(i); });
}

/* ==================== product grid on the front page ==================== */
function initShop(shop) {
  const grid = $('[data-products]', shop), cards = $$('[data-product]', grid), select = $('[data-sort]', shop);
  let type = 'all';
  const apply = () => {
    const sort = select?.value || 'featured', list = cards.map((el, i) => ({ el, i, price: +el.dataset.price }));
    if (sort !== 'featured') list.sort((a, b) => (sort === 'low' ? 1 : -1) * (a.price - b.price) || a.i - b.i);
    let n = 0;
    for (const { el } of list) {
      grid.append(el);
      el.hidden = type !== 'all' && el.dataset.type !== type;
      if (el.hidden) continue;
      io.unobserve(el);
      if (!reduced) { setNow(el, { opacity: 0, y: 24 }); spring(el, REST, [180, 26], Math.min(n, 7) * 50); }
      n++;
    }
    $('[data-shop-status]', shop).textContent = S.showing.replace('[n]', n);
  };
  select?.addEventListener('change', apply);
  shop.addEventListener('click', e => {
    const b = e.target.closest('[data-filter]');
    if (!b || b.dataset.filter === type) return;
    type = b.dataset.filter;
    $$('[data-filter]', shop).forEach(x => x.setAttribute('aria-pressed', x === b));
    apply();
  });
}

/* ============================== product page ============================ */
function initProduct(page) {
  const variants = JSON.parse($('[data-variants]', page).textContent);
  const sets = $$('[data-option]', page), idField = $('[data-variant-id]', page), buys = $$('[data-buy]', page), notify = $('[data-notify]', page);
  const picks = () => sets.map(f => $('input:checked', f)?.value);

  const showMedia = id => {
    if (!id || !$(`[data-media="${id}"]`, page)) return;
    $$('[data-media]', page).forEach(m => {
      m.hidden = m.dataset.media !== String(id);
      if (m.hidden) $$('video', m).forEach(v => v.pause());
    });
    $$('[data-thumb]', page).forEach(t => t.setAttribute('aria-pressed', t.dataset.thumb === String(id)));
  };
  page.addEventListener('click', e => {
    const t = e.target.closest('[data-thumb]');
    if (t) showMedia(t.dataset.thumb);
  });

  function update(fromUser) {
    if (!sets.length) return;
    const now = picks();
    /* a value is crossed out when nothing in stock matches it together with the other choices */
    sets.forEach((f, i) => $$('input', f).forEach(r => {
      const fits = variants.some(v => v.available && v.options[i] === r.value && now.every((p, n) => n === i || p === undefined || v.options[n] === p));
      r.parentElement.classList.toggle('gone', !fits);
    }));
    const complete = now.every(p => p !== undefined);
    const v = complete ? variants.find(x => x.options.every((o, i) => o === now[i])) : null;
    if (idField) { idField.value = v ? v.id : ''; idField.disabled = !v; }
    if (notify) {
      const field = $('[data-notify-variant]', notify);
      if (field) field.value = now.filter(Boolean).join(' / ');
      if (!notify.hasAttribute('data-posted') && !notify.querySelector('[role=alert]')) notify.hidden = complete ? !!v?.available : variants.some(x => x.available);
    }
    if (!complete) return;
    buys.forEach(b => { b.disabled = !v?.available; b.textContent = !v ? S.unavailable : v.available ? S.add : S.soldOut; });
    if (!v) return;
    const price = $('[data-price]', page), bar = $('[data-price-bar]', page);
    if (price) price.innerHTML = v.priceHtml;
    if (bar) bar.innerHTML = v.price;
    if (fromUser) {
      showMedia(v.media);
      if (!window.Shopify?.designMode) history.replaceState(null, '', `${page.dataset.url.split('?')[0]}?variant=${v.id}`);
    }
  }
  $('[data-options]', page)?.addEventListener('change', e => {
    const need = $('[data-need]', e.target.closest('[data-option]'));
    if (need) need.hidden = true;
    update(true);
  });
  update(false);

  /* A size is never chosen for the shopper. Buying without one points to the missing choice. */
  page._missing = () => {
    const f = sets.find(x => !$('input:checked', x));
    if (!f) return false;
    $('[data-need]', f).hidden = false;
    f.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    $('input', f).focus({ preventScroll: true });
    return true;
  };

  const related = $('[data-related]', page);
  if (related) fetch(related.dataset.related).then(r => r.ok ? r.text() : '').then(text => {
    const list = new DOMParser().parseFromString(text, 'text/html').querySelectorAll('li');
    if (!list.length) return;
    $('ul', related).append(...list);
    related.hidden = false;
  }).catch(() => {});
}

/* =============================== overlays ============================== */
const frame = $('#frame');
let openOverlay = null;
const overlays = {};
function makeOverlay(id, from, onOpen) {
  const root = document.getElementById(id);
  if (!root) return;
  const bg = $('[data-bg]', root), panel = $('[data-panel]', root);
  setNow(bg, { opacity: 0 }); setNow(panel, from);
  const o = overlays[id] = {
    root, isOpen: false, opener: null,
    open(opener) {
      if (this.isOpen) return;
      if (openOverlay) { opener = openOverlay.opener; openOverlay.close(false); }
      this.isOpen = true; this.opener = opener; openOverlay = this;
      root.inert = false; root.style.visibility = '';
      frame.inert = true; lock('overlay');
      onOpen?.();
      if (reduced) { setNow(bg, REST); setNow(panel, REST); }
      else { spring(bg, { opacity: 1 }, [240, 30]); spring(panel, REST, [230, 28]); }
      $('[data-focus]', root).focus({ preventScroll: true });
    },
    close(restore = true) {
      if (!this.isOpen) return;
      this.isOpen = false; openOverlay = null;
      root.inert = true; frame.inert = false; unlock('overlay');
      if (reduced) { setNow(bg, { opacity: 0 }); setNow(panel, from); root.style.visibility = 'hidden'; }
      else {
        spring(bg, { opacity: 0 }, [240, 30], 0, () => { if (!this.isOpen) root.style.visibility = 'hidden'; });
        spring(panel, from, [230, 28]);
      }
      if (restore) this.opener?.focus({ preventScroll: true });
    }
  };
  bg.addEventListener('click', () => o.close());
  $$('[data-close]', root).forEach(b => b.addEventListener('click', () => o.close()));
}
/* The page itself is made inert behind the menu, so the menu has to live outside it. */
function initMenu() {
  const tpl = document.getElementById('menu-template');
  if (!tpl) return;
  if (overlays.menu) { overlays.menu.close(false); overlays.menu.root.remove(); }
  document.body.append(tpl.content.cloneNode(true));
  const root = document.getElementById('menu');
  initEffects(root);
  makeOverlay('menu', { opacity: 0, y: -24 }, () => !reduced && $$('[data-menu-link]', root).forEach((l, i) => {
    setNow(l, { opacity: 0, y: 28 }); spring(l, REST, [200, 26], 120 + i * 70);
  }));
}
addEventListener('keydown', e => { if (e.key === 'Escape') openOverlay?.close(); });

/* sticky top bar, shown once the hero (or the header on other pages) is out of view */
let miniWatch = null;
function initMini() {
  miniWatch?.disconnect();
  const mini = document.getElementById('mini'), target = $('.header-wrap.over') ? $('[data-hero]') || $('[data-header]') : $('[data-header]');
  if (!mini || !target) return;
  miniWatch = new IntersectionObserver(([e]) => {
    mini.classList.toggle('on', !e.isIntersecting);
    mini.inert = e.isIntersecting;
  }, { rootMargin: target.matches('[data-hero]') ? '-80px 0px 0px' : '0px' });
  miniWatch.observe(target);
}

/* ================================= cart ================================ */
const bodies = () => $$('[data-cart-body]');
const sectionIds = () => bodies().map(b => b.dataset.section).join(',');

function drawCart(sections) {
  for (const old of bodies()) {
    const text = sections?.[old.dataset.section];
    if (!text) continue;
    const fresh = new DOMParser().parseFromString(text, 'text/html').querySelector('[data-cart-body]');
    if (!fresh) continue;
    old.replaceWith(fresh);
    $$('[data-count]').forEach(e => { e.textContent = fresh.dataset.itemCount; });
    $$('[data-bag]').forEach(e => e.setAttribute('aria-label', fresh.dataset.label));
  }
}
async function cartRequest(url, body) {
  const res = await fetch(`${url}.js`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...body, sections: sectionIds(), sections_url: location.pathname })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(typeof data.description === 'string' ? data.description : data.message || S.error);
  /* a cart change can come back as 200 with the reason in "errors" (for example not enough stock) */
  return data;
}
function say(el, text) {
  if (!el) return;
  el.textContent = text || '';
  el.hidden = !text;
}
const clearCartErrors = () => $$('[data-cart-error]').forEach(e => say(e, ''));

document.addEventListener('submit', async e => {
  const form = e.target.closest('[data-add-form]');
  if (!form) return;
  e.preventDefault();
  const page = form.matches('[data-main-form]') ? form.closest('[data-product-page]') : null;
  if (page?._missing()) return;
  const id = new FormData(form).get('id'), button = $('button[type=submit]', form);
  if (!id || form._busy) return;
  form._busy = true;
  clearCartErrors(); say($('[data-error]', form), '');
  try {
    const data = await cartRequest(T.cartAdd, { items: [{ id: +id, quantity: 1 }] });
    drawCart(data.sections);
    if (form.hasAttribute('data-stay')) {
      const label = button.textContent;
      button.textContent = S.added;
      setTimeout(() => { button.textContent = label; }, 1600);
    } else overlays.cart?.open(e.submitter || button);
  } catch (err) {
    const own = $('[data-error]', form), text = err instanceof TypeError ? S.error : err.message;
    if (own) { say(own, text); own.scrollIntoView({ block: 'nearest' }); }
    else { overlays.cart?.open(button); say($('#cart [data-cart-error]'), text); }
  } finally { form._busy = false; }
});

let changing = false;
async function changeLine(li, quantity, step) {
  if (changing) return;
  changing = true;
  const body = li.closest('[data-cart-body]'), section = body.dataset.section;
  const index = [...li.parentElement.children].indexOf(li);
  body.classList.add('is-busy');
  clearCartErrors();
  let problem = '';
  try {
    const data = await cartRequest(T.cartChange, { id: li.dataset.key, quantity });
    drawCart(data.sections);
    problem = typeof data.errors === 'string' ? data.errors : '';
  } catch (err) { problem = err instanceof TypeError ? S.error : err.message; }
  changing = false;
  const now = bodies().find(b => b.dataset.section === section);
  now.classList.remove('is-busy');
  const box = $('[data-cart-error]', now) || $('[data-cart-error]', now.parentElement);
  say(box, problem);
  const row = $$('.lines > li', now)[index];
  if (problem) $$('input[data-qty]', now).forEach(i => { i.value = i.defaultValue; });
  (row && $(step === null ? 'input[data-qty]' : `[data-step="${step}"]`, row) || $('#cart [data-focus]', openOverlay ? document : now) || $('a,button', now))?.focus({ preventScroll: true });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-step]');
  if (!b) return;
  e.preventDefault();
  const li = b.closest('[data-key]'), q = $('[data-qty]', li), step = +b.dataset.step;
  changeLine(li, step ? Math.max(0, +(q.defaultValue ?? q.textContent) + step) : 0, b.dataset.step);
});
document.addEventListener('change', e => {
  const q = e.target.closest('input[data-qty]');
  if (q) changeLine(q.closest('[data-key]'), Math.max(0, Math.round(+q.value) || 0), null);
  const facets = e.target.closest('[data-facets]');
  if (facets) facets.requestSubmit();
});
/* leave empty price fields out of the address */
document.addEventListener('submit', e => {
  if (e.target.matches('[data-facets]')) $$('input[type=number]', e.target).forEach(i => { if (!i.value) i.disabled = true; });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('input[data-qty]')) { e.preventDefault(); e.target.blur(); }
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-open]');
  if (b && overlays[b.dataset.open] && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
    /* the cart page already shows the cart */
    if (b.dataset.open === 'cart' && $('.cart-page')) return openOverlay?.close();
    e.preventDefault();
    overlays[b.dataset.open].open(b);
  }
  $$('.facet[open]').forEach(d => { if (!d.contains(e.target)) d.open = false; });
});

/* The browser can show an old copy of the page after "back": fetch the cart again. */
addEventListener('pageshow', e => {
  $$('[data-facets] input:disabled[type=number]').forEach(i => { i.disabled = false; });
  if (!e.persisted) return;
  fetch(`${location.pathname}?sections=${sectionIds()}`).then(r => r.json()).then(drawCart).catch(() => {});
});

/* ============================== start-up =============================== */
function init(root) {
  initEffects(root);
  $$('[data-hero]', root).forEach(initHero);
  $$('[data-spotlight]', root).forEach(initSpotlight);
  $$('[data-shop]', root).forEach(initShop);
  $$('[data-product-page]', root).forEach(initProduct);
  if ($('#menu-template', root)) initMenu();
  if ($('#cart', root)) makeOverlay('cart', { x: 640 });
  initMini();
}
init(document);

/* theme editor: sections are replaced while the page stays open */
document.addEventListener('shopify:section:load', e => {
  plates = plates.filter(p => p.box.isConnected);
  ghosts = ghosts.filter(g => g.box.isConnected);
  init(e.target);
});
document.addEventListener('shopify:section:unload', () => { if (openOverlay) openOverlay.close(false); });

function begin() {
  if (started) return;
  started = true;
  waiting.splice(0).forEach(fn => fn());
  const linked = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (linked && frame.contains(linked)) setTimeout(() => goTo(linked), 50);
}

const loader = document.getElementById('loader');
if (!loader) begin();
else {
  try { sessionStorage.setItem('mardoel-start', '1'); } catch {}
  lock('loader');
  const mark = document.getElementById('loader-mark');
  setNow(mark, { opacity: 0, y: 16 });
  spring(mark, REST, [200, 22]);
  document.getElementById('loader-fill').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { delay: 120, duration: MIN_VISIBLE_MS - 120, easing: EASE.inOutCubic, fill: 'both' });
  let leaving = false;
  const leave = () => {
    if (leaving) return;
    leaving = true;
    setTimeout(() => {
      unlock('loader');
      begin();
      if (reduced) return loader.remove();
      loader.animate([{ transform: 'translateY(0%)' }, { transform: 'translateY(-105%)' }], { duration: EXIT_MS, easing: EASE.inOutCubic, fill: 'forwards' });
      setTimeout(() => loader.remove(), EXIT_MS);
    }, reduced ? 200 : MIN_VISIBLE_MS);
  };
  if (document.readyState === 'complete') leave();
  else {
    addEventListener('load', leave, { once: true });
    setTimeout(leave, MAX_VISIBLE_MS);
  }
}
