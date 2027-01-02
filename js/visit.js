{
const box = window.navidBox;

const nav = navigator;
const ua = nav.userAgent;
const touch = nav.maxTouchPoints || 0;
const platform = nav.platform || '';
const hints = nav.userAgentData;
const pick = list => (list.find(([r]) => r.test(ua)) || [, ''])[1];

const kind = (() => {
  const k = pick([
    [/iPhone|iPod/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'Mac'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux'],
  ]);
  if (k === 'Mac' && touch > 1) return 'iPad';
  if (k === 'Linux' && touch > 1 && /arm|aarch/i.test(platform)) return 'Android';
  return k;
})();
const major = +(ua.match(/(?:Chrome|CriOS|Firefox|FxiOS)\/(\d+)/) || [])[1] || 0;
const chromium = /Chrome\/\d/.test(ua);

const fake = () => {
  if (nav.webdriver || /bot|crawl|spider|headless|lighthouse|phantom|slurp/i.test(ua)) return true;
  if (!nav.languages || !nav.languages.length) return true;
  if (major && major < 75) return true;
  if (/^(iPhone|iPad|Android)$/.test(kind) && !touch) return true;
  if (kind === 'iPhone' && !/^iP/.test(platform)) return true;
  if (kind === 'Android' && /^(Win|Mac|iP)/.test(platform)) return true;
  if (kind === 'Windows' && platform && !/^Win/.test(platform)) return true;
  if (kind === 'Mac' && platform && !/^Mac/.test(platform)) return true;
  return false;
};

const browser = () => {
  const list = [
    [/Instagram/, 'Instagram'], [/Telegram/i, 'Telegram'], [/EdgA?\/(\d+)/, 'Edge'], [/OPR\/(\d+)/, 'Opera'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
    [/(?:MiuiBrowser|XiaoMi)\/(?:MiuiBrowser\/)?(\d+)/, 'Mi Browser'], [/HuaweiBrowser\/(\d+)/, 'Huawei Browser'], [/YaBrowser\/(\d+)/, 'Yandex'],
    [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'], [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'], [/Version\/(\d+).*Safari/, 'Safari'],
  ];
  if ('TelegramWebviewProxy' in window) return 'Telegram';
  for (const [r, n] of list) {
    const m = ua.match(r);
    if (m) return m[1] ? `${n} ${m[1]}` : n;
  }
  return '';
};

const detail = async () => {
  let model = (ua.match(/Android [\d.]+; (?:[a-z]{2}[-_][a-zA-Z]{2}; )?([^;)]+?)(?: Build|[;)])/) || [])[1] || '';
  model = model.replace(/^samsung\s+(?=SM-)/i, '');
  if (/^(K|wv|Mobile|Tablet)$/.test(model)) model = '';
  let os = (ua.match(/Android ([\d.]+)/) || ua.match(/OS (\d+[_\d]*) like Mac/) || [])[1] || '';
  try {
    const h = await hints.getHighEntropyValues(['model', 'platformVersion']);
    model = h.model || model;
    if (kind === 'Android' && hints.platform === 'Android') os = h.platformVersion || os;
    if (kind === 'Windows') os = parseInt(h.platformVersion, 10) >= 13 ? '11' : '10';
  } catch {}
  if (kind === 'Android' && !model && /Android 10; K\)/.test(ua) && !hints) os = '';
  const odd = (kind === 'Android' && chromium && hints && !model) || (chromium && major >= 90 && !hints && !/wv\)|Instagram|Telegram/i.test(ua));
  return { model: model.slice(0, 40), os: os.replace(/_/g, '.').split('.').slice(0, 2).join('.'), odd: odd ? 1 : 0 };
};

