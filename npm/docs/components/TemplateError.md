# TemplateError

Group: Templates

Import: none. A page template is not exported; copy its structure and build it from the components it lists.

Start here for the three pages every product needs: 404 (search and useful links), 500 (retry, error id in Mono with a copy button) and scheduled maintenance (expected return time). A `SegmentedControl` at the top of the preview switches between them; in a real app each is its own page.

Uses `SegmentedControl`, `Input` in a `Group`, `Button`, `IconButton`, `Alert` (`info` for scheduled maintenance), `DataList`. The preview is wrapped in `GridProvider` with `Grid.strings.ptBR`.

Do: say whether anything was lost, and give the error id so support can find the request. Announce the copy with a live region.
Don't: add illustrations or emoji, or use `danger` colour for the 500 page itself; the icon in a square cell is enough.
