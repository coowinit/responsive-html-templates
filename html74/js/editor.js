const longs = [
  'name',
  'duration',
  'timing-function',
  'delay',
  'iteration-count',
  'direction',
  'fill-mode',
  'play-state',
];
const value = (k, v) =>
  k === 'transform'
    ? 'translate(' + v[0] + 'px, ' + v[1] + 'px) rotate(' + v[2] + 'deg) scale(' + v[3] + ')'
    : v + (['width', 'height', 'border-radius'].includes(k) ? 'px' : '');
function declarations(o) {
  return names
    .filter((k) => k in o)
    .map((k) => k + ': ' + value(k, o[k]) + ';')
    .join(' ');
}
const asTime = (x, u) => (u ? x / 1000 + 's' : x + 'ms');
function css(m, u = false) {
  const frames = m.k
    .filter((a) => Object.keys(a).length > 1)
    .map(
      (a) =>
        '  ' +
        a.p +
        '% { ' +
        declarations(a) +
        (a.e ? ' animation-timing-function: ' + a.e + ';' : '') +
        ' }',
    )
    .join('\n');
  return (
    '.box {\n' +
    (declarations(m.b) ? '  ' + declarations(m.b) + '\n' : '') +
    '  animation: ' +
    [asTime(m.d, u), m.e, asTime(m.l, u), m.n, m.g, m.f, m.s, m.name].join(' ') +
    ';\n}\n\n@keyframes ' +
    m.key +
    ' {\n' +
    frames +
    '\n}'
  );
}
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
const identifier = (s) =>
  /^[a-zA-Z_][a-zA-Z0-9_-]{0,39}$/.test(s) &&
  !/^(none|initial|inherit|unset|revert|revert-layer|default|linear|ease|ease-in|ease-out|ease-in-out|normal|reverse|alternate|alternate-reverse|running|paused|forwards|backwards|both|infinite|step-start|step-end|auto)$/i.test(
    s,
  );
