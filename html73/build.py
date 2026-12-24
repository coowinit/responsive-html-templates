"""Package the local application without network access."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import base64
import sys

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else root.parent / 'dist'
out.mkdir(parents=True, exist_ok=True)
html = (root / 'index.html').read_text(encoding='utf-8')
files = [root / name for name in ('README.md', 'CHANGELOG.md', 'index.html', 'build.py')]
for folder in ('css', 'js', 'images', 'tests'):
    for file in sorted((root / folder).glob('*')):
        if not file.is_file() or file.suffix not in ('.css', '.js', '.svg', '.py'):
            continue
        files.append(file)
        name = file.relative_to(root).as_posix()
        source = file.read_text(encoding='utf-8')
        if file.suffix == '.css':
            html = html.replace(f'<link rel="stylesheet" href="{name}">', f'<style>{source}</style>')
        if file.suffix == '.js':
            assert '</script>' not in source.lower()
            html = html.replace(f'<script src="{name}"></script>', f'<script>{source}</script>')
        if file.suffix == '.svg':
            html = html.replace(name, 'data:image/svg+xml;base64,' + base64.b64encode(file.read_bytes()).decode())
assert '<script src=' not in html and 'href="css/' not in html
(out / 'Transition-Lab-V1.1.1.html').write_text(html, encoding='utf-8')
with ZipFile(out / 'html73-Transition-Lab-V1.1.1.zip', 'w', ZIP_DEFLATED) as archive:
    for file in files:
        archive.write(file, 'html73/' + file.relative_to(root).as_posix())
