from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox','--disable-gpu','--use-gl=disabled'])
 t=b.new_page(viewport={'width':1366,'height':850},has_touch=True)
 errors=[];t.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)));t.set_default_timeout(3000)
 t.context.set_offline(True)
 t.goto((Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]/'index.html').resolve().as_uri())
 c=lambda k:t.click('#'+k)
 ev=t.evaluate
 t.set_default_timeout(5000)
 def val(k):return t.input_value('#'+k)
 def read(k):return t.inner_text('#'+k)
 def sel(k,s):t.select_option('#'+k,str(s))
 def inputKey(k,n):
  a=t.locator('input#'+str(k)+'')
  a.fill(str(n));a.blur()
 def edit(s):t.fill('#editor',s)
 def log(*a):print(*a,flush=True)
 def listitem(k,i):
  c(k);t.locator('[data-item]').nth(i).click()
 def tab(k,i):t.click('[data-'+k+'="'+str(i)+'"]')
 def drag(selector,x,y):
  a=t.locator(selector);a.scroll_into_view_if_needed();r=a.bounding_box();t.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);t.mouse.down();t.mouse.move(r['x']+r['width']*x,r['y']+r['height']*y,steps=6);t.mouse.up()
 def num(id,v):
  a=t.locator('#'+id);a.fill(str(v));a.press('Enter');a.blur()
 def checkLesson(i):
  c('lessonCheck')
  assert t.is_visible('#nextLesson'),(i,read('result'),val('editor'),read('diagnosis'))
  c('nextLesson')
 def sample(js):
  return ev('()=>{'+js+'}')
 for suite in sys.argv[2:] or 'workflow keyframes timing direction fillmode editor components grading state review release layout'.split():
  log('RUN',suite)
  if suite!='workflow':
   ev("()=>{if(guide>=0)endGuide();enter('free/0',true)}")
  exec(compile(Path(__file__).with_name(suite+'.py').read_text(encoding='utf-8'),suite+'.py','exec'),globals())
  assert not errors, errors
  log('PASS',suite)
 log('PASS',t.url)
