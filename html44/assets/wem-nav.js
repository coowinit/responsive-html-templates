(() => {
  const desktop = window.matchMedia('(min-width: 960px)');
  const hoverCloseDelay = 250;
  const groupHoverDelay = 120;

  for (const root of document.querySelectorAll('#wem-nav, [data-wem-nav]')) {
    const bar = root.querySelector('.bar');
    const utilityMenus = [...root.querySelectorAll('[data-wem-utility]')];
    const searchMenu = root.querySelector('.search-menu');

    for (const utility of utilityMenus) {
      const summary = utility.querySelector('summary');
      const searchInput = utility.querySelector('input[type="search"]');

      function dismissUtility() {
        utility.open = false;
        summary.focus({ preventScroll: true });
      }

      if (searchInput) {
        summary.addEventListener('click', (event) => {
          event.preventDefault();
          if (utility.open) {
            dismissUtility();
            return;
          }

          closeMenu();
          utility.open = true;
          updateOverlayTop();
          searchInput.focus({ preventScroll: true });
        });

        for (const control of utility.querySelectorAll('[data-wem-search-dismiss]')) {
          control.addEventListener('click', dismissUtility);
        }
      }

      utility.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !utility.open) return;

        dismissUtility();
        event.preventDefault();
        event.stopPropagation();
      });

      utility.addEventListener('focusout', (event) => {
        if (event.relatedTarget && !utility.contains(event.relatedTarget)) utility.open = false;
      });
    }

    document.addEventListener('pointerdown', (event) => {
      for (const utility of utilityMenus) {
        if (!utility.contains(event.target)) utility.open = false;
      }
    });

    const backdrop = root.querySelector('[data-wem-backdrop]');
    const menuButton = root.querySelector('[data-wem-menu]');
    const openLabel = menuButton.querySelector('.open-label');
    const closeLabel = menuButton.querySelector('.close-label');
    const menu = document.getElementById(menuButton.getAttribute('aria-controls'));
    const navigation = menu.closest('.drawer');
    const items = [...menu.children];
    const entries = items.flatMap((item) => {
      const trigger = item.querySelector('[data-wem-trigger]');
      if (!trigger) return [];

      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const groups = [...panel.querySelectorAll('[data-wem-group]')].map((button) => ({
        button,
        item: button.closest('li'),
        links: document.getElementById(button.getAttribute('aria-controls')),
      }));

      return [{
        item,
        trigger,
        panel,
        groups,
        isMega: item.dataset.wemMode === 'mega',
        back: panel.querySelector('[data-wem-back]'),
      }];
    });

    let mobileOpen = false;
    let activeEntry = null;
    let activeGroup = null;
    let primaryScroll = 0;
    let hoverOpened = false;
    let hoverCloseTimer;
    let pointedGroup = null;
    let groupHoverOpened = false;
    let groupHoverTimer;

    function setExpanded(button, expanded) {
      button.setAttribute('aria-expanded', String(expanded));
    }

    function fitDropdown() {
      if (!desktop.matches || !activeEntry || activeEntry.isMega) return;

      const { panel, trigger } = activeEntry;
      const triggerBounds = trigger.getBoundingClientRect();
      const panelWidth = panel.getBoundingClientRect().width;
      const inset = 12;
      const viewport = document.documentElement.clientWidth;
      const preferredLeft = getComputedStyle(trigger).direction === 'rtl'
        ? triggerBounds.right - panelWidth
        : triggerBounds.left;
      const left = Math.max(inset, Math.min(preferredLeft, viewport - inset - panelWidth));
      panel.style.setProperty('--wem-nav-dropdown-left', (left - bar.getBoundingClientRect().left) + 'px');
    }

    function updateOverlayTop() {
      if (!mobileOpen && !activeEntry?.isMega && !searchMenu?.open) return;

      const bottom = root.getBoundingClientRect().bottom;
      root.style.setProperty('--wem-nav-overlay-top', Math.max(0, bottom) + 'px');
      if (backdrop && desktop.matches && activeEntry?.isMega) backdrop.hidden = bottom <= 0;
    }

    function render() {
      const mobile = !desktop.matches;
      const drilled = mobile && activeEntry?.back ? activeEntry : null;

      setExpanded(menuButton, mobile && mobileOpen);
      root.toggleAttribute('data-wem-mobile-open', mobile && mobileOpen);
      if (openLabel) openLabel.hidden = mobileOpen;
      if (closeLabel) closeLabel.hidden = !mobileOpen;
      if (backdrop) backdrop.hidden = !mobile && !activeEntry?.isMega;
      navigation.inert = mobile && !mobileOpen;

      // Keep the current panel painted while the mobile drawer slides out.
      if (mobile && !mobileOpen) return;

      for (const item of items) {
        item.hidden = Boolean(drilled && drilled.item !== item);
      }

      for (const entry of entries) {
        const expanded = activeEntry === entry;
        const ownsDrillView = drilled === entry;
        entry.item.toggleAttribute('data-wem-drilled', ownsDrillView);
        entry.trigger.hidden = ownsDrillView;
        setExpanded(entry.trigger, expanded);
        entry.panel.hidden = !expanded;

        for (const group of entry.groups) {
          const collapsible = mobile || !entry.isMega;
          const groupOpen = activeGroup === group;
          setExpanded(group.button, collapsible && groupOpen);
          group.links.hidden = collapsible && !groupOpen;
        }
      }

      updateOverlayTop();
      fitDropdown();
    }

    function closePanel() {
      clearTimeout(hoverCloseTimer);
      clearTimeout(groupHoverTimer);
      groupHoverOpened = false;
      pointedGroup = null;
      hoverOpened = false;
      activeEntry = null;
      activeGroup = null;
    }

    function closeMenu() {
      closePanel();
      mobileOpen = false;
      render();
    }

    function returnToTrigger(entry) {
      closePanel();
      render();
      if (!desktop.matches && entry.back) navigation.scrollTop = primaryScroll;
      entry.trigger.focus({ preventScroll: true });
    }

    backdrop?.addEventListener('click', () => {
      const trigger = mobileOpen ? menuButton : activeEntry?.trigger;
      closeMenu();
      trigger?.focus({ preventScroll: true });
    });

    menuButton.addEventListener('click', () => {
      if (mobileOpen) {
        closeMenu();
      } else {
        root.setAttribute('data-wem-drawer-used', '');
        mobileOpen = true;
        render();
        navigation.scrollTop = 0;
        menu.querySelector('button:not([hidden]), a')?.focus({ preventScroll: true });
      }
    });

    function isMouseClick(event) {
      return event.detail > 0 && (!event.pointerType || event.pointerType === 'mouse');
    }

    for (const entry of entries) {
      entry.item.addEventListener('pointerenter', (event) => {
        if (desktop.matches && event.pointerType === 'mouse' && activeEntry === entry) {
          clearTimeout(hoverCloseTimer);
        }
      });

      entry.trigger.addEventListener('pointerenter', (event) => {
        if (!desktop.matches || event.pointerType !== 'mouse' || activeEntry === entry) return;
        if (activeEntry?.panel.querySelector(':focus-visible')) return;
        if (utilityMenus.some(utility => utility.open && utility.querySelector(':focus-visible'))) return;

        closePanel();
        activeEntry = entry;
        for (const utility of utilityMenus) utility.open = false;
        hoverOpened = true;
        render();
      });

      entry.item.addEventListener('pointerleave', (event) => {
        if (!desktop.matches || event.pointerType !== 'mouse') return;
        if (activeEntry !== entry || !hoverOpened) return;

        hoverCloseTimer = setTimeout(() => {
          if (!entry.panel.contains(document.activeElement)) closeMenu();
        }, hoverCloseDelay);
      });

      entry.trigger.addEventListener('click', (event) => {
        if (hoverOpened && activeEntry === entry && isMouseClick(event)) {
          hoverOpened = false;
          clearTimeout(hoverCloseTimer);
          return;
        }

        const opening = activeEntry !== entry;
        const drill = opening && entry.back && !desktop.matches;
        if (drill) primaryScroll = navigation.scrollTop;
        closePanel();
        if (opening) activeEntry = entry;
        render();

        if (drill) {
          navigation.scrollTop = 0;
          entry.back.focus({ preventScroll: true });
        }
      });

      entry.back?.addEventListener('click', () => {
        returnToTrigger(entry);
      });

      for (const group of entry.groups) {
        if (!entry.isMega) {
          // Keep the flyout open while the pointer moves from its parent row
          // into the submenu; close it after leaving the complete row/flyout area.
          group.item?.addEventListener('pointerenter', (event) => {
            if (desktop.matches && event.pointerType === 'mouse') clearTimeout(groupHoverTimer);
          });
          group.item?.addEventListener('pointerleave', (event) => {
            if (!desktop.matches || event.pointerType !== 'mouse' || activeGroup !== group) return;
            if (event.relatedTarget && group.item.contains(event.relatedTarget)) return;
            clearTimeout(groupHoverTimer);
            groupHoverTimer = setTimeout(() => {
              if (activeEntry === entry && activeGroup === group && !group.item.contains(document.activeElement)) {
                activeGroup = null;
                groupHoverOpened = false;
                render();
              }
            }, 140);
          });

          // Opening a group can move its siblings. Wait for actual pointer movement
          // before treating a newly positioned button as a hover target.
          group.button.addEventListener('pointermove', (event) => {
            if (!desktop.matches || event.pointerType !== 'mouse' || pointedGroup === group) return;
            clearTimeout(groupHoverTimer);
            pointedGroup = group;
            if (activeGroup === group) return;

            groupHoverTimer = setTimeout(() => {
              if (activeEntry !== entry || activeGroup?.links.querySelector(':focus-visible')) return;
              activeGroup = group;
              groupHoverOpened = true;
              render();
            }, groupHoverDelay);
          });

          group.button.addEventListener('pointerleave', (event) => {
            if (event.pointerType !== 'mouse' || pointedGroup !== group) return;
            clearTimeout(groupHoverTimer);
            pointedGroup = null;
          });
        }

        group.button.addEventListener('click', (event) => {
          clearTimeout(groupHoverTimer);
          if (groupHoverOpened && activeGroup === group && isMouseClick(event)) {
            groupHoverOpened = false;
            return;
          }

          groupHoverOpened = false;
          activeGroup = activeGroup === group ? null : group;
          render();
        });
      }
    }

    root.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      clearTimeout(hoverCloseTimer);
      clearTimeout(groupHoverTimer);
      if (activeGroup) {
        const { button } = activeGroup;
        groupHoverOpened = false;
        activeGroup = null;
        render();
        button.focus();
      } else if (activeEntry) {
        returnToTrigger(activeEntry);
      } else if (mobileOpen) {
        closeMenu();
        menuButton.focus();
      } else {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    });

    root.addEventListener('click', (event) => {
      if (!event.target.closest('a[href]') || event.defaultPrevented) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      closeMenu();
    });

    root.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !root.contains(event.relatedTarget)) closeMenu();
    });

    document.addEventListener('click', (event) => {
      if (root.contains(event.target)) return;
      if (!activeEntry && !mobileOpen) return;

      const previousFocus = document.activeElement;
      const restoreFocus = desktop.matches ? activeEntry?.trigger : menuButton;
      closeMenu();

      if (root.contains(previousFocus) && !previousFocus.getClientRects().length) {
        restoreFocus?.focus();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented || root.contains(event.target)) return;
      if (hoverOpened) closeMenu();
    });

    desktop.addEventListener('change', () => {
      const previousFocus = document.activeElement;
      const desktopFocus = activeEntry?.trigger || menu.querySelector('[data-wem-trigger], a');
      closeMenu();

      if (root.contains(previousFocus) && !previousFocus.getClientRects().length) {
        (desktop.matches ? desktopFocus : menuButton)?.focus();
      }
    });

    window.addEventListener('resize', () => {
      updateOverlayTop();
      fitDropdown();
    });
    window.addEventListener('scroll', updateOverlayTop, { passive: true });
    // Keep the menu open if a visitor used the static link while the script was loading.
    const openedThroughFallback = !desktop.matches && window.location.hash === '#' + navigation.id;
    mobileOpen = openedThroughFallback;
    render();
    root.setAttribute('data-wem-ready', '');

    if (openedThroughFallback) {
      // Consume the static anchor so closing the drawer and refreshing starts closed.
      window.history.replaceState(window.history.state, '', window.location.href.split('#')[0]);
      menuButton.focus();
      updateOverlayTop();
    }
  }
})();
