# Agenda

Group: Data

Import: `import { Agenda } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AgendaProps {
  events?: ScheduleEvent[];
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  onLoadMore?: () => void;
  onOpen?: (event: ScheduleEvent) => void;
  now?: ScheduleDate;
  label?: string;
  locale?: string;
  className?: string;
}
```

A list of events grouped by day, each row with its time, title, place and a status Badge. Days without events are skipped.

- `events`: same shape as WeekView. A multi-day event is listed on its first day.
- `resources`: names for `resourceId`, shown with `location` under the title.
- `date` and `days`: list only events from that day, for that many days. Without `date`, everything.
- `pageSize` (default 8): events shown first and added by each "Load more". `onLoadMore` is called as well, for loading more from a server.
- `onOpen(event)` turns the rows into buttons.
- The Badge reads the state: neutral is confirmed, `warning` pending, `danger` cancelled (title struck through). `status` sets another word.
- Narrow screens stack the time above the title.

Do: use it as the phone version of WeekView.
Don't: hide the status; it is the reason for the Badge.
