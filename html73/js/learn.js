const basic = () => model([track(0, 600)]),
  linear = () => model([track(0, 1000, 'linear')]);
const tasks = [
  [
    '第一次过渡',
    '让卡片在 1 秒内向右移动 180px。',
    basic,
    (r) => r.d === 1000,
    'transform 1000ms ease',
    '两个端点相距 180px，持续 1000ms 就是 1 秒。',
    '观察 X 坐标',
    '保持端点不变，调整持续时间',
  ],
  [
    '快速反馈',
    '把持续时间改为 200ms。',
    basic,
    (r) => r.d === 200,
    'transform 200ms ease',
    '200ms 即 0.2 秒，距离不变时平均速度会提高。',
    '调整 duration',
    '选择 200 快捷值',
  ],
  [
    '时间换算',
    '用秒表示 1500ms，请使用 s 单位。',
    basic,
    (r) => r.d === 1500 && (w.raw ? declarationInfo().unit === 's' : w.unit),
    'transform 1.5s ease',
    '毫秒除以 1000 得秒。1500ms 与 1.5s 等效，本题练习秒的写法。',
    '切换时间单位',
    '1500 除以 1000',
  ],
  [
    '延迟启动',
    '保持 600ms 时长，等待 500ms 再移动。',
    basic,
    (r) => r.l === 500 && r.d === 600,
    'transform 600ms ease 500ms',
    '从触发到结束共 1100ms，前 500ms 停在 A。',
    '等待是 delay',
    '修改最后一项时间',
  ],
  [
    '指定属性',
    '保留背景色和位置变化，只让背景色过渡。',
    () => model([track(), track(2)]),
    (r, m) => m.scope === 'list' && !r.on && m.rows[1].on && m.rows[1].d > 0 && finish(m, m.rows[1]) > 0,
    'background-color 1000ms ease',
    '关闭位置的过渡后位置会立即改变。背景色仍由浏览器连续插值。',
    '保留两项属性',
    '取消 transform 的参与过渡',
  ],
  ...['linear', 'ease-in', 'ease-out', 'ease-in-out', 'steps(5, end)'].map((e, i) => [
    ['匀速运动', '慢速起步', '平稳停止', '两端缓慢', '阶梯运动'][i],
    [
      '匀速向右移动。',
      '选用 ease-in，让运动逐渐加快。',
      '选用 ease-out，接近终点时减速。',
      '选择开始和结束都慢的预设。',
      '分成 5 步，每一段结束时跳变。',
    ][i],
    basic,
    (r) =>
      r.e === e || (i === 0 && uniform(r.e)) ||
      (i === 4 && r.e === 'steps(5)') ||
      (i < 4 && r.e.startsWith('cubic') && coords(r.e).every((n, j) => n === curves[e][j])),
    'transform 600ms ' + e,
    [
      '时间和位移比例相同，300ms 时移动 90px。',
      '曲线起点较平，前半段移动不到一半。',
      '起步较快，后半段的位移小于一半。',
      '中点经过总位移的一半，但两端速度低于中段。',
      '每 120ms 跳变 36px，最后一次跳变发生在 600ms。',
    ][i],
    '打开曲线或五轨对比',
    ['观察直线', '找起点平缓的曲线', '找终点平缓的曲线', '找 S 形曲线', '选择 steps，阶梯数填 5'][i],
  ]),
  [
    '总时间计算',
    '时长 1000ms，延迟 300ms，触发后多久结束？',
    () => model([track(0, 1000, 'ease', 300)]),
    ['700ms', '1000ms', '1300ms'],
    '1300ms',
    '等待 300ms 后才开始变化，300 加 1000 等于 1300ms。',
    '先等待再运动',
    '两个正时间相加',
  ],
  [
    '位置预测',
    '从 0 匀速移动到 200px，经过一半时间在哪里？',
    () => model([track(0, 1000, 'linear', 0, tr(), tr(200))]),
    ['50px', '100px', '200px'],
    '100px',
    'linear 下时间和变化进度相同，200 × 0.5 得 100px。',
    '观察直线',
    '距离乘时间比例',
  ],
  [
    '负延迟预测',
    '时长 2000ms，延迟 −500ms，还能观察多久？',
    () => model([track(0, 2000, 'linear', -500)]),
    ['1500ms', '2000ms', '2500ms'],
    '1500ms',
    '开始时已经跳过前 500ms，可见时间为 2000 − 500 = 1500ms。',
    '负数表示提前',
    '从持续时间中扣除已跳过部分',
  ],
  [
    '缓动预测',
    '同向同程且无延迟，时间过半时谁走得更远？',
    () => model([track(0, 1000, 'ease-in')]),
    ['ease-in', 'ease-out', '一样远'],
    'ease-out',
    '时间过半时，ease-out 约 68.5%，ease-in 约 31.5%。',
    '比较曲线中点高度',
    '起步较快的会领先',
  ],
  [
    '缺少单位',
    '修改 CSS，为 1000 补上毫秒单位。',
    () => model(),
    (r) => r.d === 1000 && declarationInfo().unit === 'ms',
    'transform 1000ms ease',
    '时长属于时间值，应写单位。1000ms 会使过渡持续一秒。',
    '检查 transition',
    '数字后面紧跟 ms',
  ],
  [
    '时间顺序',
    '编辑 CSS 简写，持续 800ms、等待 200ms。',
    () => model([track(0, 200, 'ease', 800)]),
    (r) => r.d === 800 && r.l === 200 && declarationInfo().short,
    'transform 800ms ease 200ms',
    '第一个时间控制变化过程，第二个才是触发后的等待。',
    '查看两个时间',
    '交换原有两个时间',
  ],
  [
    '属性匹配',
    '编辑 CSS，改为只让 transform 过渡。',
    () => model(),
    (r, m) => m.scope === 'list' && r.on,
    'transform 1000ms ease',
    '只有位置发生变化，指定 opacity 无法使位置平滑变化。',
    '检查属性名',
    '把 opacity 改为 transform',
  ],
  [
    '双向恢复',
    '在 CSS 中把目标状态的过渡移到基础状态，保留 250ms。',
    () => ({ ...sampleModel(0), placement: true }),
    (r, m) => !m.placement && r.d === 250,
    '在 .box 内写 transition: background-color 250ms ease;',
    '基础规则持续匹配元素，进入和离开目标状态时都能使用这条过渡。',
    '比较两个规则',
    '剪切整条声明并放入第一个规则',
  ],
  [
    '商品卡片悬浮',
    '保留悬停，上移 10px 用 300ms，阴影加深用 400ms，均无延迟。',
    () => model([track(0, 600, 'ease-out', 0, tr(), tr(0, -4)), track(7, 600)], 4, 1),
    (r, m) =>
      m.trigger === 1 && r.d === 300 && r.b === tr(0, -10) && m.rows[1].d === 400 && !r.l && !m.rows[1].l,
    '目标 Y = −10px，transform 300ms ease-out, box-shadow 400ms ease',
    '负 Y 表示上移，阴影比上移晚 100ms 完成。两个属性分别配置。',
    '选择目标 B',
    '修改 Y 和两条轨道的时长',
  ],
  [
    '延迟浮现',
    '保留遮罩和文字各 400ms，遮罩立即出现，文字延迟 200ms 进入。',
    () => model([track(1, 400, 'ease', 0, '0', '1'), track(0, 400, 'ease-out', 0, tr(0, 140), tr())], 11, 1),
    (r, m) => m.rows.every((a) => a.d === 400 && a.l === (a.i === 0 ? 200 : 0)),
    '遮罩 opacity 400ms，文字 transform 400ms ease-out 200ms',
    '遮罩先开始，200ms 后文字开始。两段有重叠，总时长为 600ms。',
    '区分两条时间轨道',
    '只修改 transform 的 delay',
  ],
];
let saved = { done: [], passed: [], independent: [], tries: {}, hints: {} },
  local = true;
