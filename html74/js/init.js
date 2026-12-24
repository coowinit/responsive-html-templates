async function clip(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement('textarea');
    el.value = text;
    (dlg.open ? dlg : document.body).append(el);
    el.select();
    const ok = document.execCommand('copy');
    el.remove();
    if (!ok) {
      button.textContent = '请手动复制';
      return;
    }
  }
  const old = button.textContent;
  button.textContent = '已复制';
  setTimeout(() => (button.textContent = old), 1200);
}
function download(m) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportPage(m)], { type: 'text/html' }));
  a.download = m.key + '.html';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
const steps = [
  ['播放第一个动画', '点击画布下方的「播放」。', 'play'],
  ['选择中间帧', '点击时间轴上的 50% 菱形节点。', 'rail'],
  ['改变高度', '在左侧参数或下方属性区，把 Y 改为 −80px。', 'v1'],
  ['调整到达时刻', '把 50% 节点拖到 70%，也可以输入位置 70。', 'rail'],
  ['让动画往返', '选择 2 次，并把播放方向改为 alternate。', 'g'],
  ['编辑真实 CSS', '把代码中的 2000ms 改为 3000ms。', 'editor'],
];
function guideUI() {
  all('.focus74').forEach((a) => a.classList.remove('focus74'));
  $('tour').hidden = guide < 0;
  if (guide < 0) return;
  const [name, tip, id] = steps[guide] || ['动手试试', '六步已完成，可以进入第一章。', 'learn'];
  $(id)?.classList.add('focus74');
  $('tour').innerHTML =
    '<b>' +
    Math.min(6, guide + 1) +
    ' / 6　' +
    name +
    '</b><p>' +
    tip +
    '</p><button id="locate">定位控件</button><button id="skipTour">结束引导</button>' +
    (guide === 6 ? '<button class="primary" id="begin">开始学习</button>' : '');
  $('skipTour').onclick = endGuide;
  $('locate').onclick = () => $(id)?.scrollIntoView({ block: 'center' });
  if (guide === 6) $('begin').onclick = () => enter('lesson/0');
}
function endGuide() {
  guide = -1;
  saved.tour = true;
  save();
  guideUI();
}
function stepGuide(action) {
  if (guide < 0 || guide > 5) return;
  const m = w.m;
  if (
    [
      action === 'play',
      w.sel === 50,
      tf(m, 50)?.[1] === -80,
      tf(m, 70)?.[1] === -80,
      m.n === 2 && m.g === 'alternate',
      w.raw && !w.err && m.d === 3000,
    ][guide]
  ) {
    guide++;
    guideUI();
  }
}
$('learn').onclick = () => enter('lesson/' + (w.kind === 'lesson' ? w.i : 0));
$('free').onclick = () => enter('free/0');
$('cases').onclick = () => list('case');
$('tasks').onclick = () => list('task');
$('record').onclick = records;
$('help').onclick = () => {
  modal(
    '使用指南',
    '<h3>从哪里开始？</h3><p>先选 50% 菱形，再改 Y。拖动菱形可以改变到达时刻。绿色指针只用于观察，刻度用于单轮检查，全局滑杆用于观察真实的延迟、轮次与填充。</p><button id="redoTour" class="soft">重新体验引导（独立练习区）</button><h3>怎样增删关键帧？</h3><p>拖到空白位置，点添加帧。已有节点时自动选取最大空隙的中点。复制会保留所选帧的声明。中间帧可按左右键调整 1%，按 Shift 调整 5%。</p><h3>为什么看不见动画？</h3><p>检查名称、时长、次数、延迟和 CSS 暂停状态。基础样式决定动画未生效时的外观。无限循环展示滚动的三轮窗口。</p><h3>代码与历史</h3><p>仅编辑一个 .box 与一个 @keyframes。最多 8 帧。时间精度 1ms，百分比用整数。Ctrl / ⌘ + Z、Y 撤销与重做。Esc 退出展开。各工作区保留本次页面会话的草稿，刷新前请复制保存。</p><h3>真实预览</h3><p>点击画布重播。CSS 暂停不会被教学播放覆盖。纯预览及导出遵循系统减少动态效果偏好。</p>',
  );
  $('redoTour').onclick = () => {
    enter('tour/0', true);
    guide = 0;
    guideUI();
  };
};
$('close').onclick = () => dlg.close();
dlg.onclose = () => {
  if (!dlg.open) {
    stopCompare();
    resumeNative();
  }
};
$('undo').onclick = () => goHistory(w.at - 1);
$('redo').onclick = () => goHistory(w.at + 1);
$('history').onclick = () => {
  modal(
    '操作历史',
    w.hist
      .map(
        ({ label }, i) =>
          '<button data-h="' +
          i +
          '" class="list">' +
          (w.at === i ? '● ' : '') +
          (i + 1) +
          '　' +
          label +
          '</button>',
      )
      .join(''),
  );
  all('[data-h]').forEach((b) => (b.onclick = () => goHistory(+b.dataset.h)));
};
$('reset').onclick = () => {
  if (w.err) {
    warn(
      codeOnly() ? '请在编辑区点击「恢复题目代码」，可撤销。' : '有未应用的草稿，请先修正或采用当前参数。',
    );
    $('restore').scrollIntoView({ block: 'center' });
    return;
  }
  enter(w.key, true);
};
$('compare').onclick = () => compare();
$('play').onclick = () => (playing ? pause() : play());
$('replay').onclick = () => play(true);
$('selectObserved').onclick = () => selectFrame(Math.round(position() * 100));
$('start').onclick = () => seek(0, true);
$('end').onclick = () => seek(total(w.m));
$('prev').onclick = () =>
  selectFrame([...w.m.k].reverse().find((a) => a.p < position() * 100 - 1e-6)?.p ?? 0);
