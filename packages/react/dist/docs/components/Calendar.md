# Calendar

Group: Forms

Import: `import { Calendar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CalendarProps {
  className?: string;
  defaultValue?: string;
  /** Defaults to the GridProvider locale. */
  locale?: string;
  max?: string;
  min?: string;
  value?: string;
  weekStart?: CalendarWeekStart;
  onValueChange?: (value: string) => void;
}
```

The `Input.Date` month grid on its own, for pages where the calendar is always visible.

- `value`/`defaultValue` (`YYYY-MM-DD`), `onValueChange`, `locale`, `weekStart`, `min`, `max`.
- Same keyboard as `Input.Date`.

Do: use for booking and scheduling screens.
Don't: use inside a form field; use `Input.Date`.
