{
const store = window.navidBox;
const $ = (s, r = document) => r.querySelector(s);
const box = $('dialog.ask');
const form = $('form', box), done = $('.done', box), fail = $('.fail', box);
const go = $('.go', form), label = $('span', go), fab = $('.fab');
const idle = label.textContent;
const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
const tell = name => dispatchEvent(new CustomEvent('navid-ask', { detail: name }));
let busy = false, opened = 0, lines = '';
const copy = $('.copy-it', fail), copied = $('span', copy);

const show = part => {
  for (const x of [form, done, fail]) x.hidden = x !== part;
  $('.sheet', box).scrollTop = 0;
};
const open = () => {
  if (box.open) return;
  show(form);
  opened = Date.now();
  box.showModal();
  tell('form');
};
document.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', open));
box.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => box.close()));
box.addEventListener('pointerdown', e => { if (e.target === box) box.close(); });
$('.again', box).addEventListener('click', () => show(form));

copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lines); } catch {
    const t = document.createElement('textarea');
    t.value = lines;
    $('.sheet', box).append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  copied.textContent = copied.dataset.ok;
});

const latin = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const reach = raw => {
  const s = latin(raw).trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/^(t\.me|telegram\.me)\//i, '@');
  const n = s.replace(/[\s().-]/g, '');
  if (/^(\+|00)?\d{8,15}$/.test(n)) return n;
  if (/^@?[a-z][\w.]{3,31}$/i.test(s)) return '@' + s.replace(/^@/, '');
  if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(s)) return s;
  return '';
};
const value = n => form.elements[n].value.trim();
const mark = (n, ok) => {
  const f = form.elements[n].closest('.f');
  f.classList.toggle('bad', !ok);
  form.elements[n].setAttribute('aria-invalid', String(!ok));
  return ok;
};
for (const n of ['name', 'contact']) form.elements[n].addEventListener('input', () => mark(n, true));

const person = () => {
  try {
    let id = localStorage.getItem('navid-id');
    if (/^[a-z0-9]{12}$/.test(id || '')) return id;
    const a = crypto.getRandomValues(new Uint8Array(12));
    id = Array.from(a, x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
    localStorage.setItem('navid-id', id);
    return id;
  } catch {
    return Array.from(crypto.getRandomValues(new Uint8Array(12)), x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
  }
};
const seen = () => {
  try { return JSON.parse(sessionStorage.getItem('navid-visit')) || {}; } catch { return {}; }
};
const deliver = async d => {
  let version = '', reached = true;
  try { version = await (await store.call(8000, { mode: 'cors' })).text(); } catch { reached = false; }
  const body = JSON.stringify(d);
  if (/^ok \d/.test(version)) {
    const r = await store.call(30000, { mode: 'cors', method: 'POST', body });
    return (await r.text()).trim() === 'saved';
  }
  await store.call(reached ? 20000 : 8000, { method: 'POST', body });
  return true;
};

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (busy) return;
  const name = value('name'), contact = reach(value('contact')), city = value('city'), text = value('text');
  const ok = [mark('name', name.length > 1), mark('contact', !!contact)];
  if (ok.includes(false)) { form.elements[ok[0] ? 'contact' : 'name'].focus(); return; }
  if (value('site') || Date.now() - opened < 1500) { show(done); return; }
  const pick = $('input[name=want]:checked', form);
  const want = pick ? pick.nextElementSibling.textContent : '';
  const s = seen();
  busy = go.disabled = true;
  label.textContent = go.dataset.wait;
  let sent = false;
  const d = {
    t: 'ask', id: person(), page, name, contact, city, want: pick ? pick.value : '', text, pages: s.pages || [], time: s.time || {},
    site: document.documentElement.lang,
    kind: 'Android', model: `درخواست مشاوره از ${name}`.slice(0, 40), app: contact.slice(0, 30), isp: text.slice(0, 80) || 'بدون توضیح', from: want, zone: text.slice(80, 120),
  };
  try { sent = await deliver(d); } catch {}
  busy = go.disabled = false;
  label.textContent = idle;
  if (sent) {
    store.drop('ask', d.id);
    tell('sent');
    form.reset();
    show(done);
    return;
  }
  store.put(d);
  lines = [name, contact, city, want, text].filter(Boolean).join('\n');
  copied.textContent = copied.dataset.copy;
  $('a', fail).href = 'https://t.me/imw_naviiid?text=' + encodeURIComponent(lines);
  show(fail);
});

fab.hidden = false;
const end = $('#contact');
let near = false;
const place = () => fab.classList.toggle('in', scrollY > 420 && !near);
new IntersectionObserver(([x]) => { near = x.isIntersecting || x.boundingClientRect.top < 0; place(); }).observe(end);
addEventListener('scroll', place, { passive: true });
place();
}
