# Test invalid drafts, multi-property lists and independent limits.
c('reset')
css='.box { opacity: 0; transform: translateX(0px); transition-property: opacity, transform; transition-duration: 1s, 200ms; transition-timing-function: cubic-bezier(.2,.1,.5,1); transition-delay: 100ms; } .scene.active .box { opacity: 1; transform: translateX(90px); }'
edit(css);assert ev('clock()===1100&&w.m.rows[1].l===100')
for invalid in ['-1s','7s','calc(20s)','1000']:
 edit(css.replace('1s,',invalid+','));assert t.is_disabled('#download') and ev('clock()===1100')
edit(css);tab('tab',1);t.click('[data-rule="1-1"]');assert ev('w.index===1')
tab('tab',0)
for i in range(12):
 result=ev(f'()=>{{let m=sampleModel({i});return parse(css(m),m).rows.map(r=>r.i).join()==m.rows.map(r=>r.i).join()}}')
 assert result
c('reset');t.select_option('#trigger',index=2)
el=t.locator('#sceneHost').locator('.scene');el.click();t.wait_for_timeout(80);el.click()
t.wait_for_timeout(350);assert not el.evaluate("e=>e.classList.contains('active')")
t.emulate_media(reduced_motion='reduce');el.click();assert ev("$('sceneHost').shadowRoot.querySelector('.scene').getAnimations({subtree:true}).length")==0
t.emulate_media(reduced_motion='no-preference')
c('reset')
log('CSS boundary, reverse and reduced motion')
