// 案例列表由 HTML 输出，只有打开弹窗时才创建当前项目的轮播。
(() => {
  const Swiper = window.WoodekSwiper;
  if (
    typeof Swiper !== 'function' ||
    !window.customElements ||
    customElements.get('project-cases') ||
    !window.HTMLDialogElement?.prototype.showModal
  )
    return;

  class ProjectCases extends HTMLElement {
    connectedCallback() {
      if (this.cleanup) return;
      const dialog = document.createElement('dialog');
      dialog.className = 'pc-modal';
      // 模板只含固定控件，案例文字不拼接进 HTML。
      dialog.innerHTML = `
        <button type="button" class="pc-close" aria-label="关闭案例" autofocus>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>
        </button>
        <div class="pc-panel">
          <div class="swiper pc-view" role="group" aria-label="项目图片">
            <div class="swiper-wrapper"></div>
            <button type="button" class="pc-arrow pc-back" aria-label="上一张"></button>
            <button type="button" class="pc-arrow pc-next" aria-label="下一张"></button>
            <div class="pc-dots"></div>
            <span class="pc-sr" role="status" aria-atomic="true"></span>
          </div>
          <div class="pc-info" tabindex="0" role="region" aria-label="项目资料"></div>
        </div>`;
      this.append(dialog);
      const find = (selector) => dialog.querySelector(selector);
      const view = find('.pc-view'),
        track = find('.swiper-wrapper');
      const dots = find('.pc-dots'),
        info = find('.pc-info');
      const status = find('[role="status"]');
      const controls = view.querySelectorAll('.pc-arrow,.pc-dots');
      let viewer, trigger;

      function reset() {
        viewer?.destroy(true, true);
        viewer = null;
        for (const el of [track, dots, info, status]) el.replaceChildren();
      }

      function update(swiper) {
        const current = swiper.activeIndex;
        [...dots.children].forEach((dot, i) => {
          dot.setAttribute('aria-current', String(i === current));
          track.children[i].setAttribute('aria-hidden', String(i !== current));
        });
        status.textContent = `第 ${current + 1} 张，共 ${dots.childElementCount} 张`;
        const dot = dots.children[current];
        if (dot) dots.scrollLeft = dot.offsetLeft - (dots.clientWidth - dot.offsetWidth) / 2;
      }

      function open(event) {
        const card = event.target.closest('.pc-item summary');
        if (!card || dialog.open || card.closest('project-cases') !== this) return;
        const item = card.parentElement;
        const source = item.querySelector('.pc-info');
        // 在当前案例内按完整地址去重，忽略空地址和资料区产品图。
        const photos = new Map();
        for (const img of item.querySelectorAll('.pc-card img[src], .pc-extra img[src]')) {
          if (img.getAttribute('src').trim() && !photos.has(img.src)) photos.set(img.src, img);
        }
        if (!photos.size || !source) return;
        event.preventDefault();
        reset();
        trigger = card;
        dialog.setAttribute('aria-label', card.textContent.trim());
        // 复制本案例资料，保持原文在页面中。移除编辑器可能附带的链接。
        const copy = source.cloneNode(true);
        copy.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
        copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        info.replaceChildren(...copy.childNodes);
        [...photos.values()].forEach((photo, i) => {
          const img = photo.cloneNode(false);
          img.removeAttribute('id');
          img.className = 'swiper-slide';
          img.loading = i === 0 ? 'eager' : 'lazy';
          img.removeAttribute('fetchpriority');
          track.append(img);
          if (photos.size === 1) return;
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.setAttribute('aria-label', `第 ${i + 1} 张，共 ${photos.size} 张`);
          dot.onclick = () => viewer.slideTo(i);
          dots.append(dot);
        });
        for (const el of controls) el.hidden = photos.size < 2;
        dialog.showModal();
        find('.pc-panel').scrollTop = info.scrollTop = 0;
        // 单图案例仅显示图片，避免创建不必要的实例。
        if (photos.size === 1) return;
        viewer = new Swiper(view, {
          lazyPreloadPrevNext: 1,
          rewind: true,
          speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320,
          a11y: { enabled: false },
          on: { init: update, slideChange: update },
        });
      }

      find('.pc-back').onclick = () => viewer.slidePrev();
      find('.pc-next').onclick = () => viewer.slideNext();
      find('.pc-close').onclick = () => dialog.close();
      dialog.onclick = (e) => {
        if (e.target === dialog) dialog.close();
      };
      dialog.onkeydown = (e) => {
        if (!viewer || e.altKey || e.metaKey || e.ctrlKey) return;
        if (e.key === 'ArrowLeft') viewer.slidePrev();
        if (e.key === 'ArrowRight') viewer.slideNext();
      };
      dialog.onclose = () => {
        // 快速重开时，旧的关闭事件不应销毁新图集。
        if (dialog.open) return;
        reset();
        if (trigger?.isConnected) trigger.focus({ preventScroll: true });
        trigger = null;
      };
      this.addEventListener('click', open);
      this.cleanup = () => {
        this.removeEventListener('click', open);
        dialog.onclose = null;
        dialog.close();
        reset();
        dialog.remove();
      };
    }
    disconnectedCallback() {
      this.cleanup?.();
      this.cleanup = null;
    }
  }
  customElements.define('project-cases', ProjectCases);
})();
