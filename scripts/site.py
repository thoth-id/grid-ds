"""Build the site into harness/site/ (Python standard library only): the landing page and the React playground.

usage: python3 -I scripts/site.py
Run assemble.py, package.py, design.py, npm.py and playground.py first.
- site/ is the landing page. `{{install}}` and `{{components}}` are filled in here.
- The playground keeps the paths it has in the repo, so it runs the same files in both places.
- Every link is relative, so the site works at a domain root, under a path and from a local file server.
"""
import html, os, re, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, component_dirs

OUT = ROOT + '/harness/site'
DOMAIN = 'grid-ds.thoth.dev.br'
PLAYGROUND = 'playgrounds/react'
BUILT = ['packages/react/dist/grid.css', 'packages/react/dist/design/components/bundle.js', 'harness/playgrounds/react/app.js']


def read(rel):
    with open(f'{ROOT}/{rel}', encoding='utf-8') as f:
        return f.read()


def write(rel, text):
    with open(f'{OUT}/{rel}', 'w', encoding='utf-8') as f:
        f.write(text)


def copy(rel):
    target = f'{OUT}/{rel}'
    os.makedirs(os.path.dirname(target), exist_ok=True)
    if os.path.isdir(f'{ROOT}/{rel}'):
        shutil.copytree(f'{ROOT}/{rel}', target)
    else:
        shutil.copy(f'{ROOT}/{rel}', target)


def landing():
    install = re.search(r'^pnpm add [^\n]+$', read('packages/react/dist/README.md'), re.M).group(0)
    components = re.findall(r"^    name: '", read(PLAYGROUND + '/catalog.js'), re.M)
    values = {'install': install, 'components': str(len(components))}
    return re.sub(r'\{\{(\w+)\}\}', lambda m: html.escape(values[m.group(1)]), read('site/index.html'))


def main():
    missing = [rel for rel in BUILT if not os.path.isfile(f'{ROOT}/{rel}')]
    if missing:
        sys.exit(f'missing {", ".join(missing)}: run the build scripts and scripts/playground.py first')
    shutil.rmtree(OUT, ignore_errors=True)
    shutil.copytree(ROOT + '/site', OUT)
    write('index.html', landing())
    write('CNAME', DOMAIN + '\n')
    write('.nojekyll', '')
    for rel in BUILT + [f'{PLAYGROUND}/{name}' for name in ('index.html', 'app.css', 'catalog.js', 'kit.js', 'pages', 'specimens')]:
        copy(rel)
    # The playground fetches the preview of a component without a full page, and the README that "Copy page" copies.
    for _, folder in component_dirs():
        for name in ('README.md', 'preview.html'):
            rel = os.path.relpath(f'{folder}/{name}', ROOT)
            if os.path.isfile(f'{ROOT}/{rel}'):
                copy(rel)
    size = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(OUT) for f in fs)
    print(f'harness/site: landing page and playground, {size / 1e6:.1f} MB')


if __name__ == '__main__':
    main()
