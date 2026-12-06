"""Build everything and run every check. Exit code 1 if any step fails.

usage: python3 -I scripts/verify.py [--quick]
--quick skips the slow steps (all densities, screenshots), for a check while working.
"""
import argparse, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KNOWN_EMPTY = {'Progress', 'Skeleton'}


def run(args):
    r = subprocess.run([sys.executable, '-I'] + args, cwd=ROOT, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def build():
    for s in ('assemble', 'package', 'npm'):
        code, out = run([f'scripts/{s}.py'])
        if code: return False, f'{s}.py failed:\n{out[-2000:]}'
    return True, 'bundle, package and npm built'


def previews(theme, density=None):
    args = ['scripts/check.py', 'all', '--theme', theme] + (['--density', density] if density else [])
    _, out = run(args)
    try: j = json.loads(out[out.find('{'):out.rfind('}') + 1])
    except ValueError: return False, 'no result:\n' + out[-1000:]
    bad = {k: v for k, v in j['errors'].items() if v and not (k in KNOWN_EMPTY and v == ['rendered nothing'])}
    t = j.get('test')
    if isinstance(t, str) and t.startswith('THREW'): bad['(test)'] = [t]
    if isinstance(t, dict) and t.get('sameKeys') is False: bad['(strings)'] = ['en and ptBR keys differ']
    return not bad, f'{len(j["errors"])} previews' if not bad else json.dumps(bad, indent=1)[:3000]


def parts():
    names = sorted(f[:-3] for f in os.listdir(f'{ROOT}/src/tests') if f.endswith('.js') and f not in ('all.js', 'table.js'))
    failed = []
    for p in names:
        _, out = run(['scripts/check.py', p])
        if 'THREW' in out or 'Uncaught' in out: failed.append(p)
    _, out = run(['scripts/check.py', 'table', '--comp', 'Table'])
    if 'THREW' in out: failed.append('table')
    return not failed, f'{len(names) + 1} part tests' if not failed else 'failed: ' + ', '.join(failed)


def node(path):
    r = subprocess.run(['node', path], cwd=ROOT, capture_output=True, text=True)
    return r.returncode == 0, (r.stdout + r.stderr).strip()[-1000:]


def main():
    a = argparse.ArgumentParser(); a.add_argument('--quick', action='store_true')
    o = a.parse_args()
    steps = [('build', build)]
    steps += [(f'previews {t}', lambda t=t: previews(t)) for t in ('light', 'dark')]
    if not o.quick:
        steps += [(f'previews {t} {d}', lambda t=t, d=d: previews(t, d)) for t in ('light', 'dark') for d in ('compact', 'comfortable')]
    steps += [('part tests', parts), ('pwa templates', lambda: node('pwa/check.mjs')),
              ('accessibility', lambda: (lambda r: (r[0] == 0, r[1].strip().splitlines()[-1]))(run(['scripts/a11y.py'])))]
    if not o.quick:
        steps.append(('screenshots', lambda: (lambda r: (r[0] == 0, r[1].strip()[-1500:]))(run(['scripts/visual.py', 'check']))))
    ok_all = True
    for name, fn in steps:
        t0 = time.time()
        ok, msg = fn()
        ok_all &= ok
        print(f'{"ok  " if ok else "FAIL"} {name} ({time.time() - t0:.0f}s): {msg}', flush=True)
        if name == 'build' and not ok: break
    sys.exit(0 if ok_all else 1)


if __name__ == '__main__':
    main()
