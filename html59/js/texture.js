// 每个组件共享一个轮播，图片只从当前选中的模板取出。
document.querySelectorAll('.tx-gallery').forEach(gallery => {
  const view = gallery.querySelector('.tx-view');
  if (!view || view.swiper) return;

  const wrapper = view.querySelector('.swiper-wrapper');
  const groups = [];
  for (const item of gallery.querySelectorAll('.tx-item')) {
    const button = item.querySelector('.tx-tab');
    const images = item.querySelector('template')?.content.querySelectorAll('img[src]:not([src=""])');
    if (!button || !images?.length) {
      item.hidden = true;
      continue;
    }
    button.setAttribute('aria-pressed', 'false');
    groups.push({ button, images });
  }
  if (!groups.length) {
    gallery.hidden = true;
    return;
  }

  const slider = new TextureSwiper(view, {
    init: false,
    grabCursor: true,
    speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350,
    navigation: {
      prevEl: view.querySelector('.tx-prev'),
      nextEl: view.querySelector('.tx-next')
    }
  });

  let active;
  function select(group) {
    if (group === active) return;
    active?.button.setAttribute('aria-pressed', 'false');
    active = group;
    group.button.setAttribute('aria-pressed', 'true');

    const slides = Array.from(group.images, (source, index) => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide';
      const image = source.cloneNode(true);
      image.draggable = false;
      if (index) image.loading = 'lazy';
      slide.append(image);
      return slide;
    });
    wrapper.replaceChildren(...slides);
    if (!slider.initialized) {
      slider.init();
    } else {
      slider.update();
      slider.slideTo(0, 0);
      slider.navigation.update();
    }
  }

  groups.forEach(group => group.button.addEventListener('click', () => select(group)));
  select(groups[0]);
});
