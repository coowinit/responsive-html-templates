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
 def case(n):
  c('cases');t.locator('[data-demo]').nth(n-1).click();c('useCase')
 def download(id):
  with t.expect_download() as event:c(id)
  return event.value.path().read_text()
 t.select_option('#pick','1')
 assert '90px' in read('measureTip') and '65px' in read('measureTip')
 case(9);t.select_option('#pick','1')
 assert all(k in read('measureTip') for k in ('76','40','38px','20px')),read('measureTip')
 c('exitCase');assert '180' in read('measureTip')
 log('Reference boxes OK')
 fill('a',1.23456);t.locator('#na').blur()
 assert '1.23456' in val('editor') and '≈' in read('diagnosis')
 c('reset')
 edit('rotate(90deg) translateX(100px)')
 assert '向下100px' in read('live') and '向右0px' not in read('insight')+read('live')
 c('replay');t.wait_for_timeout(250);c('play');paused=val('editor');c('twins')
 assert '完整参数' in read('compareNotice') and '90deg' in read('sideA')
 c('close');assert val('editor')==paused;c('steps')
 case(4)
 for n in (-.5,0,1,1.5):
  fill('a',n);assert ('进度范围' in read('warn'))==(n<0 or n>1)
  assert float(val('na'))==n
 log('Motion, compare, progress OK')
 t.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.copied=v}}})")
 for digits in ('2','4','7'):
  t.select_option('#precision',digits)
  edit('rotate(0.00001deg) scale(0.004, 1.23456789) skewX(-0.00000001deg); transform-origin: 0.00000001% 50%')
  c('format');css=val('editor')
  assert '≈' in read('diagnosis') and '1.23456789' in t.locator('#nb').get_attribute('title')
  assert all(v in css for v in ('rotate(0.00001deg)','scale(0.004, 1.23456789)','-0.00000001deg','0.00000001%')),css
  c('copy');assert t.evaluate('window.copied')==css
  static=download('download');live=download('exportCase')
  assert css in static
  assert css[css.index('{'):] in live
  t.locator('.source button').nth(2).click();assert t.text_content('.source pre')==static
  t.locator('.source button').first.click()
  t.fill('#editor','transform: none;');t.fill('#editor',css)
  assert '已应用' in read('diagnosis') and t.evaluate('s.a===0.004 && s.h===-0.00000001')
 edit('rotate(45)');assert all(t.is_disabled('#'+k) for k in ('download','copy','exportCase'))
 c('restore');c('exitCase')
 log('Clipboard payload, static and interactive HTML OK')
 task(19);fill('a',1.5);assert '进度范围' in read('warn')
 for w,h in [(320,640),(375,667),(768,900)]:
  t.set_viewport_size({'width':w,'height':h});task(12);c('reset');t.wait_for_timeout(150)
  assert float(read('fit').strip('%'))>=40,read('fit')
  assert t.evaluate("""()=>{const r=canvas.getBoundingClientRect();return [card,target].every(el=>{const a=el.getBoundingClientRect();return a.top>=r.top&&a.bottom<=r.bottom&&a.left>=r.left&&a.right<=r.right})}""")
  for k in ['t','r']:t.locator('[data-fn='+k+']').click()
  assert t.evaluate("s.order==='rtsk'")
  assert t.evaluate("""()=>{const a=[...document.querySelectorAll('#axes text,#lines text')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);return a.length>0&&a.every((r,i)=>a.slice(i+1).every(b=>r.left>=b.right||r.right<=b.left||r.bottom<=b.top||r.top>=b.bottom))}""")
  log('Small screen',w,read('fit'))
 assert not errors,errors
