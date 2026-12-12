"""Visual regression for the component previews, in headless Chrome.

usage: python3 -I scripts/visual.py update [--comp A,B]   render every preview into tests/visual/<Name>/<theme>-<density>.png
       python3 -I scripts/visual.py check  [--comp A,B]   render into harness/visual/ and compare with the baseline

Each preview is rendered alone, 900px wide and as tall as its `height=` card hint, in light, dark and comfortable light.
Renders are made deterministic by: animations and transitions off, a fixed seed for Math.random, `window.__GRID_STILL = true`
before any script runs (demo hooks with live motion should check it and stay still), and Chrome's virtual time.
`check` fails an image when its size differs or more than 0.1% of its pixels differ by more than 16 in any channel.
"""
import argparse, concurrent.futures, hashlib, html, json, os, re, shutil, struct, subprocess, sys, tempfile, time, urllib.request, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assemble import build, ROOT

CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
P = ROOT + '/project'
BASE = ROOT + '/tests/visual'
OUT = ROOT + '/harness/visual'
WIDTH = 900
WORKERS = min(6, os.cpu_count() or 4)
VARIANTS = [('light', 'default'), ('dark', 'default'), ('light', 'comfortable')]
CHANNEL_THRESHOLD = 16
MAX_DIFF_RATIO = 0.001
STILL_CSS = '*{animation:none!important;transition:none!important;caret-color:transparent!important}'
# A seeded Math.random and a clock fixed at noon UTC on 2026-06-15, so previews that draw random data or show today's date look the same on every run.
PRELUDE = ('window.__GRID_STILL=true;(function(){var s=123456789;Math.random=function(){s=(s*1664525+1013904223)>>>0;return s/4294967296};'
           'var D=Date,T=D.UTC(2026,5,15,12);function F(a,b,c,d,e,f,g){return arguments.length?new(Function.prototype.bind.apply(D,[null].concat([].slice.call(arguments))))():new D(T)}'
           'F.prototype=D.prototype;F.now=function(){return T};F.UTC=D.UTC;F.parse=D.parse;window.Date=F})();'
           'window.__errors=[];var ce=console.error;console.error=function(){__errors.push([].map.call(arguments,String).join(" ").slice(0,300));ce.apply(console,arguments)};'
           'window.onerror=function(m){__errors.push(String(m))};')


def list_previews(only=None):
    names = sorted(d for d in os.listdir(P + '/components') if d != 'Cover' and os.path.isfile(f'{P}/components/{d}/preview.html'))
    return [n for n in names if n in only] if only else names


def tokens_css():
    t = json.load(open(P + '/tokens.json'))
    def val(tok, th):
        v = tok['value']; v = v if isinstance(v, str) else v.get(th, v['light'])
        mm = re.fullmatch(r'\{(.+)\}', v)
        return f'var(--gds-{mm.group(1)})' if mm else v
    css = []
    for th in ['light', 'dark']:
        sel = ':root, [data-gds-theme="light"]' if th == 'light' else '[data-gds-theme="dark"]'
        css.append(sel + '{' + ''.join(f'--gds-{c["name"]}:{val(c, th)};' for c in t['color']['tokens'] + t['shadow']['tokens']) + '}')
    css.append(':root{' + ''.join(f'--gds-{c["name"]}:{c["value"]};' for fam in ('spacing', 'radius', 'size') for c in t[fam]['tokens']) + ''.join(f'--gds-font-{k}:{v};' for k, v in t['type']['families'].items()) + '}')
    return '\n'.join(css)


def cached(out, url, ext=None):
    """Downloads `url` once into out/vendor and returns its path relative to out. Network timing then cannot change a render."""
    os.makedirs(out + '/vendor', exist_ok=True)
    name = hashlib.sha1(url.encode()).hexdigest()[:16] + (ext or os.path.splitext(url.split('?')[0])[1])
    path = f'{out}/vendor/{name}'
    if not os.path.isfile(path):
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/130 Safari/537.36'})
        with urllib.request.urlopen(req, timeout=30) as r: data = r.read()
        open(path, 'wb').write(data)
    return 'vendor/' + name


def localize_fonts(out):
    """Replaces the Google Fonts @imports of bundle.css with the stylesheets and font files cached locally."""
    css = open(out + '/bundle.css').read()
    def one(m):
        sheet = open(f'{out}/{cached(out, m.group(1), ".css")}').read()
        return re.sub(r'url\((https://[^)]+)\)', lambda f: f'url({cached(out, f.group(1), ".woff2")})', sheet)
    open(out + '/bundle.css', 'w').write(re.sub(r'@import url\("(https://fonts\.googleapis\.com/[^"]+)"\);', one, css))


def prepare(out):
    """Builds the bundle and tokens into `out`, so pages can link them relatively."""
    build(None, out)
    localize_fonts(out)
    open(out + '/tokens.css', 'w').write(tokens_css())
    os.makedirs(out + '/pages', exist_ok=True)


