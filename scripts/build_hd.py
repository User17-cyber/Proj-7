# Builds the downloadable HD edition into dist/santagata-gp-hd and zips it:
# local three.js, every car model (full-detail bodies, from scripts/hd_models.sh), graphics defaulting to
# Cinematic. Open index.html straight from the folder; no server needed.
import os, re, shutil, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = 'santagata-gp-hd'
OUT = os.path.join(ROOT, 'dist', NAME)
VENDOR_CACHE = os.path.join(os.path.dirname(ROOT), 'santagata-gp-web', 'vendor')

s = open(os.path.join(ROOT, 'santagata-gp.html')).read()
if os.path.exists(OUT):
    shutil.rmtree(OUT)
for d in ('vendor', 'models'):
    os.makedirs(os.path.join(OUT, d))

for url in re.findall(r'<script src="(https://[^"]+)"', s):
    name = url.rsplit('/', 1)[1]
    dst = os.path.join(OUT, 'vendor', name)
    cached = os.path.join(VENDOR_CACHE, name)
    if os.path.exists(cached):
        shutil.copy(cached, dst)
    else:
        urllib.request.urlretrieve(url, dst)
    s = s.replace(f'src="{url}"', f'src="vendor/{name}"')

for m in sorted(set(re.findall(r"models/[a-z0-9_]+\.js", s))):
    src = os.path.join(ROOT, m)
    assert os.path.exists(src), m
    shutil.copy(src, os.path.join(OUT, m))

n = s.count("store.get('gfx','high')")
assert n >= 1, 'gfx default not found'
s = s.replace("store.get('gfx','high')", "store.get('gfx','cinematic')")
s = s.replace('<title>', '<title>HD - ', 1) if '<title>' in s else s
open(os.path.join(OUT, 'index.html'), 'w').write(s)

open(os.path.join(OUT, 'README.txt'), 'w').write(
    "Sant'Agata GP - HD edition\n\n"
    "Open index.html in Chrome, Edge or Safari (double-click it; no install or server needed).\n"
    "Graphics start on Cinematic: full-detail car bodies, image-based light from the real\n"
    "surroundings, glossy garage floors, depth of field, light shafts, rain and wet roads.\n"
    "Settings > Graphics steps down to Ultra / High / Medium / Low on slower machines.\n"
    "A discrete GPU and WebGL2 are recommended for Cinematic.\n")

zp = os.path.join(ROOT, 'dist', NAME + '.zip')
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for base, _, fs in os.walk(OUT):
        for f in sorted(fs):
            p = os.path.join(base, f)
            z.write(p, os.path.join(NAME, os.path.relpath(p, OUT)))
print(OUT, n, 'gfx defaults,', round(os.path.getsize(zp) / 1e6, 1), 'MB zip')
