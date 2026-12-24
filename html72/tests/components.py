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
 result=t.evaluate("""()=>{
 let err=0,count=0;for(let order of ['trsk','rtsk','kstr','srkt','ktsr','rtks'])for(let i=0;i<20;i++){
 const p={...base,x:i*6-70,y:i*3-30,u:i*5,w:100-4*i,a:(i-9)*.15,b:1.2,h:i*2-15,v:10-i,r:17*i,order,unit:i%2?'px':'%'};
 draw(p); const r=$('card').getBoundingClientRect(),world=$('world').getBoundingClientRect();
 let vals=$('stats').textContent.match(/-?[0-9.]+/g).slice(2).map(Number),actual=[r.width,r.height,r.x+r.width/2-world.x,r.y+r.height/2-world.y];
 err=Math.max(err,...actual.map((v,k)=>Math.abs(v-vals[k])));count++;
 }return [count,err]}""")
 log('geometry',result);assert result[0]==120 and result[1]<.051
 c('reset')
 for i in range(12):
  c('cases');t.locator('[data-demo]').nth(i).click();c('useCase');fill('r',17);c('tryCase')
  t.frame_locator('iframe').locator('#toggle').check();c('close')
  for id in ['exportCase','download']:
   with t.expect_download() as dl:c(id)
   page=b.new_page();page.context.set_offline(True);page.set_content(dl.value.path().read_text())
   if id=='exportCase':
    page.mouse.move(1,1)
    assert page.locator('.box').evaluate('e=>getComputedStyle(e).transform')=='none'
    page.locator('#toggle').check()
   assert abs(page.locator('.box').bounding_box()['width']-t.evaluate('component.getBoundingClientRect().width / zoom'))<.11,(i,id)
   if i in [0,9] and id=='exportCase':
    page.locator('#toggle').uncheck();page.locator('.box').hover()
    assert page.locator('.box').evaluate('e=>getComputedStyle(e).transform')!='none'
   page.close()
  log(i+1,read('stats'));c('exitCase')
 t.set_viewport_size({'width':320,'height':640});c('cases')
 for i in range(12):
  t.locator('[data-demo]').nth(i).click();f=t.frames[1];f.locator('#switch').check()
  log(i+1,f.evaluate('[innerWidth,document.body.scrollWidth]'))
  assert f.evaluate('document.body.scrollWidth<=innerWidth')
  c('again')
 c('close');task(17);c('bigEdit');edit('rotate(45deg)');c('bigEdit');c('check');assert t.locator('#more').is_visible()
 log(errors);assert not errors
