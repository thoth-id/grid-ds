import { apiPart } from '../../src/page'
import ARangeInPages from '../../../examples/agenda/a_range_in_pages'
import aRangeInPagesRust from '../../../examples/agenda/a_range_in_pages.rs?raw'
import aRangeInPagesTsx from '../../../examples/agenda/a_range_in_pages.tsx?raw'
import EventsByDay from '../../../examples/agenda/events_by_day'
import eventsByDayRust from '../../../examples/agenda/events_by_day.rs?raw'
import eventsByDayTsx from '../../../examples/agenda/events_by_day.tsx?raw'
import { playground } from './playground'
import SelectAnEvent from '../../../examples/agenda/select_an_event'
import selectAnEventRust from '../../../examples/agenda/select_an_event.rs?raw'
import selectAnEventTsx from '../../../examples/agenda/select_an_event.tsx?raw'
import type { PageDoc } from '../../src/page'
import { EVENT_ROWS } from '../scheduleRows'
import type { AgendaProps, ScheduleEvent, ScheduleResource } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<AgendaProps>('Agenda', [
      { name: 'events', text: 'What the list shows, grouped by day.', types: ['ScheduleEvent[]'] },
      { name: 'date', text: 'Only lists events from this day on.', types: ['ScheduleDate'] },
      { name: 'days', text: 'With date, only lists this many days.', types: ['number'] },
      { def: '8', name: 'pageSize', text: 'Events shown first and added by each Load more.', types: ['number'] },
      { name: 'resources', text: 'Names for resourceId, shown under the title.', types: ['ScheduleResource[]'] },
      { def: 'the clock', name: 'now', text: 'The time that marks today.', types: ['ScheduleDate'] },
      { name: 'onSelect', text: 'Turns the rows into buttons.', types: ['(event) => void'] },
      { name: 'onLoadMore', text: 'Runs on Load more, to load more from a server.', types: ['() => void'] },
      { def: "'Agenda'", name: 'label', text: 'Accessible name of the list.', types: ['string'] },
      { def: 'GridProvider', name: 'locale', text: 'Language of dates and times.', types: ['string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<ScheduleEvent>('ScheduleEvent', EVENT_ROWS),
    apiPart<ScheduleResource>('ScheduleResource', [
      { name: 'id', required: true, text: 'Matched with resourceId of an event.', types: ['RowId'] },
      { name: 'name', required: true, text: 'Header of the column, or detail of a row.', types: ['string'] },
      { name: 'sub', text: 'Second line in DayView, such as a specialty.', types: ['string'] }
    ])
  ],
  donts: ['Hide the status. It is the reason for the badge.'],
  dos: ['Use it as the phone version of WeekView.', 'Give the status a word when neutral, warning or danger is not enough.'],
  examples: [
    {
      title: 'Events by day',
      code: { rust: eventsByDayRust, tsx: eventsByDayTsx },
      component: EventsByDay,
      text: 'Each row has the time, title, place and a badge with the state. Days without events are skipped.'
    },
    {
      title: 'Select an event',
      code: { rust: selectAnEventRust, tsx: selectAnEventTsx },
      component: SelectAnEvent,
      text: 'With onSelect every row is a button.'
    },
    {
      title: 'A range in pages',
      code: { rust: aRangeInPagesRust, tsx: aRangeInPagesTsx },
      component: ARangeInPages,
      text: 'date and days limit the range. pageSize sets how many show before Load more.'
    }
  ],
  instead: [
    { name: 'WeekView', text: 'Times as blocks on a grid.' },
    { name: 'MonthView', text: 'A whole month.' },
    { name: 'Timeline', text: 'What already happened.' },
    { name: 'List', text: 'Rows that are not dated events.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next row, when rows are buttons, and to Load more.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused row or Load more.' }
  ],
  playground,
  summary: 'A list of events grouped by day.'
}

export default page
