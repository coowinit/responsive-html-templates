(() => {
    'use strict';

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clamp = (value, max) => Math.max(0, Math.min(max, value));

    function initProduct(product) {
        if (product.dataset.ready) return;
        const track = product.querySelector('.track');
        const slides = [...product.querySelectorAll('.slide')];
        const swatches = [...product.querySelectorAll('.swatch')];
        const prev = product.querySelector('.prev');
        const next = product.querySelector('.next');
        const status = product.querySelector('[role="status"]');
        if (!track || !slides.length || !prev || !next || !status) return;

        const keys = slides.map(slide => slide.dataset.color);
        const buttons = new Map(swatches.map(button => [button.dataset.color, button]));
        if (keys.some(key => !key || !buttons.has(key)) ||
            new Set(keys).size !== keys.length || buttons.size !== keys.length ||
            swatches.length !== keys.length) return;

        let index = 0;
        let target = null;
        let timer;
        let width = track.clientWidth;
        let pointerActive = false;
        const max = slides.length - 1;
        const actual = () => clamp(Math.round(track.scrollLeft / (track.clientWidth || 1)), max);
        const at = value => Math.abs(track.scrollLeft - value * track.clientWidth) <= 1;

        function sync(value, announce = false) {
            index = clamp(value, max);
            swatches.forEach(button => {
                const active = button.dataset.color === keys[index];
                button.setAttribute('aria-pressed', String(active));
            });
            prev.disabled = index === 0;
            next.disabled = index === max;
            if (announce) {
                const message = `Colour ${index + 1} of ${slides.length}: ${buttons.get(keys[index]).getAttribute('aria-label')}`;
                if (status.textContent !== message) status.textContent = message;
            }
        }

        function settle() {
            if (pointerActive || !track.clientWidth) return;
            clearTimeout(timer);
            // Ignore an early scrollend from an interrupted programmatic scroll.
            if (target !== null && !at(target)) {
                schedule();
                return;
            }
            target = null;
            sync(actual(), true);
        }

        function schedule() {
            clearTimeout(timer);
            // Fallback after a quiet period; reconcile to actual position if interrupted.
            timer = setTimeout(() => {
                if (pointerActive) return;
                target = null;
                sync(actual(), true);
            }, 220);
        }

        function go(value) {
            target = clamp(value, max);
            sync(target);
            if (at(target)) {
                // Cancel any in-flight smooth scroll, even when already at this offset.
                track.scrollTo({ left: target * track.clientWidth, behavior: 'auto' });
                settle();
                return;
            }
            track.scrollTo({ left: target * track.clientWidth, behavior: reduce.matches ? 'auto' : 'smooth' });
            schedule();
        }

        function interrupt() {
            target = null;
            sync(actual());
        }

        track.addEventListener('scroll', () => {
            if (target === null) sync(actual());
            schedule();
        }, { passive: true });
        if ('onscrollend' in track) track.addEventListener('scrollend', settle);
        track.addEventListener('pointerdown', () => {
            pointerActive = true;
            interrupt();
        }, { passive: true });
        const release = () => {
            if (!pointerActive) return;
            pointerActive = false;
            schedule();
        };
        window.addEventListener('pointerup', release, { passive: true });
        window.addEventListener('pointercancel', release, { passive: true });
        track.addEventListener('wheel', interrupt, { passive: true });
        prev.addEventListener('click', () => go(index - 1));
        next.addEventListener('click', () => go(index + 1));
        swatches.forEach(button => button.addEventListener('click', () => go(keys.indexOf(button.dataset.color))));

        function onKey(event) {
            const focused = event.target.closest('.swatch');
            const base = focused ? keys.indexOf(focused.dataset.color) : index;
            let value;
            switch (event.key) {
                case 'ArrowLeft': value = base - 1; break;
                case 'ArrowRight': value = base + 1; break;
                case 'Home': value = 0; break;
                case 'End': value = max; break;
                default: return;
            }
            event.preventDefault();
            value = clamp(value, max);
            if (focused) buttons.get(keys[value]).focus({ preventScroll: true });
            go(value);
        }
        track.addEventListener('keydown', onKey);
        product.querySelector('.swatches').addEventListener('keydown', onKey);

        function resize() {
            const nextWidth = track.clientWidth;
            if (!nextWidth || nextWidth === width) return;
            width = nextWidth;
            target = index;
            track.scrollTo({ left: index * width, behavior: 'auto' });
            settle();
        }
        if ('ResizeObserver' in window) new ResizeObserver(resize).observe(track);
        else window.addEventListener('resize', resize);

        sync(actual());
        product.dataset.ready = 'true';
    }

    document.querySelectorAll('.wpc-product-ranges .product').forEach(initProduct);
})();
