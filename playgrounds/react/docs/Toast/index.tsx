import { apiPart } from '../../src/page'
import AShortMessage from '../../../examples/toast/a_short_message'
import aShortMessageRust from '../../../examples/toast/a_short_message.rs?raw'
import aShortMessageTsx from '../../../examples/toast/a_short_message.tsx?raw'
import { playground } from './playground'
import Tones from '../../../examples/toast/tones'
import tonesRust from '../../../examples/toast/tones.rs?raw'
import tonesTsx from '../../../examples/toast/tones.tsx?raw'
import UntilTheWorkEnds from '../../../examples/toast/until_the_work_ends'
import untilTheWorkEndsRust from '../../../examples/toast/until_the_work_ends.rs?raw'
import untilTheWorkEndsTsx from '../../../examples/toast/until_the_work_ends.tsx?raw'
import WithUndo from '../../../examples/toast/with_undo'
import withUndoRust from '../../../examples/toast/with_undo.rs?raw'
import withUndoTsx from '../../../examples/toast/with_undo.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ToastNamespace, ToastOptions } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ToastNamespace>(
      'Toast',
      [
        {
          name: 'show',
          text: 'Shows a toast and returns its id. A string is the title.',
          types: ['(options: string | ToastOptions) => number']
        },
        {
          name: 'close',
          text: 'Closes a toast from code. It does nothing when it is already closed.',
          types: ['(id: number) => void']
        }
      ],
      'There is nothing to render: GridProvider draws the toasts, at most 3.'
    ),
    apiPart<ToastOptions>('ToastOptions', [
      { name: 'title', required: true, text: 'The message.', types: ['ReactNode'] },
      { name: 'description', text: 'More about it, under the title.', types: ['ReactNode'] },
      { def: "'neutral'", name: 'tone', text: 'State of the result.', types: ["'neutral'", "'info'", "'success'", "'warning'", "'danger'"] },
      { name: 'action', text: 'One button for a next step. The toast closes after it runs.', types: ['{ label, onClick }'] },
      {
        def: '5000',
        name: 'duration',
        text: 'Milliseconds it stays, not counting while the pointer or the focus is in a toast. Infinity keeps it.',
        types: ['number']
      },
      {
        name: 'onClose',
        text: 'Runs once when it closes: by the user, the timeout, Toast.close, a newer toast or after the action.',
        types: ['() => void']
      }
    ])
  ],
  donts: ['Put an error that needs a decision in it. Use Alert or Confirm.'],
  dos: ['Confirm actions that happen out of view.', 'Offer Undo.'],
  examples: [
    {
      title: 'A short message',
      code: { rust: aShortMessageRust, tsx: aShortMessageTsx },
      component: AShortMessage,
      text: 'One line is enough for most results.'
    },
    {
      title: 'Tones',
      code: { rust: tonesRust, tsx: tonesTsx },
      component: Tones,
      text: 'Colour shows state only. A danger toast is announced at once.'
    },
    {
      title: 'With undo',
      code: { rust: withUndoRust, tsx: withUndoTsx },
      component: WithUndo,
      text: 'Do the work when the toast closes, so Undo can stop it.'
    },
    {
      title: 'Until the work ends',
      code: { rust: untilTheWorkEndsRust, tsx: untilTheWorkEndsTsx },
      component: UntilTheWorkEnds,
      text: 'For work without a known end. Close it from code and show the result.'
    }
  ],
  instead: [
    { name: 'Alert', text: 'A message that stays in the page.' },
    { name: 'Banner', text: 'A notice across the whole page.' },
    { name: 'Confirm', text: 'A decision that matters.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Reaches the action and dismiss buttons of a toast.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'Short message at the bottom right that closes on its own.'
}

export default page
