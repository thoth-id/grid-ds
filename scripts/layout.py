"""Where the sources live, and the order they are pasted into the bundle.

Shared code comes first (SHARED_ORDER, then the rest by name), then the components by name.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = ROOT + '/packages/react/src/shared'
COMPONENTS = ROOT + '/packages/react/src/components'
EXAMPLES = ROOT + '/examples'
DESIGN = ROOT + '/packages/react/dist/design'
TESTS = ROOT + '/packages/react/test'
EXTS = ['.ts', '.tsx', '.css']
SHARED_ORDER = ['i18n', 'utils', 'icon', 'hooks', 'field', 'input', 'popup', 'check', 'menu', 'hold',
                'actions', 'inputs', 'forms', 'dates', 'overlays', 'navigation', 'feedback', 'data', 'charts', 'chat', 'layout', 'mobile', 'audio', 'brazil', 'pwa']


def _unexpected(folder, allowed):
    extra = sorted(f for f in os.listdir(folder) if f not in allowed and not f.startswith('.'))
    if extra:
        raise SystemExit(f'{os.path.relpath(folder, ROOT)}: unexpected {", ".join(extra)} (allowed: {", ".join(sorted(allowed))})')


def component_dirs():
    """[(name, dir)] in paste order."""
    _unexpected(COMPONENTS, {n for n in os.listdir(COMPONENTS) if os.path.isdir(f'{COMPONENTS}/{n}')})
    out = []
    for n in sorted(os.listdir(COMPONENTS)):
        d = f'{COMPONENTS}/{n}'
        if os.path.isdir(d):
            _unexpected(d, {f'{n}{e}' for e in EXTS} | {'preview.html', 'README.md'})
            out.append((n, d))
    return out


def previews():
    """{name: folder holding preview.html and README.md}: components first, then the page examples."""
    found = {n: d for n, d in component_dirs() if os.path.isfile(d + '/preview.html')}
    for n in sorted(os.listdir(EXAMPLES)):
        d = f'{EXAMPLES}/{n}'
        if not os.path.isdir(d):
            continue
        _unexpected(d, {'preview.html', 'README.md'})
        if n in found:
            raise SystemExit(f'examples/{n} has the same name as a component ({os.path.relpath(found[n], ROOT)})')
        if os.path.isfile(d + '/preview.html'):
            found[n] = d
    return found


def sources(ext):
    """Files with this extension (`.css`) in paste order, as [(label, path)]."""
    out = []
    names = sorted((f[:-len(ext)] for f in os.listdir(SHARED) if f.endswith(ext)), key=lambda n: (SHARED_ORDER.index(n) if n in SHARED_ORDER else len(SHARED_ORDER), n))
    out += [(f'packages/react/src/shared/{n}{ext}', f'{SHARED}/{n}{ext}') for n in names]
    for n, d in component_dirs():
        p = f'{d}/{n}{ext}'
        if os.path.isfile(p):
            out.append((f'packages/react/src/components/{n}/{n}{ext}', p))
    return out


def suites():
    """Names of the browser test suites in packages/react/test."""
    return sorted(f[:-len('.test.js')] for f in os.listdir(TESTS) if f.endswith('.test.js'))


def test_file(suite):
    return f'{TESTS}/{suite}.test.js'