def preview_height(name):
    return int(re.search(r'height=(\d+)', open(f'{P}/components/{name}/preview.html').read()).group(1))


def write_page(out, name, theme, density, tail=''):
    """Writes a standalone page for one preview, wrapped like check.py does, and returns its path. `tail` goes after the body."""
    src = open(f'{P}/components/{name}/preview.html').read()
    style = re.search(r'<style>(.*?)</style>', src, re.S).group(1).replace('body{margin:0;padding:16px}', '')
    body = re.search(r'<body>(.*?)</body>', src, re.S).group(1)
    dens = '' if density == 'default' else f' data-gds-density="{density}"'
    page = (f'<!doctype html><html lang="en" data-gds-theme="{theme}"{dens}><head><meta charset="utf-8"><title>{html.escape(name)}</title>'
            f'<link rel="stylesheet" href="../tokens.css"><link rel="stylesheet" href="../bundle.css">'
            f'<style>body{{margin:0;padding:16px;background:var(--gds-bg);color:var(--gds-ink);font-family:var(--gds-font-sans)}}{style}</style>'
            f'<script>{PRELUDE}</script>'
            f'<script src="../{cached(out, "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js")}"></script>'
            f'<script src="../{cached(out, "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js")}"></script>'
            f'<script src="../bundle.js"></script></head><body>{body}{tail}<style>{STILL_CSS}</style></body></html>')
    path = f'{out}/pages/{name}-{theme}-{density}.html'
    open(path, 'w').write(page)
    return path


def chrome(args, timeout=30):
    ud = tempfile.mkdtemp(prefix='grid-chrome-', dir=OUT)
    flags = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=8000',
             '--force-device-scale-factor=1', '--font-render-hinting=none', f'--user-data-dir={ud}']
    try:
        for _ in range(2):
            try:
                return subprocess.run([CHROME, *flags, *args], capture_output=True, text=True, timeout=timeout).stdout
            except subprocess.TimeoutExpired:
                pass
        return ''
    finally:
        shutil.rmtree(ud, ignore_errors=True)


def shoot(job):
    out, name, theme, density, dest = job
    page = write_page(out, name, theme, density)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest): os.remove(dest)
    chrome([f'--screenshot={dest}', f'--window-size={WIDTH},{preview_height(name)}', 'file://' + page])
    return job, os.path.isfile(dest)


def render_all(out, names, dest_root):
    prepare(out)
    jobs = [(out, n, th, d, f'{dest_root}/{n}/{th}-{d}.png') for n in names for th, d in VARIANTS]
    failed = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as ex:
        for job, ok in ex.map(shoot, jobs):
            if not ok: failed.append(f'{job[1]}/{job[2]}-{job[3]}')
    return failed


def read_png(path):
    """Decodes an 8-bit RGB or RGBA PNG (what Chrome writes) into (width, height, RGBA bytes)."""
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG'
    pos, idat = 8, []
    while pos < len(data):
        n, kind = struct.unpack('>I4s', data[pos:pos + 8])
        chunk = data[pos + 8:pos + 8 + n]
        if kind == b'IHDR': w, h, depth, ctype, _, _, interlace = struct.unpack('>IIBBBBB', chunk)
        elif kind == b'IDAT': idat.append(chunk)
        pos += 12 + n
    assert depth == 8 and ctype in (2, 6) and interlace == 0, f'unsupported PNG (depth {depth}, type {ctype})'
    bpp = 3 if ctype == 2 else 4
    raw, stride = zlib.decompress(b''.join(idat)), w * bpp
    rows, prev = [], bytearray(stride)
    for y in range(h):
        f = raw[y * (stride + 1)]
        cur = bytearray(raw[y * (stride + 1) + 1:(y + 1) * (stride + 1)])
        if f == 1:
            for i in range(bpp, stride): cur[i] = (cur[i] + cur[i - bpp]) & 255
        elif f == 2:
            cur = bytearray((a + b) & 255 for a, b in zip(cur, prev))
        elif f == 3:
            for i in range(stride): cur[i] = (cur[i] + (((cur[i - bpp] if i >= bpp else 0) + prev[i]) >> 1)) & 255
        elif f == 4:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0; b = prev[i]; c = prev[i - bpp] if i >= bpp else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                cur[i] = (cur[i] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append(cur); prev = cur
    if bpp == 4: return w, h, b''.join(rows)
    px = bytearray(w * h * 4)
    for y, r in enumerate(rows):
        base = y * w * 4
        px[base:base + w * 4:4], px[base + 1:base + w * 4:4], px[base + 2:base + w * 4:4] = r[0::3], r[1::3], r[2::3]
        px[base + 3:base + w * 4:4] = b'\xff' * w
    return w, h, bytes(px)


def write_png(path, w, h, rgba):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    raw = b''.join(b'\x00' + rgba[y * w * 4:(y + 1) * w * 4] for y in range(h))
    def chunk(k, d): return struct.pack('>I', len(d)) + k + d + struct.pack('>I', zlib.crc32(k + d))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))


