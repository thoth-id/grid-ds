# Card

Bordered container with optional header, body and footer, each split by `line`.

- `title`, `headingLevel` (2 to 6, default 3), `description`, `actions` (right of the header), `footer` (actions on `surface`), `children` (body).
- No shadow and no radius. Inside `CardGrid` it loses its own border and shares the grid's lines.

Do: one topic per card.
Don't: nest cards, or add a coloured edge.
