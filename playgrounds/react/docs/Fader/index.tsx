import { apiPart } from '../../src/page'
import ASendLevelInPercent from '../../../examples/fader/a_send_level_in_percent'
import aSendLevelInPercentRust from '../../../examples/fader/a_send_level_in_percent.rs?raw'
import aSendLevelInPercentTsx from '../../../examples/fader/a_send_level_in_percent.tsx?raw'
import { playground } from './playground'
import WithAMeter from '../../../examples/fader/with_a_meter'
import withAMeterRust from '../../../examples/fader/with_a_meter.rs?raw'
import withAMeterTsx from '../../../examples/fader/with_a_meter.tsx?raw'
import YourOwnScale from '../../../examples/fader/your_own_scale'
import yourOwnScaleRust from '../../../examples/fader/your_own_scale.rs?raw'
import yourOwnScaleTsx from '../../../examples/fader/your_own_scale.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { FaderProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<FaderProps>('Fader', [
      { name: 'value', text: 'Current value, controlled.', types: ['number'] },
      {
        def: '0, or min',
        name: 'defaultValue',
        text: 'First value and the value a double click returns to.',
        types: ['number']
      },
      { name: 'onValueChange', text: 'Gets the new value.', types: ['(value: number) => void'] },
      { def: '\'Volume\'', name: 'label', text: 'Names the slider for screen readers.', types: ['string'] },
      {
        def: '\'db\'',
        name: 'unit',
        text: 'Decibels, or a send level from 0 to 100.',
        types: ['\'db\'', '\'percent\'']
      },
      { def: '-60, or 0', name: 'min', text: 'Lowest value.', types: ['number'] },
      { def: '6, or 100', name: 'max', text: 'Highest value.', types: ['number'] },
      { def: '0.5, or 1', name: 'step', text: 'Size of one step.', types: ['number'] },
      {
        def: '[0, -6, -12, -24, -40]',
        name: 'ticks',
        text: 'Marks between the ends, evenly spaced.',
        types: ['number[]']
      },
      {
        def: '\'vertical\'',
        name: 'orientation',
        text: 'Direction of the track.',
        types: ['\'vertical\'', '\'horizontal\'']
      },
      { def: '200, or 240', name: 'length', text: 'Length of the track in px.', types: ['number'] },
      {
        name: 'meter',
        text: 'Level of a Meter beside the track, in dB.',
        types: ['number', '[number, number]']
      },
      {
        name: 'meterProps',
        text: 'Options of that meter, without value, length and orientation.',
        types: ['Partial<MeterProps>']
      },
      { name: 'format', text: 'Writes the readout.', types: ['(value: number) => ReactNode'] },
      { def: 'true', name: 'showValue', text: 'Shows the readout.', types: ['boolean'] },
      { def: 'false', name: 'disabled', text: 'Turns the slider off.', types: ['boolean'] },
      { name: 'id', text: 'Id of the slider element.', types: ['string'] },
      { name: 'className', text: 'Extra class on the fader.', types: ['string'] }
    ])
  ],
  donts: ['Use it for values that are not audio.', 'Hide the readout when the exact level matters.'],
  dos: ['Give every fader a label that names its channel.', 'Use unit percent for a send level.'],
  examples: [
    {
      title: 'With a meter',
      code: { rust: withAMeterRust, tsx: withAMeterTsx },
      component: WithAMeter,
      text: 'meter takes a number or a left and right pair, in dB.'
    },
    {
      title: 'A send level in percent',
      code: { rust: aSendLevelInPercentRust, tsx: aSendLevelInPercentTsx },
      component: ASendLevelInPercent,
      text: 'unit percent runs from 0 to 100 and reads 60%.'
    },
    {
      title: 'Your own scale',
      code: { rust: yourOwnScaleRust, tsx: yourOwnScaleTsx },
      component: YourOwnScale,
      text: 'max and ticks change the scale, and format writes the readout. The bottom mark stays -inf.'
    }
  ],
  instead: [
    { name: 'Knob', text: 'A gain or a pan set by feel, in less room.' },
    { name: 'InputSlider', text: 'A value that is not audio.' },
    { name: 'Meter', text: 'A level that is only shown.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the slider.' },
    { keys: ['Up', 'Right'], text: 'Raises the value by one step.' },
    { keys: ['Down', 'Left'], text: 'Lowers the value by one step.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves ten steps.' },
    { keys: ['Home', 'End'], text: 'Goes to the lowest or highest value.' }
  ],
  mouse: [
    { gesture: ['Click'], text: 'On the track, jumps to that value.' },
    { gesture: ['Drag'], text: 'Moves the cap.' },
    { gesture: ['Shift+Drag'], text: 'Moves ten times slower, for fine control.' },
    { gesture: ['Double click'], text: 'Returns to the default value.' }
  ],
  playground,
  summary: 'A volume slider with a square cap, a dB scale and an optional meter.'
}

export default page
