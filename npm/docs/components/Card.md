# Card

Group: Layout

Import: `import { Card } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CardProps { title?: React.ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */ headingLevel?: 2 | 3 | 4 | 5 | 6; description?: React.ReactNode; actions?: React.ReactNode; footer?: React.ReactNode; className?: string; children?: React.ReactNode }
```

Bordered container with optional header, body and footer, each split by `line`.

- `title`, `headingLevel` (2 to 6, default 3), `description`, `actions` (right of the header), `footer` (actions on `surface`), `children` (body).
- No shadow and no radius. Inside `CardGrid` it loses its own border and shares the grid's lines.

Do: one topic per card.
Don't: nest cards, or add a coloured edge.
