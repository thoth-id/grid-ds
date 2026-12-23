import { apiPart } from '../../src/page'
import MinimumAndMaximumPairs from '../../../examples/waveform/minimum_and_maximum_pairs'
import minimumAndMaximumPairsRust from '../../../examples/waveform/minimum_and_maximum_pairs.rs?raw'
import minimumAndMaximumPairsTsx from '../../../examples/waveform/minimum_and_maximum_pairs.tsx?raw'
import { playground } from './playground'
import SeekInARecording from '../../../examples/waveform/seek_in_a_recording'
import seekInARecordingRust from '../../../examples/waveform/seek_in_a_recording.rs?raw'
import seekInARecordingTsx from '../../../examples/waveform/seek_in_a_recording.tsx?raw'
import SelectARegion from '../../../examples/waveform/select_a_region'
import selectARegionRust from '../../../examples/waveform/select_a_region.rs?raw'
import selectARegionTsx from '../../../examples/waveform/select_a_region.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { WaveformProps, WaveformSelection } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<WaveformProps>('Waveform', [
      {
        name: 'peaks',
        required: true,
        text: 'One value per point from 0 to 1, or pairs from -1 to 1.',
        types: ['number[]']
      },
      { name: 'duration', required: true, text: 'Length in seconds.', types: ['number'] },
      { def: '\'abs\'', name: 'format', text: 'How peaks are read.', types: ['\'abs\'', '\'pairs\''] },
      { name: 'value', text: 'Playhead in seconds, controlled.', types: ['number'] },
      { def: '0', name: 'defaultValue', text: 'First playhead, uncontrolled.', types: ['number'] },
      { name: 'onValueChange', text: 'Gets the new playhead.', types: ['(seconds: number) => void'] },
      { def: 'false', name: 'selectable', text: 'Lets a drag select a region.', types: ['boolean'] },
      { name: 'selection', text: 'Selected region, controlled.', types: ['WaveformSelection | null'] },
      {
        def: 'null',
        name: 'defaultSelection',
        text: 'First region, uncontrolled.',
        types: ['WaveformSelection | null']
      },
      {
        name: 'onSelectionChange',
        text: 'Gets the new region, or null.',
        types: ['(selection: WaveformSelection | null) => void']
      },
      { def: '1', name: 'step', text: 'Seconds an arrow key seeks.', types: ['number'] },
      { def: '96', name: 'height', text: 'Height of the plot in px.', types: ['number'] },
      {
        def: 'true',
        name: 'showTime',
        text: 'Shows the time and the region under the track.',
        types: ['boolean']
      },
      { def: '\'Playhead\'', name: 'label', text: 'Names the slider.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Turns interaction off.', types: ['boolean'] },
      { name: 'id', text: 'Id of the track.', types: ['string'] },
      { name: 'className', text: 'Extra class on the box.', types: ['string'] }
    ]),
    apiPart<WaveformSelection>('WaveformSelection', [
      { name: 'start', required: true, text: 'Start in seconds.', types: ['number'] },
      { name: 'end', required: true, text: 'End in seconds.', types: ['number'] }
    ])
  ],
  donts: ['Pass raw samples. Downsample them first.', 'Use it for a level that is live.'],
  dos: ['Compute the peaks once per file and pass them in.', 'Name the track with label.'],
  examples: [
    {
      title: 'Seek in a recording',
      code: { rust: seekInARecordingRust, tsx: seekInARecordingTsx },
      component: SeekInARecording,
      text: 'Click or drag to move the playhead. The peaks are computed once.'
    },
    {
      title: 'Select a region',
      code: { rust: selectARegionRust, tsx: selectARegionTsx },
      component: SelectARegion,
      text: 'With selectable, dragging selects a region and the ruler still scrubs.'
    },
    {
      title: 'Minimum and maximum pairs',
      code: { rust: minimumAndMaximumPairsRust, tsx: minimumAndMaximumPairsTsx },
      component: MinimumAndMaximumPairs,
      text: 'format pairs takes a minimum and a maximum for each point.'
    }
  ],
  instead: [
    { name: 'Spectrum', text: 'Live level by frequency.' },
    { name: 'Progress', text: 'How far a task has gone, with nothing to seek.' },
    { name: 'InputSlider', text: 'A value from a range.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the track.' },
    { keys: ['Left', 'Right'], text: 'Seeks one step and clears the region.' },
    { keys: ['PageUp', 'PageDown'], text: 'Seeks ten steps forward or back and clears the region.' },
    { keys: ['Home', 'End'], text: 'Goes to the start or the end and clears the region.' },
    { keys: ['Shift+Left', 'Shift+Right'], text: 'With selectable, seeks one step and extends the region.' },
    { keys: ['Shift+PageUp', 'Shift+PageDown'], text: 'With selectable, seeks ten steps and extends the region.' },
    { keys: ['Shift+Home', 'Shift+End'], text: 'With selectable, extends the region to the start or the end.' },
    { keys: ['Esc'], text: 'Clears the region.' }
  ],
  mouse: [
    { gesture: ['Click'], text: 'Seeks. With selectable, on the peaks, also clears the region.' },
    { gesture: ['Drag'], text: 'Seeks. With selectable, a drag on the peaks selects a region and a drag on the ruler seeks.' }
  ],
  playground,
  summary: 'Audio peaks with a time ruler, a playhead and an optional selected region.'
}

export default page
