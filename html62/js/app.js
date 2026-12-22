(() => {
  'use strict';
  const {assets,onPrimary}=window.WEM62;
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const rootStyle=document.createElement('style');rootStyle.textContent=assets.map(a=>a.css).join('\n');document.head.append(rootStyle);
  const variantStyle=document.createElement('style');document.head.append(variantStyle);
  // SHA-256, synchronous and independent of secure-context availability (canonical input is ASCII).
  function sha256(input) {
    const bytes=Array.from(new TextEncoder().encode(input)), len=bytes.length*8;
    bytes.push(128);while(bytes.length%64!==56)bytes.push(0);
    for(let i=7;i>=0;i--)bytes.push(Math.floor(len/2**(i*8))&255);
    const k=[],h=[];let p=2;while(k.length<64){let prime=true;for(let d=2;d*d<=p;d++)if(p%d===0){prime=false;break;}if(prime){if(h.length<8)h.push((Math.sqrt(p)%1*2**32)>>>0);k.push((Math.cbrt(p)%1*2**32)>>>0);}p++}
    const rot=(x,n)=>(x>>>n)|(x<<(32-n));
    for(let i=0;i<bytes.length;i+=64){const w=[];for(let j=0;j<16;j++){const q=i+j*4;w[j]=(bytes[q]<<24)|(bytes[q+1]<<16)|(bytes[q+2]<<8)|bytes[q+3]}
      for(let j=16;j<64;j++){const a=w[j-15],b=w[j-2];w[j]=(w[j-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[j-7]+(rot(b,17)^rot(b,19)^(b>>>10)))|0}
      let [a,b,c,d,e,f,g,z]=h;for(let j=0;j<64;j++){const t=(z+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+k[j]+w[j])|0;const u=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))|0;z=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}
      [a,b,c,d,e,f,g,z].forEach((v,j)=>h[j]=(h[j]+v)|0);
    }
    return h.map(v=>(v>>>0).toString(16).padStart(8,'0')).join('');
  }
  let filter='all',onlyFav=false,active=null,values={},format='css',exportId='',previewId='',serial=0,toastTimer,followFocus=true,autoButtonText=true,followSecondaryText=true;
  const session=(()=>{try{let x=new Uint32Array(4);crypto.getRandomValues(x);return [...x].map(v=>v.toString(16).padStart(8,'0')).join('')}catch{return Date.now().toString(36)+Math.random().toString(36).slice(2)}})();
  const instance=type=>'wem62-'+session+'-'+type+'-'+(++serial);
  let favorites=new Set(),storageOK=true;
  try{const raw=JSON.parse(localStorage.getItem('wem62-favorites')||'[]');favorites=new Set(Array.isArray(raw)?raw.filter(id=>assets.some(a=>a.id===id)):[])}catch{storageOK=false}
  const seen=new Map(), dims={radius:[0,24],height:[36,64],gap:[8,28],font:[13,18]};
  const labels={primary:'主色（选中 / 按钮）',text:'文字色','button-text':'主按钮文字色','secondary-text':'次按钮文字色',surface:'控件 / 表面背景',border:'边框色',focus:'焦点色',radius:'圆角',height:'控件高度',gap:'字段间距',font:'字体大小'};
  function variant(asset,v){
    const changed=Object.entries(v).filter(([k,x])=>asset.whitelist.includes(k)&&x!==asset.tokens[k]).sort(([a],[b])=>a.localeCompare(b));
    if(!changed.length)return {cls:'',css:''};
    const input=JSON.stringify([asset.id,'token-v1',changed]),digest=sha256(input);
    let cls='wem-variant-'+digest.slice(0,32);if(seen.has(cls)&&seen.get(cls)!==input)cls='wem-variant-'+digest;
    if(seen.has(cls)&&seen.get(cls)!==input)throw Error('变体标识冲突，请调整参数后重试。');
    // Session-only identity collision check; only the current variant stylesheet is rendered.
    seen.set(cls,input);
    const decl=changed.map(([k,x])=>'  --wem-'+k+': '+x+(typeof x==='number'?'px':'')+';');
    if(changed.some(([k])=>k==='primary'))decl.push('  --wem-on-primary: '+onPrimary(v.primary)+';');
    if(changed.some(([k])=>k==='surface'))decl.push('  --wem-scheme: '+(lum(v.surface)<.179?'dark':'light')+';');
    return {cls,css:'.'+asset.cls+'.'+cls+' {\n'+decl.join('\n')+'\n}'};
  }
  function html(a,id,cls=''){return a.html.replaceAll('__ID__',id).replace('class="'+a.cls+'"','class="'+a.cls+(cls?' '+cls:'')+'"')}
  function message(s){clearTimeout(toastTimer);$('#toast').textContent=s;toastTimer=setTimeout(()=>$('#toast').textContent='',3500)}
  function copyText(txt,button){
    const fallback=()=>{const el=document.createElement('textarea');el.value=txt;el.setAttribute('readonly','');el.style.cssText='position:fixed;left:-9999px';(button.closest('dialog')||document.body).append(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}el.remove();button.focus();return ok};
    const success=()=>message('代码已复制到剪贴板');
    const fail=()=>{message('复制失败，请在代码窗口手工选择并复制。');if(!$('#editor').open){const a=assets.find(x=>x.id===button.closest('.card')?.dataset.id);if(a)open(a)}$('#code').focus();$('#code').select()};
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(txt).then(success,()=>fallback()?success():fail());else fallback()?success():fail();
  }
  function buildCards(){
    assets.forEach(a=>{
      const card=document.createElement('article');card.className='card'+(['FORM-011','FORM-012'].includes(a.id)?' long':'');card.dataset.id=a.id;
      card.innerHTML=`<div class="card-top"><div><h3>${a.name}</h3><span class="asset-id">${a.id} · ${a.en}</span><p>${a.description}</p></div></div><div class="stage">${html(a,instance('gallery'))}</div><div class="card-bottom"><button type="button" class="quiet cp">复制 CSS</button><button type="button" class="primary edit">调参 / 代码</button><button type="button" class="quiet favorite" aria-label="收藏 ${a.name}" aria-pressed="false">♡</button></div>`;
      card.querySelector('.cp').onclick=e=>copyText(a.css,e.currentTarget);
      card.querySelector('.edit').onclick=()=>open(a);
      card.querySelector('.favorite').onclick=()=>{if(favorites.has(a.id))favorites.delete(a.id);else favorites.add(a.id);try{localStorage.setItem('wem62-favorites',JSON.stringify([...favorites]));storageOK=true}catch{storageOK=false}update();if(!storageOK)message('当前收藏仅在本次页面会话有效。')};
      $('#'+(a.type==='field'?'fields':'forms')).append(card);
    });
  }
  function update(){
    const query=$('#search').value.trim().toLowerCase();let n=0;
    assets.forEach(a=>{let el=document.querySelector('[data-id="'+a.id+'"]');let ok=(filter==='all'||filter===a.type)&&(!onlyFav||favorites.has(a.id))&&(a.name+' '+a.en+' '+a.id+' '+a.description).toLowerCase().includes(query);el.hidden=!ok;n+=Number(ok);let b=el.querySelector('.favorite');b.textContent=favorites.has(a.id)?'♥':'♡';b.setAttribute('aria-pressed',String(favorites.has(a.id)))});
    $('#field-section').hidden=!$$('#fields .card').some(x=>!x.hidden);$('#form-section').hidden=!$$('#forms .card').some(x=>!x.hidden);$('#empty').hidden=n>0;$('#count').textContent='显示 '+n+' / '+assets.length;$('#fav-count').textContent=favorites.size;
    $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));$('#favorites').setAttribute('aria-pressed',String(onlyFav));
  }
  function open(a){
    active=a;values={...a.tokens};autoButtonText=true;followSecondaryText=true;followFocus=a.whitelist.includes('primary')&&a.whitelist.includes('focus');format='css';exportId=instance('export');previewId=instance('editor');$('#asset-id').textContent=a.id+' / '+a.en;$('#editor-title').textContent=a.name;
    $('#editor-preview').innerHTML=html(a,previewId);makeControls();render();if(!$('#editor').open)$('#editor').showModal();
  }
  function makeControls(){
    const panel=$('#controls');panel.replaceChildren();active.whitelist.forEach(k=>{
      let v=values[k],row=document.createElement('div');row.className='setting-row';let label=document.createElement('label');label.textContent=labels[k];label.htmlFor='param-'+k;row.append(label);
      let input=document.createElement('input');input.id='param-'+k;input.dataset.token=k;input.value=v;
      if(typeof v==='number'){input.type='range';input.min=dims[k][0];input.max=dims[k][1];input.step=1;input.value=v;const wrap=document.createElement('div');wrap.className='range-wrap';let out=document.createElement('output');out.textContent=v;wrap.append(input,out);row.append(wrap);input.oninput=()=>{values[k]=Math.round(Number(input.value));out.textContent=values[k];render()}}
      else{input.type='color';input.value=v;row.append(input);
        if(k==='focus'&&active.whitelist.includes('primary'))input.disabled=followFocus;
        if(k==='button-text')input.disabled=autoButtonText;
        if(k==='secondary-text')input.disabled=followSecondaryText;
        input.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(input.value)){values[k]=input.value.toLowerCase();
          if(k==='primary'&&followFocus){values.focus=values.primary;const f=$('#param-focus');if(f)f.value=values.focus}
          if(k==='primary'&&autoButtonText&&active.whitelist.includes('button-text')){values['button-text']=onPrimary(values.primary);$('#param-button-text').value=values['button-text']}
          if(k==='text'&&followSecondaryText&&active.whitelist.includes('secondary-text')){values['secondary-text']=values.text;$('#param-secondary-text').value=values['secondary-text']}
          render()}}}
      panel.append(row);
      const link=k==='focus'&&active.whitelist.includes('primary')?{id:'follow-focus',checked:followFocus,label:'跟随主色（取消后可单独设置）',set:v=>followFocus=v,value:()=>values.primary}:
        k==='button-text'?{id:'auto-button-text',checked:autoButtonText,label:'自动选择黑 / 白文字（取消后自定义）',set:v=>autoButtonText=v,value:()=>onPrimary(values.primary)}:
        k==='secondary-text'?{id:'follow-secondary-text',checked:followSecondaryText,label:'跟随表单文字色（取消后自定义）',set:v=>followSecondaryText=v,value:()=>values.text}:null;
      if(link){
        const follow=document.createElement('label');follow.className='follow-focus';
        const check=document.createElement('input');check.type='checkbox';check.id=link.id;check.checked=link.checked;
        follow.append(check,document.createTextNode(link.label));panel.append(follow);
        check.onchange=()=>{link.set(check.checked);if(check.checked){values[k]=link.value();input.value=values[k]}input.disabled=check.checked;render()};
      }
    });
  }
  const lum=x=>{let rgb=x.slice(1).match(/../g).map(h=>{let n=parseInt(h,16)/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722};
  const mix=(a,b,alpha)=>'#'+a.slice(1).match(/../g).map((h,i)=>Math.round(parseInt(h,16)*alpha+parseInt(b.slice(1+i*2,3+i*2),16)*(1-alpha)).toString(16).padStart(2,'0')).join('');
  const ratio=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  function render(){
    if(!active)return;
    let v=variant(active,values);let node=$('#editor-preview').firstElementChild;node.className=active.cls+(v.cls?' '+v.cls:'');variantStyle.textContent=v.css;
    const css=active.css+(v.css?'\n'+v.css:''),fragment='<!-- '+active.id+' · '+(v.cls||'default')+' · 多次粘贴请生成新实例并保留关联属性 -->\n'+html(active,exportId,v.cls);
    $('#code').value=format==='css'?css:format==='html'?fragment:'<style>\n'+css+'\n</style>\n'+fragment;
    $('#export-note').textContent=v.cls?'定制版本 · '+v.cls+' · HTML 与 CSS 请配套使用':'默认版本 · 独立 HTML/CSS · 多次粘贴请生成新实例';
    $$('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.format===format)));$('#copy').textContent='复制 '+(format==='full'?'完整代码':format.toUpperCase());
    const checks=[['文字',ratio(values.text,values.surface),4.5],['焦点',ratio(values.focus,values.surface),3],['边框',ratio(values.border,values.surface),3]];
    if(active.html.includes('placeholder='))checks.push(['占位文字',ratio(mix(values.text,values.surface,.82),values.surface),4.5]);
    if(active.html.includes('wf-pick'))checks.push(['选中边框',ratio(values.primary,values.surface),3],['选项文字',ratio(values.text,mix(values.primary,values.surface,.07)),4.5]);
    if(active.whitelist.includes('button-text'))checks.push(['主按钮文字',ratio(values.primary,values['button-text']),4.5]);
    if(active.whitelist.includes('secondary-text'))checks.push(['次按钮文字',ratio(values.surface,values['secondary-text']),4.5]);
    const warn=checks.some(([,v,min])=>v<min);$('#contrast').className='contrast'+(warn?' warn':'');$('#contrast').textContent=checks.map(([name,v])=>name+' '+v.toFixed(1)+':1').join(' · ')+(warn?'；部分配色对比度偏低，请在目标背景复核。':'；仅供视觉检查。');
  }
  $('#total-count').textContent=String(assets.length).padStart(2,'0');$('#all-count').textContent=assets.length;$('#field-count').textContent=assets.filter(a=>a.type==='field').length;$('#form-count').textContent=assets.filter(a=>a.type==='form').length;
  buildCards();update();
  $('#search').oninput=update;$$('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;update()});$('#favorites').onclick=()=>{onlyFav=!onlyFav;update()};$('#clear-filters').onclick=()=>{filter='all';onlyFav=false;$('#search').value='';update()};
  $$('[data-bg]').forEach(b=>b.onclick=()=>{document.body.dataset.bg=b.dataset.bg;$$('[data-bg]').filter(x=>x.tagName==='BUTTON').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
  $('#close').onclick=()=>$('#editor').close();$('#editor').addEventListener('close',()=>{variantStyle.textContent='';active=null;$('#editor-preview').replaceChildren()});$('#reset').onclick=()=>{values={...active.tokens};autoButtonText=true;followSecondaryText=true;followFocus=active.whitelist.includes('primary')&&active.whitelist.includes('focus');makeControls();render()};$$('[data-format]').forEach(b=>b.onclick=()=>{format=b.dataset.format;render()});$('#new-instance').onclick=()=>{exportId=instance('export');render();message('已生成独立的 HTML 实例')};$('#copy').onclick=e=>copyText($('#code').value,e.currentTarget);
  window.WEM62Test={sha256,variant,html,instance};
})();
