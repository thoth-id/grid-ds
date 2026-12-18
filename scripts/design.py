"""Write the rest of packages/react/dist/design/, the Claude Design export: rules, tokens, design-system.json and a preview and README per component.
Page templates (templates/) are not exported: the Design System shows components only.

The bundle and the package files come from assemble.py and package.py. The layout must stay what project/ had, because the
Claude Design "Grid" artifact is synced from this folder.

The Claude Design page compiles its own tokens.css from tokens.json with unprefixed names (`--ink`, `--font-sans`) and sets
`data-theme` on <html>, while Grid's CSS reads `--gds-*`. The export's bundle.css gets an alias block scoped to
`[data-theme]`, so it only applies inside that page.
"""
import json, os, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, DESIGN, component_dirs

COPIES = [('shared/tokens.json', 'tokens.json'), ('shared/rules.md', 'README.md'), ('shared/densities.md', 'variants.md'),
          ('packages/react/design/design-system.json', 'design-system.json'), ('packages/react/design/package-readme.md', 'package/README.md')]
ALIAS_MARK = '/* Claude Design page aliases */'


def token_aliases():
    t = json.load(open(ROOT + '/shared/tokens.json'))
    names = [c['name'] for k, fam in t.items() if k != 'type' and isinstance(fam, dict) for c in fam.get('tokens', [])]
    decls = [f'--gds-{n}:var(--{n})' for n in names] + [f'--gds-font-{k}:var(--font-{k})' for k in t['type']['families']]
    return f'{ALIAS_MARK}\n[data-theme]{{{";".join(decls)}}}\n'


def add_aliases():
    path = DESIGN + '/components/bundle.css'
    css = open(path).read()
    if ALIAS_MARK not in css:
        open(path, 'w').write(css.rstrip('\n') + '\n\n' + token_aliases())


def main():
    os.makedirs(DESIGN + '/components', exist_ok=True)
    for src, dst in COPIES:
        os.makedirs(os.path.dirname(f'{DESIGN}/{dst}'), exist_ok=True)
        shutil.copyfile(f'{ROOT}/{src}', f'{DESIGN}/{dst}')
    names = set()
    for name, folder in component_dirs():
        if not os.path.isfile(folder + '/preview.html'):
            continue
        names.add(name)
        os.makedirs(f'{DESIGN}/components/{name}', exist_ok=True)
        for f in ('preview.html', 'README.md'):
            if os.path.isfile(f'{folder}/{f}'):
                shutil.copyfile(f'{folder}/{f}', f'{DESIGN}/components/{name}/{f}')
    for d in os.listdir(DESIGN + '/components'):
        if os.path.isdir(f'{DESIGN}/components/{d}') and d not in names:
            shutil.rmtree(f'{DESIGN}/components/{d}')
    add_aliases()
    print(len(names), 'component folders')


if __name__ == '__main__':
    main()
