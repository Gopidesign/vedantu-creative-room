"""Check local references without installing any dependencies."""
import re
from pathlib import Path

root = Path(__file__).resolve().parent
web = root / 'docs'
index = (web / 'index.html').read_text(encoding='utf-8')
paths = {web / ref for ref in re.findall(r'(?:href|src)="([^"]+)"', index)
         if not ref.startswith(('https:', 'http:'))}
for css in (web / 'css').glob('*.css'):
    for url in re.findall(r'url\(([^)]+)\)', css.read_text(encoding='utf-8')):
        paths.add((css.parent / url.strip("\'\" ")).resolve())
for js in (web / 'js').glob('*.js'):
    for asset in re.findall(r"""['"](assets/[^'"]+)['"]""", js.read_text(encoding='utf-8')):
        paths.add(web / asset)
missing = sorted(str(p.relative_to(root)) for p in paths if not p.is_file() or not p.stat().st_size)
if missing:
    raise SystemExit('Missing or empty files\n' + '\n'.join(missing))
print(f'Checked {len(paths)} local references.')
