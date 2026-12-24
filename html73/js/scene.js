const art =
  'background:radial-gradient(circle at 72% 26%,#ffe7ab 0 8%,transparent 8.5%),linear-gradient(155deg,transparent 60%,#244b57 60%),linear-gradient(210deg,transparent 56%,#42837d 56%),linear-gradient(140deg,transparent 48%,#84b6a0 48%),linear-gradient(#98d2e8,#ffdeb7)';
const look = [
  '.box{background:#5749df;color:white;padding:13px 29px;border-radius:10px}',
  '.box{padding:15px 32px;border-bottom:2px solid;border-radius:4px}',
  '.box{font-size:78px;color:#5749df}',
  '.box{background:#5546e9;color:white;padding:16px 32px}',
  '.box{padding:10px;background:white;border-radius:15px;width:198px}.art{' +
    art +
    ';height:100px;border-radius:10px;margin-bottom:6px}small{display:block;color:#78829a}',
  '.scene{overflow:hidden;border-radius:15px}.box{width:248px;height:156px;' + art + '}',
  '.scene{padding-top:8px}.box{height:4px;width:100px;background:#5749df;transform-origin:left;border-radius:4px;margin-top:6px}',
  '.box{width:220px;font:inherit;padding:13px;border-radius:8px;background:white;border:1px solid #adb6cd}',
  '.scene{width:252px;height:162px;box-shadow:0 5px 20px #1e225218;overflow:hidden;border-radius:12px;background:#dce3f6;text-align:right;padding:12px}.box{position:absolute;inset:0 auto 0 0;width:140px;background:#343560;color:white;padding:15px;line-height:2;text-align:left}',
  '.scene{width:100px;height:50px;border-radius:30px}.box{width:40px;height:40px;border-radius:50%;margin:5px;background:white;box-shadow:0 2px 8px #1e234332}',
  '.scene{width:255px;padding:14px;background:white;border-radius:12px;box-shadow:0 4px 18px #21255410;border:1px solid #e4e6f2}.box{overflow:hidden;font-weight:400;font-size:14px}.box div{padding-top:10px;line-height:1.8}',
  '.scene{' +
    art +
    ';width:248px;height:170px;border-radius:15px;overflow:hidden}.box{position:absolute;inset:0;background:#13244599}.caption{position:absolute;top:72px;left:0;right:0;color:white;text-align:center;font-size:20px}',
];
function realSelector(m) {
  return m.trigger === 1
    ? ', .scene.canHover:hover .box'
    : m.trigger === 3
      ? ', .scene:focus-within .box'
      : '';
}
function markup(m) {
  const i = m.sample,
    s = i < 0 ? 'F<sup>↗</sup>' : samples[i][2];
  return (
    '<div class="scene" ' +
    (i === 7 ? '' : 'role="button" tabindex="0" aria-label="切换效果"') +
    '>' +
    ({ 6: '精选作品', 8: '☰ 菜单', 10: '如何触发 CSS 过渡？　⌄' }[i] || '') +
    (i === 7
      ? '<input class="box" placeholder="搜索课程" aria-label="搜索课程">'
      : '<div class="box">' + s + '</div>') +
    (i === 11 ? '<div class="caption">探索山野　↗</div>' : '') +
    '</div>'
  );
}
const baseLook = (m) =>
  '*{box-sizing:border-box}.scene{position:relative;display:flow-root;font:600 16px/1.6 system-ui;color:#28324a;cursor:pointer}.scene:focus-visible{outline:2px solid #7063eb;outline-offset:4px}' +
  (m.sample < 0
    ? '.box{display:flex;align-items:center;justify-content:center;width:150px;height:110px;color:white;background:#5947e8;font:bold 76px Arial;border-radius:15px;box-shadow:0 10px 22px #4a36c32a}sup{font:26px Arial;align-self:flex-start;margin-top:15px}'
    : look[m.sample]);
const target = (m, i) =>
  m.sample === 9 && i === 2 ? '.scene' : m.sample === 11 && i === 0 ? '.caption' : '.box';
