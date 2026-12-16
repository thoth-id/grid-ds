# DayView

Group: Data

Import: `import { DayView } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
```

The same time grid as WeekView for one day, with one column per resource (professionals, rooms, chairs). Dragging an appointment sideways moves it to another resource.

- `resources`: `{id, name, sub?}`. An event shows in the column whose `id` matches its `resourceId`; without `resources` there is one column and every event shows.
- `date`: the day. All other props are the ones of WeekView: `events`, `startHour`, `endHour`, `slot`, `workStart`, `workEnd`, `now`, `readOnly`, `height`, `renderEvent`.
- `onSlotClick(start, resourceId)` and `onCreate(start, end, resourceId)` say which column was used. `onEventChange(event, {start, end, resourceId})` carries the new column. The keyboard moves work as in WeekView, with Alt+Left and Alt+Right moving to the previous or next resource column.
- The current-time line crosses every column when `date` is today.
- Keyboard, touch and screen reader behaviour are the same as WeekView.

Do: use `sub` for what tells resources apart, such as a specialty.
Don't: put more than about five resources in one view on a phone; the grid scrolls sideways but names get hard to follow.
