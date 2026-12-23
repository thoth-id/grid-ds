import { apiPart } from '../../src/page'
import GainAndPan from '../../../examples/knob/gain_and_pan'
import gainAndPanRust from '../../../examples/knob/gain_and_pan.rs?raw'
import gainAndPanTsx from '../../../examples/knob/gain_and_pan.tsx?raw'
import InlineInARow from '../../../examples/knob/inline_in_a_row'
import inlineInARowRust from '../../../examples/knob/inline_in_a_row.rs?raw'
import inlineInARowTsx from '../../../examples/knob/inline_in_a_row.tsx?raw'
import { playground } from './playground'
import Sizes from '../../../examples/knob/sizes'
import sizesRust from '../../../examples/knob/sizes.rs?raw'
import sizesTsx from '../../../examples/knob/sizes.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { KnobProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<KnobProps>('Knob', [
      { name: 'value', text: 'Current value, controlled.', types: ['number'] },
      {
        def: 'min, or 0 when bipolar',
        name: 'defaultValue',
        text: 'First value and the value a double click returns to.',
        types: ['number']
      },
      { name: 'onValueChange', text: 'Gets the new value.', types: ['(value: number) => void'] },
      { name: 'label', text: 'Text under the knob. It also names it.', types: ['string'] },
      { name: 'aria-label', text: 'Names the knob, in place of label.', types: ['string'] },
      { def: '0', name: 'min', text: 'Lowest value.', types: ['number'] },
      { def: '100', name: 'max', text: 'Highest value.', types: ['number'] },
      { def: '1', name: 'step', text: 'Size of one step.', types: ['number'] },
      {
        def: 'false',
        name: 'bipolar',
        text: 'Fills from the centre. Needs min below 0 and max above 0.',
        types: ['boolean']
      },
      {
        name: 'format',
        text: 'Writes the value. A string is also read aloud.',
        types: ['(value: number) => ReactNode']
      },
      { def: 'true', name: 'showValue', text: 'Shows the value.', types: ['boolean'] },
      { def: '\'md\'', name: 'size', text: 'Size of the dial.', types: ['\'sm\'', '\'md\'', '\'lg\''] },
      {
        def: '\'stack\'',
        name: 'layout',
        text: 'Text under the dial, or beside it.',
        types: ['\'stack\'', '\'inline\'']
      },
      { def: 'false', name: 'disabled', text: 'Turns the knob off.', types: ['boolean'] },
      { name: 'id', text: 'Id of the slider element.', types: ['string'] },
      { name: 'className', text: 'Extra class on the knob.', types: ['string'] }
    ])
  ],
  donts: ['Use it when people need to type an exact value.', 'Show a knob with no name.'],
  dos: ['Use it for settings tweaked by feel, such as gain and pan.', 'Format the value with its unit.'],
  examples: [
    {
      title: 'Gain and pan',
      code: { rust: gainAndPanRust, tsx: gainAndPanTsx },
      component: GainAndPan,
      text: 'bipolar fills the arc from the centre. format writes the value.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'sm, md and lg.'
    },
    {
      title: 'Inline in a row',
      code: { rust: inlineInARowRust, tsx: inlineInARowTsx },
      component: InlineInARow,
      text: 'layout inline puts the value beside the dial. Name the knob when it has no label.'
    }
  ],
  instead: [
    { name: 'Fader', text: 'A volume, with a scale in dB.' },
    { name: 'InputSlider', text: 'A value that is not audio, on a straight track.' },
    { name: 'InputNumber', text: 'An exact value that is typed.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the knob.' },
    { keys: ['Up', 'Right'], text: 'Raises the value by one step.' },
    { keys: ['Down', 'Left'], text: 'Lowers the value by one step.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves ten steps.' },
    { keys: ['Home', 'End'], text: 'Goes to the lowest or highest value.' }
  ],
  mouse: [
    { gesture: ['Drag'], text: 'Up raises and down lowers.' },
    { gesture: ['Shift+Drag'], text: 'Moves ten times slower, for fine control.' },
    { gesture: ['Scroll up', 'Scroll down'], text: 'While focused, raises or lowers by five steps.' },
    { gesture: ['Shift+Scroll'], text: 'Moves by one step instead of five.' },
    { gesture: ['Double click'], text: 'Returns to the default value.' }
  ],
  playground,
  summary: 'A rotary control for gain, pan and other settings set by feel.'
}

export default page
