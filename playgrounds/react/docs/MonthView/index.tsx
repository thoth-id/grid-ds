import { apiPart } from '../../src/page'
import EventsInAMonth from '../../../examples/month_view/events_in_a_month'
import eventsInAMonthRust from '../../../examples/month_view/events_in_a_month.rs?raw'
import eventsInAMonthTsx from '../../../examples/month_view/events_in_a_month.tsx?raw'
import OpenADayOrAnEvent from '../../../examples/month_view/open_a_day_or_an_event'
import openADayOrAnEventRust from '../../../examples/month_view/open_a_day_or_an_event.rs?raw'
import openADayOrAnEventTsx from '../../../examples/month_view/open_a_day_or_an_event.tsx?raw'
import { playground } from './playground'
import WeekStartAndEventLimit from '../../../examples/month_view/week_start_and_event_limit'
import weekStartAndEventLimitRust from '../../../examples/month_view/week_start_and_event_limit.rs?raw'
import weekStartAndEventLimitTsx from '../../../examples/month_view/week_start_and_event_limit.tsx?raw'
import type { PageDoc } from '../../src/page'
import { EVENT_ROWS } from '../scheduleRows'
import type { MonthViewProps, ScheduleEvent } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<MonthViewProps>('MonthView', [
      { name: 'events', text: 'Timed events show their start. Multi-day events show on every day.', types: ['ScheduleEvent[]'] },
      { def: 'today', name: 'date', text: 'Any day of the month shown.', types: ['ScheduleDate'] },
      { def: 'the clock', name: 'now', text: 'The day that counts as today.', types: ['ScheduleDate'] },
      { def: '3', name: 'maxEvents', text: 'Events per day before "+N more".', types: ['number'] },
      { def: '0', name: 'weekStart', text: 'First column, 0 is Sunday.', types: ['0 to 6'] },
      { name: 'onDayClick', text: 'Click on a day number, with its ISO date.', types: ['(date: string) => void'] },
      { name: 'onSelect', text: 'Click on an event, in the cell or in the popover.', types: ['(event) => void'] },
      { name: 'label', text: 'Accessible name of the grid.', types: ['string'] },
      { def: 'GridProvider', name: 'locale', text: 'Language of weekdays and times.', types: ['string'] },
      { name: 'className', text: 'Extra class on the grid.', types: ['string'] }
    ]),
    apiPart<ScheduleEvent>('ScheduleEvent', EVENT_ROWS)
  ],
  donts: ['Raise maxEvents to show everything. Use WeekView or Agenda for busy days.', 'Make it the only view on a phone. The days are too small to read.'],
  dos: ['Send onDayClick to a DayView of that day.'],
  examples: [
    {
      title: 'Events in a month',
      code: { rust: eventsInAMonthRust, tsx: eventsInAMonthTsx },
      component: EventsInAMonth,
      text: 'A day with more than three events shows "+N more", which opens the whole day.'
    },
    {
      title: 'Open a day or an event',
      code: { rust: openADayOrAnEventRust, tsx: openADayOrAnEventTsx },
      component: OpenADayOrAnEvent,
      text: 'The day number and the event report different clicks.'
    },
    {
      title: 'Week start and event limit',
      code: { rust: weekStartAndEventLimitRust, tsx: weekStartAndEventLimitTsx },
      component: WeekStartAndEventLimit,
      text: 'Weeks start on Monday and each day lists two events.'
    }
  ],
  instead: [
    { name: 'WeekView', text: 'Hours of each day.' },
    { name: 'Agenda', text: 'A list, for a phone.' },
    { name: 'Calendar', text: 'Picking a date.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Reaches the day numbers as one stop, then the events and "+N more" of that day.' },
    { keys: ['Left', 'Right'], text: 'Moves to the previous or next day.' },
    { keys: ['Up', 'Down'], text: 'Moves to the same day of the previous or next week.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused day, event or "+N more".' },
    { keys: ['Esc'], text: 'Closes the popover of a day.' }
  ],
  playground,
  summary: 'A month of days as cells that share borders, each with its events.'
}

export default page
