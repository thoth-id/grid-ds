# Agenda

A list of events grouped by day, each row with its time, title, place and a status Badge. Days without events are skipped.

- `events`: same shape as WeekView. A multi-day event is listed on its first day.
- `resources`: names for `resourceId`, shown with `location` under the title.
- `date` and `days`: list only events from that day, for that many days. Without `date`, everything.
- `pageSize` (default 8): events shown first and added by each "Load more". `onLoadMore` is called as well, for loading more from a server.
- `label` names the list for screen readers (default "Agenda").
- `locale` (default from `GridProvider`) formats dates, weekdays and times. `now`: the time that marks today. Without it, it follows the clock.
- `onSelect(event)` turns the rows into buttons.
- The Badge reads the state: neutral is confirmed, `warning` pending, `danger` cancelled (title struck through). `status` sets another word.
- Narrow screens stack the time above the title.

Do: use it as the phone version of WeekView.
Don't: hide the status; it is the reason for the Badge.
