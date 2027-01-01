{
const to = 'https://script.google.com/macros/s/AKfycbxzhYu9cERUUldRaeOvg108WBc8U_XPxEi0x_0EK2YhIO6wAyiVPXgXU5mfkdTo3T5H/exec';
const GAP = 30 * 60 * 1000;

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

const geo = async () => {
  const spare = get('https://api.ipify.org?format=json');
  const j = await get('https://ipwho.is/?fields=success,ip,city,region,country,country_code,connection,timezone');
  if (j && j.success !== false && j.ip) {
    const c = j.connection || {}, z = j.timezone || {};
    return { ip: j.ip, city: j.city, region: j.region, country: j.country, cc: j.country_code, isp: c.isp || c.org, net: c.type, ipzone: z.id, off: z.offset };
  }
  const k = await spare;
  return k && k.ip ? { ip: k.ip } : {};
};

const source = () => {
  const tag = (location.search.match(/^\?([a-z]{2,12})$/) || [])[1];
  if (tag) return tag;
  try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch { return ''; }
};

const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
const load = () => { try { return JSON.parse(sessionStorage.getItem('navid-visit')); } catch { return null; } };
const save = v => { try { sessionStorage.setItem('navid-visit', JSON.stringify(v)); } catch {} };
const post = o => fetch(to, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer', body: JSON.stringify(o) }).catch(() => {});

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
  const last = +localStorage.getItem('navid-last') || 0;
  localStorage.setItem('navid-last', String(Date.now()));
  if (Date.now() - last < GAP) return null;
  const times = (parseInt(localStorage.getItem('navid-times'), 10) || 0) + 1;
  localStorage.setItem('navid-times', String(times));
  return { id, times };
};

if (!own() && !fake()) {
  const v = load() || { secs: 0, pages: [], acts: [], time: {}, shots: 0, deep: 0, from: source(), first: page, hand: 0, state: 0 };
  if (v.state === 1) v.state = 0;
  v.time = v.time || {};
  if (v.pages[v.pages.length - 1] !== page && v.pages.length < 12) v.pages.push(page);
  save(v);

  const send = async () => {
    v.state = 1;
    let me = v.me;
    if (!me) try { me = person(); } catch { me = null; }
    if (!me) { v.state = 3; save(v); return; }
    v.me = me;
    save(v);
    const [d, g] = await Promise.all([detail(), geo()]);
    const c = nav.connection || {};
    v.state = 2;
    save(v);
    post({
      ...me, h: 1, kind, model: d.model, os: d.os, odd: d.odd, app: browser(), page: v.first, ...g,
      from: v.from,
      site: document.documentElement.lang,
      lang: nav.language,
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      tz: -new Date().getTimezoneOffset(),
      size: `${screen.width}x${screen.height}`,
      dpr: Math.round((devicePixelRatio || 1) * 100) / 100,
      link: c.type || '', speed: c.effectiveType || '', mem: nav.deviceMemory || 0,
      dark: matchMedia('(prefers-color-scheme:dark)').matches ? 1 : 0,
    });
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
    if (a.host === location.host) { inside = a.pathname !== location.pathname; return; }
    const name = /t\.me/.test(a.host) ? 'telegram' : /instagram/.test(a.host) ? 'instagram' : '';
    if (name) act(name);
  }, true);

  let told = '';
  const leave = () => {
    save(v);
    if (v.state !== 2 || inside) return;
    const mark = v.pages.length + '|' + v.acts.length + '|' + v.shots + '|' + Math.floor(v.secs / 10);
    if (mark === told) return;
    told = mark;
    post({ t: 'leave', id: v.me.id, pages: v.pages, secs: v.secs, acts: v.acts, time: v.time, shots: v.shots || 0, deep: v.deep || 0 });
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
  addEventListener('pagehide', leave);
  addEventListener('pageshow', () => { inside = false; });
}
}
