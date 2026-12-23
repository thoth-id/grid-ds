import { apiPart } from '../../src/page'
import ActionsUnderAMessage from '../../../examples/chat_message/actions_under_a_message'
import actionsUnderAMessageRust from '../../../examples/chat_message/actions_under_a_message.rs?raw'
import actionsUnderAMessageTsx from '../../../examples/chat_message/actions_under_a_message.tsx?raw'
import Attachments from '../../../examples/chat_message/attachments'
import attachmentsRust from '../../../examples/chat_message/attachments.rs?raw'
import attachmentsTsx from '../../../examples/chat_message/attachments.tsx?raw'
import DeliveryStatus from '../../../examples/chat_message/delivery_status'
import deliveryStatusRust from '../../../examples/chat_message/delivery_status.rs?raw'
import deliveryStatusTsx from '../../../examples/chat_message/delivery_status.tsx?raw'
import GroupedMessages from '../../../examples/chat_message/grouped_messages'
import groupedMessagesRust from '../../../examples/chat_message/grouped_messages.rs?raw'
import groupedMessagesTsx from '../../../examples/chat_message/grouped_messages.tsx?raw'
import { playground } from './playground'
import ReceivedAndSent from '../../../examples/chat_message/received_and_sent'
import receivedAndSentRust from '../../../examples/chat_message/received_and_sent.rs?raw'
import receivedAndSentTsx from '../../../examples/chat_message/received_and_sent.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ChatAttachment, ChatMessageActionsProps, ChatMessageProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<ChatMessage>
  <ChatMessage.Actions />
</ChatMessage>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<ChatMessageProps>('ChatMessage', [
      { name: 'children', text: 'Content of the bubble. ChatMessage.Actions goes below it.', types: ['ReactNode'] },
      { name: 'author', text: 'Name in the header. Not shown on your own messages.', types: ['string'] },
      { name: 'time', text: 'Shown in the header, in the format of the locale.', types: ['string', 'number', 'Date'] },
      { def: 'false', name: 'own', text: 'Aligns the message to the right.', types: ['boolean'] },
      { name: 'status', text: 'Icon of your own message.', types: ["'sent'", "'delivered'", "'read'"] },
      { name: 'attachments', text: 'File rows under the text.', types: ['ChatAttachment[]'] },
      { def: 'false', name: 'grouped', text: 'Hides the header. ChatThread sets it for you.', types: ['boolean'] },
      { def: 'GridProvider', name: 'locale', text: 'Language of the time.', types: ['string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<ChatMessageActionsProps>('ChatMessage.Actions', [
      { name: 'children', text: 'Buttons under the bubble, always visible.', types: ['ReactNode'] }
    ]),
    apiPart<ChatAttachment>('ChatAttachment', [
      { name: 'name', required: true, text: 'The file name.', types: ['string'] },
      { name: 'size', text: 'Size as written, such as 184 KB.', types: ['string'] },
      { name: 'href', text: 'Makes the row a download link.', types: ['string'] }
    ])
  ],
  donts: ['Show actions only on hover. People on a phone would not find them.'],
  dos: ['Use it inside ChatThread, which groups messages for you.', 'Give each action button an accessible name.'],
  examples: [
    {
      title: 'Received and sent',
      code: { rust: receivedAndSentRust, tsx: receivedAndSentTsx },
      component: ReceivedAndSent,
      text: 'Your own messages sit on the right and can show a status.'
    },
    {
      title: 'Delivery status',
      code: { rust: deliveryStatusRust, tsx: deliveryStatusTsx },
      component: DeliveryStatus,
      text: 'One check is sent, two are delivered, two in the text colour are read.'
    },
    {
      title: 'Grouped messages',
      code: { rust: groupedMessagesRust, tsx: groupedMessagesTsx },
      component: GroupedMessages,
      text: 'A message that follows one from the same author hides the header.'
    },
    {
      title: 'Attachments',
      code: { rust: attachmentsRust, tsx: attachmentsTsx },
      component: Attachments,
      text: 'File rows go under the text. A row with an address is a link.'
    },
    {
      title: 'Actions under a message',
      code: { rust: actionsUnderAMessageRust, tsx: actionsUnderAMessageTsx },
      component: ActionsUnderAMessage,
      text: 'Copy, retry or feedback buttons sit under the bubble.'
    }
  ],
  instead: [
    { name: 'ChatThread', text: 'A whole conversation that scrolls.' },
    { name: 'Timeline', text: 'Dated events without authors.' },
    { name: 'Alert', text: 'A message from the app.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the file links and the action buttons.' },
    { keys: ['Enter'], text: 'Opens the focused link or presses the button.' },
    { keys: ['Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'One message with its author, time, square bubble, files and status.'
}

export default page