const get = async url => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 5000);
  try {
    const r = await fetch(url, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { clearTimeout(t); }
};

const num = v => (String(v || '').match(/\d+/) || [''])[0];
const PLACES = {
  w: ['https://ipwho.is/?fields=success,ip,city,region,country,country_code,connection,timezone', j => {
    const c = j.connection || {}, z = j.timezone || {};
    return j.success === false ? null : { ip: j.ip, cc: j.country_code, region: j.region, city: j.city, country: j.country, isp: c.isp || c.org, as: num(c.asn), net: c.type, ipzone: z.id, off: z.offset };
  }],
  q: ['https://api.ipquery.io/?format=json', j => {
    const l = j.location || {}, i = j.isp || {}, r = j.risk || {};
    return { ip: j.ip, cc: l.country_code, region: l.state, city: l.city, country: l.country, isp: i.isp || i.org, as: num(i.asn), ipzone: l.timezone, risk: (r.is_mobile ? 'm' : '') + (r.is_vpn || r.is_proxy || r.is_tor ? 'v' : '') + (r.is_datacenter ? 'd' : '') };
  }],
  i: ['https://api.ipapi.is/', j => ({ ip: j.ip, cc: j.country === 'Iran' ? 'IR' : '', region: j.region, city: j.city, country: j.country, isp: typeof j.company === 'string' ? j.company : '', as: num(j.asn), ipzone: j.timezone })],
  f: ['https://free.freeipapi.com/api/json', j => ({ ip: j.ipAddress, cc: j.countryCode, region: j.regionName, city: j.cityName, country: j.countryName, isp: j.asnOrganization, as: num(j.asn) })],
  s: ['https://api.ip.sb/geoip', j => ({ ip: j.ip, cc: j.country_code, region: j.region, city: j.city, country: j.country, isp: j.isp || j.organization, as: num(j.asn), ipzone: j.timezone })],
};
const short = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
const found = {};
const geo = () => Promise.all([
  ...Object.entries(PLACES).map(async ([k, [url, read]]) => {
    try {
      const j = await get(url), r = j && read(j);
      if (r && r.ip) found[k] = r;
    } catch {}
  }),
  get('https://api.ipify.org?format=json').then(j => { if (j && j.ip) found.z = { ip: j.ip }; }),
]);
const where = () => {
  const o = {}, src = [];
  for (const k of ['w', 'q', 'i', 'f', 's', 'z']) {
    const r = found[k];
    if (!r) continue;
    for (const n of ['ip', 'cc', 'city', 'region', 'country', 'isp', 'as', 'net', 'ipzone', 'risk']) if (!o[n] && r[n]) o[n] = short(r[n], 45);
    if (o.off === undefined && typeof r.off === 'number') o.off = r.off;
    if (k !== 'z') src.push([k, short(r.cc, 2) || short(r.country, 14), short(r.region, 28), short(r.city, 28)]);
  }
  if (src.length) o.src = src;
  return o;
};

const source = () => {
  const tag = (location.search.match(/^\?([a-z]{2,12})=?(?:&|$)/) || [])[1];
  if (tag) return tag;
  try { if (document.referrer) return new URL(document.referrer).hostname; } catch {}
  return /[?&](igsh|igshid)=/.test(location.search) ? 'instagram' : '';
};

const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
const load = () => { try { return JSON.parse(sessionStorage.getItem('navid-visit')); } catch { return null; } };
const save = v => { try { sessionStorage.setItem('navid-visit', JSON.stringify(v)); } catch {} };

const walked = () => {
  let t = 0;
  try {
    t = +sessionStorage.getItem('navid-go') || 0;
    sessionStorage.removeItem('navid-go');
  } catch {}
  const n = performance.getEntriesByType('navigation')[0];
  return Date.now() - t < 120000 || !!n && n.type === 'back_forward';
};

const own = () => {
  try {
    if (location.hash === '#navid') localStorage.setItem('navid-own', '1');
    return !!localStorage.getItem('navid-own');
  } catch { return true; }
};

const person = () => {
  let id = localStorage.getItem('navid-id');
  if (!/^[a-z0-9]{12}$/.test(id || '')) {
    const a = crypto.getRandomValues(new Uint8Array(12));
    id = Array.from(a, x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
    localStorage.setItem('navid-id', id);
  }
  const times = (parseInt(localStorage.getItem('navid-times'), 10) || 0) + 1;
  localStorage.setItem('navid-times', String(times));
  return { id, times };
};

if (!own() && !fake()) {
  const before = load();
  const v = before && walked() ? before : { secs: 0, pages: [], acts: [], time: {}, shots: 0, deep: 0, from: source(), first: page, hand: 0, state: 0 };
  if (v.state === 1) v.state = 0;
  v.time = v.time || {};
  if (v.pages[v.pages.length - 1] !== page && v.pages.length < 12) v.pages.push(page);
  save(v);

  const hello = () => {
    if (!v.me) return;
    const code = v.me.id.slice(0, 4).toUpperCase();
    const text = document.documentElement.lang === 'en' ? `Hi, I am writing from your website. (Visit code: ${code})` : `سلام، از سایتتان پیام می‌دهم. (کد بازدید: ${code})`;
    for (const a of document.querySelectorAll('a[href="https://t.me/imw_naviiid"]')) a.href += '?text=' + encodeURIComponent(text);
  };
  hello();

  let fire = null;
  const send = async () => {
    v.state = 1;
    let me = v.me;
    if (!me) try { me = person(); } catch { me = null; }
    if (!me) { v.state = 3; save(v); return; }
    v.me = me;
    save(v);
    hello();
    let d = {};
    fire = async () => {
      fire = null;
      v.state = 2;
      save(v);
      const c = nav.connection || {};
      const o = {
        ...me, h: 1, kind, model: d.model || '', os: d.os || '', odd: d.odd || 0, app: browser(), page: v.first, ...where(),
        from: v.from,
        site: document.documentElement.lang,
        lang: nav.language,
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        tz: -new Date().getTimezoneOffset(),
        size: `${screen.width}x${screen.height}`,
        dpr: Math.round((devicePixelRatio || 1) * 100) / 100,
        link: c.type || '',
      };
      if (await box.post(o)) return;
      v.boxed = 1;
      save(v);
      box.put(o);
    };
    d = await detail();
    await Promise.race([geo(), new Promise(r => setTimeout(r, 5200))]);
    if (fire) fire();
  };

  const check = () => { if (!v.state && v.hand && v.secs >= 3) send(); };
  const human = e => {
    if (!e.isTrusted || v.hand) return;
    v.hand = 1;
    save(v);
    check();
  };
  for (const n of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'mousemove']) addEventListener(n, human, { passive: true });

  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    v.secs++;
    v.time[page] = (v.time[page] || 0) + 1;
    if (v.secs % 5 === 0) save(v);
    check();
  }, 1000);

  addEventListener('scroll', () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    if (room > 200) v.deep = Math.max(v.deep || 0, Math.min(100, Math.round(scrollY / room * 100)));
  }, { passive: true });
  const act = name => { if (!v.acts.includes(name)) { v.acts.push(name); save(v); } };
  addEventListener('navid-ask', e => act(e.detail));

  let inside = false;
  document.addEventListener('click', e => {
    if (e.isTrusted && e.target.closest && e.target.closest('[data-full],.pv,.nx')) v.shots = Math.min(99, (v.shots || 0) + 1);
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || !e.isTrusted) return;
    if (a.host === location.host) {
      inside = a.pathname !== location.pathname;
      if (inside) try { sessionStorage.setItem('navid-go', String(Date.now())); } catch {}
      return;
    }
    const name = /t\.me/.test(a.host) ? 'telegram' : /instagram/.test(a.host) ? 'instagram' : '';
    if (name) act(name);
  }, true);

  let told = '';
  const leave = gone => {
    if (fire && !inside) {
      if (gone || Object.keys(found).length) fire();
      else setTimeout(() => { if (fire) fire(); }, 1500);
    }
    save(v);
    if (v.state !== 2 || inside) return;
    const mark = v.pages.length + '|' + v.acts.length + '|' + v.shots + '|' + Math.floor(v.secs / 10);
    if (mark === told) return;
    told = mark;
    const o = { t: 'leave', id: v.me.id, pages: v.pages, secs: v.secs, acts: v.acts, time: v.time, shots: v.shots || 0, deep: v.deep || 0 };
    if (v.boxed) box.put(o); else box.post(o);
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(false); });
  addEventListener('pagehide', () => leave(true));
  addEventListener('pageshow', () => { inside = false; });
}
}
