const NAME = 'navid-a1919463f1';
const CORE = ["./", "index.html", "desk.html", "sites.html", "shop.html", "attendance.html", "projects.html", "en/", "en/index.html", "en/desk.html", "en/sites.html", "en/shop.html", "en/attendance.html", "en/projects.html", "css/style.css?v=9abc1c537d", "js/theme.js?v=9abc1c537d", "js/app.js?v=9abc1c537d", "js/box.js?v=9abc1c537d", "js/visit.js?v=9abc1c537d", "js/ask.js?v=9abc1c537d", "fonts/poppins-400.woff2", "fonts/poppins-600.woff2", "fonts/shabnam-300.woff2", "fonts/shabnam-400.woff2", "fonts/shabnam-500.woff2", "fonts/shabnam-700.woff2", "img/icon.svg"];
const REST = ["img/bg.webp", "img/bg2.webp", "img/c-att.webp", "img/c-desk.webp", "img/c-self.webp", "img/c-shop.webp", "img/c-sites.webp", "img/h-att.webp", "img/h-desk.webp", "img/h-shop.webp", "img/h-sites.webp", "img/hero.webp", "img/pod.webp", "img/shots/a-dash-s.webp", "img/shots/a-design2-s.webp", "img/shots/a-features-s.webp", "img/shots/a-kit-s.webp", "img/shots/a-order-s.webp", "img/shots/a-orders-s.webp", "img/shots/a-products-s.webp", "img/shots/blog-home-s.webp", "img/shots/d-accdoc-s.webp", "img/shots/d-analysis-s.webp", "img/shots/d-cheques-s.webp", "img/shots/d-daily-s.webp", "img/shots/d-labels-s.webp", "img/shots/d-print-s.webp", "img/shots/d-prodrep-s.webp", "img/shots/d-products-s.webp", "img/shots/d-profit-s.webp", "img/shots/d-purchase-s.webp", "img/shots/d-sale-s.webp", "img/shots/d-stock-s.webp", "img/shots/d-trial-s.webp", "img/shots/electronics-home-s.webp", "img/shots/electronics-list-s.webp", "img/shots/fabric-home-s.webp", "img/shots/fashion-home-s.webp", "img/shots/fashion-product-s.webp", "img/shots/g-cart-s.webp", "img/shots/g-cat-s.webp", "img/shots/g-checkout-s.webp", "img/shots/g-home-s.webp", "img/shots/g-home2-s.webp", "img/shots/g-orders-s.webp", "img/shots/g-product-s.webp", "img/shots/g-product2-s.webp", "img/shots/home-home-s.webp", "img/shots/hz-attendance-s.webp", "img/shots/hz-cards-s.webp", "img/shots/hz-dashboard-s.webp", "img/shots/hz-employees-s.webp", "img/shots/hz-payroll-s.webp", "img/shots/hz-payslip-s.webp", "img/shots/hz-punches-s.webp", "img/shots/hz-reports-s.webp", "img/shots/hz-roster-s.webp", "img/shots/hz-set1-s.webp", "img/shots/services-home-s.webp", "img/tech/css.svg", "img/tech/django.svg", "img/tech/html.svg", "img/tech/js.svg", "img/tech/python.svg"];
const home = new URL('./', self.location).href;

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(NAME);
    await c.addAll(CORE.map(u => new Request(new URL(u, home), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('navid-') && k !== NAME) await caches.delete(k);
    await self.clients.claim();
  })());
});

const fresh = async (request, ms) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    return await fetch(request.url, { signal: c.signal, credentials: 'same-origin', cache: 'no-cache' });
  } finally { clearTimeout(t); }
};

const paper = async request => {
  const c = await caches.open(NAME);
  const old = await c.match(request, { ignoreSearch: true });
  try {
    const r = await fresh(request, old ? 6000 : 30000);
    if (r.redirected) return Response.redirect(r.url);
    if (r.ok) c.put(request.url.split(/[?#]/)[0], r.clone()).catch(() => {});
    if (r.ok || !old) return r;
  } catch {}
  return old || await c.match(new URL('index.html', home).href) || Response.error();
};

const thing = async request => {
  const c = await caches.open(NAME);
  const old = await c.match(request);
  if (old) return old;
  const r = await fetch(request);
  if (r.ok && r.status === 200) c.put(request, r.clone()).catch(() => {});
  return r;
};

self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(home) || q.headers.has('range')) return;
  e.respondWith(q.mode === 'navigate' ? paper(q) : thing(q));
});

let filling = false;
self.addEventListener('message', e => {
  if (e.data !== 'fill' || filling) return;
  filling = true;
  e.waitUntil((async () => {
    const c = await caches.open(NAME);
    for (const u of REST) {
      const url = new URL(u, home).href;
      try { if (!await c.match(url)) await c.add(url); } catch { break; }
    }
    filling = false;
  })());
});
