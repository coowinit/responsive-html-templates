"""从分目录源码生成无需网络的 HTML。"""
from pathlib import Path
import re
p=Path(__file__).resolve().parent
html=(p/'index.html').read_text(encoding='utf8')
def bundle(match):
    path=match.group(1) or match.group(2)
    data=(p/path).read_text(encoding='utf8')
    kind='style' if path.endswith('.css') else 'script'
    return f'<{kind}>\n{data}\n</{kind}>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">|<script src="([^"]+)"></script>',bundle,html)
(p/'Container-Lab.html').write_text(html,encoding='utf8')
