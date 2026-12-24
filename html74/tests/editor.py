t.context.grant_permissions(['clipboard-read','clipboard-write'])
base='.box{opacity:.5;animation-name:walk;animation-duration:2s;animation-delay:-.5s;animation-timing-function:linear;animation-fill-mode:both}@keyframes walk{25%,75%{opacity:1}50%{transform:translateY(-30px)}}'
edit(base)
assert ev("w.m.k.length===5&&w.m.l===-500&&w.m.d===2000"),read('diagnosis')
tab('tick',50)
assert ev('getComputedStyle(scene.box).opacity')=='1'
c('copy');assert ev('navigator.clipboard.readText()')==base
c('format');assert '25%' in val('editor')
for s in [base.replace('2s','-2s'),base.replace('25%','110%'),base.replace('2s','1.5'),base+' /*',base.replace('walk;','walk, other;'),base.replace('opacity:1','opacity:var(--x)')]:
 edit(s);assert t.is_disabled('#download') and ev("$('fields').inert"),s
 c('learn');c('free');assert val('editor')==s
c('restore');c('undo');assert t.is_disabled('#download');c('redo');assert not t.is_disabled('#download')
edit('.box{animation:1s ease-in 300ms 2 alternate forwards demo;} @keyframes demo{from{opacity:0}to{opacity:1}}')
assert ev("w.m.n===2&&w.m.l===300&&w.m.g==='alternate'")
tab('tab',1);tab('focus-frame',100);tab('tab',0)
c('reset');tab('fx',5);drag('[data-point="0"]',1.2,.8)
assert ev("w.m.e!==custom")
c('reset');tab('fx',6);num('stepsControl',8);sel('edge','start');assert 'steps(8, start)' in val('editor')
edit('.box{animation: 1s linear forwards go}@keyframes go{0%,100%{transform:scale(1)}50%{transform:scale(2)}}')
assert ev('w.m.k.length===3&&w.m.k[1].transform[3]===2')
edit(val('editor')+'/* unfinished')
c('reset');assert t.is_disabled('#download') and 'unfinished' in val('editor')
c('restore')
