{
  const root = document.documentElement;
  if (self !== top) {
    root.hidden = true;
    try { top.location = location.href; } catch {}
  }
  root.classList.add('js');
  try {
    const saved = localStorage.getItem('navid-theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  } catch {}
}
