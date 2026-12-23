'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),clone=x=>JSON.parse(JSON.stringify(x));
const devices=['桌面','平板','手机'],widths=[1080,820,390],bp=[0,1024,767];
const types={box:['▣','弹性容器'],grid:['⊞','网格容器'],heading:['H','标题'],text:['¶','文本'],image:['▧','图片'],button:['↗','按钮'],icon:['✧','图标'],line:['─','分隔线'],space:['↕','空白间隔'],card:['▤','图文卡片']};
let uid=0;
const isBox=n=>n.type==='box',cls=n=>'block-'+n.id,walk=(n,fn,parent=null)=>{fn(n,parent);n.children.forEach(c=>walk(c,fn,n))};
const texts={heading:'新标题',text:'在这里填写一段介绍文字。',image:'山林日落插画',button:'了解更多',icon:'✦'};
function node(t,name,props={},children=[],text=''){
 const grid=t==='grid';if(grid)t='box';
 const style=t==='box'?{display:grid?'grid':'flex',...(grid?{cols:2}:{direction:'column'}),gap:16,padding:16}:t==='space'?{height:'40px'}:t==='heading'?{size:34}:t==='image'?{min:220}:t==='icon'?{size:32}:t==='line'?{height:'1px',bg:'#c7d1d5'}:{};
 return {id:++uid,type:t,name:name||types[t][1],text:text||texts[t]||'',s:[{...style,...props},{},{}],children}
}
function box(name,s,items){return node('box',name,s,items)}
function part(t,text,s={}){return node(t,types[t][1],s,[],text)}
function responsive(n,phone,tablet={}){Object.assign(n.s[1],tablet);Object.assign(n.s[2],phone);return n}
const row={direction:'row',align:'center'},center={align:'center',justify:'center'},equal={grow:1,basis:'0px'},tagline=(t='FIELD NOTES   /   01')=>part('text',t,{size:15,color:'#aa542b'}),title=(t,s=40)=>part('heading',t,{size:s}),desc=t=>part('text',t,{color:'#495f5b',size:19}),button=(t,light=false)=>part('button',t,light?{bg:'#e0e9e1',color:'#224b43'}:{}),pic=(h=270,s={})=>part('image','山林日落插画',{min:h,radius:15,...s});
const actions=()=>box('按钮组',{...row,wrap:'wrap',gap:12,padding:0},[button('查看路线 ↗'),button('收藏',true)]);
function card(i=0){return box('图文卡片 '+(i+1),{padding:16,gap:12,bg:'#ffffff',radius:16,align:'stretch'},[pic(165),title(['山谷晨光','林间小径','落日营地'][i%3],26),desc(['沿着山谷，记录清晨的第一束光。','穿过松林，寻找安静的步道。','在湖岸边等一次日落。'][i%3]),button('查看详情')])}
const cases=[
 ['左图右文','外层并排，内层纵向，最内层按钮再次横排。','切换手机，看看哪一层改变了方向。'],
 ['右图左文','通过反向排列调整视觉顺序。','切到 HTML，检查源代码中的先后顺序。'],
 ['双向居中','用主轴和交叉轴对齐控制居中。','把交叉轴对齐改成起点，观察标题。'],
 ['全宽背景','外层背景铺满，内部内容限宽。','把内容宽度改为全宽，对比左右留白。'],
 ['左一右二','横向父容器内放一个纵向子容器。','只修改右侧容器的 gap。'],
 ['三列卡片','外层 Grid 控制列，卡片内部用 Flex 排列。','切换平板和手机，比较列数。'],
 ['图片画廊','网格中的图片会自动填充单元格。','将列数改为 2，再调整行高。'],
 ['顶部导航','让标识与一组链接分别靠两端。','比较两端对齐与居中。'],
 ['固定侧栏','侧栏禁止收缩，内容区占据余量。','选中侧栏，观察宽度与 shrink。'],
 ['图标优势','三组图标与文字各自纵向排列。','调整外层间距与内层间距。'],
 ['行动召唤','用嵌套按钮组保持操作紧凑。','单独调整按钮组的方向。'],
 ['响应式页脚','用 Grid 管理分栏，Flex 管理栏目。','比较桌面四列、平板两列、手机一列。']
];
function example(i){
 const shell=(kids,s={})=>responsive(box('页面区块',{padding:42,gap:28,bg:'#f5f6ef',...s},kids),{padding:22,gap:18});
 const split=(kids,s={})=>responsive(shell(kids,{...row,...s}),{direction:'column',align:'stretch'});
 const grid=(kids,num=3)=>{const n=responsive(shell(kids,{display:'grid',cols:num,gap:20}),{cols:1},{cols:2});delete n.s[0].direction;return n};
 if(i<2){
 const image=responsive(pic(394,{grow:1,basis:'0px'}),{basis:'auto',min:208});
 const copy=responsive(box('文案区',{...equal,align:'flex-start',padding:10,gap:19},[tagline('OUTDOOR JOURNAL　/　01'),responsive(title('山间一日',54),{size:38}),desc('沿着松林走向湖畔，在群山与晚霞之间，留一点时间给自己。'),actions()]),{basis:'auto',padding:0});
 const n=split([image,copy],{padding:38,gap:42,direction:i?'row-reverse':'row',bg:'#f7f5eb'});n.name='图文区';return n}
 if(i===2)return shell([title('在山野中相遇')],{...center,min:430});
 if(i===3)return Object.assign(shell([tagline(),title('全宽背景，限宽内容'),desc('浅色背景延伸到页面边缘，内容则在指定宽度内居中。'),actions()],{limit:'660px',bg:'#ecf0df'}),{boxed:true});
 if(i===4)return split([responsive(pic(390,equal),{basis:'auto',min:210}),responsive(box('右侧双层',{...equal,padding:0},[pic(175),box('说明区',{bg:'#f7dfb9',padding:24,radius:14},[title('湖畔日落'),desc('两层内容沿纵向排列。')])]),{basis:'auto'})]);
 if(i===5)return grid([0,1,2].map(card));
 if(i===6)return grid(Array.from({length:6},()=>pic(170)));
 if(i===7)return split([title('FIELD / 01',28),box('导航链接',{...row,padding:0,wrap:'wrap'},['首页','路线','关于'].map(t=>part('text',t)))],{justify:'space-between'});
 if(i===8)return split([responsive(box('固定侧栏',{width:'225px',shrink:0,bg:'#e2eadf'},[title('探索',26),desc('目的地'),desc('行程安排')]),{width:'100%'}),box('内容区',{grow:1},[pic(),title('山间路线')])],{align:'stretch'});
 if(i===9)return grid(['自然光','轻徒步','慢旅行'].map((t,j)=>box('优势 '+(j+1),{...center,min:210,bg:'#e0ebe2',radius:16},[part('icon',['☀','△','◷'][j]),title(t,25)])));
 if(i===10)return shell([title('准备好出发了吗？'),desc('下一段旅程，从今天开始。'),actions()],{...center,min:360});
 return grid(['山野手记','探索','服务','联系我们'].map((t,j)=>box(t,{padding:4},[title(t,24),...['关于我们','山间路线','常见问题'].slice(0,j+1).map(t=>part('text',t))])),4)
}
function artwork(){
 let shapes='<rect width="800" height="600" fill="#f2d5a8"/><circle cx="532" cy="169" r="85" fill="#f58548"/>';
 const paths=['M0 302 124 172 201 245 298 142 472 288 621 185 800 290','M0 195 102 241 160 220 337 354 498 269 553 309 740 196 800 238','M0 265 110 324 162 288 216 310 350 399 469 352 589 320 710 282 800 312'];
 paths.forEach((d,i)=>shapes+='<path fill="'+['#e5ac77','#aa9470','#578277'][i]+'" d="'+d+' V600 H0Z"/>');
 shapes+='<path fill="#a4c1aa" d="M0 396H800V600H0Z"/><path fill="#f9d397" d="M526 398h42l-21 6 49 5-63 4 49 6-90 7 70 6-116 6 74-14-36-8 52-6-28-4Z"/>';
 for(let j=0;j<2;j++){
 const color=j?'#123d3b':'#29635b';
 for(let i=0;i<=85;i++){
 const x=i*10,y=425+j*90-100*Math.pow(Math.abs(x-420)/420,1.4)+Math.sin(i/6)*11,h=(18+(i*37%53))*(.28+Math.abs(x-440)/260)*(1+j*.65);
 shapes+='<path fill="'+color+'" d="M'+x+' '+y+'l-12 0 7 -'+h*.34+'h-4l9 -'+h*.66+' 9 '+h*.66+'h-4l7 '+h*.34+'v300h-24V'+y+'Z"/>'
 }}
 return 'data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">'+shapes+'</svg>')
}
const art=artwork(),tags={box:'div',heading:'h2',text:'p',image:'img',button:'button',icon:'span',line:'hr',space:'div'};
const baseCSS=`* { box-sizing: border-box; }
body { margin: 0; font: 18px/1.65 system-ui, sans-serif; color: #173f3a; }
h1, h2, h3, p, hr { margin: 0; }
h1, h2, h3 { line-height: 1.2; }
button { border: 0; padding: 13px 23px; border-radius: 32px; background: #194c43; color: white; font: 600 17px system-ui; }
hr { border: 0; width: 100%; }
img { display: block; width: 100%; height: 0; object-fit: cover; }
main * { min-width: 0; overflow-wrap: anywhere; }
main { display: flow-root; }`;
const props={border:'border-width',shadow:'box-shadow',textAlign:'text-align',direction:'flex-direction',justify:'justify-content',align:'align-items',wrap:'flex-wrap',cols:'grid-template-columns',rows:'grid-auto-rows',gap:'gap',padding:'padding',margin:'margin',width:'width',min:'min-height',height:'height',bg:'background-color',color:'color',radius:'border-radius',size:'font-size',grow:'flex-grow',shrink:'flex-shrink',basis:'flex-basis',self:'align-self',order:'order',limit:'max-width',display:'display'};
const flowKeys=['display','direction','cols','rows','justify','align','wrap','gap'];
const eff=(n,d)=>Object.assign({},...n.s.slice(0,d+1));
function cssVal(k,v){if(k==='shadow')return v==='soft'?'0 6px 20px #15223820':'none';if(Array.isArray(v)){const [a,b,c,d]=v;return (v.length===2?(a===b?[a]:v):a===c&&b===d?(a===b?[a]:[a,b]):b===d?[a,b,c]:v).map(x=>x+'px').join(' ')}return k==='cols'?'repeat('+v+', minmax(0, 1fr))':typeof v==='number'&&!['grow','shrink','order'].includes(k)?v+'px':v}
function blocks(n,d){
 const obj=n.s[d],box=[],flow=[],boxed=isBox(n)&&n.boxed;
 for(const [key,v] of Object.entries(obj)){
 if(key==='limit'&&!boxed)continue;
 const list=boxed&&[...flowKeys,'limit'].includes(key)?flow:box;
 if(key==='border')list.push([key,'border-style: solid;']);list.push([key,props[key]+': '+cssVal(key,v)+';'])
 }
 if(boxed&&!d){flow.push(['limit','margin-inline: auto;']);if(!obj.limit)flow.push(['limit','max-width: 860px;'])}
 return [[box,'.'+cls(n)],[flow,'.'+cls(n)+' > .inner']].filter(([a])=>a.length)
}
function styles(root,only,notes=false){
 const chunks=[];
 for(let d=0;d<3;d++){
 const lines=[],pad=d?'  ':'';
 walk(only||root,n=>{
 if(only&&only!==n)return;
 for(const [entries,selector] of blocks(n,d)){
 if(notes)lines.push(pad+'/* '+n.name.replaceAll('*/','').replaceAll('<','')+' · '+devices[d]+(selector.includes('inner')?' · 内容区':'')+' */');
 lines.push(pad+selector+' {',...entries.map(([k,v])=>pad+'  '+v),pad+'}', '')
 }});
 if(lines.length)chunks.push((d?'@media (max-width: '+bp[d]+'px) {\n':'')+lines.join('\n').trimEnd()+(d?'\n}':''))
 }
 return (only?'':baseCSS+'\n\n')+chunks.join('\n\n')
}
function markup(n,depth=0,preview=false,compact=false){
 const tag=n.tag||tags[n.type],indent='  '.repeat(depth),className=cls(n),attrs=' class="'+className+'"'+(preview?' data-id="'+n.id+'"':'');
 let out=indent+'<'+tag+attrs;
 if(n.type==='image')return out+' src="'+(compact?'illustration.svg':n.src||art)+'" alt="'+esc(n.text)+'">';
 if(n.type==='line')return out+'>';
 if(!isBox(n))return out+'>'+esc(n.text)+'</'+tag+'>';
 if(!n.children.length)return out+'>'+(n.boxed?'<div class="inner"></div>':'')+'</div>';
 out+='>\n';
 if(n.boxed)out+=indent+'  <div class="inner">\n';
 out+=n.children.map(k=>markup(k,depth+(n.boxed?2:1),preview,compact)).join('\n')+'\n';
 if(n.boxed)out+=indent+'  </div>\n';
 return out+indent+'</div>'
}
function page(external=false){return '<!doctype html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>我的布局</title>\n'+(external?'<link rel="stylesheet" href="css/style.css">':'<style>\n'+styles(root)+'\n</style>')+'\n</head>\n<body>\n<main>\n'+markup(root,1)+'\n</main>\n</body>\n</html>'}
