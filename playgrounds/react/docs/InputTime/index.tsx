import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import PickATime from '../../../examples/input_time/pick_a_time'
import pickATimeRust from '../../../examples/input_time/pick_a_time.rs?raw'
import pickATimeTsx from '../../../examples/input_time/pick_a_time.tsx?raw'
import StepAndLimits from '../../../examples/input_time/step_and_limits'
import stepAndLimitsRust from '../../../examples/input_time/step_and_limits.rs?raw'
import stepAndLimitsTsx from '../../../examples/input_time/step_and_limits.tsx?raw'
import ControlledValue from '../../../examples/input_time/controlled_value'
import controlledValueRust from '../../../examples/input_time/controlled_value.rs?raw'
import controlledValueTsx from '../../../examples/input_time/controlled_value.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_time/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_time/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_time/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputTimeProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputTimeProps>(
      'Input.Time',
      withFieldRows([
        { def: 'false', name: 'defaultOpen', text: 'Opens the panel at first render.', types: ['boolean'] },
        { def: 'null', name: 'defaultValue', text: 'First time, as HH:mm.', types: ['string | null'] },
        { name: 'hourLabel', text: 'Head of the hour column. Defaults to the GridProvider text.', types: ['string'] },
        { name: 'max', text: 'Latest time, as HH:mm. Later options are disabled.', types: ['string'] },
        { name: 'min', text: 'Earliest time, as HH:mm. Earlier options are disabled.', types: ['string'] },
        { name: 'minuteLabel', text: 'Head of the minute column.', types: ['string'] },
        { name: 'onClose', text: 'Runs when the user asks to close the panel.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the panel.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Runs with the time, or null when cleared.', types: ['(value: string | null) => void'] },
        { name: 'open', text: 'Controls the panel, with onOpen and onClose.', types: ['boolean'] },
        { name: 'prefix', text: 'Text or a node joined to the left of the box.', types: ['ReactNode'] },
        { def: '15', name: 'step', text: 'Minutes between the options of the minute column.', types: ['number'] },
        { name: 'suffix', text: 'Text or a node joined to the right of the box.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the time, as HH:mm. null is empty.', types: ['string | null'] }
      ], ['autoComplete']),
      'Also exported as InputTime. ref points to the trigger button. name submits HH:mm through a hidden input.'
    )
  ],
  donts: ['Use it for durations; use InputNumber with a suffix.'],
  dos: ['Use a step that matches what the product accepts.'],
  examples: [
    {
      title: 'Pick a time',
      code: { rust: pickATimeRust, tsx: pickATimeTsx },
      component: PickATime,
      text: 'The value is an hour and a minute, with no date.'
    },
    {
      title: 'Step and limits',
      code: { rust: stepAndLimitsRust, tsx: stepAndLimitsTsx },
      component: StepAndLimits,
      text: 'Offer only the minutes and hours the product accepts.'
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
    { name: 'InputDate', text: 'A day.' },
    { name: 'InputDateRange', text: 'A period of days.' },
    { name: 'InputNumber', text: 'A duration.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space', 'Down'], text: 'On the field: opens the panel.' },
    { keys: ['Delete', 'Backspace'], text: 'On the field: clears the time.' },
    { keys: ['Up', 'Down'], text: 'In a column: moves to the previous or next time.' },
    { keys: ['Tab'], text: 'Moves through every time of the hour column, then of the minute column.' },
    { keys: ['Enter', 'Space'], text: 'Picks. An hour keeps the panel open, a minute closes it.' },
    { keys: ['Esc'], text: 'Closes the panel.' }
  ],
  playground,
  summary: 'A 24-hour time field that opens two columns, hours and minutes.'
}

export default page
