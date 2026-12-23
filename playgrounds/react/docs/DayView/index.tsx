import { apiPart } from '../../src/page'
import HoursAndSlots from '../../../examples/day_view/hours_and_slots'
import hoursAndSlotsRust from '../../../examples/day_view/hours_and_slots.rs?raw'
import hoursAndSlotsTsx from '../../../examples/day_view/hours_and_slots.tsx?raw'
import MoveAndCreate from '../../../examples/day_view/move_and_create'
import moveAndCreateRust from '../../../examples/day_view/move_and_create.rs?raw'
import moveAndCreateTsx from '../../../examples/day_view/move_and_create.tsx?raw'
import { playground } from './playground'
import Professionals from '../../../examples/day_view/professionals'
import professionalsRust from '../../../examples/day_view/professionals.rs?raw'
import professionalsTsx from '../../../examples/day_view/professionals.tsx?raw'
import type { PageDoc } from '../../src/page'
import { CHANGE_ROWS, EVENT_ROWS, GRID_ROWS } from '../scheduleRows'
import type { DayViewProps, ScheduleChange, ScheduleEvent, ScheduleResource } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<DayViewProps>('DayView', [
      ...GRID_ROWS,
      { name: 'resources', text: 'One column per resource. Without it, one column.', types: ['ScheduleResource[]'] }
    ]),
    apiPart<ScheduleEvent>('ScheduleEvent', EVENT_ROWS),
    apiPart<ScheduleResource>('ScheduleResource', [
      { name: 'id', required: true, text: 'Matched with resourceId of an event.', types: ['RowId'] },
      { name: 'name', required: true, text: 'Header of the column, or detail of a row.', types: ['string'] },
      { name: 'sub', text: 'Second line in DayView, such as a specialty.', types: ['string'] }
    ]),
    apiPart<ScheduleChange>(
      'ScheduleChange',
      CHANGE_ROWS,
      'What onEventChange receives.'
    )
  ],
  donts: ['Put more than about five resources in one view on a phone.', 'Use colour for anything but the state of an event.'],
  dos: ['Use sub to tell resources apart, such as a specialty.', 'Offer a form or menu to create events too. Dragging to create is pointer only.'],
  examples: [
    {
      title: 'Professionals',
      code: { rust: professionalsRust, tsx: professionalsTsx },
      component: Professionals,
      text: 'One column per resource. Each event shows in the column of its resourceId.'
    },
    {
      title: 'Move and create',
      code: { rust: moveAndCreateRust, tsx: moveAndCreateTsx },
      component: MoveAndCreate,
      text: 'Keep the events in state, so a moved or created event stays.'
    },
    {
      title: 'Hours and slots',
      code: { rust: hoursAndSlotsRust, tsx: hoursAndSlotsTsx },
      component: HoursAndSlots,
      text: 'Fifteen minute slots, shaded hours outside work and no dragging.'
    }
  ],
  instead: [
    { name: 'WeekView', text: 'Seven days side by side.' },
    { name: 'Agenda', text: 'A list, for a phone.' },
    { name: 'Timeline', text: 'What happened, in order.' }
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
    { gesture: ['Drag'], target: 'an event', text: 'Moves it to another time or column. On touch, press and hold first. None of these work with readOnly.' },
    { gesture: ['Drag'], target: 'its bottom edge', text: 'Changes when it ends.' },
    { gesture: ['Drag'], target: 'over empty time', text: 'Asks to create an event with onCreate.' },
    { gesture: ['Click'], target: 'empty time', text: 'Runs onSlotClick with that time.' }
  ],
  playground,
  summary: 'The time grid of one day, with one column per professional, room or chair.'
}

export default page
