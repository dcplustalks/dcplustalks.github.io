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
  if (navigator.clipboard?.writeText) {
    const copyLink = document.getElementById('copy-talk-link');
    if (copyLink) {
      const permalink = document.querySelector('.talk-permalink');
      const address = permalink.querySelector('input');
      const label = copyLink.textContent;
      let resetLabel;
      permalink.hidden = true;
      copyLink.hidden = false;
      copyLink.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(address.value);
          clearTimeout(resetLabel);
          copyLink.textContent = 'Link copied';
          resetLabel = setTimeout(() => { copyLink.textContent = label; }, 2500);
        } catch {
          copyLink.hidden = true;
          permalink.hidden = false;
          address.focus();
          address.select();
        }
      });
    }
    for (const copy of document.querySelectorAll('.feed-controls button')) {
      const row = copy.parentElement;
      copy.hidden = false;
      copy.addEventListener('click', async () => {
        const status = row.querySelector('[role="status"]');
        try {
          await navigator.clipboard.writeText(row.querySelector('a, code').textContent.trim());
          status.textContent = 'Address copied.';
        } catch {
          status.textContent = 'Select the address and copy it.';
        }
      });
    }
  }
  document.querySelector('[data-year]').textContent = new Date().getFullYear();
})();