function realCSS(m) {
  if (![9, 11].includes(m.sample)) return css(m, true);
  return [...new Set(m.rows.map((r) => target(m, r.i)))]
    .map((sel) => {
      const rows = m.rows.filter((r) => target(m, r.i) === sel),
        part = {
          ...m,
          rows:
            m.scope === 'all'
              ? rows.map((r) => ({ ...r, d: first(m).d, l: first(m).l, e: first(m).e }))
              : rows,
        };
      return css(part, true)
        .replace(/\.box/g, sel)
        .replace(/(\.scene(?:\.active|\.canHover:hover|:focus-within)) \.scene/g, '$1');
    })
    .join('\n');
}
function interaction(el, mode) {
  if (mode === 1 && matchMedia('(hover:hover)').matches) el.classList.add('canHover');
  if (mode !== 3) {
    el.onclick = (e) => {
      if (!el.classList.contains('canHover') || e.detail === 0 || e.pointerType === 'touch')
        el.classList.toggle('active');
    };
    el.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        el.click();
      }
    };
  }
}
const reduce = '@media(prefers-reduced-motion:reduce){.scene,.scene *{transition:none!important}}';
function html(m) {
  return (
    '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Transition Lab · ' +
    (samples[m.sample]?.[0] || '实验') +
    '</title><style>body{margin:0;display:grid;min-height:100dvh;place-items:center;background:#f5f7fc;overflow-x:auto}' +
    baseLook(m) +
    (m.sample === 10 ? 'body{align-items:start;padding-top:max(10px,calc(50dvh - 72px))}' : '') +
    '\n' +
    realCSS(m) +
    '\n' +
    reduce +
    '</style>' +
    markup(m) +
    '<script>(' +
    interaction.toString() +
    ')(document.querySelector(".scene"),' +
    m.trigger +
    ')<\/script></html>'
  );
}
// The live component is driven by native transitions. Teaching frames use
// paused browser animations so seeking also works for colors and shadows.
function scene(host, m, live = false, marks = false) {
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  marks = marks && m.sample < 0;
  const ghost = marks
    ? '<div id="ghostA">' + markup(m) + '</div><div id="ghostB">' + markup(m) + '</div>'
    : '';
  root.innerHTML =
    '<style>' +
    baseLook(m) +
    '#world,#world>div{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content}#world{width:0;height:0}#world>div:not(#actual){pointer-events:none;opacity:.45}#ghostA .box,#ghostB .box{outline:2px dashed #77839d;background:transparent;color:transparent;box-shadow:none}#ghostB .box{outline-color:#119972}#world>#path{height:0;border-top:2px dashed #ada5ed;transform-origin:left}' +
    (live ? realCSS(m) + reduce : '') +
    (marks
      ? '.endpoint{position:absolute;pointer-events:none;font:600 11px/14px system-ui;color:#505e79;background:#f7f8fd;border-radius:3px;padding:0 3px}#tagB{color:#007360}'
      : '') +
    '</style><div id="world">' +
    ghost +
    '<div id="actual">' +
    markup(m) +
    '</div></div>';
  const world = root.querySelector('#world'),
    actual = root.querySelector('#actual');
  const set = (el, k) =>
    m.rows.forEach((r) => el.querySelector(target(m, r.i)).style.setProperty(props[r.i], r[k]));

  if (marks) {
    const tags = document.createElement('div');
    tags.innerHTML = '<span class="endpoint" id="tagA">A</span><span class="endpoint" id="tagB">B</span>';
    root.append(tags);
    root.querySelector('#ghostA').inert = root.querySelector('#ghostB').inert = true;
  }
  const keyframes = [];
  host.dataset.running = '0';
  if (live) {
    interaction(actual.firstChild, m.trigger);
    if (host === $('sceneHost') && w.kind === 'lesson' && w.i === 7 && m.trigger === 1) {
      const button = actual.firstChild,
        owner = w,
        key = m.placement ? 'seenOne' : 'seenBoth';
      let inside = false;
      const observe = (on) => {
        if (!on && inside) {
          owner[key] = true;
          if (owner === w)
            $('live').textContent =
              '✓ 已观察' + (m.placement ? '仅目标' : '基础状态') + '往返。返回教学继续。';
        }
        inside = on;
      };
      button.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' && button.classList.contains('canHover')) observe(true);
      });
      button.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'mouse' && !button.classList.contains('active')) observe(false);
      });
      button.addEventListener('click', (e) => {
        if (!button.classList.contains('canHover') || e.pointerType === 'touch' || e.detail === 0)
          observe(button.classList.contains('active'));
      });
    }
    host.dataset.running = '0';
    for (const name of ['transitionrun', 'transitionstart', 'transitionend', 'transitioncancel']) {
      actual.addEventListener(name, (e) => {
        host.dataset.running = actual
          .getAnimations({ subtree: true })
          .filter((a) => a.playState === 'running').length;
      });
    }
  } else {
    set(actual, 'a');
    if (marks) for (const k of ['a', 'b']) set(root.querySelector('#ghost' + k.toUpperCase()), k);
    for (const r of m.rows) {
      const el = actual.querySelector(target(m, r.i)),
        k = props[r.i].replace(/-(.)/g, (_, s) => s.toUpperCase()),
        t = timing(m, r);
      const a = el.animate([{ [k]: r.a }, { [k]: r.b }], { duration: 1000, fill: 'forwards', easing: t.e });
      a.pause();
      a.currentTime = 0;
      keyframes.push([a, el, r]);
    }
  }
  const offset = (k) => {
    const r = m.rows.find((r) => r.i === 0);
    return r ? transParts(r[k]) : [0, 0, 0, 1];
  };
  const [x, y] = offset('a'),
    [u, v] = offset('b'),
    cx = m.sample < 0 ? (x + u) / 2 : 0,
    cy = m.sample < 0 ? (y + v) / 2 : 0;
  if (marks && $('route').checked && m.sample < 0)
    world.insertAdjacentHTML(
      'afterbegin',
      '<div id="path" style="width:' +
        Math.hypot(u - x, v - y) +
        'px;transform:translate(' +
        x +
        'px,' +
        y +
        'px) rotate(' +
        Math.atan2(v - y, u - x) +
        'rad)"></div>',
    );
  const motion = m.rows.find((r) => r.i === 0);
  const extentSamples = [0, 1];
  if (motion && finish(m, motion))
    for (let j = 1; j < 180; j++) extentSamples.push(progress(timing(m, motion).e, j / 180));
  const from = offset('a'),
    to = offset('b');
  const partsAt = (q) => from.map((v, i) => v + (to[i] - v) * q);
  function fit() {
    const dim = (i, f) =>
      Math.max(f, ...m.rows.filter((r) => r.i === i).flatMap((r) => [parseFloat(r.a), parseFloat(r.b)]));
    const w0 = dim(4, actual.offsetWidth),
      h0 = dim(5, actual.offsetHeight);
    let W = w0,
      H = h0;
    for (const q of extentSamples) {
      const [tx, ty, r, s] = partsAt(q),
        a = (r * Math.PI) / 180,
        c = Math.abs(Math.cos(a) * s),
        d = Math.abs(Math.sin(a) * s);
      if (![8, 9, 11].includes(m.sample)) {
        W = Math.max(W, 2 * Math.abs(tx - cx) + w0 * c + h0 * d);
        H = Math.max(H, 2 * Math.abs(ty - cy) + h0 * c + w0 * d);
      }
    }
    if (m.sample === 10) {
      const r = m.rows.find((a) => a.i === 5),
        hh = r ? Math.max(parseFloat(r.a), parseFloat(r.b)) : 88;
      H = hh + 56;
      actual.style.transform = 'translate(-50%,' + -H / 2 + 'px)';
    }
    const z = clamp(Math.min((host.clientWidth - 42) / W, (host.clientHeight - 34) / H), 0.05, 1);
    world.style.transform = 'scale(' + z + ') translate(' + -cx + 'px,' + -cy + 'px)';
    if (marks) {
      const area = host.getBoundingClientRect();
      for (const key of ['A', 'B']) {
        const b = root.querySelector('#ghost' + key + ' .box').getBoundingClientRect(),
          tag = root.querySelector('#tag' + key);
        tag.style.left = clamp((key === 'A' ? b.left : b.right - 14) - area.left, 1, area.width - 16) + 'px';
        tag.style.top = clamp(b.top - area.top - 16, 1, area.height - 16) + 'px';
      }
    }
  }
  fit();
  return {
    fit,
    show(t, before, index = 0) {
      let val = '';
      keyframes.forEach(([a, el, r], i) => {
        const { p, label, q } = phase(m, r, t, before);
        const easing = before || label === '等待中' ? 'linear' : timing(m, r).e;
        if (a.effect.getTiming().easing !== easing) a.effect.updateTiming({ easing });
        a.currentTime = p * 1000;
        if (i === index) {
          val = getComputedStyle(el).getPropertyValue(props[r.i]);
          if (r.i === 0) {
            if (mixedScale(r)) {
              val = '混合变换 · 按浏览器实际插值，省略分项读数';
              return;
            }
            const [x, y, angle, scale] = partsAt(q);
            val =
              'X ' +
              num(x) +
              ' · Y ' +
              num(y) +
              'px · ' +
              num(angle) +
              '° · ' +
              (r.a.includes('scaleX') ? 'X ' : '') +
              '×' +
              num(scale);
            if (Math.abs(angle) >= 360 && angle % 360 === 0) val += '（整圈）';
            if (scale < 0) val += r.a.includes('scaleX') ? '（水平翻转）' : '（双轴翻转）';
          }
        }
      });
      return val;
    },
  };
}
