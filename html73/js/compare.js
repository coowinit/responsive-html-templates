const comparisons = new Map();
function compare(mode = 0) {
  const presets = [
    '自由对比',
    '五种缓动竞速',
    '有无过渡',
    '持续时间',
    '延迟时间',
    '匀速与默认',
    '加速与减速',
    '声明位置',
    '属性范围',
    '正负延迟',
  ];
  if (!comparisons.has(w.key)) comparisons.set(w.key, { m: [clone(w.m), clone(w.m)], t: 0 });
  const comparison = comparisons.get(w.key);
  const make = (d = 1000, e = 'linear', l = 0) => model([track(0, d, e, l)]);
  const pair =
    mode === 0
      ? comparison.m
      : [
          null,
          null,
          [make(0), make()],
          [make(300), make(1500)],
          [make(), make(1000, 'linear', 500)],
          [make(), make(1000, 'ease')],
          [make(1000, 'ease-in'), make(1000, 'ease-out')],
          [make(), { ...make(), placement: true }],
          [model([track(), { ...track(2), on: false }]), model([track(), track(2)])],
          [make(1000, 'linear', 300), make(1000, 'linear', -300)],
        ][mode];
  const race = mode === 1,
    D = race ? 2000 : Math.max(...pair.map(total));
  modal(
    '同步对比',
    '<p>主画布已暂停，使用完整参数。' +
      (mode === 0
        ? '主画布 ' +
          total(w.m) +
          'ms · 已保存的 A ' +
          total(pair[0]) +
          'ms。' +
          (JSON.stringify(w.m) !== JSON.stringify(pair[0]) ? '参数不同，点「当前 → A」更新。' : '')
        : '当前为独立预设。') +
      '拖动共用指针观察同一时刻。</p><div class="row"><select id="mode">' +
      presets.map((v, i) => '<option ' + (mode === i ? 'selected' : '') + '>' + v + '</option>').join('') +
      '</select><button id="race">五轨竞速</button>' +
      (mode === 0
        ? '<button id="useA">当前 → A</button><button id="duplicate">A → B</button><button id="fresh">恢复</button>'
        : '') +
      '</div>' +
      (race
        ? Object.keys(curves)
            .map((e) => '<div class="race">' + e + '<div><i></i></div></div>')
            .join('')
        : '<div class="duo">' +
          pair
            .map(
              (m, i) =>
                '<div><h3>' +
                (i ? 'B' : 'A') +
                '</h3><div class="preview"></div><small>' +
                rule(m) +
                '</small>' +
                (mode === 0
                  ? (m.scope === 'all' ? [first(m)] : m.rows)
                      .map(
                        (r, j) =>
                          '<div class="row" data-pair="' +
                          i +
                          '-' +
                          j +
                          '"><small>' +
                          props[r.i] +
                          '</small><label>时长 <input type="number" value="' +
                          r.d +
                          '"></label><label>延迟 <input type="number" value="' +
                          r.l +
                          '"></label><select>' +
                          [...new Set([...Object.keys(curves), r.e])]
                            .map((e) => '<option ' + (e === r.e ? 'selected' : '') + '>' + e + '</option>')
                            .join('') +
                          '</select></div>',
                      )
                      .join('')
                  : '') +
                '</div>',
            )
            .join('') +
          '</div>') +
      '<input id="sync" type="range" aria-label="对比时间" max="' +
      D +
      '" step="any"><div class="row"><button id="go" class="primary">同步播放</button><button id="halt">暂停</button><button id="again">重置</button><output id="when"></output></div>' +
      (mode === 7 ? '<p>A 在基础状态声明，B 仅在目标状态声明。试试悬停后移出，B 会立即恢复。</p>' : ''),
    true,
  );
  $('mode').onchange = (e) => compare(e.target.selectedIndex);
  $('race').onclick = () => compare(1);
  const displays = race
    ? []
    : pair.map((m, i) => scene(all('.preview')[i], mode === 7 ? { ...m, trigger: 1 } : m, mode === 7));
  let t = mode ? 0 : Math.min(D, comparison.t);
  function showTime(n) {
    t = clamp(n, 0, D);
    if (!mode) comparison.t = t;
    $('sync').value = t;
    $('when').textContent = Math.round(t) + ' / ' + D + 'ms';
    if (race)
      all('.race i').forEach((a, i) => (a.style.left = 100 * progress(Object.keys(curves)[i], t / D) + '%'));
    else displays.forEach((a) => a.show(t, false));
  }
  showTime(t);
  const stop = () => cancelAnimationFrame(compareFrame);
  $('sync').oninput = (e) => {
    stop();
    showTime(+e.target.value);
  };
  $('go').onclick = () => {
    if (race) {
      w.raced = true;
      tourStep('compare');
    }
    stop();
    const begin = performance.now() - (t >= D ? 0 : t);
    function step(now) {
      showTime(now - begin);
      if (t < D) compareFrame = requestAnimationFrame(step);
    }
    compareFrame = requestAnimationFrame(step);
  };
  $('halt').onclick = stop;
  $('again').onclick = () => {
    stop();
    showTime(0);
  };
  if (mode === 7) for (const k of ['go', 'halt', 'again', 'when', 'sync']) $(k).hidden = true;
  if (!mode) {
    $('useA').onclick = () => {
      pair[0] = clone(w.m);
      compare();
    };
    $('duplicate').onclick = () => {
      pair[1] = clone(pair[0]);
      compare();
    };
    $('fresh').onclick = () => {
      comparisons.delete(w.key);
      compare();
    };
    all('[data-pair]').forEach(
      (d) =>
        (d.onchange = () => {
          const [i, j] = d.dataset.pair.split('-'),
            r = pair[i].rows[j];
          const [a, b] = d.querySelectorAll('input');
          r.d = clamp(+a.value, 0, 5000);
          r.l = clamp(+b.value, -2000, 3000);
          r.e = d.querySelector('select').value;
          compare();
        }),
    );
  }
}
