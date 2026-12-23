import { apiPart } from '../../src/page'
import PushToTalk from '../../../examples/hold_button/push_to_talk'
import pushToTalkRust from '../../../examples/hold_button/push_to_talk.rs?raw'
import pushToTalkTsx from '../../../examples/hold_button/push_to_talk.tsx?raw'
import ReleaseDelay from '../../../examples/hold_button/release_delay'
import releaseDelayRust from '../../../examples/hold_button/release_delay.rs?raw'
import releaseDelayTsx from '../../../examples/hold_button/release_delay.tsx?raw'
import IconOnly from '../../../examples/hold_button/icon_only'
import iconOnlyRust from '../../../examples/hold_button/icon_only.rs?raw'
import iconOnlyTsx from '../../../examples/hold_button/icon_only.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { HoldButtonProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<HoldButtonProps>(
      'HoldButton',
      [
        {
          name: 'children',
          text: 'The label. Without it the button is square and needs aria-label.',
          types: ['ReactNode']
        },
        { name: 'pressed', text: 'Controlled state.', types: ['boolean'] },
        { def: 'false', name: 'defaultPressed', text: 'Starts it latched on.', types: ['boolean'] },
        {
          name: 'onPressedChange',
          text: "how is 'press', 'latch', 'hold' or 'cancel'.",
          types: ['(pressed, how) => void']
        },
        { def: '300', name: 'holdThreshold', text: 'Longest press, in ms, that still latches.', types: ['number'] },
        { def: '0', name: 'releaseDelay', text: 'Ms it stays on after a hold ends.', types: ['number'] },
        { name: 'icon', text: 'Material Symbols glyph before the label.', types: ['IconName'] },
        { name: 'pressedIcon', text: 'Replaces icon while pressed.', types: ['IconName'] },
        { def: "'secondary'", name: 'variant', text: 'Look when off.', types: ["'secondary'", "'ghost'"] },
        {
          def: "'neutral'",
          name: 'tone',
          text: 'Danger fills it in the danger colour when pressed.',
          types: ["'neutral'", "'danger'"]
        },
        { def: "'md'", name: 'size', text: 'As on Button.', types: ["'sm'", "'md'", "'lg'"] }
      ],
      'Also takes the native button props except onClick. preventDefault() in onPointerDown or onKeyDown stops the press.'
    )
  ],
  donts: [
    'Use it for a setting.',
    'Hide how to hold it from keyboard users.'
  ],
  dos: [
    'Show the state in text near the button, such as "Live".',
    'Name an icon-only button.'
  ],
  examples: [
    {
      title: 'Push to talk',
      code: { rust: pushToTalkRust, tsx: pushToTalkTsx },
      component: PushToTalk,
      text: 'It turns on at once. A quick press latches it. A long press turns it off on release. From the keyboard, hold Space or Enter.'
    },
    {
      title: 'Release delay',
      code: { rust: releaseDelayRust, tsx: releaseDelayTsx },
      component: ReleaseDelay,
      text: 'After a hold it stays on for 600ms, so the end of a word is not cut. Hold the pointer, Space or Enter.'
    },
    {
      title: 'Icon only',
      code: { rust: iconOnlyRust, tsx: iconOnlyTsx },
      component: IconOnly,
      text: 'Square buttons with a name for screen readers. A disabled one cannot be held.'
    }
  ],
  instead: [
    { name: 'Toggle', text: 'A state that nobody holds.' },
    { name: 'InputSwitch', text: 'A setting that is on or off.' },
    { name: 'Button', text: 'A single action.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the button. Leaving it ends a hold.' },
    { keys: ['Enter', 'Space'], text: 'Keeps it on while held. A quick press latches it, and the next press turns it off.' }
  ],
  mouse: [
    { gesture: ['Hold'], text: 'Keeps it on until you let go.' },
    { gesture: ['Click'], text: 'Latches it on. The next click turns it off.' }
  ],
  playground,
  summary: 'Tap it to latch on or off, or hold it to keep it on only while pressed: push to talk, hold to record.'
}

export default page
