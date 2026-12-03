# One self-contained HTML file: the HD edition (run build_hd.py first) with three.js and every car model inlined.
# Models sit in <script type="text/plain"> blocks and loadScript runs them from there instead of fetching.
import os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HD = os.path.join(ROOT, 'dist', 'santagata-gp-hd')
OUT = os.path.join(ROOT, 'dist', 'santagata-gp.html')
s = open(os.path.join(HD, 'index.html')).read()

def inline(m):
    js = open(os.path.join(HD, m.group(1))).read()
    assert '</script' not in js.lower(), m.group(1)
    return '<script>' + js + '</script>'
s = re.sub(r'<script src="(vendor/[^"]+)"></script>', inline, s)
assert 'src="vendor/' not in s

blocks = []
for m in sorted(set(re.findall(r"models/[a-z0-9_]+\.js", s))):
    js = open(os.path.join(HD, m)).read()
    assert '</script' not in js.lower(), m
    blocks.append(f'<script type="text/plain" id="sgpm:{m}">{js}</script>')

old = "function loadScript(src,ms){"
assert s.count(old) == 1
s = s.replace(old, old + "{const el=document.getElementById('sgpm:'+String(src).split('?')[0]);if(el){const t=document.createElement('script');"
                     "t.textContent=el.textContent;el.remove();document.head.appendChild(t);return Promise.resolve();}}")
first = s.index('<script')
s = s[:first] + ''.join(blocks) + s[first:]
open(OUT, 'w').write(s)
print(OUT, len(blocks), 'models', round(os.path.getsize(OUT) / 1e6, 1), 'MB')
