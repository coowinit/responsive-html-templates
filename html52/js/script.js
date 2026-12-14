/* Workflow V2.0 | Native JS, independent component instances, no public globals. */
(() => {
  'use strict';
  const instances = new Map();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  let serial = 0;
  const owned = (root, selector) => [...root.querySelectorAll(selector)].filter(el => el.closest('.wf') === root);
  const ms = value => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? Math.max(0, n * (value.trim().endsWith('ms') ? 1 : 1000)) : 350;
  };
  function init(root) {
    if (instances.has(root)) return;
    const [layout] = owned(root, '.wf-layout');
    const [side] = owned(root, '.wf-side');
    const [list] = owned(root, '.wf-list');
    const [media] = owned(root, '.wf-media');
    if (!layout || !side || !list || !media) return;
    const items = [...list.children].filter(el => el.classList.contains('wf-item')).map(el => ({
      el, btn: el.querySelector('.wf-btn'), desc: el.querySelector('.wf-desc'),
      num: el.querySelector('.wf-num > span'), body: el.querySelector('.wf-body'), title: el.querySelector('.wf-title')
    })).filter(x => x.btn && x.desc && x.num && x.body && x.title);
    if (!items.length) return;
    const controller = new AbortController();
    const listen = (el, type, fn, options = {}) => el.addEventListener(type, fn, {...options, signal: controller.signal});
    let alive = true, current = -1, request = 0, indicatorFrame = 0, readyFrame = 0, idle = 0, fade = null, front = null;
    let inView = !('IntersectionObserver' in window), pointerInside = false, focusInside = false, paused = false;
    let timer = 0, elapsed = 0, lastTick = 0;
    const autoplay = root.dataset.autoplay === 'true';
    const intervalValue = Number(root.dataset.interval || 6000);
    const interval = Number.isFinite(intervalValue) ? Math.max(1000, intervalValue) : 6000;
    const cache = new Map();
    const initial = Math.min(items.length - 1, Math.max(0, (parseInt(root.dataset.default, 10) || 1) - 1));
    let id;
    do { id = `wf-${++serial}`; } while (items.some((_,i) => document.getElementById(`${id}-btn-${i}`) || document.getElementById(`${id}-panel-${i}`)));
    root.classList.remove('wf-live','wf-ready');
    owned(root, '[data-wf-made]').forEach(el => el.remove());
    const original = media.querySelector('.wf-img');
    if (original) { front = original; front.style.zIndex = '1'; }
    items.forEach((x,i) => {
      x.btn.id = `${id}-btn-${i}`;
      x.desc.id = `${id}-panel-${i}`;
      x.btn.setAttribute('aria-controls', x.desc.id);
      x.desc.setAttribute('role','region');
      x.desc.setAttribute('aria-labelledby', x.btn.id);
      const n = x.num.querySelector('span'); if (n) n.textContent = String(i+1).padStart(2,'0');
    });
    function make(tag, cls, parent) {
      const el = document.createElement(tag); el.className = cls; el.dataset.wfMade = '1'; parent.append(el); return el;
    }
    const mark = make('span','wf-mark',list); mark.setAttribute('aria-hidden','true');
    if (autoplay) make('span','wf-progress',mark);
    const toggle = autoplay ? make('button','wf-toggle',side) : null;
    if (toggle) { toggle.type='button'; toggle.textContent = 'Pause slideshow'; }
    const fallback = make('div','wf-fallback',media);
    fallback.innerHTML = '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="5" width="34" height="30" rx="3"/><circle cx="28" cy="13" r="3"/><path d="M4 31l11-12 8 8 5-5 8 9"/></svg><span></span>';
    fallback.hidden = true;
    const narrow = () => getComputedStyle(layout).getPropertyValue('--wf-narrow').trim() === '1';
    function placeMedia() {
      if (current < 0) return;
      const parent = narrow() && root.dataset.mobile === 'inline' ? items[current].el : layout;
      if (media.parentElement !== parent) parent.append(media);
    }
    function reserve() {
      if (narrow()) { side.style.removeProperty('--wf-reserve'); return; }
      let base = 0, extra = 0;
      for (const x of items) {
        const style = getComputedStyle(x.el);
        base += x.title.getBoundingClientRect().height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        extra = Math.max(extra, x.num.querySelector('span').getBoundingClientRect().height + x.body.scrollHeight);
      }
      const value = `${Math.ceil(base + extra)}px`;
      if (side.style.getPropertyValue('--wf-reserve') !== value) side.style.setProperty('--wf-reserve',value);
    }
    function bounds() {
      const a = items[current].el.getBoundingClientRect(), b = list.getBoundingClientRect();
      return {y:a.top-b.top-list.clientTop,h:a.height};
    }
    function paint(y,h) { mark.style.transform = `translateY(${y}px)`; mark.style.height = `${Math.max(0,h)}px`; }
    function follow(from) {
      cancelAnimationFrame(indicatorFrame); indicatorFrame = 0;
      if (!from || motion.matches) { const b=bounds(); paint(b.y,b.h); return; }
      const start = performance.now(), duration = Math.max(1, ms(getComputedStyle(layout).getPropertyValue('--wf-speed')) + 50);
      const tick = now => {
        if (!alive) return;
        const t = Math.min(1,(now-start)/duration), ease = 1-Math.pow(1-t,3), b=bounds();
        paint(from.y+(b.y-from.y)*ease,from.h+(b.h-from.h)*ease);
        indicatorFrame = t<1 ? requestAnimationFrame(tick) : 0;
      };
      indicatorFrame = requestAnimationFrame(tick);
    }
    function syncLayout() { if (!alive || current<0) return; placeMedia(); reserve(); if (!indicatorFrame) { const b=bounds(); paint(b.y,b.h); } }
    function load(src) {
      if (!src) return Promise.reject(new Error('Missing image'));
      if (cache.has(src)) return cache.get(src);
      const promise = new Promise((resolve,reject) => {
        const img = new Image(); img.decoding = 'async';
        img.onload = async () => { try { if (img.decode) await img.decode(); } catch (_) {} resolve(img); };
        img.onerror = () => reject(new Error('Image failed'));
        img.src = src;
      });
      cache.set(src,promise);
      promise.catch(() => { if (cache.get(src)===promise) cache.delete(src); });
      return promise;
    }
    function settle() {
      if (fade) { fade.cancel(); fade = null; }
      media.querySelectorAll('.wf-img').forEach(img => { if (img!==front) img.remove(); });
      if (front) { front.style.opacity='1'; front.style.zIndex='1'; front.removeAttribute('aria-hidden'); }
    }
    async function show(index, animate) {
      const token = ++request, x = items[index], src=x.el.dataset.src, alt=x.el.dataset.alt || '';
      try {
        const loaded = await load(src);
        if (!alive || token!==request) return;
        settle(); fallback.hidden=true;
        if (front && front.getAttribute('src')===src && front.naturalWidth) { front.alt=alt; return; }
        const next = loaded.cloneNode(); next.className='wf-img'; next.alt=alt; next.setAttribute('width','900'); next.setAttribute('height','600'); next.style.zIndex='2';
        const old = front; if (old) { old.setAttribute('aria-hidden','true'); old.style.zIndex='1'; }
        media.append(next); front=next;
        const duration=ms(getComputedStyle(layout).getPropertyValue('--wf-fade-speed'));
        if (animate && !motion.matches && duration>0 && old && typeof next.animate==='function') {
          const animation=next.animate([{opacity:0},{opacity:1}],{duration,easing:'ease-in-out',fill:'both'}); fade=animation;
          animation.finished.then(() => { if (fade===animation) settle(); }).catch(()=>{});
        } else settle();
      } catch (_) {
        if (!alive || token!==request) return;
        settle(); if (front) { front.remove(); front=null; }
        fallback.querySelector('span').textContent = alt || x.title.textContent.trim(); fallback.hidden=false;
      }
    }
    function cancelIdle() { if (!idle) return; if ('cancelIdleCallback' in window) cancelIdleCallback(idle); else clearTimeout(idle); idle=0; }
    function preload(index) {
      cancelIdle();
      const work=()=>{ idle=0; if (!alive || index!==current || navigator.connection?.saveData) return; const neighbors=new Set([(index+1)%items.length,(index+items.length-1)%items.length]); neighbors.delete(index); neighbors.forEach(i=>load(items[i].el.dataset.src).catch(()=>{})); };
      idle='requestIdleCallback' in window ? requestIdleCallback(work,{timeout:1500}) : setTimeout(work,250);
    }
    function updateToggle() { if (toggle) toggle.textContent=paused?'Play slideshow':'Pause slideshow'; }
    function activate(index, animate=true, manual=false) {
      if (manual && autoplay) { paused=true; updateToggle(); }
      if (index===current || index<0 || index>=items.length) return;
      const before = current>=0 && animate ? {y:mark.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientTop,h:mark.getBoundingClientRect().height} : null;
      current=index; elapsed=0; mark.style.setProperty('--wf-progress-value','0');
      items.forEach((x,i)=>{
        const on=i===index; x.el.classList.toggle('wf-on',on); x.btn.setAttribute('aria-expanded',String(on));
        x.desc.setAttribute('aria-hidden',String(!on)); x.desc.inert=!on;
      });
      placeMedia(); reserve(); follow(before); show(index,animate); preload(index);
    }
    listen(list,'click',e=>{ const btn=e.target.closest('.wf-btn'); const i=items.findIndex(x=>x.btn===btn); if(i>=0) activate(i,true,true); });
    if(root.dataset.trigger==='hover') items.forEach((x,i)=>listen(x.btn,'pointerenter',e=>{ if(hover.matches && e.pointerType==='mouse') activate(i,true,true); }));
    listen(list,'keydown',e=>{
      const i=items.findIndex(x=>x.btn===e.target); if(i<0) return;
      const next = {ArrowDown:(i+1)%items.length,ArrowUp:(i+items.length-1)%items.length,Home:0,End:items.length-1}[e.key];
      if(next!==undefined){ e.preventDefault(); items[next].btn.focus(); }
    });
    if(autoplay){
      paused=motion.matches; updateToggle();
      listen(root,'pointerenter',e=>{if(e.pointerType==='mouse') pointerInside=true;});
      listen(root,'pointerleave',()=>{pointerInside=false;});
      listen(list,'focusin',()=>{focusInside=true;});
      listen(list,'focusout',e=>{focusInside=list.contains(e.relatedTarget);});
      listen(toggle,'click',()=>{paused=!paused; updateToggle(); lastTick=performance.now();});
      listen(motion,'change',()=>{if(motion.matches){paused=true;updateToggle();}});
      listen(document,'visibilitychange',()=>{lastTick=performance.now();});
      lastTick=performance.now();
      timer=setInterval(()=>{
        const now=performance.now(), delta=now-lastTick; lastTick=now;
        if(paused || pointerInside || focusInside || !inView || document.hidden || !alive) return;
        elapsed+=Math.min(delta,250);
        mark.style.setProperty('--wf-progress-value',String(Math.min(1,elapsed/interval)));
        if(elapsed>=interval) activate((current+1)%items.length,true);
      },50);
    }
    const io=autoplay && 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{inView=entries[0].isIntersecting; lastTick=performance.now();},{threshold:.01}) : null;
    io?.observe(root);
    root.classList.add('wf-ready'); activate(initial,false);
    readyFrame=requestAnimationFrame(()=>{root.classList.add('wf-live'); syncLayout();});
    const ro='ResizeObserver' in window ? new ResizeObserver(syncLayout) : null;
    ro?.observe(root); ro?.observe(list);
    listen(window,'resize',syncLayout);
    if(document.fonts?.ready) document.fonts.ready.then(syncLayout);
    instances.set(root,()=>{
      alive=false; request++; controller.abort(); ro?.disconnect(); io?.disconnect(); clearInterval(timer); cancelIdle(); cancelAnimationFrame(indicatorFrame); cancelAnimationFrame(readyFrame); settle();
      root.classList.remove('wf-ready','wf-live'); items.forEach(x=>{x.desc.inert=false;x.desc.removeAttribute('aria-hidden');}); owned(root,'[data-wf-made]').forEach(el=>el.remove()); layout.append(media); side.style.removeProperty('--wf-reserve');
    });
  }
  function start(){
    document.querySelectorAll('.wf').forEach(init);
    new MutationObserver(records=>{
      // Only scan inserted roots; internal image/indicator changes do not reinitialize.
      for(const r of records) for(const node of r.addedNodes) if(node.nodeType===1){ if(node.matches('.wf')&&node.isConnected) init(node); node.querySelectorAll('.wf').forEach(el=>{if(el.isConnected)init(el);}); }
      for(const [root,dispose] of instances) if(!root.isConnected){dispose();instances.delete(root);}
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
})();
