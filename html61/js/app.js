(function () {
    'use strict';
    const { categories, buttons, filterButtons, getCode } = window.BUTTON_LIBRARY;
    const $ = id => document.getElementById(id);
    const gallery = $('gallery');
    const search = $('search');
    const dialog = $('code-dialog');
    const output = $('code-output');
    const toast = $('toast');
    const categoryNames = new Map(categories);
    const byId = new Map(buttons.map(button => [button.id, button]));
    const copyIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
    const codeIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></svg>';
    const heartIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20.8 8.6c0 4-8.8 9.4-8.8 9.4S3.2 12.6 3.2 8.6a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z"/></svg>';
    const checkIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>';
    const storageKey = 'html61.favorites.v1';
    const favorites = loadFavorites();
    let favoritesOnly = false;
    let category = 'all';
    let selected = null;
    let format = 'css';
    let dialogTrigger = null;
    let toastTimer;
    let dialogCopyTimer;
    const cardCopyTimers = new WeakMap();

    function loadFavorites() {
        try {
            const raw = JSON.parse(localStorage.getItem(storageKey) || '[]');
            return new Set(Array.isArray(raw) ? raw.filter(id => byId.has(id)) : []);
        } catch (_) {
            return new Set();
        }
    }
    function saveFavorites() {
        try {
            localStorage.setItem(storageKey, JSON.stringify([...favorites]));
            return true;
        } catch (_) {
            return false;
        }
    }
    function updateFavoriteCount() {
        $('favorite-count').textContent = favorites.size;
        $('favorites-filter').setAttribute('aria-pressed', String(favoritesOnly));
    }
    function updateFavoriteButton(el, button) {
        const isFavorite = favorites.has(button.id);
        el.setAttribute('aria-pressed', String(isFavorite));
        el.setAttribute('aria-label', (isFavorite ? '取消收藏：' : '收藏：') + button.name);
        el.title = isFavorite ? '取消收藏' : '收藏';
    }

    // Only the bundled, trusted definitions are rendered as markup.
    // Search input is never interpolated into HTML or CSS.
    const style = document.createElement('style');
    style.id = 'button-library-styles';
    style.textContent = buttons.map(button => button.css).join('\n\n');
    document.head.append(style);
    $('total-count').textContent = buttons.length;

    for (const [key, name] of [['all', '全部'], ...categories]) {
        const count = key === 'all' ? buttons.length : buttons.filter(b => b.category === key).length;
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'category';
        el.dataset.category = key;
        el.setAttribute('aria-pressed', String(key === category));
        el.append(document.createTextNode(name));
        const number = document.createElement('span');
        number.textContent = count;
        el.append(number);
        $('categories').append(el);
    }

    function card(button) {
        const node = document.createElement('article');
        node.className = 'button-card';
        node.dataset.id = button.id;
        const preview = document.createElement('div');
        preview.className = 'preview';
        preview.innerHTML = button.html;
        const info = document.createElement('div');
        info.className = 'card-info';
        info.innerHTML = '<div class="card-heading"><h3></h3><button type="button" class="favorite-btn" data-action="favorite">' + heartIcon + '</button></div><div class="card-meta"><p class="card-en"></p><span class="card-id"></span></div><div class="card-actions"><button type="button" class="copy-btn" data-action="copy">' + copyIcon + '复制 CSS</button><button type="button" data-action="code">' + codeIcon + '查看代码</button></div>';
        info.querySelector('h3').textContent = button.name;
        info.querySelector('.card-id').textContent = button.id;
        info.querySelector('.card-en').textContent = button.nameEn;
        updateFavoriteButton(info.querySelector('[data-action="favorite"]'), button);
        info.querySelector('[data-action="copy"]').setAttribute('aria-label', '复制 CSS：' + button.name);
        info.querySelector('[data-action="code"]').setAttribute('aria-label', '查看代码：' + button.name);
        node.append(preview, info);
        return node;
    }
    function render() {
        const filtered = filterButtons(category, search.value, favoritesOnly ? favorites : null);
        const fragment = document.createDocumentFragment();
        filtered.forEach(b => fragment.append(card(b)));
        gallery.replaceChildren(fragment);
        $('empty').hidden = filtered.length !== 0;
        $('results-title').textContent = (favoritesOnly ? '我的收藏' : '') + (category === 'all' ? (favoritesOnly ? '' : '全部按钮') : (favoritesOnly ? ' · ' : '') + categoryNames.get(category) + '按钮');
        $('empty-title').textContent = favoritesOnly && !favorites.size ? '还没有收藏的按钮' : '没有找到匹配的按钮';
        $('empty-description').textContent = favoritesOnly && !favorites.size ? '返回全部按钮，点击心形图标添加收藏。' : '尝试其他关键词或查看全部分类。';
        updateFavoriteCount();
        $('result-count').textContent = '显示 ' + filtered.length + ' / ' + buttons.length + ' 种样式';
        $('categories').querySelectorAll('button').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.category === category)));
    }
    function revealResults() {
        const heading = $('results-title');
        if (heading.getBoundingClientRect().top < document.querySelector('.toolbar').getBoundingClientRect().bottom) {
            heading.scrollIntoView({block: 'start'});
        }
    }
    $('favorites-filter').addEventListener('click', () => {
        favoritesOnly = !favoritesOnly;
        render();
        revealResults();
    });
    $('categories').addEventListener('click', event => {
        const target = event.target.closest('[data-category]');
        if (!target) return;
        category = target.dataset.category;
        render();
        revealResults();
    });
    search.addEventListener('input', () => { render(); revealResults(); });
    $('reset').addEventListener('click', () => {
        category = 'all';
        favoritesOnly = false;
        search.value = '';
        render();
        search.focus();
    });
    document.querySelectorAll('.theme-option').forEach(el => el.addEventListener('click', () => {
        document.body.dataset.preview = el.dataset.theme;
        document.querySelectorAll('.theme-option').forEach(option => option.setAttribute('aria-pressed', String(option === el)));
    }));

    function notify(message) {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('visible');
        toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
    }
    const labels = { css: 'CSS', html: 'HTML', full: '完整代码' };
    function updateCode() {
        clearTimeout(dialogCopyTimer);
        $('copy-code').classList.remove('is-copied');
        $('copy-help').classList.remove('success', 'error');
        output.value = getCode(selected, format);
        output.scrollTop = 0;
        output.scrollLeft = 0;
        $('copy-code').textContent = '复制 ' + labels[format];
        dialog.querySelectorAll('[data-format]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.format === format)));
        $('copy-help').textContent = '完整代码包含独立 CSS 和对应 HTML，可直接粘贴到 HTML 页面。';
    }
    function openCode(button, initialFormat = 'css', trigger = document.activeElement) {
        selected = button;
        format = initialFormat;
        dialogTrigger = trigger;
        $('dialog-id').textContent = button.id + ' / ' + button.nameEn;
        $('dialog-title').textContent = button.name;
        $('dialog-preview').innerHTML = button.html;
        updateCode();
        if (!dialog.open) dialog.showModal();
        $('close-dialog').focus();
    }
    function closeCode() {
        if (dialog.open) dialog.close();
    }
    $('close-dialog').addEventListener('click', closeCode);
    dialog.addEventListener('click', event => {
        if (event.target === dialog) {
            const r = dialog.getBoundingClientRect();
            if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeCode();
        }
    });
    dialog.addEventListener('close', () => {
        if (dialogTrigger?.isConnected) dialogTrigger.focus();
    });
    dialog.querySelectorAll('[data-format]').forEach(el => el.addEventListener('click', () => {
        format = el.dataset.format;
        updateCode();
    }));

    // HTTPS/localhost/file (where supported); legacy fallback; then manual selection.
    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return true;
            } catch (_) { /* Try legacy copy below. */ }
        }
        const target = document.createElement('textarea');
        target.value = text;
        target.setAttribute('readonly', '');
        target.style.cssText = 'position:fixed;left:0;top:0;opacity:0;width:1px;height:1px;pointer-events:none;';
        const previous = document.activeElement;
        (dialog.open ? dialog : document.body).append(target);
        target.focus();
        target.select();
        target.setSelectionRange(0, target.value.length);
        let copied = false;
        try { copied = document.execCommand('copy'); } catch (_) { /* Manual selection follows. */ }
        target.remove();
        if (previous?.isConnected) previous.focus();
        return copied;
    }
    function markCardCopied(trigger, button) {
        if (!trigger?.isConnected || trigger.dataset.action !== 'copy') return;
        clearTimeout(cardCopyTimers.get(trigger));
        trigger.classList.add('is-copied');
        trigger.innerHTML = checkIcon + '已复制';
        trigger.setAttribute('aria-label', '已复制 CSS：' + button.name);
        cardCopyTimers.set(trigger, setTimeout(() => {
            trigger.classList.remove('is-copied');
            trigger.innerHTML = copyIcon + '复制 CSS';
            trigger.setAttribute('aria-label', '复制 CSS：' + button.name);
        }, 1800));
    }
    function markDialogCopied(kind) {
        const el = $('copy-code');
        clearTimeout(dialogCopyTimer);
        el.classList.add('is-copied');
        el.textContent = '已复制 ' + labels[kind];
        $('copy-help').classList.remove('error');
        $('copy-help').classList.add('success');
        $('copy-help').textContent = '已复制 ' + labels[kind] + '，可直接粘贴使用。';
        dialogCopyTimer = setTimeout(() => {
            el.classList.remove('is-copied');
            el.textContent = '复制 ' + labels[format];
        }, 1800);
    }
    async function copy(button, kind, trigger, fromDialog = false) {
        const ok = await copyText(getCode(button, kind));
        if (ok) {
            notify(button.id + ' · 已复制 ' + labels[kind]);
            if (!fromDialog) markCardCopied(trigger, button);
            if (fromDialog && dialog.open && selected === button && format === kind) markDialogCopied(kind);
        } else {
            // A late clipboard rejection must not reopen a dialog the user closed
            // or replace another button/format they have already selected.
            if ((fromDialog && (!dialog.open || selected !== button || format !== kind)) ||
                (!fromDialog && (dialog.open || !trigger?.isConnected))) {
                notify('自动复制不可用，请重新打开代码手动复制');
                return;
            }
            openCode(button, kind, trigger);
            $('copy-help').classList.add('error');
            $('copy-help').textContent = '浏览器未允许自动复制。代码已选中，请按 Ctrl+C（Mac：⌘C）手动复制。';
            output.focus();
            output.select();
            notify('自动复制不可用，请手动复制');
        }
    }
    gallery.addEventListener('click', event => {
        const trigger = event.target.closest('[data-action]');
        if (!trigger) return; // Preview buttons do not trigger actual business actions.
        const button = byId.get(trigger.closest('.button-card').dataset.id);
        if (trigger.dataset.action === 'favorite') {
            const adding = !favorites.has(button.id);
            if (adding) favorites.add(button.id);
            else favorites.delete(button.id);
            const saved = saveFavorites();
            const message = adding ? '已添加收藏' : '已取消收藏';
            notify(button.id + ' · ' + message + (saved ? '' : '（仅本次会话）'));
            if (favoritesOnly && !adding) {
                const nextId = trigger.closest('.button-card').nextElementSibling?.dataset.id;
                const prevId = trigger.closest('.button-card').previousElementSibling?.dataset.id;
                render();
                const next = [...gallery.querySelectorAll('.button-card')].find(el => el.dataset.id === (nextId || prevId));
                (next?.querySelector('.favorite-btn') || $('favorites-filter')).focus();
            } else {
                updateFavoriteButton(trigger, button);
                updateFavoriteCount();
            }
        } else if (trigger.dataset.action === 'copy') copy(button, 'css', trigger);
        else openCode(button, 'css', trigger);
    });
    $('copy-code').addEventListener('click', () => copy(selected, format, dialogTrigger, true));
    render();
})();
