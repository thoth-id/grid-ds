import { apiPart } from '../../src/page'
import AMixer from '../../../examples/channel_strip/a_mixer'
import aMixerRust from '../../../examples/channel_strip/a_mixer.rs?raw'
import aMixerTsx from '../../../examples/channel_strip/a_mixer.tsx?raw'
import { playground } from './playground'
import SoloMutesTheOthers from '../../../examples/channel_strip/solo_mutes_the_others'
import soloMutesTheOthersRust from '../../../examples/channel_strip/solo_mutes_the_others.rs?raw'
import soloMutesTheOthersTsx from '../../../examples/channel_strip/solo_mutes_the_others.tsx?raw'
import WithoutAMeter from '../../../examples/channel_strip/without_a_meter'
import withoutAMeterRust from '../../../examples/channel_strip/without_a_meter.rs?raw'
import withoutAMeterTsx from '../../../examples/channel_strip/without_a_meter.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ChannelStripProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ChannelStripProps>('ChannelStrip', [
      {
        name: 'label',
        required: true,
        text: 'Channel name. It also names the group and its controls.',
        types: ['string']
      },
      {
        name: 'level',
        text: 'Level of the meter beside the fader, in dB.',
        types: ['number', '[number, number]']
      },
      { name: 'volume', text: 'Fader value in dB, controlled.', types: ['number'] },
      { def: '0', name: 'defaultVolume', text: 'First fader value, uncontrolled.', types: ['number'] },
      { name: 'onVolumeChange', text: 'Gets the new fader value.', types: ['(db: number) => void'] },
      { name: 'pan', text: 'Pan from -100 to 100, controlled.', types: ['number'] },
      { def: '0', name: 'defaultPan', text: 'First pan, uncontrolled.', types: ['number'] },
      { name: 'onPanChange', text: 'Gets the new pan.', types: ['(pan: number) => void'] },
      { name: 'muted', text: 'Presses Mute and dims the fader, controlled.', types: ['boolean'] },
      { def: 'false', name: 'defaultMuted', text: 'First state of Mute, uncontrolled.', types: ['boolean'] },
      { name: 'onMutedChange', text: 'Runs when Mute is pressed.', types: ['(value: boolean) => void'] },
      { name: 'solo', text: 'Presses Solo, controlled.', types: ['boolean'] },
      { def: 'false', name: 'defaultSolo', text: 'First state of Solo, uncontrolled.', types: ['boolean'] },
      { name: 'onSoloChange', text: 'Runs when Solo is pressed.', types: ['(value: boolean) => void'] },
      { def: '160', name: 'length', text: 'Length of the fader in px.', types: ['number'] },
      { def: 'false', name: 'disabled', text: 'Turns off every control.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the group.', types: ['string'] }
    ])
  ],
  donts: ['Nest strips in cards. The strip has its own border.', 'Expect Mute to silence the audio. The app does that.'],
  dos: ['Lay out four to eight strips in one row.', 'Scroll the row on a small screen.'],
  examples: [
    {
      title: 'A mixer',
      code: { rust: aMixerRust, tsx: aMixerTsx },
      component: AMixer,
      text: 'Strips side by side share their borders. The row scrolls on a small screen.'
    },
    {
      title: 'Solo mutes the others',
      code: { rust: soloMutesTheOthersRust, tsx: soloMutesTheOthersTsx },
      component: SoloMutesTheOthers,
      text: 'Muting is controlled, so solo can mute every other channel. A silenced channel ignores Mute. The app silences the audio.'
    },
    {
      title: 'Without a meter',
      code: { rust: withoutAMeterRust, tsx: withoutAMeterTsx },
      component: WithoutAMeter,
      text: 'Leave level out when there is nothing to meter. length sets the fader, and disabled turns off every control.'
    }
  ],
  instead: [
    { name: 'Fader', text: 'One level, without pan, mute or solo.' },
    { name: 'SendMatrix', text: 'Sends from many sources to many mixes.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through pan, fader, Mute and Solo.' },
    { keys: ['Up', 'Right'], text: 'Raises the pan or the volume by one step.' },
    { keys: ['Down', 'Left'], text: 'Lowers the pan or the volume by one step.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves ten steps.' },
    { keys: ['Home', 'End'], text: 'Goes to the lowest or highest value.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused Mute or Solo.' }
  ],
  mouse: [
    { gesture: ['Double click'], text: 'Puts the pan at the centre, or the volume at 0 dB.' },
    { gesture: ['Drag'], text: 'Moves the knob or the fader cap.' },
    { gesture: ['Shift+Drag'], text: 'Moves ten times slower, for fine control.' },
    { gesture: ['Scroll up', 'Scroll down'], text: 'Raises or lowers the focused pan knob by five steps.' },
    { gesture: ['Shift+Scroll'], text: 'Moves by one step instead of five.' }
  ],
  playground,
  summary: 'One mixer channel: name, pan knob, fader with its meter, and Mute and Solo.'
}

export default page
