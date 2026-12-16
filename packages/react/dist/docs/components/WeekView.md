# WeekView

Group: Data

Import: `import { WeekView } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: ScheduleWeekStart;
}
```

A time grid with one column per day. Appointments sit at their start and end time, overlapping ones share the column side by side, all-day events get their own row, and the current time is a 1px `ink` line. Hours outside the working hours are shaded with `surface`.

- `events`: `{id, title, start, end, allDay?, tone?, status?, location?, resourceId?}`. Times are a `Date` or local `'YYYY-MM-DDTHH:mm'`. `tone` is state only: neutral is confirmed, `warning` is pending, `danger` is cancelled (struck through). An all-day event covers `start` to `end` as dates.
- `date`: any day of the week shown. `weekStart`: 0 (Sunday, default) to 6.
- `startHour`, `endHour` (default 8 and 18) and `slot` (15, 30 or 60 minutes, default 30) set the grid. `workStart`, `workEnd` and `workDays` (weekday numbers) set what is not shaded.
- `now`: the time for the line. Without it the line follows the clock.
- `onSlotClick(start, resourceId)`: click on an empty slot. `onCreate(start, end, resourceId)`: drag over empty slots.
- `onEventChange(event, {start, end, resourceId})`: an appointment was dragged (move) or its bottom edge was dragged (resize). Both snap to `slot`. Update `events` yourself; until you do, the appointment goes back.
- `onSelect(event)`: click or Enter on an appointment. `renderEvent(event)` replaces the content of the block.
- `readOnly` turns dragging, resizing and slot clicks off. `height` caps the grid in px and keeps the header while it scrolls. `allDayRow` always shows the all-day row (it also shows when an event needs it). `label` names the grid.
- Mouse and pen drag after 5px. On touch, press and hold for 300ms (the block takes the pressed background), then drag; a swipe that starts sooner scrolls the page. Escape cancels a drag.
- The grid is a `role="grid"` with a column header per day. Appointments are buttons with a label like "Fernanda Costa, 09:30 - 10:30, Pending", one tab stop (roving). Up and Down move between appointments of a day, Left and Right to the nearest one in the next day with appointments, Enter or Space opens. Alt+Up and Alt+Down move the appointment by one slot, Alt+Left and Alt+Right to the previous or next day, and Shift+Alt+Up and Shift+Alt+Down change its end by one slot (at least one slot long). They call `onEventChange` and announce the new time. Creating new appointments is pointer only: offer a form or menu for it too.
- Dates, weekdays and times follow `locale`. Texts come from `GridProvider` (`schedule.*` keys).

Do: show the professional or room in `location` when one grid mixes several.
Don't: use colour for anything but state; pending and cancelled also carry an icon and a word for screen readers.
