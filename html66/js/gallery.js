'use strict';
const el=s=>document.querySelector(s),dlg=el('dialog'),frame=el('iframe');
const icons={
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6L6 18',
 up:'M5 11l7-7 7 7M12 4v16',down:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 desktop:'M2 4h20v13H2zM12 17v4m-5 0h10',tablet:'M4 2h16v20H4zM11 19h2',
 mobile:'M6 2h12v20H6zM11 19h2',open:'M14 3h7v7M21 3L10 14M10 5H4v15h15v-6',
 copy:'M8 8h12v13H8zM4 16H3V3h12v1',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 file:'M5 2h10l5 5v15H5zM14 2v6h6M9 13h7M9 17h5',zip:'M3 3h18v5H3zM5 8v13h14V8M10 12h4'
};
for(const b of document.querySelectorAll('[data-icon]')){
 if(!b.textContent)b.setAttribute('aria-label',b.title);
 b.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+icons[b.dataset.icon]+'"/></svg>');
}
const roots=cases.filter(c=>!c.parent),byId=id=>cases.find(c=>c.id===(aliases[id]||id));
let current,mode='html',timer;
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function highlight(line){
 const re=mode==='html'?/<!--.*?-->|<\/?[\w-]+|\/?>|"[^"]*"|[\w-]+(?==)/g:/\/\*.*?\*\/|"[^"]*"|[-\w]+(?=\s*:)|\.[\w-]+|@[\w-]+|-?[\d.]+(?:px|rem|fr|%|vw|vh|em|s)?\b/g;
 let out='',n=0;
 for(const m of line.matchAll(re)){
  const t=m[0],cls=/^(<!--|\/\*)/.test(t)?'comment':/^("|-?\d)/.test(t)?'str':/^[<.>@/]/.test(t)?'tag':'prop';
  out+=escapeText(line.slice(n,m.index))+'<span class="'+cls+'">'+escapeText(t)+'</span>';n=m.index+t.length;
 }
 return out+escapeText(line.slice(n));
}
let positions={};
function view(k){
 const pre=el('pre'), preview=k==='preview';
 if(mode!=='preview')positions[mode]=pre.scrollTop;
 mode=k;
 for(const id of ['preview','html','css'])el('#'+id).setAttribute('aria-pressed',id===k);
 el('.stage').setAttribute('aria-hidden',!preview);
 pre.setAttribute('aria-hidden',preview);
 el('#copy').hidden=preview;
 el('#hint').hidden=preview;
 if(preview)return;
 el('#copy span').textContent='复制 '+k.toUpperCase();
 el('#copy').setAttribute('aria-label','复制 '+k.toUpperCase());
 pre.innerHTML=current[k].trimEnd().split('\n').map((s,i)=>'<span class="line" data-n="'+(i+1)+'">'+highlight(s)+'</span>').join('');
 pre.scrollTop=positions[k]||0;
}
function device(k){
 if(current && dlg.open)view('preview');
 for(const id of ['mobile','tablet','full'])el('#'+id).setAttribute('aria-pressed',id===k);
 frame.style.maxWidth=({full:'100%',tablet:'768px',mobile:'390px'})[k];
}
function page(item,embed,external=false){
 const style=external?'<link rel="stylesheet" href="style.css">':'<style>\n'+item.css+'</style>';
 const body=embed?item.html.replace(/images\/[\w.-]+\.webp/g,k=>photos[k]):item.html;
 return '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="'+escapeText(item.description).replaceAll('"','&quot;')+'">\n<title>'+escapeText(item.title)+'</title>\n'+style+'\n<style>body { margin: 0; }</style>\n</head>\n<body>\n'+body+'</body>\n</html>';
}
function show(item){
 if(!item)return;
 current=item;
 const root=byId(item.parent||item.id);
 const v=el('#variant'),group=[root,...cases.filter(c=>c.parent===root.id)];
 v.replaceChildren(...group.map(c=>new Option(c.variant||c.title,c.id)));
 v.hidden=group.length===1;v.value=item.id;
 el('#title').textContent=root.title;
 frame.title=item.title+' · 实际效果';
 el('#hint').textContent=item.images.length?'复制后请保留 images/ 图片路径':'此案例无需图片';
 el('output').textContent='';menu(false);
 if(!dlg.open){mode='preview';device('full');dlg.showModal()}
 positions={};el('pre').scrollTop=0;
 view(mode);
 frame.srcdoc=page(item,false);
 history.replaceState(null,'','#'+item.id);
}
for(const c of roots){
 const card=document.createElement('button');
 card.id='card'+c.id;
 card.innerHTML='<img width="400" height="225" alt="" loading="lazy"><span class="caption"><span></span><time></time></span>';
 card.querySelector('img').src='previews/'+c.id+'.svg';
 card.querySelector('.caption span').textContent=c.title;
 card.querySelector('time').textContent=c.date;
 card.onclick=()=>show(c);el('main').append(card);
}
function move(delta){
 const n=roots.findIndex(c=>c.id===(current.parent||current.id));
 show(roots[(n+delta+roots.length)%roots.length]);
}
function menu(on){
 el('#local-tip').hidden=!(on && local && current?.images.some(path=>!selected.has(path)));
 el('#options').hidden=!on;el('#download').setAttribute('aria-expanded',on);
}
function keys(e){
 if(!dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 if(e.key==='Escape'){e.preventDefault();if(!el('#options').hidden)menu(false);else dlg.close();return}
 if(e.target.closest?.('select,input,textarea,pre,[contenteditable]')||!el('#options').hidden)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
}
document.addEventListener('keydown',keys);
dlg.onclick=e=>{if(!e.target.closest('.menu'))menu(false)};
el('#close').onclick=()=>dlg.close();
dlg.onclose=()=>{
 if(dlg.open)return;
 frame.srcdoc='';
 history.replaceState(null,'',location.href.split('#')[0]);
 const card=el('#card'+(current.parent||current.id));
 card.focus({preventScroll:true});card.scrollIntoView({block:'nearest'});
};
el('#variant').onchange=e=>show(byId(e.target.value));
el('#prev').onclick=()=>move(-1);el('#next').onclick=()=>move(1);
for(const id of ['full','tablet','mobile'])el('#'+id).onclick=()=>device(id);
for(const id of ['preview','html','css'])el('#'+id).onclick=()=>view(id);
el('#top').onclick=()=>scrollTo(0,0);
addEventListener('scroll',()=>el('#top').hidden=scrollY<600);
function notify(s){clearTimeout(timer);el('output').textContent=s;timer=setTimeout(()=>el('output').textContent='',1600)}
async function copy(both){
 const code=both?'<style>\n'+current.css+'</style>\n'+current.html:current[mode];
 try{await navigator.clipboard.writeText(code)}
 catch{
  const a=document.createElement('textarea');
  a.style.position='absolute';a.value=code;dlg.append(a);a.select();
  let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();
  if(!ok){window.prompt('请手动复制代码',code);return}
 }
 notify('已复制'+(both?'组合代码':' '+mode.toUpperCase())+(current.images.length&&(both||mode==='html')?' · 请保留 images/ 路径':''));
}
el('#copy').onclick=()=>copy(false);el('#both').setAttribute('aria-label','复制组合代码');el('#both').onclick=()=>copy(true);
function htmlUrl(item){return URL.createObjectURL(new Blob([page(item,true)],{type:'text/html;charset=utf-8'}))}
el('#open').onclick=()=>{
 const url=new URL('index.html',location.href);
 url.searchParams.set('preview',current.id);
 window.open(url.href,'_blank','noopener');
};
function zip(entries){
 const encoder=new TextEncoder(),parts=[],directory=[];let offset=0;
 const bytes=(...nums)=>new Uint8Array(nums.flatMap(([v,len])=>Array.from({length:len},(_,i)=>v>>>(8*i)&255)));
 const w=v=>[v,2],l=v=>[v,4];
 for(const [file,text] of Object.entries(entries)){
 const name=encoder.encode(file),body=typeof text==="string"?encoder.encode(text):text;let crc=-1;
 for(const x of body){crc^=x;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 const common=[w(20),w(0x800),w(0),w(0),w(33),l(~crc),l(body.length),l(body.length),w(name.length),w(0)];
 const head=bytes(l(0x04034b50),...common);parts.push(head,name,body);
 directory.push(bytes(l(0x02014b50),w(20),...common,w(0),w(0),w(0),l(0),l(offset)),name);
 offset+=head.length+name.length+body.length
 }
 const count=parts.length/3;return new Blob([...parts,...directory,bytes(l(0x06054b50),w(0),w(0),w(count),w(count),l(directory.reduce((n,b)=>n+b.length,0)),l(offset),w(0))],{type:'application/zip'})
}
// 服务端按需读取 WebP。直接打开本地页面时，仅在导出时请求用户选择原图。
const local=location.protocol==='file:';
const selected=new Map();
const photos=Object.create(null);
function chooseFiles(paths){
 const missing=paths.filter(path=>!selected.has(path));
 if(!missing.length)return Promise.resolve(true);
 return new Promise(resolve=>{
  const picker=document.createElement('input');
  picker.type='file';picker.multiple=true;picker.accept='.webp,image/webp';
  picker.oncancel=()=>resolve(false);
  picker.onchange=()=>{
   for(const file of picker.files){
    if(cases.some(item=>item.images.includes('images/'+file.name)))selected.set('images/'+file.name,file);
   }
   const absent=paths.filter(path=>!selected.has(path));
   if(absent.length)alert('还缺少以下图片，请再次下载并从 images 文件夹中选择：'+absent.join('、'));
   resolve(!absent.length);
  };
  picker.click();
 });
}
async function asset(path){
 let file;
 if(local) file=selected.get(path);
 else{
  const response=await fetch(path,{cache:'no-cache'});
  if(!response.ok)throw new Error(path);
  file=await response.blob();
 }
 const bytes=new Uint8Array(await file.arrayBuffer());
 const tag=start=>String.fromCharCode(...bytes.slice(start,start+4));
 if(tag(0)!=='RIFF'||tag(8)!=='WEBP')throw new Error(path);
 photos[path]=await new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=reject;
  reader.readAsDataURL(new Blob([bytes],{type:'image/webp'}));
 });
}
async function download(source){
 menu(false);const item=current;
 try{
  if(local && !await chooseFiles(item.images))return;
  await Promise.all(item.images.map(asset));
  const a=document.createElement('a');
  if(source){
   const files={'index.html':page(item,false,true),'style.css':item.css};
   for(const path of item.images)files[path]=Uint8Array.from(atob(photos[path].split(',')[1]),ch=>ch.charCodeAt(0));
   a.href=URL.createObjectURL(zip(files));
  }else a.href=htmlUrl(item);
  a.download=item.id+'-'+item.title+(source?'.zip':'.html');
  dlg.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }catch{alert('下载失败，请刷新页面并确认 images 中的 WebP 原图完整。')}
}
el('#download').onclick=()=>menu(el('#options').hidden);
el('#single').onclick=()=>download(false);el('#source').onclick=()=>download(true);
frame.onload=()=>{
 const doc=frame.contentDocument;if(!doc)return;
 // 仅图库预览居中短组件，下载与复制不带展示留白。
 if(current && /^(037|038|039|041|042|049|050|051|052|053|054|055|056|057|058|059|060)$/.test(current.id)){
  const style=doc.createElement('style');
  style.textContent='body{display:grid;min-height:100vh;align-content:safe center} body > :first-child{width:100%;box-sizing:border-box}';
  doc.head.append(style);
 }
 doc.addEventListener('click',e=>{
  menu(false);const link=e.target.closest('a[href^="#"]');
  if(link&&!e.defaultPrevented){e.preventDefault();doc.getElementById(link.hash.slice(1))?.scrollIntoView()}
 });
 doc.addEventListener('submit',e=>e.preventDefault());doc.addEventListener('keydown',event=>{if(!doc.querySelector('dialog[open]'))keys(event)});
};
function route(){
 const c=byId(location.hash.slice(1));
 if(c)show(c);else if(dlg.open)dlg.close();
}
const preview=byId(new URLSearchParams(location.search).get('preview'));
if(preview){
 document.body.hidden=true;
 window.addEventListener('DOMContentLoaded',()=>{
  document.open();
  document.write(page(preview,false));
  document.close();
 },{once:true});
}else{
 addEventListener('hashchange',route);
 route();
}
