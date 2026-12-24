// Only two scoped rules are accepted. User selectors and raw HTML never enter the preview.
const splitList = (s) => s.split(/,(?![^()]*\))/).map((x) => x.trim());
function timeText(n) {
  return w.unit ? n / 1000 + 's' : n + 'ms';
}
function rule(m) {
  const rows = m.rows.filter((r) => r.on);
  if (m.scope === 'none' || (m.scope === 'list' && !rows.length)) return 'none';
  const item = (r, k) => k + ' ' + timeText(r.d) + ' ' + r.e + ' ' + timeText(r.l);
  return m.scope === 'all' ? item(first(m), 'all') : rows.map((r) => item(r, props[r.i])).join(',\n    ');
}
function css(m, extra = false) {
  const block = (k, b) =>
    k +
    ' {\n' +
    m.rows.map((r) => '  ' + props[r.i] + ': ' + r[b] + ';').join('\n') +
    (m.placement === (b === 'b') ? '\n  transition: ' + rule(m) + ';' : '') +
    '\n}';
  return block('.box', 'a') + '\n\n' + block('.scene.active .box' + (extra ? realSelector(m) : ''), 'b');
}
function check(ok, msg) {
  if (!ok) throw Error(msg);
}
function readStyle(s) {
  const style = document.createElement('div').style;
  for (const raw of s.split(';').filter((v) => v.trim())) {
    const j = raw.indexOf(':'),
      k = raw.slice(0, j).trim().toLowerCase(),
      v = raw.slice(j + 1).trim();
    check(
      j > 0 &&
        [
          ...props,
          'transition',
          'transition-duration',
          'transition-delay',
          'transition-timing-function',
          'transition-property',
        ].includes(k),
      '请检查声明名称，使用实验室支持的属性。',
    );
    check(
      !/^(inherit|initial|revert|unset|revert-layer)$/i.test(v) &&
        CSS.supports(k, v) &&
        !/[{}<>\\]|(?:url|var|calc)\s*\(/i.test(v),
      '请检查 ' + k + ' 的数值、单位或函数。',
    );
    style.setProperty(k, v);
  }
  return style;
}
function transParts(s) {
  const result = [0, 0, 0, 1];
  if (s === 'none') return result;
  const used = new Set();
  let last = -1;
  for (const token of s.matchAll(/([a-zA-Z]+)\(([^()]*)\)/g)) {
    const name = token[1],
      v = token[2].split(',').map((x) => x.trim());
    check(
      ['translate', 'translateX', 'translateY', 'rotate', 'scale', 'scaleX'].includes(name),
      '仅支持移动、旋转和等比缩放。',
    );
    const i = name === 'rotate' ? 2 : name.startsWith('scale') ? 3 : name === 'translateY' ? 1 : 0;
    check(
      i >= last && !used.has(i) && v.length <= (name === 'translate' ? 2 : 1),
      '请按平移、旋转、缩放顺序各写一次。',
    );
    last = i;
    used.add(i);
    v.forEach((a, j) => {
      const n = parseFloat(a);
      check(
        Number.isFinite(n) &&
          (i === 3 ? /^[\d.-]+$/.test(a) : n === 0 || a.endsWith(i === 2 ? 'deg' : 'px')) &&
          Math.abs(n) <= [360, 260, 360, 3][i + j],
        '变换超出面板范围，请使用 px、deg 和无单位倍率。',
      );
      result[i + j] = n;
      used.add(i + j);
    });
  }
  check(used.size && !s.replace(/[a-zA-Z]+\([^()]*\)/g, '').trim(), '请检查变换函数。');
  return result;
}
// A one-axis scale and a full transform do not share four independent parameters.
function mixedScale(r) {
  return r.a.startsWith('scaleX(') !== r.b.startsWith('scaleX(');
}
function normalize(i, s) {
  check(s, '请在两个状态中填写相同的属性。');
  if (!i) {
    check(!s.includes('scaleX') || /^scaleX\([^)]+\)$/.test(s), 'scaleX 请单独使用。');
    const v = transParts(s);
    return s.startsWith('scaleX(') && !s.includes(' ') ? s : tr(...v);
  }
  if (i === 1) {
    check(+s >= 0 && +s <= 1, '不透明度应在 0–1 之间。');
    return s;
  }
  if (i === 2 || i === 3) {
    const a = document.createElement('canvas').getContext('2d');
    a.fillStyle = '#010203';
    a.fillStyle = s;
    const color = a.fillStyle;
    a.fillStyle = '#040506';
    a.fillStyle = s;
    check(
      color === a.fillStyle && /^#[a-f0-9]{6}$/i.test(color) && !/currentcolor/i.test(s),
      '请使用不透明的十六进制或 RGB 颜色。',
    );
    return color;
  }
  if (i === 7) {
    check(s === 'none' || /^rgba?\([\d., ]+\)( -?[\d.]+px){2,4}$/.test(s), '阴影面板支持一层 RGB 阴影。');
    return s;
  }
  check(/^[\d.]+px$/.test(s) && parseFloat(s) <= 400, '尺寸与圆角支持 0–400px。');
  return s;
}
function parse(text, m) {
  text = text.replace(/\/\*[\s\S]*?\*\//g, '').trim();
  const parts = text.match(/^\.box\s*\{([^{}]*)\}\s*\.scene\.active\s+\.box\s*\{([^{}]*)\}$/);
  check(parts, '保留 .box 与 .scene.active .box 两个规则。');
  const a = readStyle(parts[1]),
    b = readStyle(parts[2]);
  const has = (s) => [...s].some((k) => k.startsWith('transition'));
  check(!(has(a) && has(b)), '请只在基础或目标状态的一处设置过渡。');
  const style = has(b) ? b : a;
  check(
    !style.transitionBehavior || splitList(style.transitionBehavior).every((v) => v === 'normal'),
    '当前面板支持连续过渡。',
  );
  const keys = splitList(style.transitionProperty || 'all');
  const list = (k, f, j) => {
    const l = splitList(style[k] || f);
    return l[j % l.length];
  };
  const ids = [
    ...new Set(
      [...a, ...b]
        .map((k) => (k.startsWith('border-') && k.endsWith('-radius') ? 6 : props.indexOf(k)))
        .filter((i) => i >= 0),
    ),
  ];
  check(ids.length && ids.length <= 4, '请配置 1–4 项属性。');
  check(
    keys.every((k) => ['none', 'all'].includes(k) || ids.includes(props.indexOf(k))) &&
      (!keys.includes('all') || keys.length === 1),
    '过渡项需匹配变化属性，all 请单独使用。',
  );
  // Normalizing mismatched transform lists can change matrix interpolation.
  if (ids.includes(0)) {
    const names = s => [...s.matchAll(/([a-zA-Z]+)\(/g)].map(v => v[1].replace(/^translate[XY]$/, 'translate'));
    const from = names(a.transform), to = names(b.transform);
    if (![...from, ...to].includes('scaleX'))
      check(from.every((n, i) => !to[i] || to[i] === n),
        '两端变换函数顺序不匹配，无法可靠拆解。请用相同顺序，可用零位移、零角度或倍率 1 补齐。');
  }
  const rows = ids.map((i) => {
    const k = props[i],
      j = keys.includes('all') ? 0 : keys.lastIndexOf(k);
    const r = track(
      i,
      0,
      'ease',
      0,
      normalize(i, a.getPropertyValue(k)),
      normalize(i, b.getPropertyValue(k)),
    );
    if (j < 0) {
      r.on = keys[0] === 'none';
      return r;
    }
    const ms = (k) => {
      const v = list(k, '0s', j);
      const n = parseFloat(v) * (v.endsWith('ms') ? 1 : 1000);
      check(
        Math.abs(n - Math.round(n)) < 1e-8 && (!parseFloat(v) || Math.round(n) !== 0),
        '本面板时间精度为 1ms，请换成整毫秒。',
      );
      return Math.round(n);
    };
    r.d = ms('transitionDuration');
    r.l = ms('transitionDelay');
    r.e = list('transitionTimingFunction', 'ease', j).replace(/^step-(start|end)$/, 'steps(1, $1)');
    check(
      r.d >= 0 && r.d <= 5000 && r.l >= -2000 && r.l <= 3000,
      '时长支持 0–5000ms，延迟支持 −2000–3000ms。',
    );
    check(
      Object.hasOwn(curves, r.e) ||
        (/^steps\(\d+(, (start|end))?\)$/.test(r.e) && coords(r.e)[0] <= 30) ||
        (r.e.startsWith('cubic-bezier') && coords(r.e).every((n) => n >= -0.45 && n <= 1.45)),
      '缓动超出面板范围。',
    );
    return r;
  });
  return { ...m, rows, placement: has(b), scope: ['all', 'none'].includes(keys[0]) ? keys[0] : 'list' };
}
function code() {
  const m = w.m,
    txt = css(m);
  $('editor').hidden = w.tab !== 0;
  $('output').hidden = !w.tab;
  $('editor').readOnly = w.solved || (w.kind === 'task' && Array.isArray(tasks[w.i][3]));
  if (document.activeElement !== $('editor') || w.raw === null) $('editor').value = w.raw ?? txt;
  all('[data-tab]').forEach((b) => b.classList.toggle('on', +b.dataset.tab === w.tab));
  $('output').textContent =
    w.tab === 2
      ? html(m)
      : w.tab === 1
        ? m.rows
            .map((r) => {
              const t = timing(m, r);
              return (
                props[r.i] +
                ' · ' +
                (enabled(m, r) ? '持续 ' + t.d + 'ms · ' + t.e + ' · 延迟 ' + t.l + 'ms' : '瞬间切换')
              );
            })
            .join('\n') +
          '\n\n' +
          txt
        : '';
  $('explainRules').hidden = w.tab !== 1;
  if (w.tab === 1) {
    $('explainRules').innerHTML =
      m.rows
        .map((r, i) => {
          const t = timing(m, r);
          return (
            '<div class="row">' +
            [props[r.i], timeText(t.d), t.e, timeText(t.l)]
              .map((s, j) => '<button data-rule="' + i + '-' + j + '">' + s + '</button>')
              .join('') +
            '</div>'
          );
        })
        .join('') + '<small>点击片段，定位对应参数。时间项按面板保存，未启用项不会产生过渡。</small>';
    all('[data-rule]').forEach(
      (b) =>
        (b.onclick = () => {
          const [i, j] = b.dataset.rule.split('-').map(Number);
          w.index = i;
          fields();
          curve();
          paint();
          main.classList.remove('foldL');
          const el = [
            document.querySelector('[data-row="' + i + '"]'),
            document.querySelector('[data-k=d]'),
            document.querySelector('.fx'),
            document.querySelector('[data-k=l]'),
          ][j];
          const lane = all('.lane')[i];
          if (lane)
            lane.animate([{ outline: '3px solid #6252df' }, { outline: '3px solid transparent' }], 1500);
          el.scrollIntoView({ block: 'center' });
          el.animate([{ outline: '3px solid #6252df' }, { outline: '3px solid transparent' }], 1200);
        }),
    );
  }
  $('diagnosis').textContent = w.err
    ? '草稿未应用 · ' + w.err
    : w.raw !== null
      ? '✓ 已应用，保留输入写法'
      : '编辑两个状态，或切换代码讲解查看时间配置';
  if (!w.err && [9, 11].includes(m.sample))
    $('diagnosis').textContent += ' · 本例分层展示，实际选择器见完整 HTML。';
  if (w.err && !codeTask()) $('diagnosis').textContent += (/[。！？]$/.test(w.err) ? '' : '。') + '修正草稿或还原代码后可继续调参，替换后可撤销。';
  $('diagnosis').className = w.err ? 'error' : '';
  $('format').disabled = !!w.err || w.solved || codeTask();
  $('restore').disabled = w.solved || codeTask();
  $('copy').disabled = $('download').disabled = !!w.err;
}
