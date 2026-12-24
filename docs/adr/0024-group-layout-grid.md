# 0024. Group has a grid layout, CardGrid and PadGrid are removed

- Status: Accepted
- Date: 2026-12-24

## Context

`CardGrid` and `PadGrid` had almost the same CSS as each other: equal columns that wrap, with shared 1px lines. They differed in the default column width and in the arrow keys of the pads. `PadGrid` had no use outside a soundboard, and gainly, which has one, did not use it: each of its pads sits in a list item with a menu. `Group` already is the component for neighbours that share a line. ADR 0019 asks for a variation to be a prop.

## Decision

- `Group` takes `layout`: `horizontal` (default), `vertical` or `grid`, with `minWidth` (default 200px) for the grid. It replaces `orientation`, so a grid cannot also be vertical. `CardGrid` and `PadGrid` are removed in React and GPUI, with no aliases.
- The arrow keys come from the pads and not from the layout: the pads of a group are one tab stop, and every other control keeps its own. In React the group finds pads at any depth, except those of a group inside it.
- In GPUI a parent cannot look into its children, so pads that share a tab stop are added with `Group::pads`.

## Consequences

- One name for every shared line. Cards, metrics, pads and an app's own cells use the same grid.
- Breaking: apps rename `CardGrid`, `PadGrid` and the `orientation` of `Group`. Components with only two directions, such as `Toolbar` and `Separator`, keep `orientation`. The columns of a pad grid are at least 200px by default, not 190px.
- `Group` checks for pads after each render, also when it has none.
- Rejected: `layout="grid"` next to `orientation`, two props for one choice; `Pad.Root` or `Pad.Group`, which keep a container with a single use; arrow keys in every grid, which would take them from text fields.
