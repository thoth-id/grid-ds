import { apiPart } from '../../src/page'
import ClipLamp from '../../../examples/meter/clip_lamp'
import clipLampRust from '../../../examples/meter/clip_lamp.rs?raw'
import clipLampTsx from '../../../examples/meter/clip_lamp.tsx?raw'
import HorizontalWithAReadout from '../../../examples/meter/horizontal_with_a_readout'
import horizontalWithAReadoutRust from '../../../examples/meter/horizontal_with_a_readout.rs?raw'
import horizontalWithAReadoutTsx from '../../../examples/meter/horizontal_with_a_readout.tsx?raw'
import LiveLevels from '../../../examples/meter/live_levels'
import liveLevelsRust from '../../../examples/meter/live_levels.rs?raw'
import liveLevelsTsx from '../../../examples/meter/live_levels.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { MeterProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<MeterProps>('Meter', [
      {
        name: 'value',
        required: true,
        text: 'Level, or left and right.',
        types: ['number', '[number, number]']
      },
      { def: '\'Level\'', name: 'label', text: 'Names the meter for screen readers.', types: ['string'] },
      { def: '\'db\'', name: 'unit', text: 'Decibels, or 0 to 1.', types: ['\'db\'', '\'linear\''] },
      { def: '-60, or 0', name: 'min', text: 'Bottom of the range.', types: ['number'] },
      { def: '0, or 1', name: 'max', text: 'Top of the range.', types: ['number'] },
      { def: '-12, or 0.7', name: 'warnAt', text: 'Cells above it are warning.', types: ['number'] },
      { def: '-3, or 0.92', name: 'clipAt', text: 'Cells above it are danger.', types: ['number'] },
      {
        def: '\'vertical\'',
        name: 'orientation',
        text: 'Direction of the cells.',
        types: ['\'vertical\'', '\'horizontal\'']
      },
      { def: '24, or 32', name: 'segments', text: 'Number of cells.', types: ['number'] },
      { def: '160, or 200', name: 'length', text: 'Length in px.', types: ['number'] },
      { def: '10', name: 'thickness', text: 'Width of a channel in px.', types: ['number'] },
      { def: 'false', name: 'labels', text: 'Shows L and R beside a stereo meter.', types: ['boolean'] },
      { def: 'true', name: 'peak', text: 'Holds a marker at the highest level.', types: ['boolean'] },
      {
        def: '\'cell\'',
        name: 'peakStyle',
        text: 'The peak lights a cell, or draws a line.',
        types: ['\'cell\'', '\'tick\'']
      },
      { def: '1200, or 1500', name: 'peakHold', text: 'How long the peak holds, in ms.', types: ['number'] },
      { def: '0.5', name: 'peakDecay', text: 'Fall of the peak, in ranges per second.', types: ['number'] },
      { def: 'false', name: 'clip', text: 'Adds the clip lamp.', types: ['boolean'] },
      { name: 'onClipReset', text: 'Runs when the lamp is clicked.', types: ['() => void'] },
      { name: 'className', text: 'Extra class on the meter.', types: ['string'] }
    ])
  ],
  donts: ['Use it for progress.', 'Rely on the colour alone when the level matters.'],
  dos: ['Update value 30 to 60 times a second at most.', 'Name the meter with label.'],
  examples: [
    {
      title: 'Live levels',
      code: { rust: liveLevelsRust, tsx: liveLevelsTsx },
      component: LiveLevels,
      text: 'The app pushes new values. The levels here are sample data and start from a button.'
    },
    {
      title: 'Clip lamp',
      code: { rust: clipLampRust, tsx: clipLampTsx },
      component: ClipLamp,
      text: 'clip adds a lamp that stays lit until it is clicked. peakStyle tick holds the maximum as a line.'
    },
    {
      title: 'Horizontal with a readout',
      code: { rust: horizontalWithAReadoutRust, tsx: horizontalWithAReadoutTsx },
      component: HorizontalWithAReadout,
      text: 'The colour tells the state of a level, so keep its number next to it.'
    }
  ],
  instead: [
    { name: 'Progress', text: 'How far a task has gone.' },
    { name: 'Stat', text: 'One number to read.' },
    { name: 'Spectrum', text: 'Level by frequency.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the clip lamp, when the meter has one. The meter itself takes no focus.' },
    { keys: ['Enter', 'Space'], text: 'Resets the focused clip lamp.' }
  ],
  playground,
  summary: 'A segmented level meter, mono or stereo, with a peak marker.'
}

export default page
