"""Write npm/: the @geisonjr/grid package (ES module, typings, CSS, Tailwind files) from the same sources as assemble.py."""
import json, os, re, shutil, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from assemble import ROOT, build

OUT = ROOT + '/npm'
PKG = ROOT + '/project/package'

GLOBAL_START = 'declare global {'
CLOSER = '})();'
LITERAL = re.compile(r'  window\.Grid = Object\.assign\(window\.Grid \|\| \{\}, \{\n(.*?)\n  \}\);\n', re.S)
HEAD = '(function () {\n  var React = window.React;\n'

package = {
    'name': '@geisonjr/grid',
    'version': '0.1.0',
    'private': True,
    'description': 'Grid design system: square, quiet React 18 components, tokens and a Tailwind theme.',
    'type': 'module',
    'main': './index.js',
    'types': './index.d.ts',
    'exports': {
        '.': {'types': './index.d.ts', 'import': './index.js'},
        './grid.css': './grid.css',
        './tokens.css': './tokens.css',
        './tailwind.css': './tailwind.css',
        './tailwind.preset.js': './tailwind.preset.cjs',
    },
    'sideEffects': ['*.css'],
    'files': ['index.js', 'index.d.ts', 'grid.css', 'tokens.css', 'tailwind.css', 'tailwind.preset.cjs', 'README.md'],
    'peerDependencies': {'react': '>=18', 'react-dom': '>=18'},
}


def main():
    tmp = tempfile.mkdtemp()
    try:
        build(None, tmp)
        js = open(tmp + '/bundle.js').read()
        dts = open(tmp + '/index.d.ts').read()
    finally:
        shutil.rmtree(tmp)

    meta, body = js.split('\n', 1)
    assert body.startswith(HEAD) and body.rstrip().endswith(CLOSER)
    body = body[len(HEAD):body.rstrip().rindex(CLOSER)]
    m = LITERAL.search(body)
    assert m, 'window.Grid block not found'
    pairs = [p.strip().split(': ') for p in m.group(1).split(',') if p.strip()]
    body = body[:m.start()] + body[m.end():]
    names = ', '.join(k if k == v else f'{v} as {k}' for k, v in sorted(pairs))

    code = "import * as React from 'react';\n\n" + body.rstrip() + f'\n\nexport {{ {names} }};\n'

    i = dts.index(GLOBAL_START)
    types = dts[:i].rstrip() + '\n'

    os.makedirs(OUT, exist_ok=True)
    open(OUT + '/index.js', 'w').write(code)
    open(OUT + '/index.d.ts', 'w').write(types)
    open(OUT + '/package.json', 'w').write(json.dumps(package, indent=2) + '\n')
    for f in ('grid.css', 'tokens.css', 'tailwind.css'):
        shutil.copy(f'{PKG}/{f}', f'{OUT}/{f}')
    # The preset is CommonJS, so it needs .cjs inside a type: module package.
    shutil.copy(PKG + '/tailwind.preset.js', OUT + '/tailwind.preset.cjs')
    print(sorted(os.listdir(OUT)), len(pairs), 'exports')


if __name__ == '__main__':
    main()
