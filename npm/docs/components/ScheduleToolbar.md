# ScheduleToolbar

Group: Data

Import: `import { ScheduleToolbar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ScheduleToolbarProps {
  view?: ScheduleViewName;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  locale?: string;
  className?: string;
}
```

The controls above a schedule: Today, previous and next, the title of the range in the current locale, and a switch between Day, Week, Month and Agenda. It holds no state; you keep `view` and `date` and render the view that matches.

- `view`: `'day'`, `'week'`, `'month'` or `'agenda'`. `onViewChange(view)`.
- `date`: any day in the range shown (for agenda, its first day). `onDateChange(isoDate)` gets the new day: one day, one week, one month or `agendaDays` (default 14) away, or today.
- `views`: which views to offer. `weekStart` makes the week title start on that day. `now`: what Today goes to.
- The title is a polite live region, so navigation is announced. Prev and next are icon buttons with labels.

Do: pass the same `date` to the view and to the toolbar.
Don't: offer Month on a phone as the only view; days are too small to read.
