/* Optional development helper — no runtime dependency. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const css = read('css/style.css');
const js = read('js/buttons.js') + '\n' + read('js/app.js');
let html = read('index.html');
const stylesheet = '<link rel="stylesheet" href="css/style.css">';
const scripts = '    <script defer src="js/buttons.js"></script>\n    <script defer src="js/app.js"></script>\n';
if (!html.includes(stylesheet) || !html.includes(scripts) || !html.includes('</body>') || /<\/script/i.test(js) || /<\/style/i.test(css)) {
    throw new Error('Unexpected preview source structure.');
}
new vm.Script(js); // Syntax check combined preview JS.
html = html.replace(stylesheet, () => '<style>\n'+css+'\n</style>')
    .replace(scripts,'')
    .replace('href="index.html"','href="#"')
    .replace('</body>', () => '<script>\n'+js+'\n</script>\n</body>');
if (!html.includes('<script>\n'+js+'\n</script>') || !html.includes('<style>\n'+css+'\n</style>')) throw new Error('Preview content mismatch');
const target = path.resolve(process.argv[2] || path.join(root,'../html61-preview.html'));
fs.writeFileSync(target,html);
console.log('Generated self-contained preview: '+path.basename(target));
