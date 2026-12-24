for width,height in [(1920,1080),(1440,900),(1366,768),(1280,720),(1024,768),(901,680),(768,1024),(375,667),(320,640)]:
 t.set_viewport_size({'width':width,'height':height});t.wait_for_timeout(120)
 assert ev('document.body.scrollWidth<=innerWidth&&main.scrollWidth<=innerWidth'),width
 assert ev("""()=>{let a=$('canvas').getBoundingClientRect();return [...$('sceneHost').shadowRoot.querySelectorAll('.box')].every(b=>{let x=b.getBoundingClientRect();return x.left>=a.left&&x.right<=a.right&&x.bottom<=a.bottom&&x.top>=a.top})}"""),width
 log(width,height)
 if width<=768:
  c('play');c('end');drag('#seek',.7,.5);assert 600<ev('w.t')<800
  listitem('tasks',0);c('reset');t.locator('[data-d="1000"]').tap();c('check');assert t.is_visible('#why')
  c('leave')
# Intermediate rotation and overshooting easing must stay inside the narrow stage.
c('reset');inputKey(0,0);inputKey(2,180)
for fraction in [25,50,75]:
 tab('jumpto',fraction)
 assert ev("""()=>{const a=canvas.getBoundingClientRect(),b=$('sceneHost').shadowRoot.querySelector('#actual .box').getBoundingClientRect();return b.top>=a.top&&b.bottom<=a.bottom&&b.left>=a.left&&b.right<=a.right}""")
listitem('tasks',14);c('reset');t.wait_for_timeout(200)
assert ev("""()=>{const top=$('stage').getBoundingClientRect().bottom,bottom=$('taskBar').getBoundingClientRect().top;return ['editor','diagnosis'].every(id=>{const b=$(id).getBoundingClientRect();return b.top>=top&&b.bottom<=bottom})}""")
