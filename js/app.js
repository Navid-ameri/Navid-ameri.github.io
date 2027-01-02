{
const root = document.documentElement;
const fa = root.lang === 'fa';
const rtl = root.dir === 'rtl';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

$('#theme').addEventListener('click', () => {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  try { localStorage.setItem('navid-theme', next); } catch {}
});

const nav = $('.nav');
const menu = $('#menu');
const shut = () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
};
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
nav.addEventListener('click', shut);
document.addEventListener('click', e => { if (!e.target.closest('.top')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });

const bar = $('.top');
const onScroll = () => bar.classList.toggle('on', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const links = $$('.nav a[data-s]');
if (links.length) {
  const seen = new Set();
  let picked = '';
  const mark = () => {
    const id = seen.has(picked) ? picked : links.map(a => a.dataset.s).find(s => seen.has(s));
    if (id) links.forEach(a => a.classList.toggle('on', a.dataset.s === id));
  };
  const spy = new IntersectionObserver(list => {
    list.forEach(e => (e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id)));
    mark();
  }, { rootMargin: '-40% 0px -55%' });
  nav.addEventListener('click', e => { picked = e.target.dataset.s || ''; mark(); });
  links.forEach(a => { const s = document.getElementById(a.dataset.s); if (s) spy.observe(s); });
}

const digits = n => (fa ? String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) : String(n));
const count = el => {
  if (calm) return;
  const to = +el.dataset.n;
  const start = performance.now();
  const tick = now => {
    const k = Math.min(1, (now - start) / 1100);
    el.textContent = digits(Math.round(to * (1 - (1 - k) ** 3)));
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const show = new IntersectionObserver(list => list.forEach(e => {
  if (!e.isIntersecting) return;
  show.unobserve(e.target);
  e.target.classList.add('in', 'go');
  $$('[data-n]', e.target).forEach(count);
}), { threshold: .15 });
$$('.rv,.sign').forEach(el => show.observe(el));

const fx = $('.fx');
if (fx && !calm) {
  const tiles = $('.tiles', fx);
  let x = 0, y = 0, due = 0, live = true;
  const paint = () => {
    due = 0;
    tiles.style.setProperty('--px', x.toFixed(3));
    tiles.style.setProperty('--py', y.toFixed(3));
    tiles.style.setProperty('--sy', Math.min(1, scrollY / 700).toFixed(3));
  };
  const ask = () => { if (live && !due) due = requestAnimationFrame(paint); };
  new IntersectionObserver(([e]) => {
    live = e.isIntersecting;
    fx.classList.toggle('off', !live);
  }).observe(fx);
  addEventListener('scroll', ask, { passive: true });
  if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
    x = e.clientX / innerWidth * 2 - 1;
    y = e.clientY / innerHeight * 2 - 1;
    ask();
  }, { passive: true });
}

const more = $('#more');
if (more) more.addEventListener('click', () => {
  const open = $('.more').classList.toggle('open');
  more.setAttribute('aria-expanded', String(open));
  $('span', more).textContent = open ? more.dataset.open : more.dataset.shut;
});

