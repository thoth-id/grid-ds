import { apiPart } from '../../src/page'
import ARunningClock from '../../../examples/transport/a_running_clock'
import aRunningClockRust from '../../../examples/transport/a_running_clock.rs?raw'
import aRunningClockTsx from '../../../examples/transport/a_running_clock.tsx?raw'
import { playground } from './playground'
import Record from '../../../examples/transport/record'
import recordRust from '../../../examples/transport/record.rs?raw'
import recordTsx from '../../../examples/transport/record.tsx?raw'
import Sizes from '../../../examples/transport/sizes'
import sizesRust from '../../../examples/transport/sizes.rs?raw'
import sizesTsx from '../../../examples/transport/sizes.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { TransportProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TransportProps>('Transport', [
      { name: 'playing', text: 'Shows Pause in place of Play, controlled.', types: ['boolean'] },
      { def: 'false', name: 'defaultPlaying', text: 'First state, uncontrolled.', types: ['boolean'] },
      {
        name: 'onPlayingChange',
        text: 'Gets true on Play, and false on Pause or Stop.',
        types: ['(value: boolean) => void']
      },
      { name: 'onStop', text: 'Runs when Stop is pressed.', types: ['() => void'] },
      { name: 'recording', text: 'Presses Record, controlled.', types: ['boolean'] },
      { def: 'false', name: 'defaultRecording', text: 'First state, uncontrolled.', types: ['boolean'] },
      {
        name: 'onRecordingChange',
        text: 'Gets the state of Record. Stop sends false.',
        types: ['(value: boolean) => void']
      },
      { name: 'loop', text: 'Presses Loop, controlled.', types: ['boolean'] },
      { def: 'false', name: 'defaultLoop', text: 'First state, uncontrolled.', types: ['boolean'] },
      { name: 'onLoopChange', text: 'Gets the state of Loop.', types: ['(value: boolean) => void'] },
      { name: 'onBack', text: 'Runs when Back is pressed.', types: ['() => void'] },
      { name: 'onForward', text: 'Runs when Forward is pressed.', types: ['() => void'] },
      {
        def: 'all',
        name: 'controls',
        text: 'Optional buttons that show.',
        types: ['(\'back\' | \'record\' | \'forward\' | \'loop\')[]']
      },
      { name: 'time', text: 'Position in seconds. Shows the readout.', types: ['number'] },
      { name: 'duration', text: 'Length in seconds, so a long take shows hours.', types: ['number'] },
      { def: '\'md\'', name: 'size', text: 'Height of the buttons.', types: ['\'sm\'', '\'md\'', '\'lg\''] },
      { def: 'false', name: 'disabled', text: 'Turns off every button.', types: ['boolean'] },
      { def: '\'Transport\'', name: 'label', text: 'Names the group.', types: ['string'] },
      { name: 'className', text: 'Extra class on the box.', types: ['string'] }
    ])
  ],
  donts: ['Leave Back or Forward without a handler.', 'Give two transports on a page the same name.'],
  dos: ['Drive time from the audio clock.', 'Hide Record with controls when the app cannot record.'],
  examples: [
    {
      title: 'A running clock',
      code: { rust: aRunningClockRust, tsx: aRunningClockTsx },
      component: ARunningClock,
      text: 'time shows the readout. The app drives it from its audio clock, and Stop rewinds it.'
    },
    {
      title: 'Record',
      code: { rust: recordRust, tsx: recordTsx },
      component: Record,
      text: 'Record is danger only while recording. controls picks the optional buttons.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'sm, md and lg. Give each transport its own name when there are several.'
    }
  ],
  instead: [
    { name: 'Button', text: 'A single action.' },
    { name: 'ToggleGroup', text: 'A choice between options.' },
    { name: 'Waveform', text: 'Seeking in a recording.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the buttons.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'Joined play, stop, record, loop and skip buttons, with an optional time readout.'
}

export default page
