const fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(base,f),'utf8');
const html=read('index.html').replace('<link rel="stylesheet" href="css/style.css">','<style>\n'+read('css/style.css')+'\n</style>').replace('<script defer src="js/assets.js"></script><script defer src="js/app.js"></script>','').replace('</body>',()=>'<script>\n'+read('js/assets.js')+'\n'+read('js/app.js')+'\n</script>\n</body>');
fs.writeFileSync(path.resolve(base,'../html62-preview-sample-v0.4.html'),html);