def compare(job):
    """Returns (key, status, ratio): status is ok, differs or size."""
    key, base, new, diff = job
    if open(base, 'rb').read() == open(new, 'rb').read(): return key, 'ok', 0.0
    bw, bh, bp = read_png(base); nw, nh, np_ = read_png(new)
    if (bw, bh) != (nw, nh): return key, f'size {bw}x{bh} -> {nw}x{nh}', 1.0
    changed, out = 0, bytearray(len(bp))
    for i in range(0, len(bp), 4):
        if bp[i:i + 4] == np_[i:i + 4]:
            out[i:i + 4] = bytes((255 - (255 - bp[i]) // 5, 255 - (255 - bp[i + 1]) // 5, 255 - (255 - bp[i + 2]) // 5, 255))
        else:
            d = max(abs(bp[i] - np_[i]), abs(bp[i + 1] - np_[i + 1]), abs(bp[i + 2] - np_[i + 2]))
            if d > CHANNEL_THRESHOLD:
                changed += 1; out[i:i + 4] = b'\xff\x00\x00\xff'
            else:
                out[i:i + 4] = bytes((255 - (255 - bp[i]) // 5, 255 - (255 - bp[i + 1]) // 5, 255 - (255 - bp[i + 2]) // 5, 255))
    ratio = changed / (bw * bh)
    if ratio > MAX_DIFF_RATIO:
        write_png(diff, bw, bh, bytes(out)); return key, 'differs', ratio
    return key, 'ok', ratio


def main():
    a = argparse.ArgumentParser()
    a.add_argument('mode', choices=['update', 'check']); a.add_argument('--comp')
    o = a.parse_args()
    only = o.comp.split(',') if o.comp else None
    names = list_previews(only)
    os.makedirs(OUT, exist_ok=True)
    t0 = time.time()
    if o.mode == 'update':
        for n in names: shutil.rmtree(f'{BASE}/{n}', ignore_errors=True)
        failed = render_all(OUT, names, BASE)
        size = sum(os.path.getsize(f'{r}/{f}') for r, _, fs in os.walk(BASE) for f in fs)
        print(f'rendered {len(names)} previews, {len(names) * len(VARIANTS)} images, {size / 1e6:.1f} MB in {time.time() - t0:.0f}s')
        if failed: print('no screenshot:', ', '.join(failed)); sys.exit(1)
        return
    shutil.rmtree(OUT + '/diff', ignore_errors=True); shutil.rmtree(OUT + '/shots', ignore_errors=True)
    failed = render_all(OUT, names, OUT + '/shots')
    jobs, new, missing = [], [], []
    for n in names:
        for th, d in VARIANTS:
            k = f'{n}/{th}-{d}'
            b, s = f'{BASE}/{k}.png', f'{OUT}/shots/{k}.png'
            if k in failed: continue
            if not os.path.isfile(b): new.append(k)
            else: jobs.append((k, b, s, f'{OUT}/diff/{n}-{th}-{d}.png'))
    if os.path.isdir(BASE):
        have = {f'{n}/{th}-{d}' for n in names for th, d in VARIANTS}
        for n in (only or sorted(os.listdir(BASE))):
            if os.path.isdir(f'{BASE}/{n}'):
                for f in sorted(os.listdir(f'{BASE}/{n}')):
                    if f'{n}/{f[:-4]}' not in have: missing.append(f'{n}/{f[:-4]}')
    bad = []
    with concurrent.futures.ProcessPoolExecutor(max_workers=WORKERS) as ex:
        for k, status, ratio in ex.map(compare, jobs):
            if status != 'ok': bad.append((k, status, ratio))
    # A busy machine sometimes captures a frame before layout settles, so a changed image is rendered once more, alone.
    still = []
    for k, status, ratio in bad:
        n, v = k.split('/'); th, d = v.split('-')
        shoot((OUT, n, th, d, f'{OUT}/shots/{k}.png'))
        r = compare((k, f'{BASE}/{k}.png', f'{OUT}/shots/{k}.png', f'{OUT}/diff/{n}-{th}-{d}.png'))
        if r[1] != 'ok': still.append(r)
    bad = still
    for k, status, ratio in bad:
        print(f'FAIL {k}: ' + (f'{ratio * 100:.2f}% pixels differ (diff/{k.replace("/", "-")}.png)' if status == 'differs' else status))
    for k in new: print(f'NEW  {k} (no baseline)')
    for k in missing: print(f'GONE {k} (baseline without a preview)')
    for k in failed: print(f'FAIL {k}: no screenshot')
    print(f'{len(jobs)} compared, {len(bad)} changed, {len(new)} new, {len(missing)} missing, {len(failed)} not rendered in {time.time() - t0:.0f}s')
    sys.exit(1 if bad or failed or missing else 0)


if __name__ == '__main__':
    main()
