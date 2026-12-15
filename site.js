// Deepfield — shared shell for inner pages: nav, menu, footer, smooth scroll,
// reveals, counters and lazy visual mounting  +  the INSTRUMENT KIT (see site.css "DEEPFIELD INSTRUMENT KIT"):
//   K0 survey spine + depth dividers   (auto from section[data-node][data-name])
//   K1 module frames                   (.mod[data-id][data-title][data-read][data-status] -> bar built here)
//   K3 spotlight / K7 crosshair / K9 magnetic buttons   (ONE delegated pointermove, rAF-batched)
//   K4 link system                     ([data-link="key key2"] -> .is-linked, 'df:link' event, off-screen pill)
//   K5 boot choreography               (is-in on .mod/.lockup/.depth, [data-scramble] text scramble)
//   K8 tooltips                        ([data-tip="Title — body"])
// Pages call boot() once. Everything is opt-in by markup; nothing here touches pages that don't use it.
import Lenis from 'lenis';
import { VIZ } from './viz.js';

const gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
let LENIS = null;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const ARROW = '<svg viewBox="0 0 16 16"><path d="M4 12 12 4M6 4h6v6"/></svg>';
const LOGO = `<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">
  <circle cx="14" cy="14" r="12.5" fill="none" stroke="currentColor" stroke-width="1" opacity=".35"/>
  <circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" stroke-width="1" opacity=".6"/>
  <circle cx="14" cy="14" r="3.4" fill="none" stroke="currentColor" stroke-width="1"/>
  <circle cx="14" cy="14" r="1.3" fill="#ff5a1f"/></svg>`;
const PAGES = [
  ['technology.html', 'Technology'],
  ['solutions.html', 'Solutions'],
  ['company.html', 'Company'],
  ['contacts.html', 'Contacts'],
];
export const CTA = (label = 'Get early access', cls = '') =>
  `<a class="btn ${cls}" href="access.html"><span>${label}</span><i class="btn__ic">${ARROW}</i></a>`;

