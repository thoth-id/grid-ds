# 0003. Flat component folders

- Status: Accepted
- Date: 2026-12-13

## Context

ADR 0002 put each component in `react/components/<group>/<Name>/`. The group also lives in the `@dsCard group` tag of the component's preview, so a component's category was written twice and its path depended on it. The groups do not even match: the tag has Forms for inputs, Brazil fields and forms, Payments for Pix. The coming `Input.*` API merges components that sit in different groups (inputs, brazil, forms), so a group folder would force a move for every such change.

## Decision

- Components live in `react/components/<Name>/`. The group survives only as the `@dsCard group` tag on line 1 of `preview.html`, where it already drives the Claude Design export and `components.json`.
- A helper shared by several components of a family moves from `react/components/<group>/_shared.*` to `react/shared/<group>.{js,css,d.ts}`. These files are pasted after the other shared files, in the order of `SHARED_ORDER` in `scripts/layout.py`.
- Browser tests move from `react/components/<group>/<group>.test.js` to `react/tests/<suite>.test.js`. `scripts/check.py <suite>` renders the previews that the suite opens with `frame()`; `check.py all` renders every preview.
- Paste order is shared files first, then components alphabetically by name. A rule that must win over another at the same specificity uses `/* @after X */` or `/* @last */`, as before.

## Consequences

- A component's path is its name. Moving a component between groups is a one-line tag change.
- The paste order of the bundle changes, so `window.Grid` keys and the `@ds-bundle` component list come out in a different order. The set of exports and of CSS rules is the same.
- Where two unrelated rules of equal specificity used to rely on group order, the cascade can differ; the cases that mattered got an `@after` directive (AppShell and PageHeader after Toolbar).
- Rejected: keeping group folders. The path would keep duplicating the doc tag and block the `Input.*` merge.
