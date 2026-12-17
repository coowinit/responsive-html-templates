// 每个时间轴独立初始化，年份与文案只在 HTML 中维护。
document.querySelectorAll('.ytl').forEach(section => {
  const view = section.querySelector('.ytl-view');
  if (!view || view.swiper || !view.querySelector('.swiper-slide')) return;

  const start = Array.from(view.querySelectorAll('.swiper-slide')).findIndex(slide => slide.hasAttribute('data-start'));
  const offset = params => params.slidesPerView === 3 ? 1 : 0;
  const slider = new YearTimelineSwiper(view, {
    breakpointsBase: 'container',
    breakpoints: {
      700: { slidesPerView: 2 },
      1020: { slidesPerView: 3 }
    },
    centerInsufficientSlides: true,
    grabCursor: true,
    speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 400,
    pagination: {
      el: section.querySelector('.ytl-dots'),
      clickable: true,
      renderBullet: (i, cls) =>
        `<button type="button" class="${cls}" aria-label="Go to slide ${i + 1}"></button>`,
      bulletClass: 'ytl-dot',
      bulletActiveClass: 'is-current'
    },
    on: {
      // 三列时让起始记录位于中间，切换列数时保留当前阅读位置。
      breakpoint(swiper, params) {
        if (!swiper.initialized) {
          swiper.params.initialSlide = Math.max(0, start - offset(params));
        }
      },
      beforeResize(swiper) {
        swiper.readingIndex = swiper.activeIndex + offset(swiper.params);
      },
      resize(swiper) {
        swiper.slideTo(Math.max(0, swiper.readingIndex - offset(swiper.params)), 0);
      }
    }
  });

  view.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') slider.slideNext();
    if (event.key === 'ArrowLeft') slider.slidePrev();
  });
});
