import { apiPart } from '../../src/page'
import PanAndReverbSend from '../../../examples/xy_pad/pan_and_reverb_send'
import panAndReverbSendRust from '../../../examples/xy_pad/pan_and_reverb_send.rs?raw'
import panAndReverbSendTsx from '../../../examples/xy_pad/pan_and_reverb_send.tsx?raw'
import { playground } from './playground'
import YourOwnAxes from '../../../examples/xy_pad/your_own_axes'
import yourOwnAxesRust from '../../../examples/xy_pad/your_own_axes.rs?raw'
import yourOwnAxesTsx from '../../../examples/xy_pad/your_own_axes.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { XYPadProps, XYValue } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<XYPadProps>('XYPad', [
      { name: 'value', text: 'Current point, controlled.', types: ['XYValue'] },
      {
        def: '0 (kept inside the x range), yMin',
        name: 'defaultValue',
        text: 'First point, and where a reset goes.',
        types: ['XYValue']
      },
      { name: 'onValueChange', text: 'Gets the new point.', types: ['(value: XYValue) => void'] },
      { def: '-100', name: 'xMin', text: 'Left end.', types: ['number'] },
      { def: '100', name: 'xMax', text: 'Right end.', types: ['number'] },
      { def: '0', name: 'yMin', text: 'Bottom end.', types: ['number'] },
      { def: '100', name: 'yMax', text: 'Top end.', types: ['number'] },
      { def: '1', name: 'step', text: 'One step, on both axes.', types: ['number'] },
      { def: '10 steps', name: 'bigStep', text: 'Step with Shift.', types: ['number'] },
      { def: '\'Pan\'', name: 'xLabel', text: 'Name of x.', types: ['string'] },
      { def: '\'Send\'', name: 'yLabel', text: 'Name of y.', types: ['string'] },
      {
        name: 'formatX',
        text: 'Writes x. A range of -100 to 100 reads L30, C, R25.',
        types: ['(x: number) => string']
      },
      { def: 'percent', name: 'formatY', text: 'Writes y.', types: ['(y: number) => string'] },
      { def: '200', name: 'size', text: 'Side of the pad in px.', types: ['number'] },
      { def: 'true', name: 'showValue', text: 'Shows both values under the pad.', types: ['boolean'] },
      { name: 'label', text: 'Names the control.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Turns it off.', types: ['boolean'] },
      { name: 'id', text: 'Id of the slider element.', types: ['string'] },
      { name: 'className', text: 'Extra class on the box.', types: ['string'] }
    ]),
    apiPart<XYValue>('XYValue', [
      { name: 'x', required: true, text: 'Value across.', types: ['number'] },
      { name: 'y', required: true, text: 'Value up.', types: ['number'] }
    ])
  ],
  donts: ['Use it for a single value.', 'Give the two axes ranges that need different steps.'],
  dos: ['Use it when two values are tweaked together.', 'Name both axes.'],
  examples: [
    {
      title: 'Pan and reverb send',
      code: { rust: panAndReverbSendRust, tsx: panAndReverbSendTsx },
      component: PanAndReverbSend,
      text: 'x from -100 to 100 reads as a pan, and y as a percentage.'
    },
    {
      title: 'Your own axes',
      code: { rust: yourOwnAxesRust, tsx: yourOwnAxesTsx },
      component: YourOwnAxes,
      text: 'Ranges, names and readouts. step is shared by both axes.'
    }
  ],
  instead: [
    { name: 'Knob', text: 'A single value.' },
    { name: 'Fader', text: 'A single volume.' },
    { name: 'InputSlider', text: 'A value that is not audio.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the pad.' },
    { keys: ['Left', 'Right'], text: 'Moves x by one step.' },
    { keys: ['Up', 'Down'], text: 'Moves y by one step.' },
    { keys: ['Shift+Left', 'Shift+Right', 'Shift+Up', 'Shift+Down'], text: 'Moves by the big step.' },
    { keys: ['Home'], text: 'Returns to the default point.' }
  ],
  mouse: [
    { gesture: ['Drag'], text: 'Moves the handle to the pointer.' },
    { gesture: ['Double click'], text: 'Returns to the default point.' }
  ],
  playground,
  summary: 'A square control for two values at once, such as pan and reverb send.'
}

export default page
