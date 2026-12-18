# 0013. No committed screenshots, an on-demand visual check, a parity page, fonts in packages/core/fonts

- Status: Accepted, fonts moved to `shared/fonts` by 0014
- Date: 2026-12-18

## Context

`tests/visual/` held about 300 committed PNGs, the baseline of `visual.py check`. A baseline made on one machine fails on another (fonts, Chrome version), grows the repo with every intended change and has no GPUI counterpart. The two galleries (ADR 0012) list the same components but nothing showed where a React preview and its GPUI page differ in content. The GPUI crate kept its TrueType fonts in `packages/gpui/fonts/`, apart from the woff2 files of `packages/core/fonts/`.

## Decision

- No screenshot is committed. `tests/visual/` is deleted.
- `scripts/visual.py` is an on-demand check: it renders a base ref (default `main`, `--base <ref>`) in a temporary git worktree and the current tree on the same machine, React previews in headless Chrome and GPUI gallery pages with `--shot`, compares them and writes the differences to `harness/visual/diff/` (git-ignored). It removes the worktree afterwards. The GPUI part is skipped when a tree has no `examples/gpui`. `verify.py` does not run it, `--quick` or not.
- `scripts/parity.py` renders, for every component both galleries show, the React preview and the GPUI page at the same width, theme and density, and writes `harness/parity/index.html` with them side by side and a filter by group. It is a tool for people: nothing is compared by pixels.
- The TrueType fonts of the crate live in `packages/core/fonts/ttf/<family>/`, next to the woff2 files and licenses of each family. `scripts/package.py` leaves `ttf/` out of `dist/`. `scripts/gpui.py --fonts` writes there.

## Consequences

- A visual change is judged by running `visual.py` against the base and looking at the diffs; there is no baseline to update or to review in a pull request.
- The crate `grid-gpui` reads files outside its folder (`include_bytes!("../../core/fonts/ttf/...")`). Cargo checks out the whole repo for a git dependency, so installing from GitHub works; `publish = false` already rules out crates.io, which packages the crate folder only. The crate cannot be published as it is.
- The first GPUI run of `visual.py` and `parity.py` builds the gallery of each tree, which takes minutes; `CARGO_TARGET_DIR` can be set to reuse a cache.
- Rejected: keeping the baseline for React only (same drift between machines); a committed GPUI baseline (more images, same drift); fonts in each package (two copies of the same files).
