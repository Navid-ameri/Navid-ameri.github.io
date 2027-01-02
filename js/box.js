{
const to = 'https://script.google.com/macros/s/AKfycbxzhYu9cERUUldRaeOvg108WBc8U_XPxEi0x_0EK2YhIO6wAyiVPXgXU5mfkdTo3T5H/exec';
const KEY = 'navid-box';
const DAY = 86400000;
const plain = { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer' };

const read = () => {
  try {
    const a = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(a) ? a.filter(x => x && x.d && Date.now() - x.at < 14 * DAY) : [];
  } catch { return []; }
};
const write = a => {
  try { a.length ? localStorage.setItem(KEY, JSON.stringify(a.slice(-10))) : localStorage.removeItem(KEY); } catch {}
};
const same = (x, t, id) => (x.d.t || '') === (t || '') && x.d.id === id;

const call = async (ms, options) => {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(to, { ...plain, ...options, signal: c.signal }); } finally { clearTimeout(t); }
};
const post = async d => {
  try { await call(25000, { method: 'POST', keepalive: true, body: JSON.stringify(d) }); return true; } catch { return false; }
};
const drop = (t, id) => write(read().filter(x => !same(x, t, id)));
const put = d => write([...read().filter(x => !same(x, d.t, d.id) || (!d.t && Date.now() - x.at > DAY / 48)), { at: Date.now(), d }]);

let busy = false;
const empty = async () => {
  if (busy) return;
  busy = true;
  try {
    for (let n = 0; n < 10; n++) {
      const x = read()[0];
      if (!x || !await post({ ...x.d, late: Math.round((Date.now() - x.at) / 60000) })) break;
      write(read().filter(y => y.at !== x.at || !same(y, x.d.t, x.d.id)));
    }
  } finally { busy = false; }
};
const flush = () => {
  if (!read().length || navigator.onLine === false) return;
  if (navigator.locks) navigator.locks.request(KEY, { ifAvailable: true }, lock => lock && empty()).catch(() => {});
  else empty();
};
setTimeout(flush, 4000);
setInterval(() => { if (document.visibilityState === 'visible') flush(); }, 45000);
addEventListener('online', () => setTimeout(flush, 1500));

window.navidBox = Object.freeze({ call, post, put, drop });
}
