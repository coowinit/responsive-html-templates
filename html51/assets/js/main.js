(() => {
  const root = document.getElementById('product-review-carousel');
  if (!root || typeof window.Swiper !== 'function') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  new Swiper(root.querySelector('.pr-slider'), {
    slidesPerView: 1, spaceBetween: 16, speed: reduced ? 0 : 400,
    loop: false, watchOverflow: true, grabCursor: true,
    pagination: { el: root.querySelector('.pr-pagination'), clickable: true, renderBullet: (i, cls) => `<button type="button" class="${cls}" aria-label="Go to review page ${i+1}"></button>` },
    keyboard: { enabled: true, onlyInViewport: true },
    a11y: { enabled: true },
    breakpoints: { 576: { slidesPerView: 2, spaceBetween: 18 }, 992: { slidesPerView: 3, spaceBetween: 20 }, 1200: { slidesPerView: 4, spaceBetween: 20 } }
  });
})();
