import { apiPart } from '../../src/page'
import ACustomAction from '../../../examples/chat_composer/a_custom_action'
import aCustomActionRust from '../../../examples/chat_composer/a_custom_action.rs?raw'
import aCustomActionTsx from '../../../examples/chat_composer/a_custom_action.tsx?raw'
import KeepADraftThatFails from '../../../examples/chat_composer/keep_a_draft_that_fails'
import keepADraftThatFailsRust from '../../../examples/chat_composer/keep_a_draft_that_fails.rs?raw'
import keepADraftThatFailsTsx from '../../../examples/chat_composer/keep_a_draft_that_fails.tsx?raw'
import { playground } from './playground'
import SendAMessage from '../../../examples/chat_composer/send_a_message'
import sendAMessageRust from '../../../examples/chat_composer/send_a_message.rs?raw'
import sendAMessageTsx from '../../../examples/chat_composer/send_a_message.tsx?raw'
import SlotsAroundTheBox from '../../../examples/chat_composer/slots_around_the_box'
import slotsAroundTheBoxRust from '../../../examples/chat_composer/slots_around_the_box.rs?raw'
import slotsAroundTheBoxTsx from '../../../examples/chat_composer/slots_around_the_box.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ChatComposerActionContext, ChatComposerActionProps, ChatComposerProps, ChatComposerSlotProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<ChatComposer>
  <ChatComposer.Leading />
  <ChatComposer.Trailing />
  <ChatComposer.Action />
</ChatComposer>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<ChatComposerProps>('ChatComposer', [
      { name: 'value', text: 'Controlled text. Clear it yourself after sending.', types: ['string'] },
      { name: 'defaultValue', text: 'Text at the start.', types: ['string'] },
      { name: 'onValueChange', text: 'Runs when the text is typed.', types: ['(value: string) => void'] },
      { name: 'onSend', text: 'Gets the trimmed text. Without it nothing can send.', types: ['(text: string) => void'] },
      { name: 'onAttach', text: 'Adds an attach button first. Prefer Leading for anything new.', types: ['() => void'] },
      { def: "'Write a message'", name: 'placeholder', text: 'Text of the empty box.', types: ['string'] },
      { def: "'Message'", name: 'label', text: 'Accessible name of the text box.', types: ['string'] },
      { def: '6', name: 'maxRows', text: 'Lines it grows to before it scrolls.', types: ['number'] },
      { def: 'false', name: 'disabled', text: 'Turns off the box, attach and send. Disable your own buttons yourself.', types: ['boolean'] },
      { def: 'false', name: 'autoFocus', text: 'Focuses the box when it appears.', types: ['boolean'] },
      { name: 'textareaRef', text: 'Reaches the textarea, to focus it or read the selection.', types: ['Ref<HTMLTextAreaElement>'] },
      { name: 'children', text: 'ChatComposer.Leading, Trailing and Action. Other children are ignored.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<ChatComposerSlotProps>('ChatComposer.Leading and ChatComposer.Trailing', [
      { name: 'children', text: 'Controls before or after the text box.', types: ['ReactNode'] }
    ]),
    apiPart<ChatComposerActionProps>('ChatComposer.Action', [
      { name: 'children', text: 'Replaces the send button.', types: ['ReactNode', '(context) => ReactNode'] }
    ]),
    apiPart<ChatComposerActionContext>(
      'ChatComposerActionContext',
      [
      { name: 'send', text: 'Sends the trimmed text and clears the box.', types: ['() => void'] },
      { name: 'value', text: 'The text as typed.', types: ['string'] },
      { name: 'empty', text: 'The text is blank.', types: ['boolean'] },
      { name: 'disabled', text: 'The composer is disabled.', types: ['boolean'] }
      ],
      'What the function child of ChatComposer.Action receives.'
    )
  ],
  donts: ['Put a second send button next to the built-in one. Use ChatComposer.Action.'],
  dos: ['Keep the draft when sending fails.', 'Give each extra button an accessible name.'],
  examples: [
    {
      title: 'Send a message',
      code: { rust: sendAMessageRust, tsx: sendAMessageTsx },
      component: SendAMessage,
      text: 'Enter sends and Shift+Enter breaks the line. The button stays off while the text is blank.'
    },
    {
      title: 'Slots around the box',
      code: { rust: slotsAroundTheBoxRust, tsx: slotsAroundTheBoxTsx },
      component: SlotsAroundTheBox,
      text: 'Controls go before and after the text box, in a fixed order.'
    },
    {
      title: 'A custom action',
      code: { rust: aCustomActionRust, tsx: aCustomActionTsx },
      component: ACustomAction,
      text: 'The send button can become a Stop button while a reply arrives.'
    },
    {
      title: 'Keep a draft that fails',
      code: { rust: keepADraftThatFailsRust, tsx: keepADraftThatFailsTsx },
      component: KeepADraftThatFails,
      text: 'A controlled box keeps its text until you clear it. The first try fails here.'
    }
  ],
  instead: [
    { name: 'Input', text: 'A longer text that is saved with a form. Use Input.TextArea.' },
    { name: 'Command', text: 'Running an action by typing.' }
  ],
  keyboard: [
    { keys: ['Enter'], text: 'Sends the message from the text box.' },
    { keys: ['Shift+Enter'], text: 'Breaks the line.' },
    { keys: ['Tab'], text: 'Moves through the buttons and the text box.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'A message box that grows with its text, with a send button and room for other controls.'
}

export default page
