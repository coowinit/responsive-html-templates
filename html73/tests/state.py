c('reset');t.context.grant_permissions(['clipboard-read','clipboard-write'])
edit('.box { transform: translateX(0px); transition-property: transform; transition-duration: .8s; transition-timing-function: linear; transition-delay: -100ms; } .scene.active .box { transform: translateX(80px); }')
assert ev('clock()')==700,read('diagnosis')
c('format');c('copy');assert ev('navigator.clipboard.readText()')==val('editor')
bad=val('editor').replace('800ms','-800ms');edit(bad)
assert t.is_disabled('#download')
c('learn');c('free');assert val('editor')==bad
c('restore');tab('d',500);c('undo');assert '800ms' in val('editor');c('redo');assert '500ms' in val('editor')
c('reset');c('play');t.wait_for_timeout(170);c('play');p=ev('w.t');assert 0<p<1000
c('learn');c('free');assert ev('w.t')==p
sel('speed','0.25×');c('replay');t.wait_for_timeout(190);c('play');assert ev('w.t')<150 and '1000ms' in val('editor')
c('reverse');c('end');assert '已完成' in read('stats')
for i in range(3):c('replay')
c('reset');t.wait_for_timeout(80);assert ev('w.before&&!playing&&w.t===0')
sel('add',1);sel('add',2);sel('add',4);assert t.is_disabled('#add');c('applyAll');c('swap');c('remove')
c('reset');c('full');assert ev("$('stage').classList.contains('max')");c('full')
c('big');c('big');c('history');c('close')
log('draft, history, clipboard, playback')
