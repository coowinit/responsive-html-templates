(() => {
  'use strict';
  const colors = {primary:'#2454d6',text:'#223149',surface:'#ffffff',border:'#8290a3',focus:'#2454d6'};
  const common = { ...colors, radius:8, height:44, gap:16, font:14 };
  const fields = (id,label,placeholder='',type='text',attrs='') => `<div class="wf-field"><label for="__ID__-${id}">${label}</label><input class="wf-control" id="__ID__-${id}" type="${type}" placeholder="${placeholder}" ${attrs}></div>`;
  const select = (id,label,choices) => `<div class="wf-field"><label for="__ID__-${id}">${label}</label><select class="wf-control" id="__ID__-${id}">${choices.map(x=>`<option>${x}</option>`).join('')}</select></div>`;
  const area = (id,label,placeholder) => `<div class="wf-field"><label for="__ID__-${id}">${label}</label><textarea class="wf-control" id="__ID__-${id}" rows="3" placeholder="${placeholder}"></textarea></div>`;
  const choices = (id,title,values) => `<fieldset class="wf-choices"><legend>${title}</legend><div class="wf-picks">${values.map(([label,desc],i)=>`<label class="wf-pick" for="__ID__-${id}-${i}"><input id="__ID__-${id}-${i}" type="radio" name="__ID__-${id}" ${i===0?'checked':''}><span><strong>${label}</strong>${desc?'<small>'+desc+'</small>':''}</span></label>`).join('')}</div></fieldset>`;
  const button = label => `<button class="wf-action" type="button">${label} <span aria-hidden="true">→</span></button>`;
  const hr = (s,desc='')=>`<div class="wf-section"><h3>${s}</h3>${desc?'<p>'+desc+'</p>':''}</div>`;
  const grid = (...x)=>`<div class="wf-grid">${x.join('')}</div>`;
  function asset(id,name,en,type,description,body,extra='',overrides={},exclude=[]) {
    const cls='wem-'+id.toLowerCase(), root='.'+cls;
    const tokens={...common,...overrides,focus:overrides.focus ?? overrides.primary ?? common.focus};
    // Asset roots encapsulate all CSS, including defaults and interaction states.
    const rules = [
      ['',`display:block; box-sizing:border-box; width:100%; min-width:0; margin:0; padding:${type==='form'?'clamp(16px, 3.5%, 28px)':'18px'}; border:1px solid var(--wem-border); border-radius:calc(var(--wem-radius) + 5px); background:var(--wem-surface); color:var(--wem-text); font:var(--wem-font)/1.5 system-ui,sans-serif; font-size:var(--wem-font); text-align:left; color-scheme:var(--wem-scheme,light); overflow-wrap:anywhere;`],
      [' *, '+root+' *::before, '+root+' *::after','box-sizing:border-box;'],
      [' .wf-field','display:grid; gap:6px; min-width:0; margin:0;'],
      [' label, '+root+' legend','display:block; margin:0; padding:0; color:var(--wem-text); font-size:.92em; font-weight:650; line-height:1.4;'],
      [' .wf-control','display:block; width:100%; max-width:100%; min-width:0; min-height:var(--wem-height); margin:0; padding:8px 12px; border:1px solid var(--wem-border); border-radius:var(--wem-radius); background:var(--wem-surface); color:var(--wem-text); font:inherit; line-height:1.4; box-shadow:none;'],
      [' textarea.wf-control','resize:vertical; min-height:84px;'],
      [' .wf-control::placeholder','color:var(--wem-text); opacity:.82;'],
      [' .wf-control:hover:not(:disabled):not([readonly])','border-color:var(--wem-focus);'],
      // Editable fields also match :focus-visible after a mouse click. Keep one
      // border plus a soft halo for both pointer and keyboard, not stacked outlines.
      [' .wf-control:focus','border-color:var(--wem-focus); outline:1px solid transparent; outline-offset:-1px; box-shadow:none; box-shadow:0 0 0 3px color-mix(in srgb,var(--wem-focus) 14%,transparent);'],
      [' :is(input:not(.wf-control), button):focus-visible','outline:2px solid var(--wem-focus); outline-offset:2px; box-shadow:none;'],
      [' .wf-grid','display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,max(180px,calc((100% - var(--wem-gap))/2))),1fr)); gap:var(--wem-gap); min-width:0;'],
      [' .wf-stack','display:grid; gap:var(--wem-gap); min-width:0;'],
      [' .wf-heading, '+root+' .wf-section','margin:0;'],
      [' h2, '+root+' h3, '+root+' p','margin:0; color:inherit; font-family:inherit;'],
      [' h2','font-size:1.55em; font-weight:780; line-height:1.2; letter-spacing:-.025em;'],
      [' h3','font-size:1.06em; font-weight:750;'],
      [' p, '+root+' .wf-note','font-size:.87em; line-height:1.55;'],
      [' .wf-heading p, '+root+' .wf-section p','margin-top:5px;'],
      [' .wf-choices','min-width:0; border:0; padding:0; margin:0;'],
      [' .wf-choices legend','margin-bottom:8px;'],
      [' .wf-picks','display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr)); gap:8px;'],
      [' .wf-pick','display:flex; align-items:flex-start; gap:8px; border:1px solid var(--wem-border); padding:11px; border-radius:var(--wem-radius); cursor:pointer; min-width:0; font-weight:500;'],
      [' .wf-pick:has(input:checked)','border-color:var(--wem-primary); background:color-mix(in srgb,var(--wem-primary) 7%,var(--wem-surface));'],
      [' .wf-pick:has(input:focus-visible)','border-color:var(--wem-focus); outline:2px solid var(--wem-focus); outline-offset:2px;'],
      [' .wf-control:disabled','cursor:not-allowed; opacity:.65;'],
      [' .wf-control[readonly]','cursor:default;'],
      [' .wf-pick input','flex:none; margin:2px 0 0; accent-color:var(--wem-primary); width:16px; height:16px;'],
      [' .wf-pick small','display:block; font-size:.85em; font-weight:400; margin-top:3px;'],
      [' .wf-action','display:flex; align-items:center; justify-content:space-between; gap:10px; width:100%; min-height:var(--wem-height); border:0; margin:0; padding:8px 16px; border-radius:var(--wem-radius); background:var(--wem-primary); color:var(--wem-button-text,var(--wem-on-primary)); font:inherit; font-weight:700; cursor:pointer; text-align:left;'],
      [' .wf-action:hover','box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wem-button-text,var(--wem-on-primary)) 24%,transparent);'],
      [' .wf-note','margin:0;'],
      [' .wf-note-spaced','margin-top:8px;'],
      [' .wf-summary','display:flex; align-items:center; gap:12px; min-width:0; border-radius:var(--wem-radius); border:1px solid var(--wem-border); padding:12px;'],
      [' .wf-summary-icon','display:grid; place-items:center; flex:none; width:42px; height:42px; background:var(--wem-primary); color:var(--wem-on-primary); border-radius:var(--wem-radius); font-weight:750; font-size:1.15em;'],
      [' .wf-summary strong','display:block;'],
      [' .wf-section','border-bottom:1px solid var(--wem-border); padding-bottom:9px;'],
      [' .wf-section h3','color:var(--wem-text);']
    ];
    const formatValue=(k,v)=>typeof v==='number'?v+'px':v;
    const luminance=c=>{const rgb=c.match(/\w\w/g).map(x=>{const z=parseInt(x,16)/255;return z<=.04045?z/12.92:((z+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]};
    const onPrimary=c=>luminance(c)>.179?'#000000':'#ffffff';
    if(body.includes('wf-action'))tokens['button-text']=onPrimary(tokens.primary);
    if(body.includes('wf-secondary'))tokens['secondary-text']=tokens.text;
    const vars=Object.entries(tokens).map(([k,v])=>`  --wem-${k}: ${formatValue(k,v)};`).join('\n')+`\n  --wem-on-primary: ${onPrimary(tokens.primary)};\n  --wem-scheme: ${luminance(tokens.surface)<.179?'dark':'light'};`;
    const css=root+' {\n'+vars+'\n}\n'+rules.filter(([sel])=>{const roles=sel.match(/wf-[a-z-]+/g)||[];return !roles.length||roles.some(role=>body.includes(role));}).map(([sel,decl])=>root+sel+' { '+decl+' }').join('\n')+'\n'+(body.includes('wf-pick')?'@supports selector(label:has(input:focus-visible)) { '+root+' .wf-pick input:focus-visible { outline:none; } }\n@supports (color:color-mix(in srgb,red 14%,transparent)) { '+root+' .wf-pick:has(input:focus-visible) { outline:1px solid transparent; outline-offset:-1px; box-shadow:0 0 0 3px color-mix(in srgb,var(--wem-focus) 14%,transparent); } }\n@media (forced-colors: active) { '+root+' .wf-pick:has(input:focus-visible) { outline:2px solid Highlight; outline-offset:2px; box-shadow:none; } }\n':'')+(body.includes('wf-control')?'@media (forced-colors: active) { '+root+' .wf-control:focus { outline:2px solid Highlight; outline-offset:2px; box-shadow:none; } }\n':'')+extra.replaceAll('@root',root);
    const group=['primary','button-text','text','secondary-text','surface','border','focus','radius','height','gap','font'];
    const whitelist=group.filter(k=>Object.hasOwn(tokens,k)&&!exclude.includes(k));
    return {id,name,en,type,description,cls,tokens,whitelist,css,html:`<div class="${cls}">\n${body}\n</div>`};
  }
  window.WEM62 = {onPrimary:c=>{const parts=c.slice(1).match(/../g).map(x=>{const v=parseInt(x,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return parts[0]*.2126+parts[1]*.7152+parts[2]*.0722>.179?'#000000':'#ffffff';},assets:[
    asset('FIELD-001','标准输入框','Standard input','field','经典标签与边框，适用于通用业务字段。',fields('email','Email address','you@company.com','email')+'<p class="wf-note wf-note-spaced">Use your business email.</p>', '',{},['primary','gap']),
    asset('FIELD-006','浮动标签输入框','Floating label','field','无需 JavaScript，输入后标签保持在上方。',`<div class="wf-float"><input class="wf-control" id="__ID__-company" placeholder=" " type="text"><label for="__ID__-company">Company name</label></div><p class="wf-note wf-note-spaced">Enter your company name.</p>`,`
@root .wf-float { position:relative; min-width:0; }
@root .wf-float .wf-control { min-height:max(56px,var(--wem-height)); padding:calc(var(--wem-font) * 1.2 + 10px) 12px 8px; }
@root .wf-float label { position:absolute; top:6px; left:12px; font-size:.78em; pointer-events:none; font-weight:600; }
@supports selector(input:placeholder-shown) {
 @root .wf-float input:placeholder-shown:not(:focus):not(:autofill) + label { top:50%; transform:translateY(-50%); font-size:1em; }
}
@root .wf-float input:-webkit-autofill + label { top:6px; transform:none; font-size:.78em; }
`,{height:56},['primary','gap','height']),
    asset('FIELD-010','双字段组合','Paired fields','field','相关字段成组展示，窄容器自动换行。',`<div class="wf-stack"><div class="wf-heading"><h3>Contact name</h3></div>${grid(fields('first','First name','Alex'),fields('last','Last name','Morgan'))}</div>`,'@root .wf-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,105px),1fr)); }',{},['primary']),
    asset('FIELD-014','卡片式选项','Choice cards','field','原生单选框，清晰呈现选择状态。',choices('role','Business type',[['Distributor','Wholesale'],['Contractor','Projects']]),'',{primary:'#176b5b'},['height','gap']),
    asset('FORM-002','产品询盘','Product inquiry','form','产品摘要、双列联系人字段及通栏需求。',`<div class="wf-stack"><div class="wf-heading"><h2>Product inquiry</h2><p>Tell us about your project and purchasing requirements.</p></div><div class="wf-summary"><span class="wf-summary-icon" aria-hidden="true">▥</span><div><strong>Composite Decking</strong><p>Outdoor series · Product inquiry</p></div></div>${grid(fields('name','Full name','Alex Morgan'),fields('email','Business email','you@company.com','email'),fields('company','Company name','Company Ltd.'),fields('quantity','Estimated quantity','e.g. 1000 m²'))}${area('message','Requirements','Project size, delivery destination, preferred finish…')}${button('Request a quotation')}<p class="wf-note">For demonstration only. No information is submitted.</p></div>`),
    asset('FORM-008','紧凑快速报价','Quick quote','form','适合产品侧栏、抽屉及窄容器的精简纵向布局。',`<div class="wf-stack"><div class="wf-heading"><h2>Get a quick quote</h2><p>Share a few details to get started.</p></div>${fields('name','Your name','Full name')}${fields('email','Business email','you@company.com','email')}${fields('qty','Quantity','e.g. 500','number','min="0"')}${area('details','Product requirements','Tell us what you need')}${button('Request a quote')}</div>`,`@root { max-width:420px; margin-inline:auto; } @root .wf-heading { border-left:3px solid var(--wem-primary); padding-left:12px; }`,{primary:'#146c60',radius:5,gap:12}),
    asset('FORM-011','后台筛选','Admin filters','form','后台列表上方紧凑筛选栏，原生控件可操作。',`<div class="wf-stack"><div class="wf-heading"><h2>Filter inquiries</h2><p>Find the records you need.</p></div>${grid(fields('search','Search','Name, email, keyword','search'),select('status','Status',['All statuses','New','Assigned','Closed']),fields('date','From date','','date'),select('country','Market',['All markets','Europe','North America','Asia']))}<div class="wf-filter-actions"><button class="wf-secondary" type="button">Clear</button>${button('Apply filters')}</div></div>`,`@root .wf-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr)); } @root .wf-filter-actions { display:flex; align-items:center; flex-wrap:wrap; justify-content:flex-end; gap:8px; } @root .wf-filter-actions .wf-action { width:auto; } @root .wf-secondary { min-height:var(--wem-height); padding:8px 16px; line-height:1.4; border:1px solid var(--wem-border); border-radius:var(--wem-radius); background:var(--wem-surface); color:var(--wem-secondary-text,var(--wem-text)); font:inherit; cursor:pointer; } @root .wf-secondary:hover { border-color:var(--wem-primary); }`,{primary:'#334155',radius:6,height:38,gap:12},['height']),
    asset('FORM-012','分区长表单','Sectioned long form','form','无需分步切换，将复杂信息清晰分区。',`<div class="wf-stack"><div class="wf-heading"><h2>Project information</h2><p>Provide contact, project and supporting details in one view.</p></div>${hr('01 / Contact information')}${grid(fields('name','Full name','Alex Morgan'),fields('email','Email','you@company.com','email'),fields('company','Company','Company Ltd.'),fields('phone','Phone','+1 555 0100','tel'))}${hr('02 / Project details')}${choices('project','Project type',[['Commercial','Business space'],['Residential','Private property']])}${grid(select('material','Product',['Select a product','Decking','Cladding','Fencing']),fields('delivery','Expected delivery','','date'))}${area('notes','Project description','Size, site conditions, preferred specifications…')}${hr('03 / Supporting information')}${fields('file','Reference document','','file')}<p class="wf-note">File control is a local visual example; files are not read or uploaded.</p>${button('Send project inquiry')}</div>`,`@root input[type="file"] { padding:8px; } @root input[type="file"]::file-selector-button { border:1px solid var(--wem-border); background:var(--wem-surface); color:var(--wem-text); border-radius:min(6px,var(--wem-radius)); font:inherit; padding:5px 9px; margin-inline-end:10px; }`,{primary:'#2454d6',radius:7,gap:18},['height'])
  ]};
})();
