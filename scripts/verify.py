"""Build everything, type-check and run every check. Exit code 1 if any step fails.

usage: python3 -I scripts/verify.py [--quick]
--quick skips the slow steps (all densities), for a check while working.
The visual check against a base ref is a separate command: python3 -I scripts/visual.py (see its docstring).
"""
import argparse, json, os, subprocess, sys, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT, suites
KNOWN_EMPTY = {'Progress', 'Skeleton'}


def run(args):
    r = subprocess.run([sys.executable, '-I'] + args, cwd=ROOT, capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def build():
    for s in ('assemble', 'package', 'design', 'npm'):
        code, out = run([f'scripts/{s}.py'])
        if code: return False, f'{s}.py failed:\n{out[-2000:]}'
    return True, 'bundle, package, design export and npm package built'


def previews(theme, density=None):
    args = ['scripts/check.py', 'all', '--theme', theme] + (['--density', density] if density else [])
    _, out = run(args)
    try: j = json.loads(out[out.find('{'):out.rfind('}') + 1])
    except ValueError: return False, 'no result:\n' + out[-1000:]
    bad = {k: v for k, v in j['errors'].items() if v and not (k in KNOWN_EMPTY and v == ['rendered nothing'])}
    for unit, r in (j.get('test') or {}).items():
        if isinstance(r, str) and r.startswith('THREW'): bad[f'(test {unit})'] = [r]
        if isinstance(r, dict) and r.get('sameKeys') is False: bad['(strings)'] = ['en and ptBR keys differ']
    return not bad, f'{len(j["errors"])} previews' if not bad else json.dumps(bad, indent=1)[:3000]


def parts(react='18'):
    names = suites()
    failed, wrong = [], []
    for g in names:
        _, out = run(['scripts/check.py', g, '--react', react])
        if 'THREW' in out or 'Uncaught' in out or 'no result' in out: failed.append(g)
        try: wrong += [f'{g}: {m}' for m in json.loads(out[out.find('{'):out.rfind('}') + 1]).get('falses', [])]
        except ValueError: pass
    msg = f'{len(names)} test suites' if not failed and not wrong else 'failed: ' + ', '.join(failed)
    return not failed and not wrong, msg + ''.join('\n  ' + m for m in wrong)


def typecheck():
    for project in (ROOT, ROOT + '/playgrounds/react'):
        r = subprocess.run([ROOT + '/node_modules/.bin/tsc', '-p', project], cwd=ROOT, capture_output=True, text=True)
        if r.returncode:
            return False, (r.stdout + r.stderr).strip()[-3000:]
    return True, 'tsc clean'


def playground():
    code, out = run(['scripts/playground.py'])
    return code == 0, out.strip()


def standalone():
    code, out = run(['scripts/standalone.py'])
    line = out.strip().splitlines()[-1] if out.strip() else 'no output'
    return code == 0, line.split('standalone: ', 1)[-1]


def galleries():
    code, out = run(['scripts/gallery.py', '--check'])
    return code == 0, out.strip()


def gpui():
    code, out = run(['scripts/gpui.py', '--check'])
    return code == 0, out.strip()


def main():
    a = argparse.ArgumentParser(); a.add_argument('--quick', action='store_true')
    o = a.parse_args()
    steps = [('build', build), ('playground', playground), ('typecheck', typecheck), ('gpui generated files', gpui), ('galleries', galleries)]
    steps += [(f'previews {t}', lambda t=t: previews(t)) for t in ('light', 'dark')]
    if not o.quick:
        steps += [(f'previews {t} {d}', lambda t=t, d=d: previews(t, d)) for t in ('light', 'dark') for d in ('compact', 'comfortable')]
    steps += [('standalone css', standalone), ('test suites', parts), ('test suites react 19', lambda: parts('19')),
              ('accessibility', lambda: (lambda r: (r[0] == 0, r[1].strip().splitlines()[-1]))(run(['scripts/a11y.py'])))]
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
