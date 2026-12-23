import { apiPart } from '../../src/page'
import AConversation from '../../../examples/chat_thread/a_conversation'
import aConversationRust from '../../../examples/chat_thread/a_conversation.rs?raw'
import aConversationTsx from '../../../examples/chat_thread/a_conversation.tsx?raw'
import AnEmptyThread from '../../../examples/chat_thread/an_empty_thread'
import anEmptyThreadRust from '../../../examples/chat_thread/an_empty_thread.rs?raw'
import anEmptyThreadTsx from '../../../examples/chat_thread/an_empty_thread.tsx?raw'
import { playground } from './playground'
import SendAndReply from '../../../examples/chat_thread/send_and_reply'
import sendAndReplyRust from '../../../examples/chat_thread/send_and_reply.rs?raw'
import sendAndReplyTsx from '../../../examples/chat_thread/send_and_reply.tsx?raw'
import YourOwnRows from '../../../examples/chat_thread/your_own_rows'
import yourOwnRowsRust from '../../../examples/chat_thread/your_own_rows.rs?raw'
import yourOwnRowsTsx from '../../../examples/chat_thread/your_own_rows.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ChatMessageData, ChatThreadAnnouncement, ChatThreadContext, ChatThreadPartProps, ChatThreadProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<ChatThread>
  <ChatThread.Empty />
  <ChatThread.Footer />
</ChatThread>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<ChatThreadProps>('ChatThread', [
      { name: 'messages', required: true, text: 'The conversation, oldest first.', types: ['ChatMessageData[]'] },
      { def: '360', name: 'height', text: 'Height of the scrolling area.', types: ['number', 'string'] },
      { def: "'Messages'", name: 'label', text: 'Accessible name of the thread.', types: ['string'] },
      { name: 'maxWidth', text: 'Widest the centred column gets.', types: ['number', 'string'] },
      { name: 'renderMessage', text: 'Draws each row yourself. Messages then need only id and time.', types: ['(message, context) => ReactNode'] },
      { name: 'announce', text: 'What a screen reader hears for a new message of someone else.', types: ['(message) => string | ChatThreadAnnouncement | null'] },
      { def: 'GridProvider', name: 'locale', text: 'Language of times and day names.', types: ['string'] },
      { name: 'children', text: 'ChatThread.Footer and ChatThread.Empty.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<ChatThreadPartProps>(
      'ChatThread.Empty and ChatThread.Footer',
      [
      { name: 'children', text: 'Empty fills a thread without messages. Footer is a row after the last one.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the part.', types: ['string'] }
      ],
      'Both also have a flat export, ChatThreadEmpty and ChatThreadFooter, for React Server Components.'
    ),
    apiPart<ChatMessageData>('ChatMessageData', [
      { name: 'id', required: true, text: 'Key of the message.', types: ['RowId'] },
      { name: 'text', required: true, text: 'The message. Optional with renderMessage.', types: ['string'] },
      { name: 'time', required: true, text: 'When it was sent. It splits days and groups.', types: ['string', 'number', 'Date'] },
      { name: 'author', text: 'Name in the header.', types: ['string'] },
      { def: 'false', name: 'own', text: 'Your own message.', types: ['boolean'] },
      { name: 'status', text: 'Icon of your own message.', types: ["'sent'", "'delivered'", "'read'"] },
      { name: 'attachments', text: 'File rows.', types: ['ChatAttachment[]'] }
    ]),
    apiPart<ChatThreadContext>(
      'ChatThreadContext',
      [
      { name: 'grouped', text: 'Follows a message of the same author within 5 minutes.', types: ['boolean'] },
      { name: 'newDay', text: 'A day separator was drawn above it.', types: ['boolean'] },
      { name: 'index', text: 'Position in messages.', types: ['number'] },
      { name: 'locale', text: 'The language in use.', types: ['string'] }
      ],
      'The second argument of renderMessage.'
    ),
    apiPart<ChatThreadAnnouncement>('ChatThreadAnnouncement', [
      { name: 'text', required: true, text: 'What is read.', types: ['string'] },
      { name: 'level', required: true, text: 'assertive interrupts.', types: ["'polite'", "'assertive'"] }
    ])
  ],
  donts: ['Put a typing indicator in messages. Use ChatThread.Footer.'],
  dos: ['Put a composer under it.', 'Give a status in the footer its own role="status".'],
  examples: [
    {
      title: 'A conversation',
      code: { rust: aConversationRust, tsx: aConversationTsx },
      component: AConversation,
      text: 'Days get a separator. Messages of one author within 5 minutes share a header.'
    },
    {
      title: 'Send and reply',
      code: { rust: sendAndReplyRust, tsx: sendAndReplyTsx },
      component: SendAndReply,
      text: 'Your message scrolls into view. The footer shows that a reply is coming.'
    },
    {
      title: 'An empty thread',
      code: { rust: anEmptyThreadRust, tsx: anEmptyThreadTsx },
      component: AnEmptyThread,
      text: 'Offer a first question while there are no messages.'
    },
    {
      title: 'Your own rows',
      code: { rust: yourOwnRowsRust, tsx: yourOwnRowsTsx },
      component: YourOwnRows,
      text: 'renderMessage draws each row. Day separators and scrolling stay.'
    }
  ],
  instead: [
    { name: 'ChatMessage', text: 'A single message.' },
    { name: 'Timeline', text: 'Dated events without authors.' },
    { name: 'LogView', text: 'A stream of machine lines.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the thread, then what is inside it.' },
    { keys: ['Up', 'Down'], text: 'Scrolls the focused thread.' },
    { keys: ['PageUp', 'PageDown'], text: 'Scrolls one page.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or the last message.' }
  ],
  playground,
  summary: 'A conversation that scrolls, with day separators and grouped messages.'
}

export default page
