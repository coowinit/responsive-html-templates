// WOODEK 图库组件。使用普通脚本加载，支持本地离线打开。
(() => {
  // 所有开关集中在这里。文字、图片和产品链接在 index.html 中维护。
  const defaults = {
    brand: 'WOODEK',
    logo: new URL('../images/logo.svg', document.currentScript.src).href,
    account: '@woodek_outdoor', // 示例账号，请替换
    profile: '', // 填入真实社媒主页网址后显示关注按钮
    follow: 'Follow us on Instagram',
    start: 1, // 桌面初始索引，从零开始
    options: {
      loop: true, autoplay: false, delay: 4000, speed: 550,
      navigation: true, pagination: true, mouseDrag: true,
      hoverZoom: true,
      desktopSlides: 4, tabletSlides: 3, mobileSlides: 2,
      // 首屏示例。非首屏请把下项改为 false，并同步修改 HTML 的 loading 和 fetchpriority。
      isAboveFold: true,
      lazyLoad: true,
      showProductLink: true,
      // 仅在正式网站上按需开启，生成图片列表，不提供商品价格或评分。
      enableSchema: false
    }
  };

  // 同一页面只注册一次自定义元素，多个图库可以共用这份脚本。
  if (customElements.get('woodek-gallery')) return;
  // 使用本组件封装的轮播库，避免与宿主网站的同名全局变量冲突。
  const Swiper = window.WoodekSwiper;
  // 轮播依赖缺失时保留原始 HTML，浏览者仍可打开图片和产品介绍。
  if (!Swiper) return;
  // 外层与弹窗共用箭头模板。点击箭头时不触发拖动。
  const arrows = `
    <button type="button" class="arrow prev swiper-no-swiping" aria-label="Previous"></button>
    <button type="button" class="arrow next swiper-no-swiping" aria-label="Next"></button>`;
  // 只有弹窗和控件由脚本创建，页面中的场景内容始终以 HTML 为准。
  const template = `
    <dialog aria-label="Post details">
      <div class="panel">
        <div class="media swiper">
          <div class="swiper-wrapper"></div>
          ${arrows}
          <div class="dots slides swiper-no-swiping"></div>
        </div>
        <article class="post">
          <a class="account"></a>
          <div class="wdg-copy" role="region" aria-label="Description">
            <div class="wdg-content"></div>
          </div>
        </article>
      </div>
      <button type="button" class="close" aria-label="Close">×</button>
    </dialog>`;

  // 统一创建图片节点。关闭浏览器原生图片拖动，避免干扰轮播手势。
  function image(src, alt='') {
    const img = new Image();
    img.alt = alt;
    img.draggable = false;
    img.decoding = 'async';
    img.src = src;
    return img;
  }

  // 绑定当前轮播的箭头、分页和键盘操作，兼容循环与非循环模式。
  function controls(swiper, area, options, detail=false) {
    const prev = area.querySelector('.prev');
    const next = area.querySelector('.next');
    const dots = area.querySelector('.dots');
    const loop = swiper.params.loop;
    // 循环时每个场景对应一个圆点；非循环时按实际可停靠的位置计算。
    const count = loop ? swiper.slides.length : swiper.snapGrid.length;
    const update = () => {
      // 循环会改变卡片在页面中的顺序，使用原始索引匹配数据。
      const index = loop ? swiper.realIndex : swiper.snapIndex;
      // 普通列表到达边界时隐藏对应箭头。弹窗允许首尾跳转，保留两侧箭头。
      prev.hidden = !options.navigation || count < 2 || (!loop && !detail && swiper.isBeginning);
      next.hidden = !options.navigation || count < 2 || (!loop && !detail && swiper.isEnd);
      Array.from(dots.children).forEach((b,i) => b.setAttribute('aria-current', String(i===index)));
      // 按 Tab 键时跳过屏幕外的卡片，避免焦点移入不可见区域。
      if (!detail) swiper.slides.forEach(slide => {
        slide.querySelectorAll('a,button').forEach(a => a.tabIndex = slide.classList.contains('swiper-slide-visible') ? 0 : -1);
      });
    };
    // 切换布局或重新打开弹窗时先清空旧圆点，再绑定新实例的跳转方法。
    dots.replaceChildren();
    dots.hidden = !options.pagination || count < 2;
    if (!dots.hidden) for (let i=0;i<count;i++) {
      const dot = document.createElement('button');
      dot.type='button';
      dot.setAttribute('aria-label', 'Show '+(i+1)+' of '+count);
      dot.onclick = () => loop ? swiper.slideToLoop(i) : swiper.slideTo(i);
      dots.append(dot);
    }
    prev.onclick = () => swiper.slidePrev();
    next.onclick = () => swiper.slideNext();
    // 仅当焦点位于当前区域时响应方向键，防止多个图库同步翻页。
    area.onkeydown = event => {
      if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      if (event.key==='ArrowLeft') swiper.slidePrev();
      else swiper.slideNext();
      if (!detail && event.target.closest('.card')) {
        swiper.slides[swiper.activeIndex]?.querySelector(".card").focus({preventScroll:true});
      }
    };
    swiper.on('slideChange transitionEnd resize', update);
    update();
  }

  // 读取静态场景。图片和文字只在 HTML 中维护，无脚本时直接显示图片和正文。
  function readPosts(root) {
    const posts=[];
    for (const node of root.querySelectorAll('.scene-list > .scene')) {
      const card=node.querySelector('.card');
      const img=card?.querySelector('img');
      // 缺图时只跳过该项。标题缺失时优先采用媒体库的图片说明。
      if (!img?.getAttribute('src')?.trim()) {
        node.hidden=true;
        continue;
      }
      node.hidden=false;
      const title=node.querySelector('.caption')?.textContent.trim() || img.alt || 'Outdoor inspiration';
      const notes=node.querySelector('figcaption');
      // 本卡片的附图只由本条数据决定，可按后台排序输出任意数量。
      const photos=new Map([[img.src,img.alt||title]]);
      for(const a of node.querySelectorAll('a.extra[href]')) {
        if(a.getAttribute('href').trim() && !photos.has(a.href)) photos.set(a.href,a.textContent.trim()||title);
      }
      posts.push({node,img,title,notes,photos,images:[...photos.keys()]});
    }
    return posts;
  }

  // 仅当配置启用且使用网页协议时输出图片列表，避免提交本地文件路径。
  function addSchema(root,posts) {
    if (!/^https?:$/.test(location.protocol)) return;
    const node=document.createElement('script');
    node.type='application/ld+json';
    node.textContent=JSON.stringify({
      '@context':'https://schema.org', '@type':'ItemList',
      name:root.querySelector('.gallery-title')?.textContent.trim() || 'Outdoor inspiration',
      itemListElement:posts.map((p,i)=>({
        '@type':'ListItem',position:i+1,
        item:{'@type':'ImageObject',name:p.title,caption:p.notes?.querySelector('p')?.textContent.trim()||p.title,contentUrl:p.images[0]}
      }))
    });
    root.append(node);
    return node;
  }

  // 组件只增强现有节点，保留可访问的原始图文和标准链接。
  class Gallery extends HTMLElement {
    connectedCallback() {
      this.render();
    }
    disconnectedCallback() { this.cleanup?.(); this.cleanup=null; }
    render() {
      this.cleanup?.();
      this.cleanup=null;
      const root=this;
      const $=selector=>root.querySelector(selector);
      // 同一品牌可继承站点配置。换品牌时清空旧图标、账号和主页，避免串站。
      const attr=root.dataset;
      const config={...defaults};
      for (const source of [window.WoodekGalleryDefaults || {},attr]) {
        if (source.brand && source.brand!==config.brand) {
          config.logo=config.account=config.profile='';
        }
        for (const key of ['brand','logo','account','profile','follow']) {
          if (typeof source[key]==='string') config[key]=source[key];
        }
      }
      const {brand,logo,account,profile,follow}=config;
      const list=readPosts(root);
      root.hidden=!list.length;
      if (!list.length) return;
      // 每个实例优先读取后台输出的属性，只接受合法数值和开关。
      const opt={...defaults.options};
      for(const size of ['desktop','tablet','mobile']) {
        const n=Number(attr[size]);
        if(Number.isInteger(n) && n>0) opt[size+'Slides']=n;
      }
      for(const name of ['autoplay','loop','pagination','navigation','isAboveFold']){
        if(['true','false'].includes(attr[name])) opt[name]=attr[name]==='true';
      }
      const start=Math.max(0,Math.floor(Number(attr.start ?? defaults.start)||0));
      // 遵从系统的减少动态效果偏好，关闭过渡动画和自动播放。
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      // 两层轮播共享的拖动、误触防护及键盘辅助设置。
      const common={
        speed:reduced?0:opt.speed, simulateTouch:opt.mouseDrag,
        watchOverflow:true, watchSlidesProgress:true,
        preventClicks:true, preventClicksPropagation:true,
        a11y:{enabled:true,scrollOnFocus:false}
      };
      const section=$('.showcase'), outer=$('.window');
      const wrapper=$('.scene-list');
      const schema=opt.enableSchema && addSchema(root,list);
      root.insertAdjacentHTML('beforeend',template);
      const dialog=$('dialog');
      // 桌面只滚动正文，手机滚动完整图文。仅溢出时允许键盘聚焦滚动区域。
      const panel=$('.panel'), copy=$('.wdg-copy');
      function updateReading() {
        if (!dialog.open) return;
        for (const el of [panel,copy]) {
          const limit=el.scrollHeight-el.clientHeight;
          const scrollable=limit>1 && getComputedStyle(el).overflowY==='auto';
          el.tabIndex=scrollable?0:-1;
          el.classList.toggle('wdg-more',scrollable && el.scrollTop<limit-2);
        }
      }
      const reader=new ResizeObserver(updateReading);
      for (const el of [panel,copy]) {
        reader.observe(el);
        el.addEventListener('scroll',updateReading,{passive:true});
      }
      // 正文中的图片加载、段落换行后，重新判断是否需要滚动。
      const content=$('.wdg-content');
      reader.observe(content);
      outer.insertAdjacentHTML('beforeend',arrows);
      $('.pager').innerHTML='<div class="dots pages"></div><button type="button" class="pause" hidden></button>';
      outer.classList.add('swiper');
      wrapper.classList.add('swiper-wrapper');
      root.classList.add('enhanced');
      const media=$('.media'), pause=$('.pause');
      // rail 管理外层卡片，viewer 管理当前弹窗。手动暂停与鼠标悬停分开记录。
      let rail, viewer, observer, layoutKey, disposed=false, hover=false, paused=false;

      // 优先显示品牌图标；未配置图标时退回品牌文字。
      const user=$('.account'), link=$('.follow');
      link.hidden=true;
      link.removeAttribute('href');
      user.textContent=account || '';
      const mark=document.createElement('span');
      mark.className=logo?'logo':'wordmark';
      if (logo) mark.append(image(logo,brand));
      else mark.textContent=brand || '';
      user.prepend(mark);
      // 只有配置完整的网页地址才启用跳转。关注按钮文案留空可单独隐藏按钮。
      if (/^https?:\/\//i.test(profile)) {
        for (const a of [user,link]) {
          a.href=profile; a.target='_blank'; a.rel='noopener noreferrer';
        }
        link.textContent=follow || 'Follow us on Instagram';
        link.hidden=follow==='';
      } else user.style.cursor='default';

      outer.classList.toggle('hover',opt.hoverZoom);
      // 主图地址只读取卡片的 img.src。脚本初始化成功后启用按钮。
      const cards=list.map((post,i)=>{
        const slide=post.node, img=post.img, card=slide.querySelector('.card');
        slide.classList.add('swiper-slide');
        img.draggable=false;
        card.disabled=false;
        const cols=section.clientWidth>=992?opt.desktopSlides:
          section.clientWidth>=768?opt.tabletSlides:opt.mobileSlides;
        const initial=section.clientWidth>=992 && list.length>cols
          ? Math.min(start,opt.loop?list.length-1:list.length-cols):0;
        const first=(i-initial+list.length)%list.length<cols;
        img.loading=(!opt.lazyLoad || (opt.isAboveFold && first))?'eager':'lazy';
        if (!opt.isAboveFold) img.removeAttribute('fetchpriority');
        card.setAttribute('aria-haspopup','dialog');
        card.onclick=e=>{
          e.preventDefault();
          if(rail?.allowClick || e.detail===0) open(post);
        };
        return slide;
      });

      // 统一管理播放。手动暂停、鼠标悬停、弹窗打开或页面不可见时均停止。
      // 所有暂停原因解除后才恢复，防止关闭弹窗时覆盖用户的手动暂停。
      function playback() {
        if (!rail || rail.destroyed || pause.hidden) return;
        if (paused || hover || dialog.open || document.hidden) rail.autoplay.stop();
        else if (!rail.autoplay.running) rail.autoplay.start();
        pause.textContent=paused?'▶':'Ⅱ';
        pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
      }
      pause.onclick=()=>{ paused=!paused; playback(); };
      outer.onmouseenter=()=>{ hover=true; playback(); };
      outer.onmouseleave=()=>{ hover=false; playback(); };
      document.addEventListener('visibilitychange',playback);

      // 仅在列数或间距变化时重建轮播，尽量保留用户当前查看的场景。
      function resize() {
        // 按组件容器的实际宽度分栏，适应侧栏和受限宽度的内容区。
        const width=section.clientWidth;
        if(!width || disposed) return;
        const n=width>=992?opt.desktopSlides:width>=768?opt.tabletSlides:opt.mobileSlides;
        // 可见数量限制在一张与帖子总数之间。间距单位为像素。
        const cols=Math.min(list.length,Math.max(1,Math.floor(n)||1));
        const gap=width>=1200?20:width>=992?18:width>=768?16:12;
        const key=cols+'-'+gap;
        if (layoutKey!==key) {
          layoutKey=key;
          // 首次加载时桌面端读取 start，窄屏从第一项开始。之后保留当前场景。
          const current=rail?.realIndex ?? (width>=992?start:0);
          rail?.destroy(true,true);
          outer.querySelector('.swiper-wrapper').replaceChildren(...cards);
          // 一屏能放下所有帖子时关闭循环和自动播放。
          const loop=opt.loop && list.length>cols;
          const auto=opt.autoplay && !reduced && list.length>cols;
          pause.hidden=!auto;
          rail=new Swiper(outer,{
            ...common, slidesPerView:cols, spaceBetween:gap, loop,
            initialSlide:Math.min(current,loop?list.length-1:list.length-cols),
            autoplay:auto?{delay:opt.delay,disableOnInteraction:false}:false
          });
          controls(rail,section,opt);
          playback();
        }
        // 图片比例只在 CSS 中维护。按封面实际高度定位，标题换行不会影响箭头。
        outer.style.setProperty('--arrow-center',front.offsetHeight/2+'px');
      }

      // 点击卡片后展示同一张图片和正文，外层轮播保持当前位置。
      function open(post) {
        viewer?.destroy(true,true);
        // 只保留左右滑动切图，图片本身不绑定点击操作。
        const slides=post.images.map((src,i)=>{
          const slide=document.createElement('div');
          slide.className='swiper-slide';
          const holder=document.createElement('div');
          holder.className='frame';
          // 直接复用当前卡片的图片资源，无需预览图替换或额外的图片地址。
          const alt=post.photos.get(src)||post.title;
          holder.append(image(src,post.images.length>1 ? alt+' '+(i+1)+'/'+post.images.length : alt));
          slide.append(holder);
          return slide;
        });
        media.querySelector('.swiper-wrapper').replaceChildren(...slides);
        // 复制由服务端过滤过的正文，保留原生排版。附图链接只用于左侧切图。
        const body=post.notes?.cloneNode(true) || document.createElement('div');
        body.querySelectorAll('a.extra').forEach(a=>a.remove());
        // 避免重复 ID 和粘贴的行内样式影响弹窗排版。
        body.querySelectorAll('[id],[style]').forEach(el=>{
          el.removeAttribute('id');
          el.removeAttribute('style');
        });
        if (!opt.showProductLink) body.querySelectorAll('a.product').forEach(a=>a.remove());
        // 兼容旧模板，新内容直接把话题写在普通段落里。
        if (post.node.dataset.tags) {
          const line=document.createElement('p');
          line.textContent=post.node.dataset.tags;
          body.append(line);
        }
        content.replaceChildren(...body.childNodes);
        // 先显示原生对话框，再初始化内层轮播，以便取得正确的容器尺寸。
        dialog.showModal();
        // 每次打开新卡片从顶部阅读，切换同帖图片时保留已有阅读位置。
        dialog.scrollTop=panel.scrollTop=copy.scrollTop=0;
        updateReading();
        playback();
        // 采用首尾跳转，兼容只有一张图或两张图的场景。
        viewer=new Swiper(media,{...common, rewind:true, zoom:false});
        controls(viewer,dialog,opt,true);
        $('.close').focus({preventScroll:true});
      }
      $('.close').onclick=()=>dialog.close();
      // 仅在点击遮罩时关闭，避免点击正文和图片时意外退出。
      dialog.onclick=e=>{ if(e.target===dialog) dialog.close(); };
      // 关闭后释放弹窗实例和图片节点，重新判断鼠标位置及播放状态。
      dialog.onclose=()=>{
        if (dialog.open || disposed) return;
        viewer?.destroy(true,true);
        viewer=null;
        content.replaceChildren();
        media.querySelector('.swiper-wrapper').replaceChildren();
        hover=outer.matches(':hover');
        playback();
      };
      // 卸载时移除文档事件和尺寸观察器，并销毁两层轮播。
      this.cleanup=()=>{
        disposed=true;
        if (schema) schema.remove();
        root.classList.remove('enhanced');
        section.onkeydown=outer.onmouseenter=outer.onmouseleave=null;
        outer.querySelectorAll('.arrow').forEach(el=>el.remove());
        document.removeEventListener('visibilitychange',playback);
        reader.disconnect();
        observer?.disconnect();
        dialog.close();
        viewer?.destroy(true,true);
        rail?.destroy(true,true);
        dialog.remove();
        wrapper.replaceChildren(...cards);
        wrapper.classList.remove('swiper-wrapper');
        outer.classList.remove('swiper');
        $('.pager').replaceChildren();
        for(const slide of cards) {
          slide.classList.remove('swiper-slide');
          slide.querySelector('.card').onclick=null;
          slide.querySelector('.card').disabled=true;
          slide.querySelector('.card').removeAttribute('aria-haspopup');
          slide.querySelectorAll('a,button').forEach(a=>a.removeAttribute('tabindex'));
        }
      };
      // 外部样式表已在页面头部加载。监听容器尺寸，支持侧栏和动态宽度。
      const front=outer.querySelector('.photo');
      observer=new ResizeObserver(resize);
      observer.observe(front);
      observer.observe(section);
      resize();
    }
  }
  customElements.define('woodek-gallery',Gallery);
})();
