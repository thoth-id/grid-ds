# FlowGraph

A routing diagram in columns (for example inputs, channels, mixes, outputs). Cards sit in columns and curved lines join the right edge of a source to the left edge of a target.

- `columns`: `{id, label, icon?, align?}`. `align` is `center` (default) or `start` for that column's cards.
- `nodes`: `{id, column, title, subtitle?, icon?, tone?}`. Use the subtitle for a short mono status such as `Master 100%`.
- `edges`: `{from, to, style?, tone?, animated?}`. `style` is `solid` (active, default), `dashed` (muted or at 0%) or `dotted` (follows another). `tone` is `ink` (default), `muted`, `success`, `warning` or `danger`. `animated` moves a soft dash along solid edges and stops under reduced motion.
- `legend`: `{style?, tone?, label}[]` draws a key under the graph.
- `title`, `description`, `actions`: the header; put a `SegmentedControl` in `actions` to switch views.
- `selected`/`defaultSelected`/`onSelect(id | null)`: click a card to keep its whole upstream and downstream path at full strength and dim the rest. Click it again, click empty space or press Escape to clear.
- Lines follow layout changes (resize, wrapping, font load). Below the minimum width the graph scrolls horizontally.
- Keyboard: one tab stop. Up and Down move within a column, Left and Right jump to the nearest card in the next column (a connected one first), Home and End go to the first or last card, Enter or Space selects, Escape clears. The selection and its connections are announced.

Do: use `tone` to tell groups of lines apart only when the legend explains it.
Don't: draw more than about 40 edges; dim-on-select helps, but a dense graph stops being readable.
