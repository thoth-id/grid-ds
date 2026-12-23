import { apiPart } from '../../src/page'
import PickADay from '../../../examples/calendar/pick_a_day'
import pickADayRust from '../../../examples/calendar/pick_a_day.rs?raw'
import pickADayTsx from '../../../examples/calendar/pick_a_day.tsx?raw'
import Limits from '../../../examples/calendar/limits'
import limitsRust from '../../../examples/calendar/limits.rs?raw'
import limitsTsx from '../../../examples/calendar/limits.tsx?raw'
import LocaleAndWeekStart from '../../../examples/calendar/locale_and_week_start'
import localeAndWeekStartRust from '../../../examples/calendar/locale_and_week_start.rs?raw'
import localeAndWeekStartTsx from '../../../examples/calendar/locale_and_week_start.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { CalendarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CalendarProps>(
      'Calendar',
      [
        { name: 'className', text: 'Goes to the outer box.', types: ['string'] },
        { name: 'defaultValue', text: 'First day, as YYYY-MM-DD, when the calendar keeps its own state.', types: ['string'] },
        { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
        { name: 'max', text: 'Last day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'min', text: 'First day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'onValueChange', text: 'Runs with the day picked.', types: ['(value: string) => void'] },
        { name: 'value', text: 'Controls the day, as YYYY-MM-DD.', types: ['string'] },
        { def: '0', name: 'weekStart', text: 'First column: 0 is Sunday, 1 is Monday.', types: ['CalendarWeekStart'] }
      ]
    )
  ],
  donts: ['Use it inside a form field; use InputDate.'],
  dos: ['Use it on booking and scheduling screens.'],
  examples: [
    {
      title: 'Pick a day',
      code: { rust: pickADayRust, tsx: pickADayTsx },
      component: PickADay,
      text: 'The value is a day with no time.'
    },
    {
      title: 'Limits',
      code: { rust: limitsRust, tsx: limitsTsx },
      component: Limits,
      text: 'Days outside min and max cannot be picked.'
    },
    {
      title: 'Locale and week start',
      code: { rust: localeAndWeekStartRust, tsx: localeAndWeekStartTsx },
      component: LocaleAndWeekStart,
      text: 'The locale sets the names of months and weekdays.'
    }
  ],
  instead: [
    { name: 'InputDate', text: 'A date inside a form.' },
    { name: 'InputDateRange', text: 'A period, with presets.' },
    { name: 'MonthView', text: 'A month of events.' }
  ],
  keyboard: [
    { keys: ['Left', 'Right', 'Up', 'Down'], text: 'Moves a day or a week.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves a month.' },
    { keys: ['Home', 'End'], text: 'Goes to the start or end of the week.' },
    { keys: ['Enter', 'Space'], text: 'Picks the day.' }
  ],
  playground,
  summary: 'A month grid that is always visible.'
}

export default page
