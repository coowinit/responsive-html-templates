(() => {
  'use strict';
  const root = document.getElementById('product-category-slider');
  if (!root) return;
  const track = root.querySelector('.pcs-track');
  const prev = root.querySelector('.pcs-prev');
  const next = root.querySelector('.pcs-next');
  const status = root.querySelector('.pcs-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const rtl = () => getComputedStyle(track).direction === 'rtl';
  const position = () => Math.abs(track.scrollLeft);
  function update() {
    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    prev.hidden = next.hidden = max < 2;
    prev.disabled = position() < 2;
    next.disabled = position() >= max - 2;
  }
  function move(direction) {
    const card = track.querySelector('.pcs-card');
    if (!card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: (card.getBoundingClientRect().width + gap) * direction * (rtl() ? -1 : 1), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move((event.key === 'ArrowRight' ? 1 : -1) * (rtl() ? -1 : 1));
  });
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(track);
  else window.addEventListener('resize', update);
  root.querySelectorAll('[data-demo-link]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    status.hidden = false;
    status.textContent = 'Demo link: ' + link.querySelector('.pcs-title').textContent;
  }));
  update();
})();
