function render() {
  const locked = !!w.err || w.solved || codeTask() || (w.kind === 'task' && Array.isArray(tasks[w.i][3]));
  all('nav button').forEach((b, i) =>
    b.classList.toggle('on', w.kind === ['lesson', 'free', 'sample', 'task'][i]),
  );
  all('[data-view]').forEach((b) => b.classList.toggle('on', +b.dataset.view === w.view));
  fields();
  mount();
  teaching();
  curve();
  taskUI();
  paint();
  code();
  buttons();
  $('fields').inert = $('curve').inert = locked;
  $('trigger').disabled = locked;
  $('editor').readOnly = w.solved || (w.kind === 'task' && Array.isArray(tasks[w.i][3]));
  $('format').disabled ||= codeTask();
  $('restore').disabled ||= codeTask();
}
async function copy(text, button) {
  const name = button.textContent;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = '已复制';
  } catch {
    const el = document.createElement('textarea');
    (dlg.open ? dlg : document.body).append(el);
    el.value = text;
    el.select();
    button.textContent = document.execCommand('copy') ? '已复制' : '请手动复制';
    el.remove();
  }
  setTimeout(() => (button.textContent = name), 1500);
}
$('copy').onclick = () => copy(w.tab ? $('output').textContent : $('editor').value, $('copy'));
$('download').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html(w.m)], { type: 'text/html;charset=utf-8' }));
  a.download = 'Transition-Example.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
$('editor').oninput = (e) => {
  pause();
  w.raw = e.target.value;
  w.err = '';
  try {
    w.m = parse(w.raw, w.m);
  } catch (err) {
    w.err = err.message;
  }
  commit('编辑 CSS', e.target, true);
  if (!w.err) tourStep('css');
};
$('editor').onblur = () => (group = null);
$('restore').onclick = $('format').onclick = () => {
  w.raw = null;
  w.err = '';
  commit('生成规范代码');
};
all('[data-tab]').forEach(
  (b) =>
    (b.onclick = () => {
      w.tab = +b.dataset.tab;
      code();
    }),
);
$('big').onclick = () => {
  $('big').textContent = $('source').classList.toggle('expanded') ? '返回画布' : '展开编辑';
};
$('learn').onclick = () => enter('lesson/' + (w.kind === 'lesson' ? w.i : 0));
$('free').onclick = () => enter('free/0');
$('cases').onclick = () => list('应用案例 · 12 个真实组件', samples, demo);
$('tasks').onclick = () =>
  list(
    '动手练习 · ' + saved.passed.length + ' / 20',
    tasks.map(([a, b], i) => [a + (saved.passed.includes(i) ? ' ✓' : ''), b]),
    (i) => enter('task/' + i),
  );
$('record').onclick = records;
$('reset').onclick = () => enter(w.key, true);
$('history').onclick = () =>
  list(
    '当前实验 · 操作历史',
    w.hist.map(({ name, s }, i) => [(i === w.at ? '● ' : '') + name, rule(s.m)]),
    restoreAt,
  );
$('undo').onclick = () => restoreAt(w.at - 1);
$('redo').onclick = () => restoreAt(w.at + 1);
$('close').onclick = () => dlg.close();
dlg.onclose = () => cancelAnimationFrame(compareFrame);
$('compare').onclick = () => compare();
$('play').onclick = () => (playing ? pause() : play(w.t > 0 && w.t < clock() ? dir : 1));
$('reverse').onclick = () => play(-1);
$('replay').onclick = () => play(1, true);
$('start').onclick = () => seek(0, true);
$('end').onclick = () => seek(clock());
$('speed').onchange = (e) => (w.speed = parseFloat(e.target.value));
$('seek').oninput = (e) => {
  seek(+e.target.value);
  tourStep('seek');
};
$('trigger').onchange = (e) => {
  w.m.trigger = e.target.selectedIndex;
  pause();
  remember('触发方式');
  w.view = w.m.trigger ? 3 : 2;
  render();
};
all('[data-view]').forEach(
  (b) =>
    (b.onclick = () => {
      pause();
      w.view = +b.dataset.view;
      render();
    }),
);
for (const k of ['markers', 'route', 'dots'])
  $(k).onchange = (e) => {
    w[k === 'markers' ? 'marks' : k] = e.target.checked;
    mount();
    paint();
  };
$('full').onclick = () => $('stage').classList.toggle('max');
$('left').onclick = () => main.classList.toggle('foldL');
$('right').onclick = () => main.classList.toggle(innerWidth < 1024 ? 'drawer' : 'foldR');
for (const side of ['left', 'right'])
  $(side + 'Grip').onpointerdown = (e) => {
    const el = e.target;
    el.setPointerCapture(e.pointerId);
    el.onpointermove = (ev) => {
      if (el.hasPointerCapture(ev.pointerId)) {
        const a = main.getBoundingClientRect();
        main.style.setProperty(
          side === 'left' ? '--l' : '--r',
          clamp(
            side === 'left' ? ev.clientX - a.x : a.right - ev.clientX,
            230,
            Math.min(390, (a.width - 440) / 2),
          ) + 'px',
        );
      }
    };
  };
