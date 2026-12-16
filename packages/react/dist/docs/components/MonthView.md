# MonthView

Group: Data

Import: `import { MonthView } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MonthViewProps {
  className?: string;
  /** Any day of the month shown. */
  date?: ScheduleDate;
  events?: ScheduleEvent[];
  label?: string;
  locale?: string;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  weekStart?: ScheduleWeekStart;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onSelect?: (event: ScheduleEvent) => void;
}
```

A month of days as cells that share borders. Each day lists up to three events; the rest collapse to "+N more", which opens a Popover with the whole day.

- `events`: same shape as WeekView. Timed events show their start time; all-day and multi-day events show on every day they cover.
- `date`: any day of the month. `weekStart`: 0 (Sunday, default) to 6. `maxEvents`: events per day before "+N more" (default 3).
- Today has a square outline. Days of the neighbouring months sit on `surface`.
- `onDayClick(isoDate)` fires on the day number, for creating something on that day or going to its DayView. `onSelect(event)` fires on an event, in the cell or in the popover.
- `now`: the date that counts as today. Without it the clock is used.
- `label` names the grid, `locale` is a BCP 47 tag (defaults to the `GridProvider` locale).
- Keyboard: the day numbers are one tab stop; arrows move by day and week. Tab then reaches that day's events and its "+N more" button.

Do: send `onDayClick` to a DayView of that day.
Don't: raise `maxEvents` to show everything; use WeekView or Agenda for busy days.
