// Small homepage interactions: quote carousel and accessible video fallback.
(() => {
  // Accessible coffee-themed side drawer.
  const drawer = document.getElementById('coffee-corner-drawer');
  const backdrop = document.getElementById('coffee-corner-backdrop');
  const toggle = document.getElementById('coffee-corner-toggle');
  const close = document.getElementById('coffee-corner-close');
  const openDrawer = () => {
    if (!drawer || !backdrop || !toggle) return;
    drawer.classList.add('is-open');
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-visible'));
    drawer.setAttribute('aria-hidden', 'false');
    drawer.inert = false;
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('coffee-corner-open');
    close?.focus();
  };
  const closeDrawer = () => {
    if (!drawer || !backdrop || !toggle) return;
    drawer.classList.remove('is-open');
    backdrop.classList.remove('is-visible');
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('coffee-corner-open');
    window.setTimeout(() => { backdrop.hidden = true; }, 300);
    toggle.focus();
  };
  toggle?.addEventListener('click', openDrawer);
  close?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer?.classList.contains('is-open')) closeDrawer();
  });
  drawer?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeDrawer));

  const quote = document.getElementById('coffee-quote');
  const dots = [...document.querySelectorAll('.quote-dot')];
  if (!quote || !dots.length) return;

  const quotes = [
    'A little coffee, a lot of happiness.',
    'Good days begin with a good brew.',
    'Make time for the moments that matter.'
  ];
  let current = 0;
  const showQuote = (index) => {
    current = index;
    quote.classList.add('quote-changing');
    window.setTimeout(() => {
      quote.textContent = quotes[current];
      quote.classList.remove('quote-changing');
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === current);
        dot.setAttribute('aria-pressed', String(i === current));
      });
    }, 160);
  };
  dots.forEach((dot, index) => dot.addEventListener('click', () => showQuote(index)));
  window.setInterval(() => showQuote((current + 1) % quotes.length), 5500);

  const video = document.querySelector('.brew-video');
  if (video) {
    video.addEventListener('error', () => video.classList.add('video-unavailable'));
    // Autoplay may be blocked by browser settings; controls are intentionally omitted
    // because this is a muted decorative background video.
  }
})();