function easing(e) {
  e = e
    .replace(/^step-(start|end)$/, 'steps(1, $1)')
    .replace(/^steps\((\d+)\)$/, 'steps($1, end)')
    .replace('jump-', '');
  if (Object.hasOwn(curves, e)) return e;
  if (/^steps\(\d+, (start|end)\)$/.test(e) && coords(e)[0] <= 30) return e;
  if (
    e.startsWith('cubic-bezier(') &&
    coords(e).every((v, i) => v >= (i % 2 ? -0.45 : 0) && v <= (i % 2 ? 1.45 : 1))
  )
    return e;
  throw Error('请选择常用缓动、1–30 阶或纵坐标在 −0.45 到 1.45 之间的贝塞尔曲线。');
}
function hex(s) {
  if (/^#[0-9a-f]{6}$/i.test(s)) return s;
  const rgb = s.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
  check(rgb, '请使用不透明的十六进制颜色或 RGB。');
  return (
    '#' +
    rgb
      .slice(1)
      .map((v) => (+v).toString(16).padStart(2, '0'))
      .join('')
  );
}
function transform(s) {
  const a = [0, 0, 0, 1],
    seen = new Set();
  let last = -1;
  if (s === 'none') return a;
  for (let [, k, raw] of s.matchAll(/([a-zA-Z]+)\(([^()]*)\)/g)) {
    const i = { translate: 0, translateX: 0, translateY: 1, rotate: 2, scale: 3 }[k],
      v = raw.split(',').map((x) => x.trim());
    check(
      i >= last && (v.length === 1 || (k === 'translate' && v.length === 2)),
      '请按平移、旋转、等比缩放的顺序设置二维变换。',
    );
    last = i;
    v.forEach((s, j) => {
      const n = parseFloat(s);
      check(
        !seen.has(i + j) &&
          Number.isFinite(n) &&
          (i === 3 ? /^[+\d.e-]+$/.test(s) : n === 0 || s.endsWith(i === 2 ? 'deg' : 'px')) &&
          Math.abs(n) <= [500, 400, 1080, 4][i + j] &&
          (i !== 3 || n >= 0),
        '变换超出支持范围，请用 px、deg 与 0–4 倍缩放。',
      );
      seen.add(i + j);
      a[i + j] = n;
    });
  }
  check(seen.size, '无法识别变换函数。');
  return a;
}
function styleOf(s, base) {
  const style = document.createElement('div').style;
  for (const line of s
    .split(';')
    .map((x) => x.trim())
    .filter(Boolean)) {
    const parts = line.split(':'),
      k = parts[0].trim().toLowerCase(),
      v = parts[1]?.trim();
    check(
      parts.length === 2 &&
        (names.includes(k) ||
          (base
            ? k === 'animation' || longs.some((z) => 'animation-' + z === k)
            : k === 'animation-timing-function')),
      '不支持的声明 ' + k + '。请检查属性名和分号。',
    );
    check(
      v &&
        CSS.supports(k, v) &&
        !/(?:var|calc|url|env)\s*\(|\b(?:inherit|initial|unset|revert|revert-layer)\b/i.test(v),
      '请检查 ' + k + ' 的数值、单位或函数。',
    );
    style.setProperty(k, v);
  }
  const vals = {};
  for (const k of names) {
    let v = style.getPropertyValue(k);
    if (!v) continue;
    if (k === 'transform') vals[k] = transform(v);
    else if (k === 'background-color') vals[k] = hex(v);
    else if (k === 'opacity') {
      check(+v >= 0 && +v <= 1, '不透明度范围为 0–1。');
      vals[k] = +v;
    } else {
      check(/^[\d.]+px$/.test(v) && parseFloat(v) <= 500, '尺寸和圆角请使用单一 0–500px 数值。');
      vals[k] = parseFloat(v);
    }
  }
  if (!base && style.animationTimingFunction) vals.e = easing(style.animationTimingFunction);
  return [style, vals];
}
function parse(raw, sample) {
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, ' ').trim();
  check(text.length < 16000 && !/[<>\\]/.test(text), '请只输入实验室 CSS。');
  const base = text.match(/\.box\s*\{([^{}]*)\}/);
  check(base, '需要一个完整的 .box 规则。');
  const rule = text
    .replace(base[0], '')
    .trim()
    .match(/^@keyframes\s+([\w-]+)\s*\{([\s\S]*)\}$/);
  check(rule && identifier(rule[1]), '需要一个 @keyframes 规则，名称请用英文字母开头，避开 CSS 关键字。');
  const [a, b] = styleOf(base[1], true),
    name = a.animationName || 'none';
  check(name === 'none' || identifier(name), '一次只支持一个动画。请检查名称或简写。');
  const ms = (s, min, max) => {
    if (!s || s === 'auto') return 0;
    const n = parseFloat(s) * (s.endsWith('ms') ? 1 : 1000);
    check(
      /^[+\d.e-]+m?s$/.test(s) && Math.abs(Math.round(n) - n) < 0.00001 && n >= min && n <= max,
      '请用整数毫秒，时长 0–10000ms，延迟 −5000～5000ms。',
    );
    return Math.round(n);
  };
  const n = a.animationIterationCount || '1',
    g = a.animationDirection || 'normal',
    f = a.animationFillMode || 'none',
    s = a.animationPlayState || 'running';
  check(
    (n === 'infinite' || (+n >= 0 && +n <= 10)) &&
      dirs.includes(g) &&
      fills.includes(f) &&
      ['paused', 'running'].includes(s),
    '仅支持一组动画参数，次数为 0–10 或 infinite。',
  );
  // Keep the original functions until the cascade at each offset has been resolved.
  const functions = new Map();
  const map = new Map([
    [0, { p: 0 }],
    [100, { p: 100 }],
  ]);
  let remaining = rule[2].replace(/([^{}]+)\{([^{}]*)\}/g, (_, selectors, block) => {
    const [frameStyle, v] = styleOf(block, false);
    for (let pos of selectors
      .toLowerCase()
      .split(',')
      .map((x) => x.trim())) {
      const p = pos === 'from' ? 0 : pos === 'to' ? 100 : /^\d{1,3}%$/.test(pos) ? parseInt(pos) : NaN;
      check(p >= 0 && p <= 100, '关键帧请用 from、to 或 0%–100% 的整数。');
      const old = map.get(p);
      if (old && Object.keys(old).length > 1) {
        const conflict = old.e || v.e || names.some((n) => n in old && n in v);
        check(!conflict, p + '% 有重复属性或分段缓动，无法保证等效。请将该位置整理成一组声明。');
      }
      if (frameStyle.transform) functions.set(p, frameStyle.transform);
      map.set(p, { ...map.get(p), p, ...v });
    }
    return '';
  });
  const k = [...map.values()].sort((a, b) => a.p - b.p);
  check(
    !remaining.trim() && k.length <= 8 && k.some((a) => names.some((z) => z in a)),
    '请检查关键帧括号、属性与数量，含两端最多 8 帧。',
  );
  // A missing suffix may be padded by identity functions. A mismatch inside
  // the shared prefix triggers matrix interpolation, which can discard turns.
  if (functions.size) {
    let prev = null;
    for (const { p } of k) {
      if (!functions.has(p) && p !== 0 && p !== 100) continue;
      const list = Array.from((functions.get(p) || a.transform || 'none').matchAll(/([a-zA-Z]+)\(/g), (x) =>
        x[1].replace(/^translate[XY]$/, 'translate'),
      );
      if (prev)
        check(
          list.every((fn, i) => !prev.list[i] || prev.list[i] === fn),
          prev.p +
            '% 与 ' +
            p +
            '% 的变换函数不匹配，浏览器可能改用矩阵插值。请在两端按相同顺序写变换，可用 rotate(0deg) 等补齐。',
        );
      prev = { p, list };
    }
  }
  return model(k, {
    b,
    key: rule[1],
    name,
    d: ms(a.animationDuration, 0, 10000),
    e: easing(a.animationTimingFunction || 'ease'),
    l: ms(a.animationDelay, -5000, 5000),
    n: n === 'infinite' ? n : +n,
    g,
    f,
    s,
    sample,
  });
}
function codePanel() {
  const text = w.raw ?? css(w.m, w.sec);
  if ($('editor').value !== text) $('editor').value = text;
  $('editor').hidden = w.tab !== 0;
  $('output').hidden = w.tab !== 2;
  $('explainRules').hidden = w.tab !== 1;
  $('editor').readOnly = !!w.solved || isQuiz();
  if (w.tab === 2) $('output').textContent = exportPage(w.m);
  if (w.tab === 1)
    $('explainRules').innerHTML =
      '<p>基础样式在动画未生效时使用。点击下方片段定位对应控件。</p>' +
      ['名称', '单次时长', '分段缓动', '延迟', '次数', '方向', '填充', '播放状态']
        .map(
          (label, i) =>
            '<div><button data-focus="' +
            ['name', 'd', 'fx', 'l', 'n', 'g', 'f', 's'][i] +
            '">animation-' +
            longs[i] +
            '</button> ' +
            label +
            ' · ' +
            [w.m.name, w.m.d + 'ms', w.m.e, w.m.l + 'ms', w.m.n, w.m.g, w.m.f, w.m.s][i] +
            '</div>',
        )
        .join('') +
      w.m.k
        .map(
          (a) =>
            '<button data-focus-frame="' +
            a.p +
            '">' +
            a.p +
            '% · ' +
            round((a.p * w.m.d) / 100) +
            'ms</button>',
        )
        .join('');
  all('[data-tab]').forEach((b) => b.classList.toggle('on', +b.dataset.tab === w.tab));
  const bad = w.m.name !== w.m.key;
  $('diagnosis').textContent = w.err
    ? '草稿未应用 · ' + w.err + ' 预览保留上次有效配置。'
    : bad
      ? '名称没有关联，请让 animation-name 和 @keyframes 名称一致。'
      : w.raw !== null
        ? '✓ 已应用，保留输入写法。导出使用等效规范写法。'
        : '修改 .box 或 @keyframes，画布和参数将同步更新。';
  $('diagnosis').className = w.err || bad ? 'error' : '';
  for (let id of ['copy', 'download', 'format'])
    $(id).disabled = !!w.err || (id === 'format' && (w.solved || codeOnly() || isQuiz()));
  $('restore').disabled = w.raw === null || w.solved || isQuiz();
  $('restore').textContent = codeOnly() ? '恢复题目代码' : w.err ? '采用当前参数' : '还原代码';
}
