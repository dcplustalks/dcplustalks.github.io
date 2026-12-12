(() => {
  const button = document.getElementById('menu-button');
  const nav = document.getElementById('primary-nav');
  const mobile = window.matchMedia('(max-width: 60rem)'); // Matches the navigation breakpoint in site.css.
  function closeMenu() {
    button.setAttribute('aria-expanded', 'false');
    nav.classList.remove('open');
  }
  function resize() {
    closeMenu();
    button.hidden = !mobile.matches;
    document.documentElement.classList.add('nav-ready');
  }
  button.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      closeMenu();
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !button.contains(event.target)) closeMenu();
  });
  mobile.addEventListener('change', resize);
  resize();
  const copyFeed = document.getElementById('copy-feed');
  if (copyFeed && navigator.clipboard?.writeText) {
    copyFeed.hidden = false;
    copyFeed.addEventListener('click', async () => {
      const feed = document.getElementById('announcement-feed');
      const status = document.getElementById('copy-status');
      try {
        await navigator.clipboard.writeText(feed.textContent.trim());
        status.textContent = 'Feed address copied.';
      } catch {
        status.textContent = 'Select and copy the feed address above.';
      }
    });
  }
  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
