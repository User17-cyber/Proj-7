# Builds the GitHub Pages copy of the game into ../santagata-gp-web:
# local three.js, only the models the page references, manifest + service worker.
import os, re, shutil, sys, urllib.request, hashlib, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(os.path.dirname(ROOT), 'santagata-gp-web')
EXTRA = sys.argv[1] if len(sys.argv) > 1 else None  # folder holding live-only models/

s = open(os.path.join(ROOT, 'santagata-gp.html')).read()
os.makedirs(os.path.join(OUT, 'vendor'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'models'), exist_ok=True)

for url in re.findall(r'<script src="(https://[^"]+)"', s):
    dst = os.path.join(OUT, 'vendor', url.rsplit('/', 1)[1])
    if not os.path.exists(dst):
        urllib.request.urlretrieve(url, dst)
    s = s.replace(f'src="{url}"', f'src="vendor/{os.path.basename(dst)}"')

files = []
for m in sorted(set(re.findall(r"models/[a-z0-9_]+\.js", s))):
    src = os.path.join(ROOT, m)
    if not os.path.exists(src) and EXTRA:
        src = os.path.join(EXTRA, m)
    assert os.path.exists(src), m
    shutil.copy(src, os.path.join(OUT, m))
    files.append(m)

head = ('<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon.svg">'
        '<link rel="apple-touch-icon" href="icon-512.png"><meta name="theme-color" content="#0b0d12">'
        '<meta name="apple-mobile-web-app-capable" content="yes">')
reg = "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');</script>"
assert s.count('</head>') >= 1
s = s.replace('</head>', head + '</head>', 1)
s = s.rsplit('</body>', 1)[0] + reg + '</body>' + s.rsplit('</body>', 1)[1] if '</body>' in s else s + reg
open(os.path.join(OUT, 'index.html'), 'w').write(s)

for f in ('icon.svg', 'icon-512.png', 'manifest.webmanifest'):
    shutil.copy(os.path.join(ROOT, 'web', f), os.path.join(OUT, f))

shell = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-512.png'] + \
        ['vendor/' + f for f in sorted(os.listdir(os.path.join(OUT, 'vendor')))] + files
h = hashlib.sha1()
for f in shell[1:]:
    h.update(open(os.path.join(OUT, f), 'rb').read())
sw = open(os.path.join(ROOT, 'web', 'sw.js')).read()
sw = sw.replace('__VERSION__', h.hexdigest()[:12]).replace('__FILES__', json.dumps(shell))
open(os.path.join(OUT, 'sw.js'), 'w').write(sw)
open(os.path.join(OUT, '.nojekyll'), 'w').close()
print(OUT, len(files), 'models', h.hexdigest()[:12])
