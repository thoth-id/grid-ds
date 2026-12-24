# Card

Group: Layout

Import: `import { Card } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CardProps {
  /** `Card.Header`, `Card.Content` and `Card.Footer`, rendered in the order written. */
  children?: ReactNode;
  className?: string;
  /** Heading level of `Card.Title`, 2 to 6. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}
```

Bordered container with optional header, content and footer, each split by `line`. Sections are parts passed as children, rendered in the order written.

- `Card.Header` holds `Card.Title`, `Card.Description` and `Card.Actions`. The actions sit at the end of the header row, whatever their place in the header.
- `Card.Content` is the body. Content always goes in `Card.Content`; loose children are not content.
- `Card.Footer` holds the actions, on `surface`.
- `headingLevel` (2 to 6, default 3) sets the heading of `Card.Title`.
- Each part also has a flat export (`CardHeader`, `CardTitle`, `CardDescription`, `CardActions`, `CardContent`, `CardFooter`), which Next.js Server Components need.
- Parts are matched by type: a part wrapped in your own component is not found by the container. `Card.Header` only finds `Card.Actions` among its direct children.
- No shadow and no radius. Inside `Group layout="grid"` it loses its own border and shares the grid's lines.

```js
h(Card, null,
  h(Card.Header, null,
    h(Card.Title, null, 'Monthly usage'),
    h(Card.Description, null, '1 to 31 December'),
    h(Card.Actions, null, h(Badge, { tone: 'warning' }, '82% used'))),
  h(Card.Content, null, '8.2 GB of 10 GB'),
  h(Card.Footer, null, h(Button, { variant: 'primary' }, 'Upgrade')))
```

Do: one topic per card.
Don't: nest cards, or add a coloured edge.
