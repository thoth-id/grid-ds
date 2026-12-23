import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import PickAPeriod from '../../../examples/input_date_range/pick_a_period'
import pickAPeriodRust from '../../../examples/input_date_range/pick_a_period.rs?raw'
import pickAPeriodTsx from '../../../examples/input_date_range/pick_a_period.tsx?raw'
import YourOwnPresets from '../../../examples/input_date_range/your_own_presets'
import yourOwnPresetsRust from '../../../examples/input_date_range/your_own_presets.rs?raw'
import yourOwnPresetsTsx from '../../../examples/input_date_range/your_own_presets.tsx?raw'
import Limits from '../../../examples/input_date_range/limits'
import limitsRust from '../../../examples/input_date_range/limits.rs?raw'
import limitsTsx from '../../../examples/input_date_range/limits.tsx?raw'
import ControlledValue from '../../../examples/input_date_range/controlled_value'
import controlledValueRust from '../../../examples/input_date_range/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_date_range/controlled_value.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_date_range/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_date_range/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_date_range/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { DateRange, DateRangePreset, InputDateRangeProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputDateRangeProps>(
      'Input.DateRange',
      withFieldRows([
        { def: 'false', name: 'defaultOpen', text: 'Opens the calendars at first render.', types: ['boolean'] },
        { def: 'null', name: 'defaultValue', text: 'First period, when the field keeps its own state.', types: ['DateRange | null'] },
        { name: 'locale', text: 'BCP 47 tag. Defaults to the GridProvider locale.', types: ['string'] },
        { name: 'max', text: 'Last day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'min', text: 'First day that can be picked, as YYYY-MM-DD.', types: ['string'] },
        { name: 'onClose', text: 'Runs when the user asks to close the calendars.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the calendars.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with the period, or null when cleared.', types: ['(value: DateRange | null) => void'] },
        { name: 'open', text: 'Controls the calendars, with onOpen and onClose.', types: ['boolean'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        { name: 'presets', text: 'Ranges beside the calendars. Defaults to Today, Last 7 days, Last 30 days, This month and Last month. false hides them.', types: ['DateRangePreset[]', 'false'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the period. null is empty.', types: ['DateRange | null'] },
        { def: '0', name: 'weekStart', text: 'First column: 0 is Sunday, 1 is Monday.', types: ['CalendarWeekStart'] }
      ], ['autoComplete']),
      'Also exported as InputDateRange. ref points to the trigger button. name submits name.start and name.end through hidden inputs.'
    ),
    apiPart<DateRangePreset>(
      'DateRangePreset',
      [
        { name: 'label', text: 'Text of the preset.', types: ['string'] },
        { name: 'value', text: 'The period, or a function that returns it.', types: ['DateRange', '() => DateRange'] }
      ],
      'An item of presets.'
    ),
    apiPart<DateRange>(
      'DateRange',
      [
        { name: 'end', text: 'Last day, as YYYY-MM-DD.', types: ['string'] },
        { name: 'start', text: 'First day, as YYYY-MM-DD.', types: ['string'] }
      ],
      'The value of the field.'
    )
  ],
  donts: ['Use it for a single date; use InputDate.'],
  dos: ['Offer presets that match how the product reports.'],
  examples: [
    {
      title: 'Pick a period',
      code: { rust: pickAPeriodRust, tsx: pickAPeriodTsx },
      component: PickAPeriod,
      text: 'The first click sets one end and the second the other.'
    },
    {
      title: 'Your own presets',
      code: { rust: yourOwnPresetsRust, tsx: yourOwnPresetsTsx },
      component: YourOwnPresets,
      text: 'Offer the periods the product reports, or hide the column.'
    },
    {
      title: 'Limits',
      code: { rust: limitsRust, tsx: limitsTsx },
      component: Limits,
      text: 'Days outside min and max cannot be picked.'
    },
    {
      title: 'Controlled value',
      code: { rust: controlledValueRust, tsx: controlledValueTsx },
      component: ControlledValue,
      text: 'The app keeps the period and can show it elsewhere.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked field never opens. A disabled one is not submitted.'
    }
  ],
  instead: [
    { name: 'InputDate', text: 'A single day.' },
    { name: 'Calendar', text: 'A month that is always visible.' },
    { name: 'InputTime', text: 'A time of day.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space', 'Down'], text: 'On the field: opens the calendars.' },
    { keys: ['Delete', 'Backspace'], text: 'On the field: clears the period.' },
    { keys: ['Left', 'Right', 'Up', 'Down'], text: 'Moves a day or a week.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves a month.' },
    { keys: ['Home', 'End'], text: 'Goes to the start or end of the week.' },
    { keys: ['Enter', 'Space'], text: 'Picks the first day, then the second.' },
    { keys: ['Esc'], text: 'Closes the calendars.' }
  ],
  playground,
  summary: 'A field for a start and an end day, with two months and a column of presets.'
}

export default page
