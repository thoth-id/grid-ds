"""The React build that check.py loads: React 18 from its UMD files, or React 19 as one classic script.

React 19 ships no UMD build, so react19() wraps the CommonJS production files of react, react-dom and scheduler
from the npm registry in a tiny require() and sets window.React and window.ReactDOM, like the React 18 UMD files.
"""
import io, json, os, tarfile, urllib.request

REACT18 = ['https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js',
           'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js']
REACT19 = '19.3.1'
MODULES = [('scheduler', 'scheduler', 'cjs/scheduler.production.js'), ('react', 'react', 'cjs/react.production.js'),
           ('react-dom', 'react-dom', 'cjs/react-dom.production.js'), ('react-dom/client', 'react-dom', 'cjs/react-dom-client.production.js')]


def _get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'grid-ds-check'}), timeout=30) as r: return r.read()


def react19(out):
    """Writes out/vendor/react-<version>.js once and returns its path relative to out."""
    name = f'vendor/react-{REACT19}.js'
    if os.path.isfile(f'{out}/{name}'): return name
    react = json.loads(_get(f'https://registry.npmjs.org/react-dom/{REACT19}'))
    versions = {'react': REACT19, 'react-dom': REACT19, 'scheduler': react['dependencies']['scheduler'].lstrip('^~')}
    files = {}
    for pkg, v in versions.items():
        tgz = tarfile.open(fileobj=io.BytesIO(_get(f'https://registry.npmjs.org/{pkg}/-/{pkg}-{v}.tgz')))
        for mod, owner, path in MODULES:
            if owner == pkg: files[mod] = tgz.extractfile('package/' + path).read().decode()
    defs = ''.join(f'defs[{json.dumps(m)}]=function(module,exports,require){{{files[m]}\n}};' for m, _, _ in MODULES)
    js = ('(function(){var defs={},cache={},process={env:{NODE_ENV:"production"}};'
          'function require(n){if(cache[n])return cache[n].exports;var m=cache[n]={exports:{}};defs[n].call(m.exports,m,m.exports,require);return m.exports;}'
          + defs + 'window.React=require("react");window.ReactDOM=Object.assign({},require("react-dom"),require("react-dom/client"));})();\n')
    os.makedirs(f'{out}/vendor', exist_ok=True)
    open(f'{out}/{name}', 'w').write(js)
    return name


def scripts(out, version):
    """The <script> tags that load React `version` ('18' or '19') before bundle.js."""
    srcs = REACT18 if version == '18' else [react19(out)]
    return ''.join(f'<script src="{s}"></script>' for s in srcs)
