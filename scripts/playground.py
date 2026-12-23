"""Build the React playground app into harness/playgrounds/react/, which playgrounds/react/index.html loads.

The app (playgrounds/react/src/ and playgrounds/react/docs/) is bundled by tsdown with
playgrounds/react/tsdown.config.ts. React and Grid stay outside: the page loads them as globals.
The types are checked by `pnpm typecheck`, not here.

usage: python3 -I scripts/playground.py
"""
import os, subprocess, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from layout import ROOT

CONFIG = 'playgrounds/react/tsdown.config.ts'
OUT = 'harness/playgrounds/react'


def main():
    r = subprocess.run([ROOT + '/node_modules/.bin/tsdown', '--config', CONFIG], cwd=ROOT, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit('tsdown failed:\n' + (r.stdout + r.stderr)[-3000:])
    print(f'{OUT}/app.js built')


if __name__ == '__main__':
    main()
