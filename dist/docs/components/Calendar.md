# Calendar

Group: Forms

Import: `import { Calendar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CalendarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Defaults to the GridProvider locale. */
  locale?: string;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  min?: string;
  max?: string;
  className?: string;
}
```

The `Input.Date` month grid on its own, for pages where the calendar is always visible.

- `value`/`defaultValue` (`YYYY-MM-DD`), `onChange`, `locale`, `weekStart`, `min`, `max`.
- Same keyboard as `Input.Date`.

Do: use for booking and scheduling screens.
Don't: use inside a form field; use `Input.Date`.
