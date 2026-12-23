import { apiPart } from '../../src/page'
import ALineOverPartOfTheRange from '../../../examples/spectrum/a_line_over_part_of_the_range'
import aLineOverPartOfTheRangeRust from '../../../examples/spectrum/a_line_over_part_of_the_range.rs?raw'
import aLineOverPartOfTheRangeTsx from '../../../examples/spectrum/a_line_over_part_of_the_range.tsx?raw'
import BarsOfAVoice from '../../../examples/spectrum/bars_of_a_voice'
import barsOfAVoiceRust from '../../../examples/spectrum/bars_of_a_voice.rs?raw'
import barsOfAVoiceTsx from '../../../examples/spectrum/bars_of_a_voice.tsx?raw'
import MovingWithTheSound from '../../../examples/spectrum/moving_with_the_sound'
import movingWithTheSoundRust from '../../../examples/spectrum/moving_with_the_sound.rs?raw'
import movingWithTheSoundTsx from '../../../examples/spectrum/moving_with_the_sound.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { SpectrumProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SpectrumProps>('Spectrum', [
      { name: 'bins', text: 'Levels in dB, spread linearly up to half the sample rate.', types: ['number[]'] },
      {
        name: 'analyser',
        text: 'Reads a Web Audio node on every frame, in place of bins.',
        types: ['AnalyserNode']
      },
      { def: '48000', name: 'sampleRate', text: 'Sample rate of the bins.', types: ['number'] },
      { def: '\'bars\'', name: 'mode', text: 'Shape of the chart.', types: ['\'bars\'', '\'line\''] },
      { def: '48, or 120 for a line', name: 'bands', text: 'Number of bands.', types: ['number'] },
      { def: '-80', name: 'min', text: 'Bottom of the level axis, in dB.', types: ['number'] },
      { def: '0', name: 'max', text: 'Top of the level axis, in dB.', types: ['number'] },
      { def: '20', name: 'fMin', text: 'Lowest frequency in Hz.', types: ['number'] },
      { def: '20000', name: 'fMax', text: 'Highest frequency in Hz.', types: ['number'] },
      { def: '160', name: 'height', text: 'Height of the plot in px.', types: ['number'] },
      {
        def: '\'Spectrum\'',
        name: 'label',
        text: 'Names the chart. It is read with the loudest frequency.',
        types: ['string']
      },
      { name: 'className', text: 'Extra class on the chart.', types: ['string'] }
    ])
  ],
  donts: ['Use it for a few discrete values.', 'Ask for the microphone when the page opens.'],
  dos: ['Feed it the analyser of the signal you also meter.', 'Name the chart with label.'],
  examples: [
    {
      title: 'Bars of a voice',
      code: { rust: barsOfAVoiceRust, tsx: barsOfAVoiceTsx },
      component: BarsOfAVoice,
      text: 'bins are dB values from low to high, as an analyser reports them.'
    },
    {
      title: 'A line over part of the range',
      code: { rust: aLineOverPartOfTheRangeRust, tsx: aLineOverPartOfTheRangeTsx },
      component: ALineOverPartOfTheRange,
      text: 'mode line, with its own frequency and level range.'
    },
    {
      title: 'Moving with the sound',
      code: { rust: movingWithTheSoundRust, tsx: movingWithTheSoundTsx },
      component: MovingWithTheSound,
      text: 'New bins redraw it. They are sample data here and start from a button. React can also take a Web Audio analyser.'
    }
  ],
  instead: [
    { name: 'Meter', text: 'The level of a signal, not split by frequency.' },
    { name: 'BarChart', text: 'A few discrete values.' },
    { name: 'Waveform', text: 'A whole recording over time.' }
  ],
  playground,
  summary: 'A frequency analyser on a log axis, as bars or as a line.'
}

export default page
