import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import AValue from '../../../examples/input_slider/a_value'
import aValueRust from '../../../examples/input_slider/a_value.rs?raw'
import aValueTsx from '../../../examples/input_slider/a_value.tsx?raw'
import ARangeWithAFormat from '../../../examples/input_slider/a_range_with_a_format'
import aRangeWithAFormatRust from '../../../examples/input_slider/a_range_with_a_format.rs?raw'
import aRangeWithAFormatTsx from '../../../examples/input_slider/a_range_with_a_format.tsx?raw'
import WithoutTheNumber from '../../../examples/input_slider/without_the_number'
import withoutTheNumberRust from '../../../examples/input_slider/without_the_number.rs?raw'
import withoutTheNumberTsx from '../../../examples/input_slider/without_the_number.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_slider/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_slider/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_slider/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputSliderProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputSliderProps>(
      'Input.Slider',
      withFieldRows([
        { def: 'min', name: 'defaultValue', text: 'First value, when the field keeps its own state.', types: ['number'] },
        { name: 'error', text: 'Replaces the hint with danger text and sets aria-invalid.', types: ['ReactNode'] },
        {
          name: 'format',
          text: 'Changes how the value is shown and read out.',
          types: ['(value: number) => ReactNode']
        },
        { def: '100', name: 'max', text: 'Highest value. Also a Form rule.', types: ['number'] },
        { def: '0', name: 'min', text: 'Lowest value. Also a Form rule.', types: ['number'] },
        { name: 'onValueChange', text: 'Runs while the thumb moves.', types: ['(value: number) => void'] },
        { def: 'true', name: 'showValue', text: 'Shows the value above the track, on the right.', types: ['boolean'] },
        { def: '1', name: 'step', text: 'How much one arrow key press moves the value.', types: ['number'] },
        { name: 'value', text: 'Controls the value.', types: ['number'] }
      ], ['autoComplete', 'error', 'placeholder', 'required', 'size']),
      'Also exported as InputSlider. ref points to the range input and name submits its value.'
    )
  ],
  donts: ['Use it for exact numbers; use Input.Number.'],
  dos: ['Use it where an approximate value is fine.', 'Name it with label, or aria-label when the label is hidden.'],
  examples: [
    {
      title: 'A value',
      code: { rust: aValueRust, tsx: aValueTsx },
      component: AValue,
      text: 'The label and the number sit above the track.'
    },
    {
      title: 'A range with a format',
      code: { rust: aRangeWithAFormatRust, tsx: aRangeWithAFormatTsx },
      component: ARangeWithAFormat,
      text: 'min, max and step set the range, and format writes the number.'
    },
    {
      title: 'Without the number',
      code: { rust: withoutTheNumberRust, tsx: withoutTheNumberTsx },
      component: WithoutTheNumber,
      text: 'For a value that is felt more than read.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked slider ignores drags, clicks and keys, but keeps focus.'
    }
  ],
  instead: [
    { name: 'InputNumber', text: 'An exact number.' },
    { name: 'Progress', text: 'A value the person only reads.' },
    { name: 'SegmentedControl', text: 'A few named steps.' }
  ],
  keyboard: [
    { keys: ['Left', 'Down'], text: 'Lowers the value by one step.' },
    { keys: ['Right', 'Up'], text: 'Raises the value by one step.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves by a larger step.' },
    { keys: ['Home', 'End'], text: 'Goes to the lowest or highest value.' }
  ],
  playground,
  summary: 'A square thumb on a filled track, for an approximate value.'
}

export default page
