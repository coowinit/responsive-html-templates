/* HTML61 — original, dependency-free button catalogue.
 * Each definition creates its own complete HTML and CSS. The same strings
 * are used for preview and export. $ denotes the unique class selector.
 * @ANIM denotes the unique animation-name prefix in animation declarations.
 */
(function () {
    'use strict';
    const categories = [
        ['basic', '基础'], ['business', '商务'], ['minimal', '极简'],
        ['gradient', '渐变'], ['shadow', '阴影'], ['depth', '立体'],
        ['fill', '填充动画'], ['border', '边框动画'], ['light', '光效'],
        ['icon', '图标'], ['action', '功能'], ['state', '状态']
    ];
    const buttons = [];
    const ids = new Set();
    const base = 'display: inline-flex; align-items: center; justify-content: center; gap: 8px; box-sizing: border-box; position: relative; isolation: isolate; min-width: 0; max-width: 100%; min-height: 42px; margin: 0; padding: 10px 22px; border: 1px solid transparent; border-radius: 7px; background: #2449bb; color: #fff; font-family: inherit; font-size: 14px; font-weight: 650; line-height: 1.4; text-align: center; text-decoration: none; text-transform: none; letter-spacing: normal; box-shadow: none; opacity: 1; white-space: normal; overflow-wrap: anywhere; vertical-align: middle; appearance: none; cursor: pointer; transition: background-color .22s, color .22s, border-color .22s, box-shadow .22s, transform .22s;';
    function declarations(raw) {
        return raw.split(';').map(s => s.trim()).filter(Boolean).map(s => '    ' + s + ';').join('\n');
    }
    function formatExtra(source) {
        let result = [];
        let token = '';
        let depth = 0;
        let parens = 0;
        let quote = '';
        let escaped = false;
        const emit = (suffix = '') => {
            let line = token.trim();
            if (suffix === ';') line = line.replace(/^([\w-]+):\s*/, '$1: ');
            if (line || suffix) result.push('    '.repeat(depth) + line + suffix);
            token = '';
        };
        for (const char of source) {
            if (quote) {
                token += char;
                if (escaped) escaped = false;
                else if (char === '\\') escaped = true;
                else if (char === quote) quote = '';
                continue;
            }
            if (char === '"' || char === "'") { quote = char; token += char; continue; }
            if (char === '(') parens++;
            if (char === ')') parens--;
            if (parens === 0 && char === '{') { emit(' {'); depth++; }
            else if (parens === 0 && char === '}') {
                if (token.trim()) emit(';');
                depth--; emit('}');
                if (depth === 0) result.push('');
            } else if (parens === 0 && char === ';') emit(';');
            else token += char;
        }
        if (token.trim()) emit();
        return result.join('\n').trim();
    }
    function add(category, id, tags, name, en, label, style, hover = '', extra = '', options = {}) {
        if (!/^\d{3,}$/.test(id) || ids.has(id) || !categories.some(([key]) => key === category)) {
            throw new Error('Invalid or duplicate button ID/category: ' + id);
        }
        ids.add(id);
        const cls = 'wem-btn-' + id;
        const sel = '.' + cls;
        // Last declaration wins, without redundant properties in the export.
        const props = new Map();
        for (const part of (base + ' ' + style).split(';')) {
            const split = part.indexOf(':');
            if (split !== -1) props.set(part.slice(0, split).trim(), part.slice(split + 1).trim());
        }
        const replace = s => s.replaceAll('$', sel).replaceAll('@ANIM', cls);
        const css = [
            sel + ' {\n' + declarations(replace([...props].map(([p,v]) => v.startsWith('light-dark(') ? p + ': #263449; ' + p + ': ' + v : p + ': ' + v).join(';'))) + '\n}',
            hover && sel + ':not(:disabled):hover {\n' + declarations(replace(hover)) + '\n}',
            sel + ':focus-visible {\n    outline: 2px solid #5278c6;\n    outline-color: light-dark(#1d4ed8, #a5c4ff);\n    outline-offset: 4px;\n}',
            sel + ':not(:disabled):active {\n    transform: translateY(1px);\n}',
            sel + ':disabled {\n    cursor: not-allowed;\n}',
            formatExtra(replace(extra).replace(/(\.wem-btn-\d+):hover/g, '$1:not(:disabled):hover')),
            '@media (prefers-reduced-motion: reduce) {\n    ' + sel + ',\n    ' + sel + '::before,\n    ' + sel + '::after,\n    ' + sel + ' * {\n        animation: none !important;\n        transition: none !important;\n    }\n}'
        ].filter(Boolean).join('\n\n');
        const attrs = options.attrs ? ' ' + options.attrs : '';
        const html = '<button type="button" class="' + cls + '"' + attrs + '>' + label + '</button>';
        buttons.push({id: 'BTN-' + id, className: cls, category, name, nameEn: en, tags: tags.trim().split(/\s+/), html, css});
    }
    const B = (cat, rows) => rows.forEach(r => add(cat, ...r));
    const adaptive = 'color: #263449; color: light-dark(#263449, #f1f5f9);';
    const icon = (path) => '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
    const arrow = icon('<path d="M4 12h15m-6-6 6 6-6 6"/>');
    const download = icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>');
    const check = icon('<path d="m5 12 4 4L19 6"/>');
    const plus = icon('<path d="M12 5v14M5 12h14"/>');
    const mail = icon('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>');
    const heart = icon('<path d="M20.8 8.6c0 4-8.8 9.4-8.8 9.4S3.2 12.6 3.2 8.6a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z"/>');
    B('basic', [
        ['001', 'primary solid blue 主按钮 实色', '经典实色','Classic primary','Get Started','background: #2454d6','background: #173da8'],
        ['002', 'square graphite dark 方形 深色', '石墨方形','Graphite square','Continue','background: #263140; border-radius: 2px','background: #111827'],
        ['003', 'pill rounded green 胶囊 圆角', '绿色胶囊','Green pill','Get Started','background: #13765a; border-radius: 999px','background: #095a43'],
        ['004', 'outline border blue 描边 轮廓', '蓝色描边','Blue outline','Learn More','background: #fff; color: #2249bc; border: 2px solid #2454d6','background: #2454d6; color: #fff'],
        ['005', 'soft pastel blue 柔色 浅蓝', '浅蓝柔色','Soft blue','View Details','background: #dce9ff; color: #183c9e; border-radius: 10px','background: #c4d9ff'],
        ['006', 'amber yellow accent 黄色 强调', '琥珀强调','Amber accent','Discover','background: #ffcb57; color: #43300b','background: #f5b93a'],
        ['007', 'rounded burgundy wine 圆角 酒红', '酒红圆角','Burgundy rounded','Explore','background: #96364d; border-radius: 12px','background: #78243c'],
        ['008', 'outline double border 双线 描边', '双线边框','Double outline','Read More','background: #fff; color: #183449; border: 3px double #59738a; border-radius: 3px','background: #e5edf3'],
        ['009', 'monochrome invert pill 黑白 反转', '黑白反转','Monochrome invert','Continue','background: #121826; color: #fff; border-color: #121826; border-radius: 999px','background: #fff; color: #121826'],
        ['010', 'soft teal mint 青色 柔色', '青色轻量','Teal soft','View Details','background: #d9f2ef; color: #155e59; border: 1px solid #a6dcd5','background: #bceae3'],
        ['011', 'outline pill violet 紫色 描边 胶囊', '紫色圆形轮廓','Violet pill outline','Explore','background: #f7f3ff; color: #6032a7; border: 1px solid #7955bf; border-radius: 999px','background: #6032a7; color: #fff'],
        ['012', 'accent side border 侧边 双色', '双色主辅边','Accent side','Get Started','background: #e8edf3; color: #233249; border-left: 5px solid #2454d6; border-radius: 4px','background: #d6e1f1']
    ]);
    B('business', [
        ['013', 'CTA inquiry quote 询盘 报价', '询盘主按钮','Quote primary','Get a Quote '+arrow,'background: #1e40af; border-radius: 4px; padding-inline: 20px','background: #172f85; gap: 12px'],
        ['014', 'CTA email contact 邮件 联系', '商务联系','Contact us',mail+' Contact Us','background: #146047; border-radius: 4px','background: #0a4935'],
        ['015', 'CTA download catalog 下载 目录', '目录下载','Catalog download',download+' Download Catalog','background: #fff; border-color: #59677b; color: #263449; padding-inline: 14px','background: #263449; color: #fff'],
        ['016', 'CTA sample pill 样品 申请', '样品申请','Request sample','Request Sample','background: #e7f1df; color: #345327; border-color: #b7d5a4; border-radius: 999px','background: #cfe5c0'],
        ['017', 'CTA project expert 工程 咨询', '工程咨询','Project consultation','Talk to an Expert','background: #253954; border-radius: 0; border-bottom: 4px solid #e2b65d','background: #16283f'],
        ['018', 'CTA partner outline 合作 描边', '合作伙伴','Partner program','Become a Partner','background: #fff; color: #286456; border: 2px solid #286456; border-radius: 4px','background: #286456; color: #fff'],
        ['019', 'CTA product arrow 产品 浏览', '产品浏览','Product browsing','View Products '+arrow,'background: #e5eaf1; color: #263449; border-radius: 3px','background: #d1dbe9; transform: translateX(2px)'],
        ['020', 'CTA pricing quote 报价 询价', '立即报价','Pricing CTA','Request Pricing','background: #c74c14; border-radius: 6px; box-shadow: 0 3px 9px #9a341833','background: #a7370e'],
        ['021', 'CTA book appointment 预约 咨询', '预约咨询','Book consultation','Book a Call','background: #f8edd9; color: #634616; border: 1px solid #c8a66d; border-radius: 5px','background: #efdfbf'],
        ['022', 'CTA case project 案例 工程', '项目案例','Case studies','View Projects '+arrow,'background: #224e59; border-radius: 2px; border-right: 5px solid #7bd4bb','background: #163b44']
    ]);
    B('minimal', [
        ['023', 'minimal transparent text 透明 文字', '透明文字','Text only','Read More','background: transparent; border: 0; padding-inline: 10px; '+adaptive,'text-decoration: underline'],
        ['024', 'minimal underline link 下划线 链接', '下划线链接','Underlined link','Read Article','background: transparent; border: 0; border-bottom: 1px solid currentColor; border-radius: 0; padding: 8px 2px; '+adaptive,'border-bottom-width: 3px'],
        ['025', 'ghost outline transparent 幽灵 描边', '幽灵圆角','Ghost rounded','Learn More','background: transparent; border: 1px solid currentColor; '+adaptive,'background: #64748b22'],
        ['026', 'dashed border outline 虚线 描边', '虚线描边','Dashed outline','View Details','background: transparent; border: 1px dashed currentColor; border-radius: 4px; '+adaptive,'border-style: solid'],
        ['027', 'minimal arrow link 箭头 链接', '箭头文字','Text arrow','Next Step '+arrow,'background: transparent; border: 0; padding-inline: 6px; '+adaptive,'gap: 14px'],
        ['028', 'minimal brackets text 括号 文字', '括号风格','Bracketed label','<span>Explore</span>','background: transparent; border: 0; '+adaptive,'letter-spacing: 1px','$::before { content: "["; }\n$::after { content: "]"; }'],
        ['029', 'minimal dot label 圆点 提示', '点状提示','Dot label','See Details','background: transparent; border: 0; '+adaptive,'transform: translateX(3px)','$::before { content: ""; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }'],
        ['030', 'minimal divider arrow 侧线 箭头', '细线分隔','Slim divider','More '+arrow,'background: transparent; border: 0; border-left: 2px solid currentColor; border-radius: 0; '+adaptive,'padding-left: 28px']
    ]);
    B('gradient', [
        ['031', 'gradient blue violet 蓝紫 渐变', '蓝紫渐变','Blue violet','Explore','background: linear-gradient(120deg,#1d4ed8,#6d28d9); background-size: 150% 100%','background-position: right; transform: translateY(-2px)'],
        ['032', 'gradient coral pill 珊瑚 日落', '珊瑚日落','Coral sunset','Get Started','background: linear-gradient(120deg,#a52b53,#b74717); border-radius: 999px','filter: brightness(1.12)'],
        ['033', 'gradient ocean teal 海洋 蓝绿', '海洋渐变','Ocean current','Dive In','background: linear-gradient(120deg,#125481,#0b7065)','filter: brightness(1.12)'],
        ['034', 'gradient forest green 森林 绿色', '森林渐变','Forest tones','Discover','background: linear-gradient(120deg,#1f4d32,#426a22); border-radius: 4px','transform: translateY(-2px)'],
        ['035', 'gradient metal silver 金属 银色', '金属渐变','Brushed metal','Continue','background: linear-gradient(180deg,#fff,#cbd5e1 50%,#eef2f7); color: #233249; border-color: #94a3b8','background: linear-gradient(180deg,#e2e8f0,#fff)'],
        ['036', 'gradient pastel soft 柔色 马卡龙', '晨雾渐变','Pastel mist','View Details','background: linear-gradient(110deg,#d9daff,#c1f2e7); color: #34405e; border-radius: 12px','filter: saturate(1.5)'],
        ['037', 'gradient animated hover 流动 多彩', '多色流动','Moving gradient','Explore Now','background: linear-gradient(100deg,#174ab1,#7131ac,#a72e62,#174ab1); background-size: 300% 100%; transition: background-position .55s ease','background-position: 100% 0'],
        ['038', 'gradient midnight navy 夜空 深蓝', '夜空渐变','Midnight','Launch','background: linear-gradient(155deg,#131b36,#374a76); border: 1px solid #7187b1; border-radius: 999px','box-shadow: 0 0 0 3px #7187b144']
    ]);
    B('shadow', [
        ['039', 'shadow elevation white 悬浮 白色', '悬浮卡片','Elevated white','View Details','background: #fff; color: #263449; border-color: #d5deeb; box-shadow: 0 4px 9px #18223525','transform: translateY(-4px); box-shadow: 0 10px 18px #18223538'],
        ['040', 'shadow blue elevation 蓝色 投影', '蓝色投影','Blue shadow','Get Started','background: #2454d6; box-shadow: 0 6px 14px #2454d65c','transform: translateY(-3px); box-shadow: 0 10px 22px #2454d67a'],
        ['041', 'shadow inset neumorphism 内凹 新拟态', '内凹质感','Inset well','Continue','background: #dce3ed; color: #27364c; box-shadow: inset 3px 3px 7px #aebbcf, inset -3px -3px 7px #fff','box-shadow: inset 5px 5px 9px #aebbcf, inset -3px -3px 7px #fff'],
        ['042', 'shadow neumorphism soft 新拟态 柔和', '柔和新拟态','Soft relief','Discover','background: #e9eef5; color: #2c3a50; border-radius: 14px; box-shadow: 5px 5px 12px #b8c5d7, -4px -4px 10px #ffffffb3','box-shadow: inset 3px 3px 7px #b8c5d7, inset -3px -3px 7px #fff'],
        ['043', 'shadow ring pill 光环 胶囊', '双层环形','Double ring','Explore','background: #5e35b1; border-radius: 999px; box-shadow: 0 0 0 4px #a78bfa66, 0 0 0 8px #a78bfa33','box-shadow: 0 0 0 6px #a78bfa88, 0 0 0 10px #a78bfa44'],
        ['044', 'shadow offset retro 长投影 复古', '长投影','Hard offset','Click Me','background: #e5f2ff; color: #153b80; border: 1px solid #2853a7; box-shadow: 6px 6px #2853a7; border-radius: 2px','transform: translate(-2px,-2px); box-shadow: 8px 8px #2853a7'],
        ['045', 'shadow rose elevation 粉色 悬浮', '柔粉阴影','Rose shadow','Discover','background: #9f3055; border-radius: 10px; box-shadow: 0 7px 18px #be567c55','transform: translateY(-3px); box-shadow: 0 10px 24px #be567c77'],
        ['046', 'shadow bottom elevation 底部 悬浮', '底部投影','Grounded shadow','Continue','background: #fff; color: #263449; border: 1px solid #c6d0dd; box-shadow: 0 8px 0 -4px #8292a7','transform: translateY(-2px); box-shadow: 0 10px 0 -4px #8292a7']
    ]);
    B('depth', [
        ['047', '3D press active 立体 按压', '立体按压','Press down','Click Me','background: #f9c747; color: #422b07; border: 2px solid #422b07; box-shadow: 0 5px #422b07','transform: translateY(-1px); box-shadow: 0 6px #422b07','$:not(:disabled):active { transform: translateY(5px); box-shadow: 0 0 #422b07; }'],
        ['048', '3D retro offset 复古 粗边', '复古粗边','Retro offset','Try It','background: #f8e984; color: #252017; border: 2px solid #252017; border-radius: 0; box-shadow: 4px 4px #252017','transform: translate(-2px,-2px); box-shadow: 6px 6px #252017','$:not(:disabled):active { transform: translate(4px,4px); box-shadow: none; }'],
        ['049', '3D arcade game 街机 游戏', '街机按钮','Arcade key','Play Now','background: #e55b46; color: #281311; border: 3px solid #602119; box-shadow: inset 0 3px #ffb09c, 0 5px #602119; border-radius: 10px','background: #fa745d','$:not(:disabled):active { transform: translateY(5px); box-shadow: inset 0 2px #ffb09c; }'],
        ['050', '3D metal key 金属 按压', '金属按键','Metal key','Activate','background: linear-gradient(#f3f5f8,#b7c5d4); border: 1px solid #788ba1; color: #24354b; box-shadow: 0 4px #687b90, inset 0 1px #fff','background: linear-gradient(#fff,#c4d2e1)','$:not(:disabled):active { transform: translateY(4px); box-shadow: inset 0 1px #fff; }'],
        ['051', '3D layered mint 层叠 青绿', '青绿层叠','Layered mint','Continue','background: #a9e6cc; color: #174634; border: 1px solid #38775f; border-radius: 5px; box-shadow: 3px 3px #38775f, 6px 6px #82bba6','transform: translate(-2px,-2px); box-shadow: 5px 5px #38775f, 8px 8px #82bba6'],
        ['052', '3D bevel edge 切角 立体', '切角立体','Beveled shape','Explore','background: linear-gradient(#365a8a,#24446f); border: 2px solid #182e4c; border-top-color: #7296bf; border-left-color: #7296bf; border-radius: 3px','filter: brightness(1.15)','$:not(:disabled):active { transform: translateY(2px); border-top-color: #182e4c; border-left-color: #182e4c; }'],
        ['053', '3D press pill 按压 胶囊', '厚底紫键','Purple key','Press Me','background: #6b36c1; border-radius: 999px; box-shadow: 0 7px #40227c','background: #7945cf','$:not(:disabled):active { transform: translateY(7px); box-shadow: none; }'],
        ['054', '3D paper stack 纸片 层叠', '纸片堆叠','Paper stack','View More','background: #fff; color: #263449; border: 1px solid #7c8ba0; border-radius: 2px; box-shadow: 2px 2px #dbe3ee, 3px 3px #7c8ba0, 5px 5px #dbe3ee, 6px 6px #7c8ba0','transform: rotate(-2deg)']
    ]);
    // Keep the label dark throughout the sweep. A pale accent fill is used
    // instead of a dark fill with an independently transitioning white label.
    function tint(color) {
        return '#' + color.slice(1).match(/../g).map(part =>
            Math.round(parseInt(part, 16) * .34 + 255 * .66).toString(16).padStart(2, '0')
        ).join('');
    }
    function fill(id,tags,name,en,label,color,transform,origin,hoverTransform,shape='7px',extra='') {
        add('fill',id,tags,name,en,label,'background: #fff; color: #142033; border: 1px solid '+color+'; border-radius: '+shape+'; overflow: hidden','','$::before { content: ""; position: absolute; inset: 0; z-index: -1; background: '+tint(color)+'; transform: '+transform+'; transform-origin: '+origin+'; transition: transform .3s ease; '+extra+' }\n$:not(:disabled):hover::before { transform: '+hoverTransform+'; }');
    }
    fill('055', 'hover animation sweep 悬停 左滑', '左侧填充','Left sweep','Learn More','#2454d6','scaleX(0)','left','scaleX(1)');
    fill('056', 'hover animation sweep 悬停 右滑', '右侧填充','Right sweep','Explore','#126149','scaleX(0)','right','scaleX(1)');
    fill('057', 'hover animation rise 悬停 上升', '底部上升','Rise up','View Details','#7140b2','scaleY(0)','bottom','scaleY(1)');
    fill('058', 'hover animation drop 悬停 下落', '顶部下落','Drop down','Get Started','#a13a48','scaleY(0)','top','scaleY(1)');
    fill('059', 'hover animation horizontal 悬停 水平', '水平中心','Center horizontal','Continue','#244969','scaleX(0)','center','scaleX(1)','999px');
    fill('060', 'hover animation vertical 悬停 垂直', '垂直中心','Center vertical','Discover','#9a4216','scaleY(0)','center','scaleY(1)','3px');
    fill('061', 'hover animation radial 悬停 扩散', '圆形扩散','Radial expand','Explore','#14666e','scale(0)','center','scale(1)','999px','border-radius: 50%; inset: -100%;');
    fill('062', 'hover animation diagonal 悬停 斜向', '斜向滑入','Diagonal sweep','Read More','#41398e','translateX(-120%) skewX(-22deg)','center','translateX(0) skewX(-22deg)','4px','inset: 0 -24px;');
    add('fill','063', 'hover animation split 悬停 合拢', '双向合拢','Split fill','Continue','background:#fff; color:#142033; border-color:#215735; overflow:hidden','','$::before, $::after { content:""; position:absolute; top:0; bottom:0; width:51%; background:#b4c6ba; z-index:-1; transition:transform .3s; }\n$::before { left:0; transform:translateX(-100%); }\n$::after { right:0; transform:translateX(100%); }\n$:hover::before, $:hover::after { transform:translateX(0); }');
    add('fill','064', 'hover animation curtain 悬停 揭幕', '色块揭幕','Curtain reveal','Explore','background:#fff; color:#142033; border:1px solid #374151; overflow:hidden','','$::before { content:""; position:absolute; inset:0; background:#bbc0c4; z-index:-1; clip-path:polygon(0 0, 0 0, 0 100%, 0 100%); transition:clip-path .35s; }\n$:hover::before { clip-path:polygon(0 0, 100% 0, 100% 100%, 0 100%); }');
    B('border', [
        ['065', 'hover border underline 悬停 下划线', '底边延伸','Underline stretch','Read More','background:transparent; border:0; border-radius:0; '+adaptive,'','$::after { content:""; position:absolute; bottom:5px; left:12px; right:12px; height:2px; background:currentColor; transform:scaleX(.2); transform-origin:left; transition:transform .3s; }\n$:hover::after { transform:scaleX(1); }'],
        ['066', 'hover border corner 悬停 角标', '角标展开','Corner trace','Explore','background:#fff; color:#2449bb; border-radius:0; border:0','','$::before, $::after { content:""; position:absolute; width:12px; height:12px; border:2px solid #2449bb; transition:width .25s,height .25s; }\n$::before { top:0; left:0; border-right:0; border-bottom:0; }\n$::after { bottom:0; right:0; border-left:0; border-top:0; }\n$:hover::before, $:hover::after { width:100%; height:100%; }'],
        ['067', 'hover border frame 悬停 外框', '双框外扩','Outer frame','View Details','background:#fff; color:#195e51; border:1px solid #195e51; border-radius:4px','','$::after { content:""; position:absolute; inset:0; border:1px solid #195e51; border-radius:6px; opacity:0; transition:inset .25s,opacity .25s; }\n$:hover::after { inset:-6px; opacity:1; }'],
        ['068', 'hover border gradient 渐变 描边', '渐变边缘','Gradient rim','Discover','background:linear-gradient(#fff,#fff) padding-box, linear-gradient(110deg,#225bd2,#a43aaf) border-box; border:2px solid transparent; color:#34405e; border-radius:999px','background:linear-gradient(#f1e8ff,#f1e8ff) padding-box, linear-gradient(110deg,#a43aaf,#225bd2) border-box'],
        ['069', 'hover border pulse 悬停 光环', '描边光环','Border pulse','Continue','background:#fff; color:#2454d6; border:1px solid #2454d6','box-shadow:0 0 0 4px #2454d633; border-color:#173da8'],
        ['070', 'hover border rails 悬停 双线', '上下双线','Twin rails','Explore','background:transparent; border:0; border-radius:0; '+adaptive,'','$::before, $::after { content:""; position:absolute; left:0; right:0; height:1px; background:currentColor; transform:scaleX(.35); transition:transform .3s; }\n$::before { top:0; transform-origin:left; }\n$::after { bottom:0; transform-origin:right; }\n$:hover::before, $:hover::after { transform:scaleX(1); }'],
        ['071', 'hover border offset 悬停 偏移', '边框偏移','Offset frame','Learn More','background:#243a56; border:0; border-radius:2px','','$::after { content:""; position:absolute; inset:4px -4px -4px 4px; border:1px solid #6c93c5; z-index:-1; transition:inset .25s; }\n$:hover::after { inset:-4px; }'],
        ['072', 'hover border spin 悬停 旋转', '旋转色环','Rotating rim','Explore','background:#111c2e; border:0; border-radius:999px; overflow:hidden; padding:12px 24px','','$::before { content:""; position:absolute; inset:-100%; z-index:-2; background:conic-gradient(#54c3e8,#7c4be7,#eeb9ff,#54c3e8); }\n$::after { content:""; position:absolute; inset:2px; z-index:-1; background:#111c2e; border-radius:999px; }\n$:hover::before { animation:@ANIM-spin 2s linear infinite; }\n@keyframes @ANIM-spin { to { transform:rotate(360deg); } }']
    ]);
    B('light', [
        ['073', 'neon glow cyan 霓虹 发光', '青色霓虹','Cyan neon','Launch','background:#102533; color:#b2f5ff; border:1px solid #33c6de; box-shadow:0 0 10px #33c6de55','box-shadow:0 0 22px #33c6deaa'],
        ['074', 'neon glow violet 紫色 发光', '紫色辉光','Violet glow','Explore','background:#33205b; color:#f2d9ff; border:1px solid #b88cf2; box-shadow:0 0 12px #a855f766; border-radius:999px','box-shadow:0 0 24px #a855f7bb'],
        ['075', 'hover shine sweep 扫光 动画', '扫光按钮','Light sweep','Discover','background:#126b67; overflow:hidden','','$::after { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(110deg,transparent 30%,#fff8 50%,transparent 70%); transform:translateX(-120%); transition:transform .55s; }\n$:hover::after { transform:translateX(120%); }'],
        ['076', 'glass blur frost 玻璃 磨砂', '冷玻璃','Icy glass','View Details','background:#e0edffb8; color:#163b76; border:1px solid #fff; border-radius:12px; box-shadow:inset 0 1px #fff, 0 5px 15px #345b9933; backdrop-filter:blur(8px)','background:#d4e6ff'],
        ['077', 'glass blur dark 玻璃 深色', '深色玻璃','Smoked glass','Continue','background:#223650d9; color:#fff; border:1px solid #95b3d399; box-shadow:inset 0 1px #ffffff33; backdrop-filter:blur(10px); border-radius:12px','background:#324d70'],
        ['078', 'hover pulse glow 呼吸 动画', '呼吸光圈','Breathing halo','Start Now','background:#994016; border-radius:999px; box-shadow:0 0 0 4px #f59e0b44','animation:@ANIM-pulse 1.6s ease-out infinite','@keyframes @ANIM-pulse { 0% { box-shadow:0 0 0 2px #f59e0b80; } 100% { box-shadow:0 0 0 13px #f59e0b00; } }'],
        ['079', 'glossy highlight mirror 高光 镜面', '镜面高光','Glossy finish','Explore','background:linear-gradient(180deg,#4b79d4 0%,#3058ac 48%,#1d3d90 49%,#254caa 100%); border:1px solid #1e3a8a; box-shadow:inset 0 1px #ffffff77; border-radius:999px','filter:brightness(1.13)'],
        ['080', 'glow gold accent 金色 微光', '金色微光','Golden gleam','Discover','background:#50370d; color:#ffedb0; border:1px solid #d4a943; box-shadow:inset 0 0 10px #d4a94355','box-shadow:inset 0 0 14px #d4a94377,0 0 12px #d4a94366']
    ]);
    B('icon', [
        ['081', 'icon arrow hover 箭头 动画', '箭头移动','Moving arrow','Next Step '+arrow,'background:#1e293b','gap:12px','$ svg { transition:transform .22s; }\n$:hover svg { transform:translateX(3px); }'],
        ['082', 'icon download hover 下载 动画', '下载图标','Download icon',download+' Download','background:#185c8b; border-radius:5px','background:#12476d','$ svg { transition:transform .2s; }\n$:hover svg { transform:translateY(2px); }'],
        ['083', 'icon plus circular 添加 圆形', '圆形添加','Circular add',plus,'background:#2454d6; width:48px; height:48px; padding:0; border-radius:50%','background:#173da8; transform:rotate(90deg)','',{attrs:'aria-label="添加"'}],
        ['084', 'icon search square 搜索 图标', '搜索图标','Search icon',icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>'),'background:#fff; color:#334155; border:1px solid #b8c4d2; width:46px; height:46px; padding:0; border-radius:12px','background:#dce9ff; color:#183c9e','',{attrs:'aria-label="搜索"'}],
        ['085', 'icon favorite heart 收藏 爱心', '爱心收藏','Heart favorite',heart+' Favorite','background:#fce6ee; color:#9b244e; border-radius:999px','background:#f8c7d7','$ svg { transition:transform .2s; }\n$:hover svg { transform:scale(1.2); fill:currentColor; }'],
        ['086', 'icon external link 外链 跳转', '外链图标','External link','Visit Site '+icon('<path d="M13 4h7v7m0-7-9 9M10 4H4v16h16v-6"/>'),'background:#fff; color:#263449; border-color:#a7b5c8','background:#eaf0f8'],
        ['087', 'icon cart shop 购物车 电商', '购物车图标','Cart icon',icon('<path d="M3 4h3l2.5 11h10l2-7H7"/><circle cx="10" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>')+' Add to Cart','background:#155d44; border-radius:5px','background:#0b4933'],
        ['088', 'icon play video 播放 视频', '播放图标','Play icon',icon('<path d="m9 5 11 7-11 7z" fill="currentColor" stroke="none"/>')+' Play Video','background:#fff; color:#273449; border-radius:999px; border:1px solid #9aacc3','background:#273449; color:#fff']
    ]);
    B('action', [
        ['089', 'action save success 保存 确认', '保存操作','Save action',icon('<path d="M4 4h13l3 3v13H4zM8 4v7h8V4M8 20v-6h8v6"/>')+' Save','background:#126149','background:#0b4534'],
        ['090', 'action edit outline 编辑 修改', '编辑操作','Edit action',icon('<path d="m5 15 11-11 4 4L9 19l-5 1zM13 7l4 4"/>')+' Edit','background:#fff; color:#234db3; border-color:#234db3','background:#dce9ff'],
        ['091', 'action delete danger 删除 危险', '删除操作','Delete action',icon('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/>')+' Delete','background:#b91c1c','background:#991b1b'],
        ['092', 'action cancel secondary 取消 次要', '取消操作','Cancel action','Cancel','background:#fff; color:#526177; border-color:#9eacbd','background:#e5eaf1'],
        ['093', 'action submit primary 表单 提交', '提交操作','Submit action','Submit '+arrow,'background:#2454d6; border-radius:4px; min-width:128px','background:#173da8'],
        ['094', 'action warning review 警告 提醒', '警告操作','Warning action',icon('<path d="M12 3 2 21h20L12 3zm0 6v5m0 3v1"/>')+' Review','background:#fff2cf; color:#77490d; border-color:#d8a042','background:#ffe3a0']
    ]);
    B('state', [
        ['095', 'state loading spinner 加载 动画', '加载中','Loading spinner','<span aria-hidden="true"></span> Loading…','background:#2853a8; opacity:1','',' $ span { width:14px; height:14px; border:2px solid #ffffff65; border-top-color:#fff; border-radius:50%; animation:@ANIM-spin .8s linear infinite; }\n@keyframes @ANIM-spin { to { transform:rotate(360deg); } }',{attrs:'disabled aria-busy="true"'}],
        ['096', 'state success saved 成功 保存', '保存成功','Saved state',check+' Saved','background:#d9f2e5; color:#175537; border:1px solid #a5d6b8','','',{attrs:'disabled'}],
        ['097', 'state disabled unavailable 禁用 不可用', '禁用按钮','Disabled state','Unavailable','background:#e2e8f0; color:#526177; border-color:#cbd5e1','','',{attrs:'disabled'}],
        ['098', 'state error retry 错误 重试', '错误状态','Error state',icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3h.01"/>')+' Try Again','background:#fff0f0; color:#a11b25; border-color:#d77d84','background:#fbd5d8'],
        ['099', 'state selected toggle 选中 切换', '选中状态','Selected state',check+' Selected','background:#e3eaff; color:#1d43a8; border:2px solid #2454d6','background:#d0deff','',{attrs:'aria-pressed="true"'}],
        ['100', 'state processing loading 处理 动画', '处理中','Processing dots','<span aria-hidden="true">•••</span> Processing','background:#43516b','',' $ span { letter-spacing:2px; animation:@ANIM-dots 1s ease-in-out infinite alternate; }\n@keyframes @ANIM-dots { from { opacity:.5; transform:translateY(1px); } to { opacity:1; transform:translateY(-2px); } }',{attrs:'disabled aria-busy="true"'}]
    ]);
    const names = new Map(categories);
    function filterButtons(category = 'all', query = '', favoriteIds = null) {
        const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
        return buttons.filter(b => {
            const haystack = [b.id, b.className, b.name, b.nameEn, b.tags.join(' '), names.get(b.category), b.html.replace(/<[^>]*>/g, ' ')].join(' ').toLowerCase();
            return (!favoriteIds || favoriteIds.has(b.id)) && (category === 'all' || b.category === category) && tokens.every(token => haystack.includes(token));
        });
    }
    function getCode(button, kind) {
        if (kind === 'css') return button.css;
        if (kind === 'html') return button.html;
        return '<style>\n/* ' + button.id + ' · ' + button.name + ' / ' + button.nameEn + ' */\n' + button.css + '\n</style>\n\n' + button.html;
    }
    window.BUTTON_LIBRARY = {categories, buttons, filterButtons, getCode};
})();