window.addEventListener('resize', () => {
  if (innerWidth <= 900) main.classList.remove('foldL', 'foldR', 'drawer');
  if (innerWidth <= 1250) {
    main.style.removeProperty('--l');
    main.style.removeProperty('--r');
  }
});
document.onkeydown = (e) => {
  if (e.key === 'Escape') {
    $('stage').classList.remove('max');
    $('source').classList.remove('expanded');
    $('big').textContent = '展开编辑';
  }
  if (dlg.open || e.target.matches('textarea,input,select')) return;
  if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    restoreAt(w.at + (e.shiftKey || e.key === 'y' ? 1 : -1));
  }
};
new ResizeObserver(() => display?.fit()).observe($('sceneHost'));
for (const [id, key] of [
  ['stage', '--top'],
  ['taskBar', '--foot'],
])
  new ResizeObserver(() =>
    document.documentElement.style.setProperty(key, $(id).offsetHeight + 'px'),
  ).observe($(id));
let tour = -1;
function tourStep(k) {
  if ((k === 'time' && timing(w.m, row()).d !== 2000) || (k === 'fx' && timing(w.m, row()).e !== 'ease-in'))
    return;
  if (tour >= 0 && k === ['play', 'time', 'fx', 'seek', 'compare', 'css'][tour]) guide(tour + 1);
}
function guide(i) {
  tour = i;
  $('tour').hidden = i < 0;
  if (i < 0) {
    try {
      localStorage.setItem('tl73-tour', '1');
    } catch {}
    return;
  }
  $('tour').innerHTML =
    '<div class="row"><b>' +
    (i < 6 ? '快速上手 · ' + (i + 1) + ' / 6' : '引导完成') +
    '</b><button class="push" id="skipTour">' +
    (i < 6 ? '跳过' : '关闭') +
    '</button></div>' +
    '<div class="tourNote">' +
    [
      '灰框 A 是起点，绿框 B 是目标。',
      '浏览器在两个状态间生成了中间画面。',
      '距离相同，用时加倍，平均速度减半。',
      'ease-in 的前半程较慢。',
      '留意时间百分比和位移百分比的差别。',
      '五条轨道同时到达，过程各不相同。',
      '面板和 CSS 使用同一组有效参数。',
    ][i] +
    '</div>' +
    (i === 6
      ? '<button id="begin" class="primary">开始学习</button><button id="explore">自由实验</button><button id="browse">应用案例</button>'
      : [
          '点击画布下方的播放，观察卡片从 A 到 B。',
          '将持续时间设为 2000ms。',
          '选择 ease-in。',
          '拖动时间轴的指针，查看中间位置。',
          '打开双画布对比，选择五轨竞速并点同步播放。',
          '关闭对比后，在 CSS 里修改时间，例如 800ms。',
        ][i]);
  $('skipTour').onclick = () => guide(-1);
  if (i >= 0 && i < 6) {
    const target = [
      $('play'),
      document.querySelector('[data-k="d"]'),
      document.querySelector('[data-fx="2"]'),
      $('seek'),
      $('compare'),
      $('editor'),
    ][i];
    if (target && i !== 5) target.scrollIntoView({ block: 'nearest' });
  }
  if (i === 6)
    ['begin', 'explore', 'browse'].forEach(
      (v, j) =>
        ($(v).onclick = () => {
          guide(-1);
          $(['learn', 'free', 'cases'][j]).click();
        }),
    );
}
$('help').onclick = () => {
  modal(
    '使用指南',
    '<p>切换初始 A 和目标 B，调整当前属性，按播放观察变化。拖动时间轴或选择慢放。反向按钮沿可见时间轴回看。遇到负延迟，反向停在跳过段之后，按起点 A 可恢复触发前的状态。真实中断请在纯预览中操作。</p><p>触发方式切换到悬停、点击或聚焦会进入纯预览。触屏可点按切换。进入纯预览后按 Tab 聚焦组件。减少动态效果偏好下真实组件直接切换。</p><p>每条轨道可以单独设置时间。使用 all 时共享第一条轨道的时间。曲线可在自定义模式下拖动。</p><p>无效草稿会暂时锁定参数，可继续编辑或采用面板参数。编辑器支持固定双规则和 transition 长短写法。焦点位于编辑器时保留文本撤销。其他区域使用 Ctrl / ⌘ + Z、Y。按 Esc 退出全屏。</p><button id="redoTour">重新体验引导</button>',
  );
  $('redoTour').onclick = () => {
    enter('free/0');
    guide(0);
  };
};
enter('free/0');
try {
  if (!localStorage.getItem('tl73-tour')) guide(0);
} catch {}
