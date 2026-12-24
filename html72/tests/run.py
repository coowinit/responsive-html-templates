"""Run offline regression checks for the source tree or a bundled HTML file."""
from pathlib import Path
from subprocess import run
import sys
folder = Path(__file__).resolve().parent
target = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else folder.parent / 'index.html'
for suite in ('workflow', 'state', 'components', 'layout', 'boundary'):
    print('Running', suite, 'on', target.name, flush=True)
    run([sys.executable, str(folder / (suite + '.py')), str(target)], check=True)
print('PASS', target.name)
