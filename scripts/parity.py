"""Side-by-side page of the React previews and the GPUI gallery pages, to spot differences in content by eye.

usage: python3 -I scripts/parity.py [--comp A,B] [--dark] [--density compact|comfortable]
For every component that both galleries show (the catalog of scripts/gallery.py, with its gallery pages, without the React only ones), renders
the React preview in headless Chrome and the GPUI page (`playgrounds/gpui --page <name> --shot`) with the same theme and density, at the
width of the GPUI page and two pixels per point, and writes harness/parity/index.html with the two next to each other, the component
name and a filter by group. Nothing is compared by pixels: missing texts, avatars, badges, sections and different example data are for a
person to see. Builds the GPUI gallery (CARGO_TARGET_DIR is used if set, else harness/visual/cargo-target).
"""
import argparse, concurrent.futures, html, os, re, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gallery import entries
from layout import ROOT
from visual import WORKERS, build_gpui, prepare, shoot_gpui, shoot_react, tree_previews

OUT = ROOT + '/harness/parity'
PAGES = ROOT + '/playgrounds/gpui/src/pages/mod.rs'
SCALE = 2


def page_sizes():
    """{gpui page: (width, height)} in points, from the page table of playgrounds/gpui."""
    return {p: (int(float(w)), int(float(h))) for p, w, h in re.findall(r'^    (\w+) (\d+\.0) (\d+\.0),$', open(PAGES).read(), re.M)}


def index_html(rows, theme, density):
    groups = sorted({g for g, *_ in rows})
    cards = ''.join(
        f'<section class="card" data-group="{html.escape(g)}" id="{n}"><h2>{n} <span>{html.escape(g)}</span></h2><div class="pair">'
        f'<figure><figcaption>React</figcaption><img src="react/{n}.png" width="{w}" alt="React {n}"></figure>'
        f'<figure><figcaption>GPUI</figcaption><img src="gpui/{n}.png" width="{w}" alt="GPUI {n}"></figure></div></section>'
        for g, n, w in rows)
    buttons = ''.join(f'<button data-g="{html.escape(g)}">{html.escape(g)}</button>' for g in groups)
    return f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>React and GPUI side by side</title>
<style>
:root{{--bg:#fff;--ink:#111;--muted:#666;--line:#ccc;--hover:#eee;color-scheme:light dark}}
@media (prefers-color-scheme:dark){{:root{{--bg:#111;--ink:#eee;--muted:#999;--line:#444;--hover:#222}}}}
body{{margin:0;background:var(--bg);color:var(--ink);font:14px/20px system-ui,sans-serif}}
header{{position:sticky;top:0;z-index:1;background:var(--bg);border-bottom:1px solid var(--line);padding:12px 16px}}
h1{{font-size:16px;margin:0 0 8px}}h1 span{{color:var(--muted);font-weight:400}}
nav{{display:flex;flex-wrap:wrap;gap:4px}}
button{{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);padding:2px 8px;cursor:pointer}}
button:hover{{background:var(--hover)}}button[aria-pressed=true]{{background:var(--ink);color:var(--bg)}}
main{{padding:0 16px 32px}}.card{{margin-top:24px}}h2{{font-size:15px;margin:0 0 8px}}h2 span{{color:var(--muted);font-weight:400;font-size:12px;margin-left:8px}}
.pair{{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start}}figure{{margin:0}}figcaption{{color:var(--muted);font-size:12px;margin-bottom:4px}}
img{{display:block;max-width:100%;height:auto;border:1px solid var(--line)}}[hidden]{{display:none!important}}
</style></head><body>
<header><h1>React and GPUI side by side <span>{len(rows)} components, {theme}, {density} density</span></h1>
<nav><button data-g="" aria-pressed="true">All</button>{buttons}</nav></header>
<main>{cards}</main>
<script>
var buttons = [].slice.call(document.querySelectorAll('nav button'));
buttons.forEach(function (b) {{ b.onclick = function () {{
  buttons.forEach(function (x) {{ x.setAttribute('aria-pressed', x === b); }});
  [].forEach.call(document.querySelectorAll('.card'), function (c) {{ c.hidden = !!b.dataset.g && c.dataset.group !== b.dataset.g; }});
}}; }});
</script></body></html>
'''


def main():
    a = argparse.ArgumentParser(description='React and GPUI side by side.')
    a.add_argument('--comp', help='component names, A,B')
    a.add_argument('--dark', action='store_true')
    a.add_argument('--density', choices=['compact', 'comfortable'])
    o = a.parse_args()
    theme, density = 'dark' if o.dark else 'light', o.density or 'default'
    only = o.comp.split(',') if o.comp else None
    previews, sizes = tree_previews(ROOT), page_sizes()
    rows = [(g, n, page) for g, n, page, _ in entries() if page and n in previews and (not only or n in only)]
    if not rows:
        sys.exit('no component to render')
    t0 = time.time()
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    prepare(ROOT, OUT + '/build')
    build_gpui(ROOT, OUT + '/gallery-gpui')
    rjobs = [(previews[n], OUT + '/build', n, theme, density, f'{OUT}/react/{n}.png', sizes[p][0], SCALE) for _, n, p in rows]
    gjobs = [(OUT + '/gallery-gpui', p, theme, density, f'{OUT}/gpui/{n}.png') for _, n, p in rows]
    failed = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as ex:
        failed += [f'React {j[2]}' for j, ok in ex.map(shoot_react, rjobs) if not ok]
    with concurrent.futures.ThreadPoolExecutor(max_workers=min(WORKERS, 4)) as ex:
        failed += [f'GPUI {j[1]}' for j, ok in ex.map(shoot_gpui, gjobs) if not ok]
    ok_rows = [(g, n, sizes[p][0]) for g, n, p in rows if not any(f.endswith(f' {n}') or f == f'GPUI {p}' for f in failed)]
    open(OUT + '/index.html', 'w').write(index_html(ok_rows, theme, density))
    shutil.rmtree(OUT + '/build', ignore_errors=True)
    os.remove(OUT + '/gallery-gpui')
    for f in failed: print('FAIL', f, '(no screenshot)')
    print(f'{len(ok_rows)} components side by side in {time.time() - t0:.0f}s: {OUT}/index.html')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
