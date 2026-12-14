(() => {
  const counters = document.querySelectorAll('[data-count-up]');
  if (!counters.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatValue = (value, decimals, prefix, suffix) => {
    const formatted = value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: false
    });
    return `${prefix}${formatted}${suffix}`;
  };

  const showFinalValue = (element) => {
    const target = Number(element.dataset.target || 0);
    const decimals = Number(element.dataset.decimals || 0);
    const prefix = element.dataset.prefix || '';
    const suffix = element.dataset.suffix || '';
    element.textContent = formatValue(target, decimals, prefix, suffix);
  };

  const showStartValue = (element) => {
    const decimals = Number(element.dataset.decimals || 0);
    const prefix = element.dataset.prefix || '';
    const suffix = element.dataset.suffix || '';
    element.textContent = formatValue(0, decimals, prefix, suffix);
  };

  const animateCounter = (element) => {
    if (element.dataset.counted === 'true') return;
    element.dataset.counted = 'true';

    const target = Number(element.dataset.target || 0);
    const duration = Math.max(300, Number(element.dataset.duration || 1500));
    const decimals = Number(element.dataset.decimals || 0);
    const prefix = element.dataset.prefix || '';
    const suffix = element.dataset.suffix || '';

    if (prefersReducedMotion || !Number.isFinite(target)) {
      showFinalValue(element);
      return;
    }

    const startTime = performance.now();
    element.classList.add('is-counting');

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease-out cubic: quick initial movement, then a gentle finish.
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = target * easedProgress;
      element.textContent = formatValue(currentValue, decimals, prefix, suffix);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        showFinalValue(element);
        element.classList.remove('is-counting');
      }
    };

    requestAnimationFrame(tick);
  };

  // If IntersectionObserver is unavailable, show the correct values without animation.
  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    counters.forEach(showFinalValue);
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        currentObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.35,
    rootMargin: '0px 0px -8% 0px'
  });

  counters.forEach((counter) => {
    showStartValue(counter);
    observer.observe(counter);
  });
})();
