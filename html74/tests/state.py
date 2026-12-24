c('play');t.wait_for_timeout(150);c('play');u=ev('w.t')
assert 0<u<2000
tab('fx',1);assert ev('w.t')==u
c('learn');c('free');assert ev('w.t')==u
sel('speed','0.25×');c('replay');t.wait_for_timeout(240);c('play')
assert 0<ev('w.t')<180 and '2000ms' in val('editor')
sel('s','paused');c('play');assert not ev('playing') and '暂停' in read('inputMsg')
tab('view',3);assert ev("getComputedStyle(scene.box).animationPlayState==='paused'")
tab('view',2);sel('s','running');c('play');c('compare');assert not ev('playing')
t.locator('[data-c="0-d"]').fill('3800');t.locator('[data-c="0-d"]').blur()
c('close');assert ev('w.m.d===2000&&w.ab[0].d===3800')
for k in ['full','full','big','big','left','left','right','right','history','close','help','close']:c(k)
c('replay');c('reset');assert ev('w.t===0&&w.pre&&!playing')
