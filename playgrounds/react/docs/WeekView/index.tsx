import { apiPart } from '../../src/page'
import AWeekOfAppointments from '../../../examples/week_view/a_week_of_appointments'
import aWeekOfAppointmentsRust from '../../../examples/week_view/a_week_of_appointments.rs?raw'
import aWeekOfAppointmentsTsx from '../../../examples/week_view/a_week_of_appointments.tsx?raw'
import CustomEventContent from '../../../examples/week_view/custom_event_content'
import customEventContentRust from '../../../examples/week_view/custom_event_content.rs?raw'
import customEventContentTsx from '../../../examples/week_view/custom_event_content.tsx?raw'
import MoveAndCreate from '../../../examples/week_view/move_and_create'
import moveAndCreateRust from '../../../examples/week_view/move_and_create.rs?raw'
import moveAndCreateTsx from '../../../examples/week_view/move_and_create.tsx?raw'
import { playground } from './playground'
import WorkHoursAndDays from '../../../examples/week_view/work_hours_and_days'
import workHoursAndDaysRust from '../../../examples/week_view/work_hours_and_days.rs?raw'
import workHoursAndDaysTsx from '../../../examples/week_view/work_hours_and_days.tsx?raw'
import type { PageDoc } from '../../src/page'
import { CHANGE_ROWS, EVENT_ROWS, GRID_ROWS } from '../scheduleRows'
import type { ScheduleChange, ScheduleEvent, WeekViewProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<WeekViewProps>('WeekView', [
      ...GRID_ROWS,
      { def: '0', name: 'weekStart', text: 'First column, 0 is Sunday.', types: ['0 to 6'] }
    ]),
    apiPart<ScheduleEvent>('ScheduleEvent', EVENT_ROWS),
    apiPart<ScheduleChange>(
      'ScheduleChange',
      CHANGE_ROWS,
      'What onEventChange receives.'
    )
  ],
  donts: ['Use colour for anything but the state of an event.'],
  dos: ['Show the professional or room in location when one grid mixes several.', 'Offer a form or menu to create events too. Dragging to create is pointer only.'],
  examples: [
    {
      title: 'A week of appointments',
      code: { rust: aWeekOfAppointmentsRust, tsx: aWeekOfAppointmentsTsx },
      component: AWeekOfAppointments,
      text: 'Overlapping events share the column. All-day events get their own row.'
    },
    {
      title: 'Move and create',
      code: { rust: moveAndCreateRust, tsx: moveAndCreateTsx },
      component: MoveAndCreate,
      text: 'Keep the events in state, so a moved or created event stays.'
    },
    {
      title: 'Work hours and days',
      code: { rust: workHoursAndDaysRust, tsx: workHoursAndDaysTsx },
      component: WorkHoursAndDays,
      text: 'Hours and days outside work are shaded. Slots can be an hour.'
    },
    {
      title: 'Custom event content',
      code: { rust: customEventContentRust, tsx: customEventContentTsx },
      component: CustomEventContent,
      text: 'renderEvent replaces what a block shows. The name for screen readers stays.'
    }
  ],
  instead: [
    { name: 'DayView', text: 'One day with a column per professional or room.' },
    { name: 'MonthView', text: 'A whole month.' },
    { name: 'Agenda', text: 'A list, for a phone.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters the grid. The events are one tab stop.' },
    { keys: ['Up', 'Down'], text: 'Moves between the events of a day or column.' },
    { keys: ['Left', 'Right'], text: 'Moves to the nearest event in the next column that has events.' },
    { keys: ['Enter', 'Space'], text: 'Opens the focused event.' },
    { keys: ['Alt+Up', 'Alt+Down'], text: 'Moves the event by one slot.' },
    { keys: ['Alt+Left', 'Alt+Right'], text: 'Moves the event to the previous or next column.' },
    { keys: ['Shift+Alt+Up', 'Shift+Alt+Down'], text: 'Changes the end of the event by one slot.' },
    { keys: ['Esc'], text: 'Cancels a drag.' }
  ],
  mouse: [
    { gesture: ['Drag'], target: 'an event', text: 'Moves it to another time or day. On touch, press and hold first. None of these work with readOnly.' },
    { gesture: ['Drag'], target: 'its bottom edge', text: 'Changes when it ends.' },
    { gesture: ['Drag'], target: 'over empty time', text: 'Asks to create an event with onCreate.' },
    { gesture: ['Click'], target: 'empty time', text: 'Runs onSlotClick with that time.' }
  ],
  playground,
  summary: 'A time grid with one column per day.'
}

export default page
