// Each workspace retains its own history, CSS draft, playhead and exercise state.
const sessions = new Map(),
  dlg = document.querySelector('dialog'),
  main = document.querySelector('main');
let w,
  display,
  frame = 0,
  playing = false,
  dir = 1,
  last = 0,
  compareFrame = 0,
  group = null;
const row = () => w.m.rows[w.index],
  clock = () => total(w.m);
const snapshot = () => clone({ m: w.m, raw: w.raw, err: w.err, index: w.index, unit: w.unit });
function enter(key, reset = false) {
  pause();
  if (w) w.dir = dir;
  dlg.close();
  group = null;
  if (typeof tour !== 'undefined' && tour >= 0) guide(-1);
  $('big').textContent = '展开编辑';
  $('source').classList.remove('expanded');
  $('stage').classList.remove('max');
  if (reset) comparisons.delete(key);
  if (reset || !sessions.has(key)) {
    const [kind, n] = key.split('/'),
      i = +n,
      m =
        kind === 'lesson'
          ? lessons[i][5]()
          : kind === 'sample'
            ? sampleModel(i)
            : kind === 'task'
              ? tasks[i][2]()
              : model();
    w = {
      key,
      kind,
      i,
      m,
      index: 0,
      side: 'b',
      view: 2,
      t: 0,
      before: true,
      speed: 1,
      tab: 0,
      unit: false,
      raw: null,
      err: '',
      hist: [],
      at: -1,
      solved: false,
      hint: 0,
      msg: '',
      answer: '',
      chapter: kind === 'lesson' ? i : 0,
      marks: true,
      dots: true,
      route: true,
    };
    if (kind === 'task' && i >= 14 && i <= 17) {
      w.raw = css(m);
      if (i === 14) w.raw = w.raw.replace('1000ms', '1000');
      if (i === 16) w.raw = w.raw.replace('transition: transform', 'transition: opacity');
      try {
        parse(w.raw, m);
      } catch (e) {
        w.err = e.message;
      }
    }
    sessions.set(key, w);
    remember('初始状态');
  } else w = sessions.get(key);
  ['markers', 'dots', 'route'].forEach((k, i) => ($(k).checked = w[['marks', 'dots', 'route'][i]]));
  dir = w.dir || 1;
  $('speed').value = w.speed + '×';
  $('editor').blur();
  render();
  main.scrollTop = 0;
  scrollTo(0, 0);
  document.querySelector('aside').scrollTop = document.querySelector('article').scrollTop = 0;
  if (w.kind === 'task' && w.i >= 14 && w.i < 18)
    requestAnimationFrame(() => {
      if (innerWidth <= 900)
        scrollBy(0, $('editor').getBoundingClientRect().top - $('stage').offsetHeight - 8);
      else $('source').scrollIntoView({ block: 'end' });
    });
}
function remember(name, k = null) {
  if (group && group === k) w.hist[w.at] = { name, s: snapshot() };
  else {
    w.hist.splice(w.at + 1);
    w.hist.push({ name, s: snapshot() });
    if (w.hist.length > 100) w.hist.shift();
    w.at = w.hist.length - 1;
  }
  group = k;
  buttons();
}
function buttons() {
  $('undo').disabled = w.solved || w.at < 1;
  $('redo').disabled = w.solved || w.at === w.hist.length - 1;
  $('play').textContent = playing ? 'Ⅱ 暂停' : !w.before && w.t > 0 && w.t < clock() ? '▶ 继续' : '▶ 播放';
}
function restoreAt(i) {
  if (i < 0 || i >= w.hist.length || w.solved) return;
  pause();
  group = null;
  Object.assign(w, clone(w.hist[i].s));
  w.at = i;
  w.before = true;
  w.t = 0;
  dlg.close();
  render();
}
function commit(name, k = null, keep = false, endpoint = false) {
  pause();
  if (w.solved) return;
  if (!w.err && !keep) w.raw = null;
  w.index = clamp(w.index, 0, w.m.rows.length - 1);
  w.msg = '';
  if (!['缓动函数', '调整曲线', '重置曲线', '调整阶梯'].includes(name)) {
    w.before = !endpoint || w.side === 'a';
    w.t = w.before ? 0 : clock();
    dir = 1;
  }
  w.view = w.view === 3 ? 2 : w.view;
  remember(name, k);
  render();
}
function pause() {
  cancelAnimationFrame(frame);
  playing = false;
  if (w) buttons();
}
function seek(t, before = false) {
  pause();
  dir = 1;
  w.t = clamp(t, 0, clock());
  w.before = before;
  if (w.view === 3) {
    w.view = 2;
    render();
  } else paint();
  buttons();
}
function play(direction = 1, restart = false) {
  pause();
  if (w.view === 3) {
    w.view = 2;
    render();
  }
  dir = direction;
  if (w.key === 'lesson/0' && direction === 1 && !w.err && lessons[0][6](w.m) &&
      first(w.m).i === 0 && finish(w.m, first(w.m)) > 0)
    w.playedIntro = JSON.stringify(w.m);
  if (restart || (dir > 0 && w.t >= clock()) || (dir < 0 && w.t === 0)) w.t = dir > 0 ? 0 : clock();
  w.before = false;
  playing = true;
  last = performance.now();
  buttons();
  paint();
  frame = requestAnimationFrame(tick);
  tourStep('play');
}
function tick(now) {
  if (!playing) return;
  w.t = clamp(w.t + dir * Math.max(0, now - last) * w.speed, 0, clock());
  last = now;
  const done = dir > 0 ? w.t >= clock() : w.t <= 0;
  if (done) {
    w.before = false;
    pause();
  }
  paint();
  if (!done) frame = requestAnimationFrame(tick);
}
function mount() {
  const live = w.view === 3;
  display = scene($('sceneHost'), w.m, live, w.marks && !live && w.view > 0);
  $('canvas').classList.toggle('dots', w.view > 0 && !live && w.dots);
  $('control').hidden = live;
  $('options').hidden = w.view === 0 || live;
  $('timeline').hidden = live || w.view === 0;
  $('badge').hidden = w.view !== 2;
  $('trigger').selectedIndex = w.m.trigger;
  $('seek').max = clock() || 1;
  $('seek').disabled = !clock();
  $('ticks').innerHTML = [0, 25, 50, 75, 100]
    .map(
      (n) =>
        '<button data-jump-to="' +
        n +
        '" data-jumpto="' +
        n +
        '" ' +
        (!clock() ? 'disabled' : '') +
        '><b>' +
        n +
        '%</b><small>' +
        num((clock() * n) / 100) +
        'ms</small></button>',
    )
    .join('');
  all('[data-jumpto]').forEach(
    (b) =>
      (b.onclick = () => {
        seek((clock() * +b.dataset.jumpto) / 100);
        tourStep('seek');
      }),
  );
  $('tracks').innerHTML = w.m.rows
    .map((r, i) => {
      const t = timing(w.m, r),
        end = finish(w.m, r),
        wait = end ? Math.max(0, t.l) : 0,
        f = 100 / (clock() || 1);
      return (
        '<div class="lane" data-lane="' +
        i +
        '"><i style="width:' +
        wait * f +
        '%"></i><em style="width:' +
        (end - wait) * f +
        '%"></em><span>' +
        trackLabel(w.m, r) +
        '　' +
        (end ? end + 'ms' : '即时') +
        '</span></div>'
      );
    })
    .join('');
  all('[data-lane]').forEach((el) => {
    el.style.touchAction = 'none';
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      w.index = +el.dataset.lane;
      fields();
      curve();
      const go = (ev) => seek(((ev.clientX - el.getBoundingClientRect().left) / el.clientWidth) * clock());
      go(e);
      el.onpointermove = (ev) => {
        if (el.hasPointerCapture(ev.pointerId)) go(ev);
      };
    };
  });
}
function paint() {
  const m = w.m,
    r = row(),
    t = timing(m, r),
    D = clock(),
    a = phase(m, r, w.t, w.before),
    pct = (n) => num(100 * n) + '%',
    now = Math.round(w.t);
  const v = display.show(w.t, w.before, w.index);
  $('seek').value = w.t;
  $('clock').textContent = now + ' / ' + D + ' ms';
  $('tracks').style.setProperty('--at', pct(w.t / (D || 1)));
  all('.lane').forEach((l, i) => l.classList.toggle('done', !w.before && w.t >= finish(m, m.rows[i])));
  const atReverseStart = !playing && dir < 0 && w.t === 0 && !w.before && D > 0;
  const status = atReverseStart
    ? '已回到时间轴起点' + (enabled(m, r) && t.l < 0 ? ' · 已跳过 ' + Math.min(t.d, -t.l) + 'ms' : '')
    : a.label;
  const state = status + ' · 时间 ' + pct(a.p) + ' · 变化 ' + pct(a.q);
  const remaining = Math.max(0, finish(m, r) - w.t);
  $('stats').textContent = trackLabel(m, r) + ' · ' + state + ' · 本轨剩余 ' + Math.round(remaining) + 'ms';
  $('clock').textContent = '全局 ' + now + ' / ' + D + 'ms · 剩余 ' + Math.round(D - w.t) + 'ms';
  const skip = Math.min(t.d, -t.l);
  $('skipNote').hidden = !enabled(m, r) || t.l >= 0;
  if (!$('skipNote').hidden)
    $('skipNote').innerHTML =
      '<span style="--skip:' +
      pct(skip / (t.d || 1)) +
      '"></span>原时长 ' +
      t.d +
      'ms · 跳过 ' +
      skip +
      'ms · 可见 ' +
      finish(m, r) +
      'ms';
  all('.lane').forEach((el, i) => el.classList.toggle('chosen', i === w.index));
  $('progressPair').textContent = '时间 ' + pct(a.p) + '　变化 ' + pct(a.q);
  const slope =
    (progress(t.e, clamp(a.p + 0.002)) - progress(t.e, clamp(a.p - 0.002))) /
    (clamp(a.p + 0.002) - clamp(a.p - 0.002));
  const angle = (Math.atan2(-100 * slope, 210) * 180) / Math.PI;
  $('slope').setAttribute(
    'transform',
    'translate(' + 210 * a.p + ' ' + 100 * (1 - a.q) + ') rotate(' + angle + ')',
  );
  $('slope').style.display = w.tangent && !t.e.startsWith('steps') ? '' : 'none';
  $('badge').textContent = props[r.i] + '　' + (w.before ? '初始' : now + 'ms');
  $('live').textContent =
    w.view === 3
      ? ['点击组件切换状态', '悬停或点击切换', '点击切换状态', '聚焦触发，移开焦点返回'][m.trigger]
      : cn[r.i] + '　' + v;
  const x = 210 * a.p,
    y = 100 * (1 - a.q);
  $('cursor').setAttribute('cx', x);
  $('cursor').setAttribute('cy', y);
  $('cross').setAttribute('d', 'M0 ' + y + 'H' + x + 'V100');
  let detail =
    r.a === r.b
      ? '两个状态相同，请改变目标值。'
      : !enabled(m, r)
        ? '该项未参与过渡，触发后瞬间切换。'
        : !t.d
          ? '时长为零，' + (t.l > 0 ? '等待后切换。' : '立即切换。')
          : t.l <= -t.d
            ? '负延迟已抵消全部时长。'
            : (t.l > 0 ? '先等待 ' + t.l + 'ms。' : t.l < 0 ? '跳过前 ' + -t.l + 'ms。' : '立即开始。') +
              '按 ' +
              t.e +
              ' 完成 ' +
              t.d +
              'ms 的变化。';
  if (!atReverseStart && a.label === '过渡中' && w.view === 2) {
    detail += ' 已运动 ' + num(w.t - t.l) + 'ms。';
    if (r.i === 0 && !mixedScale(r)) {
      const left = transParts(r.a)[0],
        right = transParts(r.b)[0];
      if (left !== right) detail += '水平移动约 ' + Math.abs(num((right - left) * a.q)) + 'px。';
    }
  }
  if (a.label === '过渡中' && t.e !== 'linear' && Math.abs(a.q - a.p) > 0.005)
    detail += ' 此时变化进度' + (a.q > a.p ? '领先' : '落后于') + '时间进度。';
  if (!r.i && mixedScale(r)) detail += ' 两端缩放类型不同，浏览器可能按矩阵插值，不能直接推算旋转角度和缩放倍率。';
  if (!r.i && !mixedScale(r) && !w.before && t.d && enabled(m, r)) {
    const [x1, y1] = transParts(r.a),
      [x2, y2] = transParts(r.b);
    if (x1 !== x2 || y1 !== y2)
      detail += ' 全程平均位移速率 ' + num((Math.hypot(x2 - x1, y2 - y1) * 1000) / t.d) + 'px/s。';
  }
  if (w.view === 2 && w.marks && m.sample < 0) detail += ' 灰框 A 为初始，绿框 B 为目标。';
  if ([4, 5].includes(r.i)) detail += ' 尺寸变化可能影响布局。';
  if (m.placement) detail += ' 仅目标声明，移出会瞬间恢复。';
  if (m.scope === 'all') detail += ' all 统一使用第一轨参数。';
  if (w.view === 3) $('curve').hidden = true;
  else $('curve').hidden = false;
  $('insight').innerHTML =
    '<b>实时解析</b><div>' +
    (w.view === 3 ? '正在运行原生 CSS。返回教学可查看时间进度。' : state) +
    '</div>' +
    detail;
}
function fields() {
  const m = w.m,
    r = row(),
    t = timing(m, r),
    v = r[w.side],
    options = (a, n) =>
      a
        .map((s, i) => '<option value="' + i + '" ' + (n === i ? 'selected' : '') + '>' + s + '</option>')
        .join('');
  function param(k, title, value, lo, hi, step = 1) {
    return (
      '<div class="param"><span>' +
      title +
      '</span><input aria-label="' +
      title +
      '" data-k="' +
      k +
      '" type="range" min="' +
      lo +
      '" max="' +
      hi +
      '" step="' +
      step +
      '" value="' +
      value +
      '"><input aria-label="' +
      title +
      '数值" type="number" data-k="' +
      k +
      '" min="' +
      lo +
      '" max="' +
      hi +
      '" step="' +
      step +
      '" value="' +
      value +
      '"></div>'
    );
  }
  const vals = !r.i
    ? transParts(v)
        .map((n, i) =>
          v.startsWith('scaleX') && i !== 3
            ? ''
            : param(
                i,
                ['X px', 'Y px', '旋转 °', '倍率'][i],
                n,
                [-360, -260, -360, -3][i],
                [360, 260, 360, 3][i],
                i === 3 ? 0.01 : 1,
              ),
        )
        .join('')
    : r.i === 1
      ? param('v', '透明度', v, 0, 1, 0.01)
      : r.i < 4
        ? '<input class="swatch" type="color" data-k="color" value="' + v + '">'
        : r.i === 7
          ? '<div class="row">' +
            [0, 4, 12, 20].map((n) => '<button data-shadow="' + n + '">' + n + 'px</button>').join('') +
            '</div>' +
            param('shadow', '模糊', parseFloat(v.match(/[\d.]+px/g)?.[2] || 0), 0, 80)
          : param('v', '尺寸 px', parseFloat(v), 0, 400);
  const fx = [...Object.keys(curves), custom, stairs],
    u = w.unit ? 1000 : 1;
  $('inputMsg').textContent = w.err && !codeTask() ? 'CSS 草稿有误，参数暂时锁定。' : '';
  if (w.err && !codeTask()) {
    $('inputMsg').insertAdjacentHTML(
      'beforeend',
      '<button id="fixDraft">继续编辑</button><button id="usePanel">采用当前参数</button>',
    );
    $('fixDraft').onclick = () => {
      switchCSS();
      $('editor').focus();
    };
    $('usePanel').onclick = () => $('restore').click();
  }
  $('fields').innerHTML =
    (m.sample >= 0
      ? '<div class="hint">' + samples[m.sample][0] + ' <button id="exit">退出</button></div>'
      : '') +
    '<div class="row" style="margin-top:10px">' +
    m.rows
      .map(
        (a, i) =>
          '<button class="trackName ' +
          (i === w.index ? 'on' : '') +
          '" data-row="' +
          i +
          '">' +
          trackLabel(m, a) +
          '</button>',
      )
      .join('') +
    '</div><div class="row"><select id="add" aria-label="添加属性" ' +
    (m.rows.length >= 4 ? 'disabled' : '') +
    '><option value="">＋ 添加属性</option>' +
    props
      .map((k, i) =>
        m.rows.some((a) => a.i === i) ? '' : '<option value="' + i + '">' + cn[i] + ' · ' + k + '</option>',
      )
      .join('') +
    '</select><button id="remove" ' +
    (m.rows.length === 1 ? 'disabled' : '') +
    '>删除</button></div>' +
    '<div class="group"><div class="row"><button id="a" class="' +
    (w.side === 'a' ? 'on' : '') +
    '">初始 A</button><button id="swap">⇄ 互换</button><button id="b" class="' +
    (w.side === 'b' ? 'on' : '') +
    '">目标 B</button><button id="zero" title="恢复当前属性此端的值">↺</button></div>' +
    '<small class="editSide">正在编辑' +
    (w.side === 'a' ? '初始状态 A' : '目标状态 B') +
    '</small>' +
    vals +
    '</div>' +
    '<div class="group"><b>属性范围</b> <select id="scope">' +
    options(['指定属性', 'all', 'none'], ['list', 'all', 'none'].indexOf(m.scope)) +
    '</select>' +
    (m.scope === 'all'
      ? '<small class="editSide">共享首轨时间和曲线。切回指定属性后，各轨恢复独立设置。</small>'
      : '') +
    '<div class="row"><label><input id="on"  type="checkbox" ' +
    (r.on ? 'checked' : '') +
    ' ' +
    (m.scope !== 'list' ? 'disabled' : '') +
    '>参与过渡</label><select id="placement">' +
    options(['基础状态', '仅目标'], +m.placement) +
    '</select></div></div>' +
    '<div class="group"><div class="row"><b>持续时间</b><code>duration</code><select id="unit">' +
    options(['ms', 's'], +w.unit) +
    '</select></div>' +
    param('d', w.unit ? '秒' : '毫秒', t.d / u, 0, 5000 / u, 1 / u) +
    '<div class="row">' +
    [0, 100, 200, 300, 500, 1000, 2000]
      .map((n) => '<button data-d="' + n + '">' + timeText(n) + '</button>')
      .join('') +
    '</div></div>' +
    '<div class="group"><div class="row"><b>缓动函数</b><code>timing-function</code></div><div class="fx">' +
    fx
      .map(
        (e, i) =>
          '<button data-fx="' +
          i +
          '" class="' +
          (t.e.split('(')[0] === e.split('(')[0] ? 'on' : '') +
          '"><svg viewBox="-2 -2 34 26"><path d="' +
          path(e, 30, 22) +
          '" fill="none" stroke="#6252df" stroke-width="2"/></svg>' +
          (i === 5 ? '自定义' : i === 6 ? 'steps' : e) +
          '</button>',
      )
      .join('') +
    '</div></div>' +
    '<div class="group"><div class="row"><b>延迟时间</b><code>delay</code></div>' +
    param('l', w.unit ? '秒' : '毫秒', t.l / u, -2000 / u, 3000 / u, 1 / u) +
    '<small id="unitNote">' +
    t.d +
    'ms = ' +
    t.d / 1000 +
    's　延迟 ' +
    t.l +
    'ms</small></div><button id="applyAll" class="soft" ' +
    (m.rows.length < 2 ? 'disabled' : '') +
    '>全部采用当前时间与缓动</button>';
  $('fields').inert =
    !!w.err || w.solved || codeTask() || (w.kind === 'task' && Array.isArray(tasks[w.i][3]));
  if ($('exit')) $('exit').onclick = () => enter('free/0');
  all('[data-row]').forEach(
    (b) =>
      (b.onclick = () => {
        w.index = +b.dataset.row;
        fields();
        curve();
        paint();
      }),
  );
  $('add').onchange = (e) => {
    if (!e.target.value) return;
    m.rows.push(track(+e.target.value));
    w.index = m.rows.length - 1;
    commit('添加属性');
  };
  $('remove').onclick = () => {
    m.rows.splice(w.index, 1);
    commit('移除属性');
  };
  for (const k of ['a', 'b'])
    $(k).onclick = () => {
      w.side = k;
      seek(k === 'a' ? 0 : clock(), k === 'a');
      fields();
    };
  $('swap').onclick = () => {
    m.rows.forEach((a) => ([a.a, a.b] = [a.b, a.a]));
    commit('交换状态');
  };
  $('zero').onclick = () => {
    r[w.side] = (w.hist[0].s.m.rows.find((a) => a.i === r.i) || track(r.i))[w.side];
    commit('恢复端点', null, false, true);
  };
  $('scope').onchange = (e) => {
    m.scope = ['list', 'all', 'none'][e.target.selectedIndex];
    commit('属性范围');
  };
  $('on').onchange = (e) => {
    r.on = e.target.checked;
    commit('切换属性');
  };
  $('placement').onchange = (e) => {
    m.placement = !!+e.target.value;
    commit('声明位置');
  };
  $('unit').onchange = (e) => {
    w.unit = !!+e.target.value;
    fields();
    code();
  };
  all('[data-fx]').forEach(
    (b) =>
      (b.onclick = () => {
        t.e = fx[+b.dataset.fx];
        commit('缓动函数');
        tourStep('fx');
        if (+b.dataset.fx >= 5) {
          main.classList.remove('foldR');
          if (innerWidth < 901) $('curve').scrollIntoView({ block: 'center' });
        }
      }),
  );
  all('[data-shadow]').forEach(
    (b) =>
      (b.onclick = () => {
        r[w.side] = shadow(+b.dataset.shadow);
        commit('阴影', null, false, true);
      }),
  );
  all('[data-d]').forEach(
    (b) =>
      (b.onclick = () => {
        t.d = +b.dataset.d;
        commit('持续时间');
        tourStep('time');
      }),
  );
  $('applyAll').onclick = () => {
    m.rows.forEach((a) => Object.assign(a, { d: t.d, l: t.l, e: t.e }));
    commit('统一时间');
  };
  all('[data-k]').forEach((el) => {
    const k = el.dataset.k,
      time = k === 'd' || k === 'l';
    el.oninput = () => {
      if (!el.value) return;
      if (time && (+el.value < +el.min || +el.value > +el.max)) {
        $('inputMsg').textContent =
          k === 'd' && +el.value < 0
            ? '持续时间不能为负，仍使用上一次有效值。'
            : '超出时间范围，仍使用上一次有效值。';
        return;
      }
      $('inputMsg').textContent = '';
      const n = k === 'color' ? el.value : clamp(+el.value, +el.min, +el.max);
      if (time) {
        if (Math.abs(n * u - Math.round(n * u)) > 1e-8) {
          $('inputMsg').textContent = '时间框按 1ms 调整，请输入整毫秒。';
          return;
        }
        t[k] = Math.round(n * u);
        $('unitNote').textContent = t.d + 'ms = ' + t.d / 1000 + 's　延迟 ' + t.l + 'ms';
      } else if (k === 'v') r[w.side] = n + (r.i === 1 ? '' : 'px');
      else if (k === 'color') r[w.side] = n;
      else if (k === 'shadow') r[w.side] = '0px 5px ' + n + 'px rgba(28,32,88,0.24)';
      else {
        const a = transParts(r[w.side]);
        a[k] = n;
        r[w.side] = v.startsWith('scaleX') ? 'scaleX(' + a[3] + ')' : tr(...a);
      }
      all('[data-k="' + k + '"]').forEach((a) => {
        if (a !== el) a.value = n;
      });
      pause();
      if (w.view === 3) {
        w.view = 2;
        all('[data-view]').forEach((b) => b.classList.toggle('on', +b.dataset.view === 2));
      }
      if (!w.err) w.raw = null;
      w.before = time || w.side === 'a';
      w.t = w.before ? 0 : clock();
      w.msg = '';
      if ($('feedback')) $('feedback').textContent = '';
      remember('修改参数', el);
      mount();
      paint();
      code();
      if (time) tourStep('time');
    };
    el.onchange = () => {
      group = null;
      if (el.type !== 'number' || !el.value) fields();
      else el.value = time ? t[k] / u : clamp(+el.value, +el.min, +el.max);
    };
  });
}
function switchCSS() {
  w.tab = 0;
  code();
}
function trackLabel(m, r) {
  const name =
    m.sample === 9 ? { 0: '滑块', 2: '底座' }[r.i] : m.sample === 11 ? { 0: '文字', 1: '遮罩' }[r.i] : '';
  return (name ? name + ' · ' : '') + props[r.i];
}
