{
const to = 'https://script.google.com/macros/s/AKfycbxzhYu9cERUUldRaeOvg108WBc8U_XPxEi0x_0EK2YhIO6wAyiVPXgXU5mfkdTo3T5H/exec';

const ua = navigator.userAgent;
const pick = list => (list.find(([r]) => r.test(ua)) || [, ''])[1];
const kind = pick([
  [/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X/, 'Mac'], [/CrOS/, 'ChromeOS'], [/Linux/, 'Linux'],
]);
const browser = () => {
  const list = [
    [/Instagram/, 'Instagram'], [/Telegram/i, 'Telegram'], [/EdgA?\/(\d+)/, 'Edge'], [/OPR\/(\d+)/, 'Opera'], [/SamsungBrowser\/(\d+)/, 'Samsung Internet'],
    [/YaBrowser\/(\d+)/, 'Yandex'], [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'], [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'], [/Version\/(\d+).*Safari/, 'Safari'],
  ];
  for (const [r, n] of list) {
    const m = ua.match(r);
    if (m) return m[1] ? `${n} ${m[1]}` : n;
  }
  return '';
};

const detail = async () => {
  let model = (ua.match(/Android [\d.]+; ([^;)]+?)(?: Build|[;)])/) || [])[1] || '';
  if (/^(K|wv)$/.test(model)) model = '';
  let os = (ua.match(/Android ([\d.]+)/) || ua.match(/OS (\d+[_\d]*) like Mac/) || [])[1] || '';
  try {
    const h = await navigator.userAgentData.getHighEntropyValues(['model', 'platformVersion']);
    model = h.model || model;
    if (kind === 'Android') os = h.platformVersion || os;
    if (kind === 'Windows') os = parseInt(h.platformVersion, 10) >= 13 ? '11' : '10';
  } catch {}
  return { model: model.slice(0, 40), os: os.replace(/_/g, '.').split('.').slice(0, 2).join('.') };
};

const get = async (url, ms) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    return r.ok ? await r.json() : null;
  } catch { return null; } finally { clearTimeout(t); }
};

const geo = async () => {
  const j = await get('https://ipwho.is/?fields=success,ip,city,region,country,connection,timezone', 3000);
  if (j && j.success !== false && j.ip) {
    return { ip: j.ip, city: j.city || '', region: j.region || '', country: j.country || '', isp: (j.connection && (j.connection.isp || j.connection.org)) || '', ipzone: (j.timezone && j.timezone.id) || '' };
  }
  const k = await get('https://api.ipify.org?format=json', 3000);
  return k && k.ip ? { ip: k.ip } : {};
};

const from = () => {
  try { return document.referrer ? new URL(document.referrer).hostname : ''; } catch { return ''; }
};

const store = () => {
  try {
    if (location.hash === '#navid') localStorage.setItem('navid-own', '1');
    if (localStorage.getItem('navid-own') || sessionStorage.getItem('navid-seen')) return null;
    sessionStorage.setItem('navid-seen', '1');
    let id = localStorage.getItem('navid-id');
    if (!/^[a-z0-9]{12}$/.test(id || '')) {
      const a = crypto.getRandomValues(new Uint8Array(12));
      id = Array.from(a, x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
      localStorage.setItem('navid-id', id);
    }
    const times = (parseInt(localStorage.getItem('navid-times'), 10) || 0) + 1;
    localStorage.setItem('navid-times', String(times));
    return { id, times };
  } catch { return null; }
};

const send = async () => {
  const me = store();
  if (!me) return;
  const [d, g] = await Promise.all([detail(), geo()]);
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  const body = JSON.stringify({
    ...me, kind, model: d.model, os: d.os, app: browser(), page,
    ip: g.ip, city: g.city, region: g.region, country: g.country, isp: g.isp, ipzone: g.ipzone,
    from: from(),
    site: document.documentElement.lang,
    lang: navigator.language,
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    size: `${screen.width}x${screen.height}`,
    dpr: Math.round((devicePixelRatio || 1) * 100) / 100,
  });
  fetch(to, { method: 'POST', mode: 'no-cors', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer', body }).catch(() => {});
};

if (to.startsWith('https://script.google.com/macros/') && !navigator.webdriver) {
  document.querySelector('#note').hidden = false;
  let left = 3;
  const tick = setInterval(() => {
    if (document.visibilityState === 'visible' && !--left) { clearInterval(tick); send(); }
  }, 1000);
}
}