function shell() {
  const here = location.pathname.split('/').pop() || 'index.html';
  const links = PAGES.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="nav" id="nav">
    <a class="logo" href="index.html" aria-label="Deepfield home">${LOGO}<span>deepfield</span></a>
    <nav class="nav__pill mono" aria-label="Main">${links}<a class="sim" href="simulator.html">Simulator ↗</a></nav>
    ${CTA('Get early access', 'btn--glass btn--sm')}
    <button class="nav__burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
  </header>
  <div class="menu" id="menu">${PAGES.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}<a href="simulator.html">Simulator ↗</a>${CTA()}</div>`);

  const ftr = document.querySelector('footer.ftr');
  if (ftr) ftr.innerHTML = `
  <div class="wrap">
    <div class="g">
      <div style="--s:5" class="ftr__lead">
        <a class="logo" href="index.html">${LOGO}<span>deepfield</span></a>
        <p class="body" style="margin:22px 0 28px">Acoustic tomography that shows what is under the site before you drill, build or inject.</p>
        ${CTA()}
      </div>
      <div style="--s:2;grid-column:7/span 2"><span class="ftr__h mono">Product</span><ul><li><a href="technology.html">Technology</a></li><li><a href="solutions.html">Solutions</a></li><li><a href="simulator.html">Simulator</a></li></ul></div>
      <div style="--s:2"><span class="ftr__h mono">Company</span><ul><li><a href="company.html">About</a></li><li><a href="company.html#careers">Careers</a></li><li><a href="contacts.html">Contacts</a></li></ul></div>
      <div style="--s:2"><span class="ftr__h mono">Resources</span><ul><li><a href="#">Validation report</a></li><li><a href="#">Press kit</a></li><li><a href="#">Privacy</a></li></ul></div>
    </div>
    <div class="ftr__mark" aria-hidden="true">deepfield</div>
    <div class="ftr__base mono"><span>© 2026 Deepfield Systems</span><span>Acoustic tomography · FWI · Point volumes</span><span>Kyiv · Oslo · Antofagasta</span></div>
  </div>`;

  const burger = document.querySelector('.nav__burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
}

function splitLines() {
  document.querySelectorAll('.split').forEach(el => {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(l => `<span class="ln"><span>${l.trim()}</span></span>`).join('');
  });
}

// ---- K5 text scramble (shared rAF, time-based) ----
const SC = new Set(); let scRaf = 0; const SCCH = '0123456789ABCDEFXZ';
function scramble(el) {
  if (REDUCED || SC.has(el)) return;
  const fin = el.dataset.final ?? (el.dataset.final = el.textContent);
  el.__sc = { fin, t0: performance.now(), dur: 480 + Math.random() * 200 };
  SC.add(el); if (!scRaf) scRaf = requestAnimationFrame(scTick);
}
function scTick(now) {
  scRaf = 0;
  SC.forEach(el => {
    const s = el.__sc, p = Math.min(1, (now - s.t0) / s.dur);
    if (p >= 1) { el.textContent = el.dataset.final; SC.delete(el); return; }
    let out = '';
    for (let i = 0; i < s.fin.length; i++) { const c = s.fin[i], alnum = /[A-Za-z0-9]/.test(c); out += !alnum || i / s.fin.length < p ? c : SCCH[(Math.random() * SCCH.length) | 0]; }
    el.textContent = out;
  });
  if (SC.size) scRaf = requestAnimationFrame(scTick);
}

const REVEAL = '.split, .rv, .mod, .win, .lockup, .depth';
function onIn(el) {
  el.classList.add('is-in');
  if (el.matches('.mod, .win, .lockup, .depth')) el.querySelectorAll('[data-scramble]').forEach(scramble);
}
function reveals() {
  document.querySelectorAll('.mod__id, .lockup__k b, .depth__km b').forEach(e => e.setAttribute('data-scramble', ''));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { onIn(e.target); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  const pending = new Set();
  document.querySelectorAll(REVEAL).forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight) requestAnimationFrame(() => onIn(el));
    else { io.observe(el); pending.add(el); }
  });
  // failsafe: if IntersectionObserver is throttled (background tab, some webviews),
  // sweep pending elements shortly after scrolling stops so content never stays hidden
  let sweepT;
  const sweep = () => pending.forEach(el => {
    if (el.classList.contains('is-in')) { pending.delete(el); return; }
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * .9 && r.bottom > 0) { onIn(el); io.unobserve(el); pending.delete(el); }
  });
  addEventListener('scroll', () => { clearTimeout(sweepT); sweepT = setTimeout(sweep, 250); }, { passive: true });
}

function counters() {
  document.querySelectorAll('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    const fmt = v => v.toFixed(dec);
    if (REDUCED) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => { const o = { v: 0 }; gsap.to(o, { v: to, duration: 2, ease: 'power3.out', onUpdate: () => el.textContent = fmt(o.v) }); },
    });
  });
}

// mount canvas/svg generators lazily; animated ones only tick while visible
function mountViz() {
  const io = new IntersectionObserver(es => es.forEach(e => {
    const inst = e.target.__viz;
    if (!inst) return;
    if (e.isIntersecting) inst.start?.(); else inst.stop?.();
  }), { rootMargin: '200px' });
  document.querySelectorAll('[data-viz]').forEach(el => {
    const fn = VIZ[el.dataset.viz];
    if (!fn) return console.warn('no viz', el.dataset.viz);
    const opts = el.dataset.o ? JSON.parse(el.dataset.o) : {};
    Promise.resolve(fn(el, opts)).then(inst => { el.__viz = inst || {}; io.observe(el); });
  });
}

function smooth() {
  if (REDUCED) return null;
  const lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); }
  }));
  LENIS = lenis;
  return lenis;
}

function navAutoHide() {
  const nav = document.getElementById('nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: s => {
      const y = s.scroll();
      nav.classList.toggle('is-hidden', y > 400 && y > last && !document.body.classList.contains('menu-open'));
      last = y;
    },
  });
}

// fixed depth gauge on the right edge: the page is read as a descent
function depthGauge(maxKm = 5) {
  if (document.body.dataset.gauge === 'off') return;
  document.body.insertAdjacentHTML('beforeend', `
  <div class="gauge" aria-hidden="true"><i class="gauge__line"></i>
    ${[0, 1, 2, 3, 4, 5].map(k => `<i class="gauge__tick" style="top:${k / 5 * 100}%"><b class="mono">${k}</b></i>`).join('')}
    <div class="gauge__m"><i></i><span class="mono">0.00 km</span></div></div>`);
  const m = document.querySelector('.gauge__m'), s = m.querySelector('span'); let idle;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: st => { const p = st.progress; m.style.top = (p * 100) + '%'; s.textContent = (p * maxKm).toFixed(2) + ' km'; m.classList.add('mv'); clearTimeout(idle); idle = setTimeout(() => m.classList.remove('mv'), 1100); } });
}

/* =====================================================================
   KIT
===================================================================== */

// scroll helpers: land on the section's content, not its padding
export function anchorY(el, off = 72) {
  const pt = parseFloat(getComputedStyle(el).paddingTop) || 0;
  return Math.max(0, el.getBoundingClientRect().top + scrollY + (el.matches('[data-node]') ? pt : 0) - off);
}
export function go(el, off) {
  const y = anchorY(el, off);
  if (LENIS) LENIS.scrollTo(y, { duration: 1.5 });
  else scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
}

// ---- K1 module frames: build the bar from data-*, inject the decorative fx layer ----
function mods() {
  document.querySelectorAll('.mod, .win').forEach(m => {
    if (m.querySelector(':scope > .mod__fx')) return;
    const d = m.dataset;
    if (d.id && !m.querySelector(':scope > .mod__bar, :scope > .win__bar')) {
      const bar = mk('div', 'mod__bar mono', '<span class="mod__id"></span><span class="mod__t"></span><span class="mod__r"></span>');
      bar.querySelector('.mod__id').textContent = d.id;
      bar.querySelector('.mod__t').textContent = d.title || '';
      const r = bar.querySelector('.mod__r');
      if (d.read) { const b = mk('b'); b.textContent = d.read; r.append(b); }
      if (d.status) { const st = mk('span', 'mod__st mod__st--' + d.status); st.textContent = d.statusText || ''; r.append(st); }
      m.prepend(bar);
    }
    m.append(mk('i', 'mod__fx', '<b class="fr"></b><b class="rg"></b><b class="sc"></b>'));
    m.querySelector(':scope > .mod__fx').setAttribute('aria-hidden', 'true');
  });
}

// ---- K0 survey spine + K10 depth dividers + progress bar ----
const SP = { nodes: [], max: 1, maxKm: 5, h: 1, idle: 0, y: -1 };
function spine() {
  const secs = [...document.querySelectorAll('[data-node]')];
  SP.maxKm = parseFloat(document.body.dataset.maxkm || 5);
  document.body.append(mk('div', 'pbar', '<i></i>'));
  SP.pbar = document.querySelector('.pbar i');
  if (!secs.length) return;
  document.body.classList.add('has-spine');
  SP.el = mk('nav', 'spine', '<i class="spine__line"></i><i class="spine__fill"></i><div class="spine__head" aria-hidden="true"><i></i><span class="mono">0.00 km</span></div>');
  SP.el.setAttribute('aria-label', 'Page sections');
  SP.fill = SP.el.querySelector('.spine__fill'); SP.head = SP.el.querySelector('.spine__head'); SP.km = SP.head.querySelector('span');
  secs.forEach((sec, i) => {
    const n = { sec };
    n.btn = mk('button', 'spine__node mono', `<i class="spine__dot"></i><span class="spine__idx">${sec.dataset.node}</span><span class="spine__name">${sec.dataset.name || ''}</span>`);
    n.btn.type = 'button'; n.btn.setAttribute('aria-label', `Go to ${sec.dataset.node} ${sec.dataset.name || ''}`);
    n.btn.addEventListener('click', () => go(sec));
    SP.el.append(n.btn);
    if (i > 0 && sec.dataset.depth !== 'off') {
      n.div = mk('div', 'depth', `<div class="depth__in mono"><span class="depth__km"><b>0.00 km</b></span><i class="depth__ln"></i><span class="depth__n">${sec.dataset.node} · ${sec.dataset.name || ''}</span></div>`);
      n.div.setAttribute('aria-hidden', 'true');
      if (sec.dataset.depthGap) n.div.style.setProperty('--dm', sec.dataset.depthGap);
      sec.before(n.div);
    }
    SP.nodes.push(n);
  });
  document.body.append(SP.el);
}
function measure() {
  SP.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  SP.h = SP.el ? SP.el.clientHeight : 1;
  SP.nodes.forEach(n => {
    n.top = n.sec.getBoundingClientRect().top + scrollY;
    n.btn.style.setProperty('--y', clamp(n.top / SP.max, 0, 1) * 100 + '%');
    if (n.div) {
      const km = (clamp((n.div.getBoundingClientRect().top + scrollY) / SP.max, 0, 1) * SP.maxKm).toFixed(2) + ' km', b = n.div.querySelector('.depth__km b');
      b.dataset.final = km; if (!SC.has(b)) b.textContent = km;
    }
  });
  SP.y = -1; progress();
}
function progress() {
  const y = scrollY;
  if (y === SP.y) return; SP.y = y;
  const p = clamp(y / SP.max, 0, 1);
  SP.pbar.style.transform = `scaleX(${p})`;
  if (!SP.el) return;
  SP.fill.style.transform = `scaleY(${p})`;
  SP.head.style.transform = `translateY(${p * SP.h}px)`;
  SP.km.textContent = (p * SP.maxKm).toFixed(2) + ' km';
  const ref = y + innerHeight * .45; let a = 0;
  SP.nodes.forEach((n, i) => { if (n.top <= ref) a = i; n.btn.classList.toggle('is-seen', n.top <= y + innerHeight * .8); });
  SP.nodes.forEach((n, i) => n.btn.classList.toggle('is-active', i === a));
  if (a !== SP.a) { SP.a = a; SP.el.classList.add('pop'); clearTimeout(SP.popT); SP.popT = setTimeout(() => SP.el.classList.remove('pop'), 1900); }
  SP.el.classList.add('mv'); clearTimeout(SP.idle); SP.idle = setTimeout(() => SP.el.classList.remove('mv'), 1300);
}

// ---- K4 link system ----
function links() {
  const pill = mk('button', 'lkpill mono'); pill.type = 'button'; pill.tabIndex = -1; pill.setAttribute('aria-hidden', 'true');
  document.body.append(pill);
  let act = null, off = 0;
  const inView = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.bottom > 60 && r.top < innerHeight - 60; };
  const fire = (e, on, act) => e.dispatchEvent(new CustomEvent('df:link', { detail: { on, keys: act.keys, src: act.src } }));
  function deactivate() {
    if (!act) return;
    act.els.forEach(e => { e.classList.remove('is-linked'); fire(e, false, act); });
    act.src.classList.remove('is-src'); pill.classList.remove('on'); act = null;
  }
  const later = () => { clearTimeout(off); off = setTimeout(deactivate, pill.classList.contains('on') ? 800 : 70); };
  function activate(src, at) {
    clearTimeout(off);
    if (act && act.src === src) return;
    deactivate();
    const keys = src.dataset.link.split(/\s+/).filter(Boolean), els = new Set();
    keys.forEach(k => document.querySelectorAll(`[data-link~="${k}"]`).forEach(e => els.add(e)));
    act = { src, keys, els };
    src.classList.add('is-src'); els.forEach(e => { e.classList.add('is-linked'); fire(e, true, act); });
    const others = [...els].filter(e => e !== src && !e.contains(src) && !src.contains(e));
    if (!others.length || others.some(inView)) return;
    const mid = innerHeight / 2, d = e => Math.abs(e.getBoundingClientRect().top - mid);
    const t = others.sort((a, b) => d(a) - d(b))[0]; act.target = t;
    const up = t.getBoundingClientRect().top < 0, name = t.dataset.linkLabel || t.closest('[data-node]')?.dataset.name || 'section';
    pill.innerHTML = `<b>${up ? '↑' : '↓'}</b> linked: ${name.replace(/[<>&]/g, '')}`;
    pill.classList.add('on');
    const w = pill.offsetWidth, sr = src.getBoundingClientRect();
    const ok = at && isFinite(at.x) && isFinite(at.y), x = ok ? at.x + 16 : sr.left, y = ok ? at.y + 20 : sr.bottom + 10;
    pill.style.transform = `translate(${clamp(x, 8, innerWidth - w - 8)}px,${clamp(y, 8, innerHeight - 40)}px)`;
  }
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch') return;
    if (pill.contains(e.target)) { clearTimeout(off); return; }
    const s = e.target.closest?.('[data-link]');
    if (s) activate(s, { x: e.clientX, y: e.clientY }); else if (act) later();
  });
  document.addEventListener('focusin', e => { const s = e.target.closest?.('[data-link]'); if (s) activate(s); else if (act) later(); });
  document.addEventListener('focusout', e => { if (act && !act.src.contains(e.relatedTarget)) later(); });
  pill.addEventListener('pointerleave', later);
  pill.addEventListener('click', () => { const t = act?.target; deactivate(); if (t) go(t, 120); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') deactivate();
    else if (e.key === 'Enter' && act?.target && e.target === act.src && !e.target.matches('a, button, input, summary, [role="button"]')) { const t = act.target; deactivate(); go(t, 120); }
  });
  addEventListener('scroll', () => { if (pill.classList.contains('on') && act && !act.src.matches(':hover, :focus-within')) deactivate(); }, { passive: true });
}

// ---- K8 tooltips ----
let tipHide = () => {};
function tips() {
  const tip = mk('div', 'tip'); tip.id = 'df-tip'; tip.setAttribute('role', 'tooltip'); document.body.append(tip);
  document.querySelectorAll('[data-tip]').forEach(el => { if (!el.matches('a, button, input, [tabindex]')) el.tabIndex = 0; });
  let cur = null;
  const hide = tipHide = () => { if (cur) cur.removeAttribute('aria-describedby'); cur = null; tip.classList.remove('on'); };
  function show(el) {
    if (cur === el) return; hide(); cur = el;
    const parts = el.dataset.tip.split(/\s+[—–]\s+/), title = parts.shift(), body = parts.join(' — ');
    tip.textContent = ''; const b = mk('b', 'mono'); b.textContent = title; tip.append(b);
    if (body) { const p = mk('p'); p.textContent = body; tip.append(p); }
    el.setAttribute('aria-describedby', 'df-tip'); tip.classList.add('on');
    const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    let y = r.top - h - 12; if (y < 8) y = r.bottom + 12;
    tip.style.transform = `translate(${clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8)}px,${y}px)`;
  }
  document.addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const t = e.target.closest?.('[data-tip]'); t ? show(t) : hide(); });
  document.addEventListener('focusin', e => { const t = e.target.closest?.('[data-tip]'); t ? show(t) : hide(); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', e => { const t = e.target.closest?.('[data-tip]'); if (t && matchMedia('(hover: none)').matches) show(t); else if (!t) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
}

// ---- K3 spotlight + K7 crosshair + K9 magnetic: ONE delegated pointer listener, one rAF ----
function pointerKit() {
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  if (!fine.matches) return;
  const xh = mk('div', 'xh', '<i class="xh__h"></i><i class="xh__v"></i><b class="xh__c"></b><b class="xh__l mono"></b>');
  xh.setAttribute('aria-hidden', 'true'); document.body.append(xh);
  const [H, V, Cc, L] = [...xh.children];
  let PX = -1, PY = -1, q = false, magEl = null, xw = 0, xhh = 0, lw = 0, lt = '';
  const queue = () => { if (!q) { q = true; requestAnimationFrame(frame); } };
  document.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; PX = e.clientX; PY = e.clientY; queue(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { PX = -1; queue(); });
  addEventListener('scroll', () => { if (PX >= 0 && (xh.classList.contains('on') || magEl)) queue(); }, { passive: true });
  const setMag = (el, x, y) => { el.style.setProperty('--tx', x + 'px'); el.style.setProperty('--ty', y + 'px'); el.__t = [x, y]; };
  function frame() {
    q = false;
    const el = PX >= 0 ? document.elementFromPoint(PX, PY) : null;
    // K3 spotlight
    for (const host of new Set([el?.closest('.mod, .win'), el?.closest('[data-spot]')])) {
      if (!host) continue; const r = host.getBoundingClientRect();
      host.style.setProperty('--mx', (PX - r.left).toFixed(0) + 'px'); host.style.setProperty('--my', (PY - r.top).toFixed(0) + 'px');
    }
    // K7 crosshair
    const v = el?.closest('[data-viz]');
    if (v && v.dataset.xhair !== 'off' && (v.closest('.mod, .win') || v.dataset.xhair)) {
      const r = v.getBoundingClientRect(), d = v.dataset, pad = (d.pad || '0,0,0,0').split(',').map(Number);
      const xr = (d.xr || '0,100').split(',').map(Number), yr = (d.yr || '0,100').split(',').map(Number);
      const pw = r.width - pad[0] - pad[2], ph = r.height - pad[1] - pad[3];
      const fx = clamp((PX - r.left - pad[0]) / pw, 0, 1), fy = clamp((PY - r.top - pad[1]) / ph, 0, 1);
      const vx = 'xlog' in d ? xr[0] * Math.pow(xr[1] / xr[0], fx) : xr[0] + (xr[1] - xr[0]) * fx, vy = yr[0] + (yr[1] - yr[0]) * fy;
      const txt = (d.xh || 'X {x}% · Y {y}%').replace('{x}', vx.toFixed(Math.abs(vx) >= 100 ? 0 : 1)).replace('{y}', vy.toFixed(Math.abs(vy) >= 100 ? 0 : 1));
      if (txt !== lt) { L.textContent = lt = txt; lw = L.offsetWidth; }
      if (r.width !== xw || r.height !== xhh) { xh.style.width = r.width + 'px'; xh.style.height = r.height + 'px'; xw = r.width; xhh = r.height; }
      const x = PX - r.left, y = PY - r.top;
      xh.style.transform = `translate(${r.left}px,${r.top}px)`;
      H.style.transform = `translateY(${y}px)`; V.style.transform = `translateX(${x}px)`; Cc.style.transform = `translate(${x}px,${y}px)`;
      L.style.transform = `translate(${x + 16 + lw > r.width ? x - 16 - lw : x + 16}px,${y + 26 > r.height ? y - 28 : y + 14}px)`;
      xh.classList.add('on');
    } else xh.classList.remove('on');
    // K9 magnetic
    const b = el?.closest('.btn, [data-mag]');
    if (b !== magEl) { if (magEl) { setMag(magEl, 0, 0); magEl.classList.remove('is-mag'); } magEl = b && !b.hasAttribute('disabled') ? b : null; if (magEl) magEl.classList.add('is-mag'); }
    if (magEl && !REDUCED) {
      const r = magEl.getBoundingClientRect(), t = magEl.__t || [0, 0];
      setMag(magEl, clamp((PX - (r.left + r.width / 2 - t[0])) * .16, -6, 6), clamp((PY - (r.top + r.height / 2 - t[1])) * .16, -6, 6));
    }
  }
}

export function boot() {
  shell();
  mods();
  spine();
  if (!document.body.classList.contains('has-spine')) depthGauge();
  splitLines();
  const lenis = smooth();
  reveals();
  counters();
  mountViz();
  navAutoHide();
  links(); tips(); pointerKit();
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: () => { progress(); tipHide(); } });
  ScrollTrigger.addEventListener('refresh', measure);
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  measure();
  window.addEventListener('load', () => { ScrollTrigger.refresh(); measure(); });
  return { gsap, ScrollTrigger, lenis, REDUCED, go, scramble };
}
