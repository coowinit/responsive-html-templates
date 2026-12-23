from pathlib import Path
p=Path(__file__).resolve().parent
h=(p/'index.html').read_text(encoding='utf-8')
for src,tag,old in [('css/style.css','style','<link rel="stylesheet" href="css/style.css">'),('js/app.js','script','<script src="js/app.js"></script>')]:
 h=h.replace(old,'<'+tag+'>\n'+(p/src).read_text(encoding='utf-8')+'\n</'+tag+'>')
(p/'Flexbox-Lab.html').write_text(h,encoding='utf-8')
