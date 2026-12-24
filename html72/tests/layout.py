from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROME'),args=['--no-sandbox','--disable-gpu','--use-gl=disabled'])
 t=b.new_page(viewport={'width':1366,'height':850})
 errors=[];t.on('pageerror',lambda e:errors.append(str(e)));t.set_default_timeout(2000)
 t.context.set_offline(True)
 t.goto((Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html').resolve().as_uri())
 t.set_default_timeout(3500)
 c=lambda id:t.locator('#'+id).click(timeout=1500)
 def fill(k,v):t.fill('#n'+k,str(v))
 def box(k):return t.locator('#'+k).bounding_box()
 def read(k):return t.inner_text('#'+k)
 def val(k):return t.input_value('#'+k)
 def edit(css):t.fill('#editor','transform: '+css+';')
 def log(*a):print(*a,flush=True)
 def move(sel,dx,dy):
  r=t.locator(sel).bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  if sel=='#card':x-=37
  t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y+dy,steps=6);t.mouse.up();t.wait_for_timeout(80)
 def task(i):c('tasks');t.locator('[data-task]').nth(i-1).click()
 c('skipTour');c('free')
 c('leftFold');assert not t.locator('aside').is_visible();c('leftFold')
 c('fold');assert not t.locator('article').is_visible();c('fold')
 for k in ['leftGrip','rightGrip']:
  drag=box(k);move('#'+k,20,0);assert abs(box(k)['x']-drag['x'])>5
 c('full');t.wait_for_timeout(180);assert t.evaluate("!!document.fullscreenElement||document.body.classList.contains('focusView')");c('full')
 t.locator('[data-fn=t]').focus();t.keyboard.press('Enter');assert t.evaluate('document.activeElement.dataset.fn')=='t'
 t.keyboard.press('Escape');t.keyboard.press('ArrowRight');assert t.evaluate('s.order')=='rtsk'
 c('reset');fill('r',45);c('enabler');assert 'none' in val('editor');c('enabler');assert '45deg' in val('editor');c('clearr')
 t.select_option('#precision','2');fill('x',80);t.select_option('#unit','%');assert val('nx')=='44.44';exact=val('editor');assert '44.44444444' in exact
 t.select_option('#precision','7');assert val('nx')=='44.4444444' and val('editor')==exact
 c('flow');t.locator('#methods button').nth(2).click();c('close')
 c('cases');t.locator('[data-demo]').nth(3).click();c('useCase');fill('a',.73)
 c('learn');c('cases');t.locator('[data-demo]').nth(3).click();c('useCase');assert val('na')=='0.73';c('exitCase')
 for w in [320,375,768]:
  t.set_viewport_size({'width':w,'height':667})
  task(17);c('reset');t.wait_for_timeout(120)
  log(w,box('editor'),box('stage'),box('lesson'))
  assert box('editor')['y']>=box('stage')['height']-3
  assert box('editor')['y']+box('editor')['height']<box('lesson')['y']
  c('bigEdit');edit('rotate(45deg)');c('bigEdit');c('check');assert t.locator('#more').is_visible()
 log('navigation and layout',errors);assert not errors
