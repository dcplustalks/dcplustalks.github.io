(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: dark)');
  const key = 'dc-plus-theme';
  function saved() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function apply() {
    const value = saved();
    root.dataset.theme = value === 'light' || value === 'dark' ? value : (preference.matches ? 'dark' : 'light');
  }
  apply();
  preference.addEventListener('change', apply);
  window.addEventListener('storage', apply);
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-button');
    toggle.hidden = false;
    const label = () => {
      const dark = root.dataset.theme === 'dark';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    };
    label();
    new MutationObserver(label).observe(root, {attributes: true, attributeFilter: ['data-theme']});
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem(key, next); } catch { /* The choice applies to this page. */ }
    });
  });
})();
