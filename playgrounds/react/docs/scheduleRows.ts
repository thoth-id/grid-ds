import type { ApiRow } from '../src/page'
import type { ScheduleChange, ScheduleEvent, ScheduleGridProps } from '@thoth-dev/grid-ds'

/** The rows DayView and WeekView share. */
export const GRID_ROWS: ApiRow<keyof ScheduleGridProps>[] = [
  { name: 'events', text: 'What the grid shows.', types: ['ScheduleEvent[]'] },
  { def: 'today', name: 'date', text: 'Any day of the week or day shown.', types: ['ScheduleDate'] },
  { def: 'the clock', name: 'now', text: 'The time of the now line and of today.', types: ['ScheduleDate'] },
  { def: '8', name: 'startHour', text: 'First visible hour.', types: ['number'] },
  { def: '18', name: 'endHour', text: 'Hour where the grid ends, up to 24.', types: ['number'] },
  { def: '30', name: 'slot', text: 'Minutes per slot. Events snap to it.', types: ['15', '30', '60'] },
  { name: 'height', text: 'The most the grid is tall, in px. It scrolls and keeps the header.', types: ['number'] },
  { name: 'workStart', text: 'Hours before it are shaded.', types: ['number'] },
  { name: 'workEnd', text: 'Hours after it are shaded.', types: ['number'] },
  { name: 'workDays', text: 'Working weekdays, 0 is Sunday. The others are shaded.', types: ['number[]'] },
  { def: 'false', name: 'allDayRow', text: 'Always shows the all-day row. It also shows when an event needs it.', types: ['boolean'] },
  { def: 'false', name: 'readOnly', text: 'Turns dragging, resizing and slot clicks off.', types: ['boolean'] },
  { name: 'renderEvent', text: 'Replaces the content of an event block.', types: ['(event) => ReactNode'] },
  { name: 'onSelect', text: 'Click, Enter or Space on an event.', types: ['(event) => void'] },
  { name: 'onEventChange', text: 'An event was moved or resized. Update events to keep it.', types: ['(event, change) => void'] },
  { name: 'onSlotClick', text: 'Click on an empty slot.', types: ['(start, resourceId) => void'] },
  { name: 'onCreate', text: 'A drag over empty slots ended.', types: ['(start, end, resourceId) => void'] },
  { name: 'label', text: 'Accessible name of the grid.', types: ['string'] },
  { def: 'GridProvider', name: 'locale', text: 'Language of dates and times.', types: ['string'] },
  { name: 'className', text: 'Extra class on the grid.', types: ['string'] }
]

export const EVENT_ROWS: ApiRow<keyof ScheduleEvent>[] = [
  { name: 'id', required: true, text: 'Key of the event.', types: ['RowId'] },
  { name: 'title', required: true, text: 'What the event is called.', types: ['string'] },
  { name: 'start', required: true, text: "A Date or a local 'YYYY-MM-DDTHH:mm'.", types: ['ScheduleDate'] },
  { def: 'start', name: 'end', text: 'Local end. For an all-day event, its last day.', types: ['ScheduleDate'] },
  { def: 'false', name: 'allDay', text: 'Takes the whole day. DayView and WeekView put it in the all-day row.', types: ['boolean'] },
  { def: "'neutral'", name: 'tone', text: 'neutral is confirmed, warning is pending, danger is cancelled.', types: ['Tone'] },
  { name: 'status', text: 'Word for the state, for screen readers and the Agenda badge.', types: ['string'] },
  { name: 'location', text: 'Shown under the title in tall events and in Agenda.', types: ['string'] },
  { name: 'resourceId', text: 'Column in DayView, detail of a row in Agenda.', types: ['RowId'] }
]

export const CHANGE_ROWS: ApiRow<keyof ScheduleChange>[] = [
  { name: 'start', required: true, text: "Local 'YYYY-MM-DDTHH:mm'.", types: ['string'] },
  { name: 'end', required: true, text: "Local 'YYYY-MM-DDTHH:mm'.", types: ['string'] },
  { name: 'resourceId', text: 'The column it was moved to, in DayView.', types: ['RowId'] }
]
