"""Where the sources live, and the order they are pasted into the bundle.

Shared code comes first, then each group in GROUPS order; inside a group `_shared.*` comes first, then the components by name.
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHARED = ROOT + '/react/shared'
COMPONENTS = ROOT + '/react/components'
EXAMPLES = ROOT + '/examples'
DESIGN = ROOT + '/dist/design'
GROUPS = ['actions', 'inputs', 'forms', 'dates', 'overlays', 'navigation', 'feedback', 'data', 'charts', 'chat', 'layout', 'mobile', 'audio', 'brazil', 'pwa']
EXTS = ['.js', '.css', '.d.ts']
SHARED_ORDER = ['i18n', 'utils', 'icon', 'hooks', 'field', 'popup', 'check', 'menu', 'hold']


def groups_on_disk():
    found = sorted(d for d in os.listdir(COMPONENTS) if os.path.isdir(f'{COMPONENTS}/{d}'))
    assert found == sorted(GROUPS), f'groups on disk differ from GROUPS: {found}'
    return GROUPS


def _unexpected(folder, allowed):
    extra = sorted(f for f in os.listdir(folder) if f not in allowed and not f.startswith('.'))
    if extra:
        raise SystemExit(f'{os.path.relpath(folder, ROOT)}: unexpected {", ".join(extra)} (allowed: {", ".join(sorted(allowed))})')


def component_dirs():
    """[(group, name, dir)] in paste order."""
    out = []
    for g in groups_on_disk():
        subdirs = [n for n in sorted(os.listdir(f'{COMPONENTS}/{g}')) if os.path.isdir(f'{COMPONENTS}/{g}/{n}')]
        _unexpected(f'{COMPONENTS}/{g}', set(subdirs) | {f'_shared{e}' for e in EXTS} | {f'{g}.test.js'})
        for n in subdirs:
            d = f'{COMPONENTS}/{g}/{n}'
            _unexpected(d, {f'{n}{e}' for e in EXTS} | {f'{n}.test.js', 'preview.html', 'README.md'})
            out.append((g, n, d))
    return out


def previews():
    """{name: folder holding preview.html and README.md}: components first, then the page examples."""
    found = {n: d for _, n, d in component_dirs() if os.path.isfile(d + '/preview.html')}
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
    """Files with this extension (`.js`, `.css`, `.d.ts`) in paste order, as [(label, path)]."""
    out = []
    names = sorted((f[:-len(ext)] for f in os.listdir(SHARED) if f.endswith(ext)), key=lambda n: (SHARED_ORDER.index(n) if n in SHARED_ORDER else len(SHARED_ORDER), n))
    out += [(f'react/shared/{n}{ext}', f'{SHARED}/{n}{ext}') for n in names]
    for g in groups_on_disk():
        p = f'{COMPONENTS}/{g}/_shared{ext}'
        if os.path.isfile(p):
            out.append((f'react/components/{g}/_shared{ext}', p))
        for n in sorted(os.listdir(f'{COMPONENTS}/{g}')):
            p = f'{COMPONENTS}/{g}/{n}/{n}{ext}'
            if os.path.isfile(p):
                out.append((f'react/components/{g}/{n}/{n}{ext}', p))
    return out


def tests(group):
    """Browser test files of a group."""
    d = f'{COMPONENTS}/{group}'
    out = [f'{d}/{f}' for f in sorted(os.listdir(d)) if f.endswith('.test.js')]
    for n in sorted(os.listdir(d)):
        if os.path.isdir(f'{d}/{n}'):
            out += [f'{d}/{n}/{f}' for f in sorted(os.listdir(f'{d}/{n}')) if f.endswith('.test.js')]
    return out
