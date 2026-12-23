import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import ControlledValue from '../../../examples/input_date/controlled_value'
import controlledValueRust from '../../../examples/input_date/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_date/controlled_value.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_date/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_date/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_date/error_locked_and_disabled.tsx?raw'
import Limits from '../../../examples/input_date/limits'
import limitsRust from '../../../examples/input_date/limits.rs?raw'
import limitsTsx from '../../../examples/input_date/limits.tsx?raw'
import LocaleAndWeekStart from '../../../examples/input_date/locale_and_week_start'
import localeAndWeekStartRust from '../../../examples/input_date/locale_and_week_start.rs?raw'
import localeAndWeekStartTsx from '../../../examples/input_date/locale_and_week_start.tsx?raw'
import PickADate from '../../../examples/input_date/pick_a_date'
import pickADateRust from '../../../examples/input_date/pick_a_date.rs?raw'
import pickADateTsx from '../../../examples/input_date/pick_a_date.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputDateProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputDateProps>(
      'Input.Date',
      withFieldRows([
        { def: 'false', name: 'defaultOpen', text: 'Opens the calendar at first render.', types: ['boolean'] },
        { def: 'null', name: 'defaultValue', text: 'First date, when the field keeps its own state.', types: ['string | null'] },
        { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
        { name: 'max', text: 'Last day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'min', text: 'First day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'onClose', text: 'Runs when the user asks to close the calendar.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the calendar.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with the date, or null when cleared.', types: ['(value: string | null) => void'] },
        { name: 'open', text: 'Controls the calendar, with onOpen and onClose.', types: ['boolean'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the date, as YYYY-MM-DD. null is empty.', types: ['string | null'] },
        { def: '0', name: 'weekStart', text: 'First column: 0 is Sunday, 1 is Monday.', types: ['CalendarWeekStart'] }
      ], ['autoComplete']),
      'ref points to the trigger button. name submits the ISO date through a hidden input.'
    )
  ],
  donts: ['Use it for birth dates far in the past.'],
  dos: ['Set the locale from the language of the product.'],
  examples: [
    {
      title: 'Pick a date',
      code: { rust: pickADateRust, tsx: pickADateTsx },
      component: PickADate,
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
      text: 'The locale sets the date format and the names of months and weekdays.'
    },
    {
      title: 'Controlled value',
      code: { rust: controlledValueRust, tsx: controlledValueTsx },
      component: ControlledValue,
      text: 'The app keeps the value and can show it elsewhere.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked field never opens. A disabled one is not submitted.'
    }
  ],
  instead: [
    { name: 'InputDateRange', text: 'A period, with presets.' },
    { name: 'Calendar', text: 'A month that is always visible.' },
    { name: 'InputTime', text: 'A time of day.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space', 'Down'], text: 'On the field: opens the calendar.' },
    { keys: ['Delete', 'Backspace'], text: 'On the field: clears the date.' },
    { keys: ['Left', 'Right', 'Up', 'Down'], text: 'Moves a day or a week.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves a month.' },
    { keys: ['Home', 'End'], text: 'Goes to the start or end of the week.' },
    { keys: ['Enter', 'Space'], text: 'Picks the day.' },
    { keys: ['Esc'], text: 'Closes the calendar.' }
  ],
  playground,
  summary: 'A date field that opens a month grid.'
}

export default page