try {
  Object.assign(saved, JSON.parse(localStorage.getItem('tl73-v1') || '{}'));
} catch {
  local = false;
}
function save() {
  try {
    localStorage.setItem('tl73-v1', JSON.stringify(saved));
  } catch {
    local = false;
  }
}
function add(k, i) {
  if (!saved[k].includes(i)) saved[k].push(i);
  save();
}
function modal(title, html, wide = false) {
  pause();
  cancelAnimationFrame(compareFrame);
  $('title').textContent = title;
  $('body').innerHTML = html;
  dlg.classList.toggle('wide', wide);
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function list(title, data, action) {
  modal(
    title,
    data
      .map(
        ([a, b], i) =>
          '<button class="list" data-item="' +
          i +
          '">' +
          String(i + 1).padStart(2, '0') +
          '　' +
          a +
          '<small>' +
          b +
          '</small></button>',
      )
      .join(''),
  );
  all('[data-item]').forEach((b) => (b.onclick = () => action(+b.dataset.item)));
}
function demo(i) {
  const m = sampleModel(i);
  modal(
    samples[i][0],
    '<p>' +
      samples[i][1] +
      '</p><iframe sandbox="allow-scripts" title="案例预览"></iframe><div class="row"><button id="loadSample" class="primary">载入实验室</button><button id="previous">上一例</button><button id="following">下一例</button><button id="backList">返回列表</button><button id="copyHTML">复制 HTML</button></div><p>过渡配置 · ' +
      rule(m) +
      '</p><details><summary>查看完整代码</summary><pre id="exampleCode"></pre></details>',
  );
  const s = html(m);
  document.querySelector('iframe').srcdoc = s;
  $('exampleCode').textContent = s;
  $('loadSample').onclick = () => enter('sample/' + i);
  $('previous').onclick = () => demo((i + 11) % 12);
  $('following').onclick = () => demo((i + 1) % 12);
  $('backList').onclick = () => $('cases').click();
  $('copyHTML').onclick = () => copy(s, $('copyHTML'));
}
function teaching() {
  const learning = w.kind === 'lesson',
    i = w.chapter,
    [name, mission, desc, tip, k] = lessons[i];
  $('chapter').innerHTML =
    '<small>' +
    (learning ? '课程进度　' + saved.done.length + ' / 8' : '知识速查') +
    '</small><select id="pick" aria-label="选择章节">' +
    lessons
      .map(
        ([n], j) =>
          '<option value="' +
          j +
          '" ' +
          (i === j ? 'selected' : '') +
          '>0' +
          (j + 1) +
          '　' +
          n +
          (saved.done.includes(j) ? ' ✓' : '') +
          '</option>',
      )
      .join('') +
    '</select>' +
    (learning
      ? '<div id="mission"><b>动手试试</b><br>' +
        mission +
        '<div id="result" role="status"></div><button id="finish" class="primary">验证本章</button></div>'
      : '');
  $('teach').innerHTML =
    '<h3>' +
    name +
    '</h3>' +
    desc +
    '<h3>容易忽略的细节</h3>' +
    tip +
    '<p><button id="link" class="soft">相关案例 · ' +
    samples[k][0] +
    ' ↗</button></p><small>面板支持 4 个变化属性。CSS 还可通过 transition-behavior 控制部分离散过渡，本版聚焦连续变化。</small>';
  $('link').onclick = () => demo(k);
  $('pick').onchange = (e) => {
    if (learning) enter('lesson/' + e.target.value);
    else {
      w.chapter = +e.target.value;
      teaching();
    }
  };
  if (learning)
    $('finish').onclick = () => {
      const m = w.m;
      const required = lessons[i][5]().rows;
      const need =
        i === 0 && w.playedIntro !== JSON.stringify(m)
          ? '请把位移时长设为 1000ms，再点击播放观察变化。'
          : i === 6 && m.scope === 'all'
          ? '当前使用 all，两个属性共享 ' + timing(m, first(m)).d + 'ms。请选择「指定属性」，分别设置上移和阴影。'
          : i === 6 && m.rows.some((r) => !enabled(m, r) || !finish(m, r))
          ? '请让上移和阴影都参与过渡，并确认负延迟没有抵消全部时长。'
          : i === 3 && !w.raced
          ? '请打开双画布对比，启动五轨竞速，观察相同时间的位置。'
          : i === 7 && !w.seenOne
            ? '请先选择「仅目标」，进入纯预览，在按钮上移入再移出，或点按两次。'
            : i === 7 && !w.seenBoth
              ? '请改为基础状态，再在纯预览完成一次往返。'
              : '';
      if (need) {
        $('result').textContent = need;
        return;
      }
      const valid =
        required.length === m.rows.length &&
        required.every((r) => m.rows.some((a) => a.i === r.i && a.a !== a.b));
      if (
        w.err ||
        !valid ||
        !lessons[i][6](m) ||
        !m.rows.some((r) => finish(m, r) > 0) ||
        (i !== 1 && m.rows.some((r) => !finish(m, r)))
      ) {
        $('result').textContent = '请检查变化属性和时间设置，再试一次。';
        return;
      }
      add('done', i);
      modal(
        '第 ' + (i + 1) + ' 章 · 验证通过',
        '<p>' +
          desc +
          '</p><p>' +
          tip +
          '</p><button id="nextLesson" class="primary">' +
          (i === 7 ? '查看记录' : '下一章') +
          '</button><button id="practice">练一道题</button>',
      );
      $('nextLesson').onclick = () => (i === 7 ? records() : enter('lesson/' + (i + 1)));
      $('practice').onclick = () => enter('task/' + [0, 4, 2, 6, 3, 15, 18, 17][i]);
    };
}
const codeTask = () => w.kind === 'task' && w.i >= 14 && w.i <= 17;
function taskUI() {
  const bar = $('taskBar');
  bar.hidden = w.kind !== 'task';
  if (bar.hidden) return;
  const i = w.i,
    t = tasks[i],
    pred = Array.isArray(t[3]);
  bar.innerHTML =
    '<b>练习 ' +
    (i + 1) +
    '/20</b>　' +
    t[1] +
    (i >= 5 && i <= 9 ? ' 保持 600ms。' : '') +
    ' ' +
    (pred
      ? '<select id="answer"><option value="">请选择</option>' +
        t[3].map((v) => '<option>' + v + '</option>').join('') +
        '</select>'
      : '') +
    (w.solved
      ? '<button id="why" class="primary">查看解析</button><button id="retry">再练一次</button><button id="more">' +
        (i === 19 ? '查看总结' : '下一题 →') +
        '</button>'
      : '<button class="primary" id="check">检查答案</button><button id="hint">提示 ' +
        Math.min(w.hint + 1, 3) +
        '/3</button>') +
    '<button id="leave">退出</button><span id="feedback" role="status"></span>';
  $('feedback').textContent = w.msg;
  $('leave').onclick = () => enter('free/0');
  if (pred) {
    $('answer').value = w.answer;
    $('answer').disabled = w.solved;
    $('answer').onchange = (e) => (w.answer = e.target.value);
  }
  if (w.msg) bar.scrollTop = bar.scrollHeight;
  if (w.solved) {
    $('retry').onclick = () => enter(w.key, true);
    $('more').onclick = () => (i === 19 ? records() : enter('task/' + (i + 1)));
    $('why').onclick = () =>
      modal(
        t[0] + ' · 解法',
        '<p>' +
          t[1] +
          '</p><h3>参考答案</h3><pre>' +
          t[4] +
          '</pre><p id="reason">' +
          t[5] +
          '</p><p>注意 · ' +
          t[7] +
          '</p><button id="related">关联章节</button>',
      ) ||
      ($('related').onclick = () =>
        enter('lesson/' + [0, 2, 2, 4, 1, 3, 3, 3, 3, 3, 4, 3, 4, 3, 5, 5, 1, 7, 6, 6][i]));
    return;
  }
  $('hint').onclick = () => {
    saved.hints[i] = (saved.hints[i] || 0) + 1;
    save();
    w.msg = t[[6, 7, 4][Math.min(w.hint++, 2)]];
    taskUI();
  };
  $('check').onclick = () => {
    const m = w.m,
      ref = t[2](),
      rows = ref.rows.map((r) => m.rows.find((a) => a.i === r.i));
    const eq = (i, a, b) => {
      const el = document.createElement('div');
      el.style.setProperty(props[i], a);
      const v = el.style.getPropertyValue(props[i]);
      el.style.setProperty(props[i], b);
      return v === el.style.getPropertyValue(props[i]);
    };
    const same =
      rows.length === m.rows.length &&
      rows.every(
        (a, j) =>
          a &&
          eq(a.i, a.a, ref.rows[j].a) &&
          ((i === 18 && j === 0) ||
            (i === 18 && j === 1 ? strongerShadow(a) : eq(a.i, a.b, ref.rows[j].b))) &&
          (i === 4 || (enabled(m, a) && finish(m, a) > 0)),
      );
    const durationOK = i < 5 || i > 9 || rows[0]?.d === 600;
    const ok = pred
      ? w.answer === t[4]
      : !w.err &&
        durationOK &&
        same &&
        (i < 18 || m.scope === 'list') &&
        (!codeTask() || w.raw !== null) &&
        !m.placement &&
        (i === 4 || i === 19 || rows.every((r, j) => i === 3 || i === 15 || r.l === ref.rows[j].l)) &&
        t[3](rows[0], { ...m, rows });
    saved.tries[i] = (saved.tries[i] || 0) + 1;
    save();
    if (!ok) {
      w.msg = pred ? (w.answer ? '再想想。' + t[6] : '请先选择一个答案。') : explainMistake(i, rows, ref);
      taskUI();
      return;
    }
    add('passed', i);
    if (!saved.hints[i]) add('independent', i);
    w.solved = true;
    w.msg = '回答正确！';
    pause();
    render();
  };
}
function records() {
  modal(
    '学习记录',
    '<h3>已掌握 ' +
      saved.done.length +
      ' / 8 章　已完成 ' +
      saved.passed.length +
      ' / 20 题</h3><progress value="' +
      saved.passed.length +
      '" max="20"></progress>　独立完成 ' +
      saved.independent.length +
      ' 题<p>' +
      (local ? '记录保存在当前浏览器。' : '本地存储不可用，仅在本页记录。') +
      '</p>' +
      lessons
        .map(
          ([n], i) =>
            '<button data-lesson="' + i + '">' + n + (saved.done.includes(i) ? ' ✓' : '') + '</button>',
        )
        .join('') +
      tasks
        .map(
          ([n], i) =>
            '<button class="list" data-task="' +
            i +
            '">' +
            (i + 1) +
            '　' +
            n +
            (saved.passed.includes(i) ? ' ✓' : '') +
            '　提交 ' +
            (saved.tries[i] || 0) +
            ' · 提示 ' +
            (saved.hints[i] || 0) +
            '</button>',
        )
        .join(''),
  );
  all('[data-task]').forEach((b) => (b.onclick = () => enter('task/' + b.dataset.task)));
  all('[data-lesson]').forEach((b) => (b.onclick = () => enter('lesson/' + b.dataset.lesson)));
}

// Inspect the winning declaration, not comments or superseded tokens.
function declarationInfo() {
  const text = (w.raw ?? css(w.m)).replace(/\/\*[\s\S]*?\*\//g, '');
  const body = text.split('{')[1]?.split('}')[0] || '';
  let unit = '',
    short = false;
  for (const line of body.split(';')) {
    const [k, v] = line
      .trim()
      .toLowerCase()
      .split(':')
      .map((x) => x.trim());
    if (!k.startsWith('transition') || !v) continue;
    // A timing-function override leaves both time tokens in the shorthand intact.
    if (k === 'transition-timing-function') continue;
    short = k === 'transition';
    if (short || k === 'transition-duration') {
      const items = splitList(v);
      const item = short
        ? items.filter((a) => /(^|\s)(transform|all)(\s|$)/.test(a)).at(-1) || items.at(-1)
        : items[0];
      unit = item.match(/(?:^|\s)[+-]?(?:\d*\.)?\d+(?:e[+-]?\d+)?(ms|s)(?=\s|$)/)?.[1] || '';
    }
  }
  const winning = body
    .toLowerCase()
    .split(';')
    .map((a) => a.trim())
    .filter((a) => /^transition(?:-duration)?\s*:/.test(a))
    .at(-1);
  if (winning?.startsWith('transition-duration')) {
    const names = splitList(readStyle(body).transitionProperty || 'all'),
      values = splitList(winning.split(':')[1]);
    const item =
      values[Math.max(0, names.lastIndexOf('transform'), names.lastIndexOf('all')) % values.length];
    unit = item.match(/(ms|s)$/)?.[1] || '';
  }
  // A later longhand can replace only part of the shorthand.
  return {
    unit,
    short:
      short &&
      splitList(
        body
          .split(';')
          .filter((x) => /^\s*transition\s*:/i.test(x))
          .at(-1)
          ?.split(':')[1] || '',
      ).length === 1,
  };
}
function strongerShadow(r) {
  if (!r || r.b === 'none') return false;
  const el = document.createElement('div');
  el.style.boxShadow = r.b;
  const s = el.style.boxShadow,
    alpha = s.startsWith('rgba') ? parseFloat(s.split(')')[0].split(',').at(-1)) : 1;
  return alpha > 0 && [...s.matchAll(/(-?[\d.]+)px/g)].some((a) => +a[1] > 0);
}
function explainMistake(i, rows, ref) {
  if (w.err) return '代码尚未生效。' + w.err;
  const m = w.m;
  function mark(k, text) {
    const el = $(k) || document.querySelector('[data-k="' + k + '"]');
    if (el) {
      el.classList.add('attention');
      setTimeout(() => el.classList.remove('attention'), 3500);
    }
    return text;
  }
  if (m.placement) return mark('placement', '将过渡放在基础状态，才能在移出时继续使用。');
  if (!rows.every(Boolean) || rows.length !== m.rows.length)
    return '保留题目指定的属性。' + ref.rows.map((a) => props[a.i]).join('、');
  if (i === 4) {
    const bg = rows[1];
    if (m.scope !== 'list' || rows[0].on || !bg.on)
      return mark('scope', '选择「指定属性」，关闭位置过渡，只让背景色参与过渡。');
    if (!bg.d) return '背景色持续时间为 0ms，即使等待也只会瞬间切换。请增加持续时间。';
    if (!finish(m, bg)) return '背景色的负延迟已跳过全部变化过程，请缩短跳过时间。';
    return '请保留位置和背景色原有的初始值与目标值。';
  }
  if (i === 18 && m.trigger !== 1) return mark('trigger', '请保留鼠标悬停触发。');
  if (i >= 18 && m.scope !== 'list') return mark('scope', '选择「指定属性」，分别设置每一条轨道。');
  for (const a of rows) {
    const name = props[a.i];
    if (!enabled(m, a)) return mark('on', name + ' 没有参与过渡。');
    const d =
      i === 18
        ? a.i === 0
          ? 300
          : 400
        : [1000, 200, 1500, 600, 0, 600, 600, 600, 600, 600, 0, 0, 0, 0, 1000, 800, 0, 250, 0, 400][i];
    const l = i === 3 ? 500 : i === 15 || (i === 19 && a.i === 0) ? 200 : 0;
    if ((d && a.d !== d) || a.l !== l) {
      w.index = m.rows.indexOf(a);
      fields();
      curve();
      paint();
    }
    if (d && a.d !== d) return mark('d', name + ' 持续时间为 ' + a.d + 'ms，请改为 ' + d + 'ms。');
    if (a.l !== l) return mark('l', name + ' 延迟为 ' + a.l + 'ms，目标为 ' + l + 'ms。');
  }
  if ((i === 2 || i === 14) && declarationInfo().unit !== (i === 2 ? 's' : 'ms'))
    return i === 2 && w.raw && declarationInfo().unit === 'ms'
      ? 'CSS 仍使用 1500ms。面板单位仅影响显示，请在代码中改为 1.5s。'
      : '检查实际持续时间的单位，请使用 ' + (i === 2 ? '秒 s' : '毫秒 ms') + '。注释不参与判定。';
  if (i === 15) return '把属性、持续时间和延迟写在同一条 transition 简写内。';
  if (i === 18 && !strongerShadow(rows[1])) return '请为目标 B 设置可见的外阴影。';
  if (i === 5 && !uniform(rows[0].e))
    return '当前曲线 ' + rows[0].e + ' 不是匀速直线。请选择 linear，或将两个控制点都放在对角线上。';
  if (i >= 5 && i <= 9 && !tasks[i][3](rows[0])) return '当前缓动为 ' + rows[0].e + '。' + tasks[i][7];
  if (i === 16) return '检查属性名。显式指定 transform，让位移平滑变化。';
  const bad = rows.find((a, j) => a.a !== ref.rows[j].a || a.b !== ref.rows[j].b) || rows[0];
  return '检查 ' + props[bad.i] + ' 的初始和目标值。' + tasks[i][7];
}