$('next').onclick = () => selectFrame(w.m.k.find((a) => a.p > position() * 100 + 1e-6)?.p ?? 100);
$('insert').onclick = () => addNode(false);
$('duplicate').onclick = () => addNode(true);
$('remove').onclick = () => {
  if (!w.m.k.some((a) => a.p !== w.sel && names.some((k) => k in a)))
    return warn('至少保留一个含属性声明的关键帧。');
  w.m.k = w.m.k.filter((a) => a.p !== w.sel);
  w.sel = 0;
  change('删除帧');
};
$('base').onclick = () => selectFrame(-1);
$('seek').oninput = (e) => seek(+e.target.value);
$('bands').onclick = (e) => {
  const b = $('bands').getBoundingClientRect();
  seek(+$('seek').min + ((e.clientX - b.left) / b.width) * ($('seek').max - $('seek').min));
};
$('rail').onpointerdown = (ev) => {
  const b = ev.target.closest('[data-node]'),
    rect = $('rail').getBoundingClientRect();
  const at = (e) => Math.round(clamp((e.clientX - rect.left) / rect.width) * 100);
  if (!b) {
    inspect(at(ev));
    drag(
      ev,
      (e) => inspect(at(e)),
      () => {},
    );
    return;
  }
  const p = +b.dataset.node;
  selectFrame(p);
  if (locked() || p === 0 || p === 100) return;
  drag(
    ev,
    (e) => {
      let x = at(e);
      const snap = !e.altKey && x > 1 && x < 99 && Math.abs(x - 25 * Math.round(x / 25)) <= 1;
      if (snap) x = 25 * Math.round(x / 25);
      $('rail').classList.toggle('snapping', snap && !w.m.k.some((a) => a.p === x && x !== w.sel));
      moveNode(x, true);
    },
    () => {
      $('rail').classList.remove('snapping');
      remember('拖动关键帧');
      stepGuide('change');
    },
  );
};
$('rail').onkeydown = (e) => {
  if (!e.target.dataset.node) return;
  const p = +e.target.dataset.node;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    selectFrame(p);
  } else if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    selectFrame(p);
    moveNode(p + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 5 : 1));
  }
  document.querySelector('[data-node="' + w.sel + '"]')?.focus();
};
$('fields').oninput = (e) => {
  const el = e.target,
    id = el.dataset.slide;
  if (!id) return;
  $(id).value = el.value;
  if (id !== 'offset') setField(id, +el.value, true);
};
$('fields').onchange = (e) => {
  const el = e.target,
    id = el.dataset.slide || el.id;
  if (locked()) return;
  if (el.type === 'number' && (!el.value || !el.validity.valid)) {
    fields();
    return warn('数值超出范围或精度不符，请检查 ' + el.min + ' 到 ' + el.max + ' 之间的输入。');
  }
  setField(id, ['range', 'number'].includes(el.type) ? +el.value : el.value);
};
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if ('view' in d) {
    w.view = +d.view;
    if (w.view === 3 && !w.err) w.preview = JSON.stringify(w.m);
    render();
  }
  if ('tab' in d) {
    w.tab = +d.tab;
    codePanel();
  }
  if ('tick' in d) inspect(+d.tick);
  if ('frame' in d) selectFrame(+d.frame);
  if ('focus' in d) {
    const el = $(d.focus);
    el.scrollIntoView({ block: 'center' });
    el.animate([{ outline: '3px solid #6555ec' }, { outline: '3px solid transparent' }], 1200);
  }
  if ('focusFrame' in d) {
    const p = +d.focusFrame;
    selectFrame(p);
    w.tab = 0;
    codePanel();
    const ed = $('editor'),
      re = new RegExp(
        '(?:^|[\\s{},])(' + (p === 0 ? 'from|' : p === 100 ? 'to|' : '') + p + '%)(?=\\s*[,\\{])',
        'i',
      ),
      hit = ed.value.match(re);
    if (hit) {
      const start = hit.index + hit[0].length - hit[1].length;
      ed.focus();
      ed.setSelectionRange(start, ed.value.indexOf('}', start) + 1);
      ed.scrollTop = ed.value.slice(0, start).split('\n').length * 20 - 55;
    } else $('rail').scrollIntoView({ block: 'center' });
  }
  if (locked()) return;
  if ('d' in d) setField('d', +d.d / (w.sec ? 1000 : 1));
  if ('fx' in d) setField('e', easeList[+d.fx]);
  if ('count' in d) setField('n', d.count === 'infinite' ? 'infinite' : +d.count);
  if ('drop' in d) {
    if (w.sel >= 0 && w.m.k.every((a) => !names.some((k) => k in a && (a !== current() || k !== d.drop))))
      return warn('至少保留一条关键帧属性声明。');
    delete current()[d.drop];
    if (w.sel > 0 && w.sel < 100 && Object.keys(current()).length === 1) {
      w.m.k = w.m.k.filter((a) => a.p !== w.sel);
      w.sel = 0;
    }
    change('移除声明');
  }
  if (b.id === 'off') setField('name', w.m.name === 'none' ? w.m.key : 'none');
});
// Hover previews are read-only. Never alter the teaching playhead.
$('rail').onpointerover = (e) => {
  const b = e.target.closest('[data-node]');
  if (!b || dragging || e.pointerType === 'touch') return;
  const p = +b.dataset.node,
    a = w.m.k.find((x) => x.p === p),
    tip = document.createElement('div');
  tip.id = 'nodeTip';
  tip.textContent =
    p + '% · ' + round((p * w.m.d) / 100) + 'ms　' + (declarations(a) || '隐式端点 · 基础样式');
  tip.style.left = clamp(p, 25, 75) + '%';
  $('nodeTip')?.remove();
  $('rail').append(tip);
};
$('rail').onpointerout = () => $('nodeTip')?.remove();
$('sceneHost').onclick = () => {
  if (w.view === 3) render();
};
for (const id of ['markers', 'dots', 'route']) $(id).onchange = render;
$('editor').oninput = (e) => {
  pause();
  w.raw = e.target.value;
  w.err = '';
  w.msg = '';
  try {
    w.m = parse(w.raw, w.m.sample);
    w.t = clamp(w.t, 0, total(w.m));
    if (w.inspect != null) alignInspection();
  } catch (error) {
    w.err = error.message;
  }
  remember('编辑 CSS');
  render();
  stepGuide('code');
};
$('format').onclick = () => change('规范化', true);
$('restore').onclick = () => {
  if (!codeOnly()) return change('采用面板参数', true);
  w.m = taskModel(w.i);
  w.t = 0;
  w.pre = true;
  w.inspect = null;
  w.sel = 0;
  w.sec = false;
  w.track = 'transform';
  w.tab = 0;
  change('恢复题目代码', true);
  $('diagnosis').textContent = '已恢复题目初始代码。点击撤销可找回草稿。';
};
$('copy').onclick = () => clip(w.tab === 2 ? $('output').textContent : $('editor').value, $('copy'));
$('download').onclick = () => download(w.m);
$('big').onclick = () => {
  $('big').textContent = $('source').classList.toggle('expanded') ? '收起编辑' : '展开编辑';
};
$('full').onclick = () => $('stage').classList.toggle('max');
$('left').onclick = () => main.classList.toggle('foldL');
$('right').onclick = () => main.classList.toggle(innerWidth < 1024 ? 'drawer' : 'foldR');
for (const id of ['leftGrip', 'rightGrip'])
  $(id).onpointerdown = (e) =>
    drag(
      e,
      (ev) => {
        const r = main.getBoundingClientRect(),
          left = id === 'leftGrip',
          width = clamp(
            left ? ev.clientX - r.left : r.right - ev.clientX,
            240,
            Math.max(240, (r.width - 430) / 2),
          );
        main.style.setProperty(left ? '--l' : '--r', width + 'px');
      },
      () => {},
    );
document.addEventListener('keydown', (e) => {
  if (dlg.open) return;
  if (e.key === 'Escape') {
    $('source').classList.remove('expanded');
    $('stage').classList.remove('max');
    $('big').textContent = '展开编辑';
  }
  if (e.target.matches('textarea,input,select')) return;
  if ((e.ctrlKey || e.metaKey) && ['y', 'z'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    goHistory(w.at + (e.key.toLowerCase() === 'y' || e.shiftKey ? 1 : -1));
  }
});
new ResizeObserver(positionNodes).observe($('rail'));
new ResizeObserver(() => scene?.fit()).observe($('sceneHost'));
for (const [id, key] of [
  ['taskBar', '--foot'],
  ['stage', '--top'],
])
  new ResizeObserver(() =>
    document.documentElement.style.setProperty(key, $(id).offsetHeight + 'px'),
  ).observe($(id));
enter('free/0');
if (!saved.tour) {
  guide = 0;
  guideUI();
}
