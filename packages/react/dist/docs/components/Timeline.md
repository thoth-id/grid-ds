# Timeline

Group: Data

Import: `import { Timeline } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TimelineProps {
  className?: string;
  compact?: boolean;
  items: TimelineItem[];
  label?: string;
  maxItems?: number;
}
```

A vertical history of activity or an order: square markers joined by a 1px line.

- `items`: `{id, title, description, time, dateTime, icon, status}`. `time` is shown in Mono.
- `status`: `success`, `warning`, `danger` or `current`. Only that state gets colour, and a hidden word names it for screen readers.
- Spacing is relaxed by default; `compact`, or `data-gds-density="compact"`, tightens it.
- `maxItems` shows that many items plus a "Show more" button (`aria-expanded`), then "Show less". `label` names the list.
- Text: `extras.timeline.showMore`, `.showLess`, `.status.success`, `.status.warning`, `.status.danger`, `.status.current`.

Do: list newest first and give every item a time.
Don't: colour every marker; neutral is the normal state.
