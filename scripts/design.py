"""Write the rest of dist/design/, the Claude Design export: rules, tokens, design-system.json and a preview and README per component.

The bundle and the package files come from assemble.py and package.py. The layout must stay what project/ had, because the
Claude Design "Grid" artifact is synced from this folder.
"""
import os, shutil, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, DESIGN, previews

COPIES = [('core/tokens.json', 'tokens.json'), ('core/rules.md', 'README.md'), ('core/densities.md', 'variants.md'),
          ('core/design-system.json', 'design-system.json'), ('core/package-readme.md', 'package/README.md'), ('core/cover/preview.html', 'components/Cover/preview.html')]


def main():
    os.makedirs(DESIGN + '/components', exist_ok=True)
    for src, dst in COPIES:
        os.makedirs(os.path.dirname(f'{DESIGN}/{dst}'), exist_ok=True)
        shutil.copyfile(f'{ROOT}/{src}', f'{DESIGN}/{dst}')
    names = {'Cover'}
    for name, folder in previews().items():
        names.add(name)
        os.makedirs(f'{DESIGN}/components/{name}', exist_ok=True)
        for f in ('preview.html', 'README.md'):
            if os.path.isfile(f'{folder}/{f}'):
                shutil.copyfile(f'{folder}/{f}', f'{DESIGN}/components/{name}/{f}')
    for d in os.listdir(DESIGN + '/components'):
        if os.path.isdir(f'{DESIGN}/components/{d}') and d not in names:
            shutil.rmtree(f'{DESIGN}/components/{d}')
    print(len(names), 'component folders')


if __name__ == '__main__':
    main()
