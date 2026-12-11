(() => {
  'use strict';
  const root = document.getElementById('product-category-carousel');
  if (!root || typeof window.Swiper !== 'function') return;
  const slider = root.querySelector('.pcc-swiper');
  if (!slider || slider.swiper) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const instance = new window.Swiper(slider, {
    slidesPerView: 2,
    slidesPerGroup: 2,
    spaceBetween: 12,
    speed: reducedMotion.matches ? 0 : 400,
    loop: false,
    autoplay: false,
    watchOverflow: true,
    grabCursor: true,
    keyboard: { enabled: true, onlyInViewport: true },
    a11y: { enabled: true, paginationBulletMessage: 'Go to category page {{index}}' },
    pagination: { el: root.querySelector('.pcc-pagination'), clickable: true },
    breakpoints: {
      576: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 14 },
      768: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 20 },
      992: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 24 },
      1200: { slidesPerView: 6, slidesPerGroup: 6, spaceBetween: 28 }
    }
  });
  const updateMotion = () => { instance.params.speed = reducedMotion.matches ? 0 : 400; };
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', updateMotion);
})();
