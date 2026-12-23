import { apiPart } from '../../src/page'
import AgendaPages from '../../../examples/schedule_toolbar/agenda_pages'
import agendaPagesRust from '../../../examples/schedule_toolbar/agenda_pages.rs?raw'
import agendaPagesTsx from '../../../examples/schedule_toolbar/agenda_pages.tsx?raw'
import DrivesTheView from '../../../examples/schedule_toolbar/drives_the_view'
import drivesTheViewRust from '../../../examples/schedule_toolbar/drives_the_view.rs?raw'
import drivesTheViewTsx from '../../../examples/schedule_toolbar/drives_the_view.tsx?raw'
import OnlyTheViewsYouOffer from '../../../examples/schedule_toolbar/only_the_views_you_offer'
import onlyTheViewsYouOfferRust from '../../../examples/schedule_toolbar/only_the_views_you_offer.rs?raw'
import onlyTheViewsYouOfferTsx from '../../../examples/schedule_toolbar/only_the_views_you_offer.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ScheduleToolbarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ScheduleToolbarProps>('ScheduleToolbar', [
      { def: "'week'", name: 'view', text: 'The view shown. Keep it in your state.', types: ["'day'", "'week'", "'month'", "'agenda'"] },
      { def: 'all four', name: 'views', text: 'The views in the switch.', types: ['ScheduleViewName[]'] },
      { def: 'today', name: 'date', text: 'Any day in the range shown. For agenda, its first day.', types: ['ScheduleDate'] },
      { name: 'onDateChange', text: 'Today, previous and next, with an ISO date.', types: ['(date: string) => void'] },
      { name: 'onViewChange', text: 'The switch was used.', types: ['(view) => void'] },
      { def: 'the clock', name: 'now', text: 'What Today goes to.', types: ['ScheduleDate'] },
      { def: '0', name: 'weekStart', text: 'First day of the week title.', types: ['0 to 6'] },
      { def: '14', name: 'agendaDays', text: 'Days of an agenda page, for its title and previous and next.', types: ['number'] },
      { def: 'GridProvider', name: 'locale', text: 'Language of the title.', types: ['string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ])
  ],
  donts: ['Offer Month as the only view on a phone. The days are too small to read.'],
  dos: ['Pass the same date to the view and to the toolbar.'],
  examples: [
    {
      title: 'Drives the view',
      code: { rust: drivesTheViewRust, tsx: drivesTheViewTsx },
      component: DrivesTheView,
      text: 'The toolbar holds no state: keep view and date, and render the view that matches.'
    },
    {
      title: 'Only the views you offer',
      code: { rust: onlyTheViewsYouOfferRust, tsx: onlyTheViewsYouOfferTsx },
      component: OnlyTheViewsYouOffer,
      text: 'views limits the switch.'
    },
    {
      title: 'Agenda pages',
      code: { rust: agendaPagesRust, tsx: agendaPagesTsx },
      component: AgendaPages,
      text: 'Previous and next move by agendaDays, which matches the days of the Agenda.'
    }
  ],
  instead: [
    { name: 'SegmentedControl', text: 'Only the switch between views.' },
    { name: 'Toolbar', text: 'A row of actions.' },
    { name: 'Pagination', text: 'Pages of records.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to Today, previous, next and the view switch.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' },
    { keys: ['Left', 'Right', 'Up', 'Down'], text: 'Chooses the previous or next view.' },
    { keys: ['Home', 'End'], text: 'Chooses the first or last view.' }
  ],
  playground,
  summary: 'Today, previous and next, the title of the range and a switch between views.'
}

export default page