const screen = $('.screen');
if (screen) {
  const scene = $('.scene');
  const corners = JSON.parse(screen.dataset.c);
  const W = 640, H = 400;
  const solve = (A, b) => {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]];
      [b[i], b[p]] = [b[p], b[i]];
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = A[r][i] / A[i][i];
        for (let c = i; c < n; c++) A[r][c] -= f * A[i][c];
        b[r] -= f * b[i];
      }
    }
    return b.map((v, i) => v / A[i][i]);
  };
  const fit = () => {
    const w = scene.clientWidth, h = scene.clientHeight;
    const from = [[0, H], [W, H], [W, 0], [0, 0]];
    const A = [], b = [];
    corners.forEach(([px, py], i) => {
      const [x, y] = from[i], X = px * w, Y = py * h;
      A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); b.push(X);
      A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); b.push(Y);
    });
    const m = solve(A, b);
    screen.style.transform = `matrix3d(${[m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1]})`;
    screen.style.visibility = 'visible';
  };
  new ResizeObserver(fit).observe(scene);

  const code = [
    ['k', 'from'], ' dreams ', ['k', 'import'], ' idea\n\n',
    ['k', 'class'], ' ', ['f', 'Navid'], '(Developer):\n    first_code = ', ['g', '"Python"'],
    '\n    since      = ', ['o', '2023'],
    '\n    stack = [', ['g', '"HTML"'], ', ', ['g', '"CSS"'], ', ', ['g', '"Django"'],
    ',\n             ', ['g', '"JavaScript"'], ', ', ['g', '"AI"'], ']\n\n    ',
    ['k', 'def'], ' ', ['f', 'build'], '(self, your_idea):\n        plan = self.design(your_idea)\n        ',
    ['k', 'while not'], ' plan.perfect():\n            plan = self.customize(plan)\n        ',
    ['k', 'return'], ' Product(plan)\n\nproduct = ', ['f', 'Navid'], '().build(', ['g', '"your idea"'], ')\nproduct.launch()'
  ];
  const flat = code.flatMap(p => (typeof p === 'string' ? [...p].map(c => ['', c]) : [...p[1]].map(c => [p[0], c])));
  const pre = $('pre', screen);
  const draw = n => {
    const out = document.createDocumentFragment();
    let line = 1, run = '', cls = '';
    const put = (text, name) => {
      if (!text) return;
      if (!name) { out.append(text); return; }
      const s = document.createElement('span');
      s.className = name;
      s.textContent = text;
      out.append(s);
    };
    const flush = () => { put(run, cls); run = ''; };
    const number = () => { put(String(line++).padStart(2), 'n'); out.append('  '); };
    number();
    for (let i = 0; i < n; i++) {
      const [k, c] = flat[i];
      if (c === '\n') { flush(); out.append('\n'); number(); continue; }
      if (k !== cls) { flush(); cls = k; }
      run += c;
    }
    flush();
    const caret = document.createElement('span');
    caret.className = 'caret';
    out.append(caret);
    pre.replaceChildren(out);
  };
  let n = calm ? flat.length : 0, timer = 0, seen = true;
  const step = () => {
    if (!seen) { timer = 0; return; }
    draw(n);
    if (calm) return;
    if (n >= flat.length) { timer = setTimeout(() => { n = 0; step(); }, 9000); return; }
    n = Math.min(flat.length, n + 1 + (flat[n][1] === ' ' ? 3 : 0));
    timer = setTimeout(step, flat[n - 1][1] === '\n' ? 190 : 34 + Math.random() * 46);
  };
  new IntersectionObserver(list => { seen = list[0].isIntersecting; if (seen && !timer) step(); }).observe(scene);
}

const stage = $('#stage');
if (stage) $('.kinds').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  $$('.kinds button').forEach(x => x.setAttribute('aria-selected', String(x === b)));
  const img = $('img', stage), shot = $('.shot', stage), src = b.dataset.fullSrc;
  img.srcset = `${src.replace('.webp', '-s.webp')} 960w, ${src} 1920w`;
  img.src = src;
  img.alt = shot.dataset.cap = $('p', stage).textContent = b.dataset.t;
  shot.dataset.full = src;
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' });
});

const box = $('dialog.view');
if (box) {
  const all = $$('[data-full]');
  const img = $('img', box), cap = $('p', box);
  let at = 0, x0 = 0;
  const go = i => {
    at = (i + all.length) % all.length;
    img.src = all[at].dataset.full;
    img.alt = cap.textContent = all[at].dataset.cap;
  };
  all.forEach((b, i) => b.addEventListener('click', () => { go(i); box.showModal(); }));
  $('.x', box).addEventListener('click', () => box.close());
  $('.pv', box).addEventListener('click', () => go(at - 1));
  $('.nx', box).addEventListener('click', () => go(at + 1));
  box.addEventListener('click', e => { if (e.target.classList.contains('in')) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') go(at + (rtl ? 1 : -1));
    if (e.key === 'ArrowRight') go(at + (rtl ? -1 : 1));
  });
  img.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  img.addEventListener('touchend', e => {
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 45) go(at + ((d > 0) === rtl ? 1 : -1));
  });
}

const here = document.currentScript && document.currentScript.src;
if ('serviceWorker' in navigator && isSecureContext && here && /^http/.test(location.protocol)) {
  const path = new URL('../sw.js', here).pathname;
  const worker = window.trustedTypes ? trustedTypes.createPolicy('navid', { createScriptURL: () => path }).createScriptURL('') : path;
  addEventListener('load', () => navigator.serviceWorker.register(worker).catch(() => {}));
  setTimeout(() => {
    const c = navigator.connection || {}, w = navigator.serviceWorker.controller;
    if (w && !c.saveData && (/^(wifi|ethernet)$/.test(c.type) || (!c.type && !navigator.maxTouchPoints))) w.postMessage('fill');
  }, 12000);
}
}
