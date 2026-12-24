for width,height in [(1920,1080),(1440,900),(1366,768),(1280,720),(1024,768),(901,680),(768,1024),(375,667),(320,640)]:
 t.set_viewport_size({'width':width,'height':height});t.wait_for_timeout(140)
 assert ev('document.body.scrollWidth<=innerWidth&&main.scrollWidth<=innerWidth+1'),(width,ev('[document.body.scrollWidth,main.scrollWidth]'))
 for p in [0,25,50,75,100]:
  ev('inspect('+str(p)+')')
  assert ev("""()=>{const a=$('canvas').getBoundingClientRect(),b=scene.box.getBoundingClientRect();return b.left>=a.left&&b.right<=a.right&&b.top>=a.top&&b.bottom<=a.bottom}"""),(width,p)
 if width<=768:
  t.locator('#play').tap();t.locator('#play').tap();drag('#seek',.6,.5)
  assert 1080<ev('w.t')<1340
  listitem('tasks',1);c('reset');t.locator('[data-d="2000"]').tap();c('check');assert t.is_visible('#why');c('leave')
 log('window',width,height)
