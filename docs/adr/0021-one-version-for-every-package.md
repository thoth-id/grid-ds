# 0021. One version and one tag for every package

- Status: Accepted, replaces the versioning part of 0008 and 0011
- Date: 2026-12-23

## Context

ADR 0008 gave each package its own version and tag (`react-v<version>`, `gpui-v<version>`). Since ADR 0019 every API change lands in both packages at once, and `scripts/gallery.py` fails when they do not list the same components. Two numbers for the same set of components only hide which versions match. `grid-gpui` never had a tag, so nothing that was released changes.

## Decision

- Every package has the same version, set in the version commit: `scripts/npm.py` for `@thoth-dev/grid-ds` and `packages/gpui/Cargo.toml` for `grid-gpui`.
- A release is one tag, `v<version>`, and one `CHANGELOG.md`. The first one is `v0.5.0`. Older tags stay as they are.
- An entry that concerns only one package names it.

## Consequences

- A fix in one package also raises the version of the other, sometimes with nothing new in it.
- `v0.1.0` to `v0.3.0` hold only the React package, in `dist/`, and `react-v0.4.0` is the only tag with a prefix.
- Rejected: two tags with the same number on the same commit, which can drift apart and say nothing more. ADR 0008 rejected `v*` because it was ambiguous with two packages; with one version it is not.
