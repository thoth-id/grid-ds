# Fonts

Self-hosted IBM Plex and Material Symbols Sharp, one folder per family with its `LICENSE.txt`. Each folder holds the same fonts in two formats:

- `.woff2` (split into latin and latin-ext for IBM Plex): read by `fonts.css`, which becomes `grid.local.css` in the npm package.
- `.ttf` (full files): embedded by the GPUI crate, because GPUI cannot read woff2.

The npm package ships the woff2 files and the licenses, not the TTF files. `scripts/fonts.py` refreshes the woff2 files and `fonts.css`; `scripts/gpui.py --fonts` refreshes the TTF files and renames IBM Plex Mono Medium and SemiBold to the family "IBM Plex Mono" in their name table (Google names them "IBM Plex Mono SemiBold", which GPUI would not find as a weight of the family).
