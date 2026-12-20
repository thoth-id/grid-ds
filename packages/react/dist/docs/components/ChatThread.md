# ChatThread

Group: Data

Import: `import { ChatThread } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChatThreadProps<M extends ChatThreadItem = ChatMessageData> {
  /**
   * Read to screen readers when a message from someone else arrives. Return a string (polite),
   * `{ text, level }` or null to stay silent.
   */
  announce?(message: M): ChatThreadAnnouncement | string | null;
  /** `ChatThread.Footer` after the last message and `ChatThread.Empty` shown when there are no messages. */
  children?: ReactNode;
  className?: string;
  height?: number | string;
  label?: string;
  locale?: string;
  /**
   * Maximum width of the centered column (messages, day separators, footer, empty).
   * The scroll area stays full width.
   */
  maxWidth?: number | string;
  messages: M[];
  /** Renders each message yourself. Required when messages are not `ChatMessageData`. */
  renderMessage?(message: M, context: ChatThreadContext): ReactNode;
}
```

A scrollable conversation with day separators and grouped messages. Pair it with `ChatComposer`.

- `messages`: `{id, author, own, time, text, status, attachments}`. `locale` formats times and dates.
- Consecutive messages from the same author within 5 minutes share one header. Own messages align right on `surface-pressed`; others sit on `surface`. All bubbles are square.
- It scrolls to the bottom on a new message, unless the reader scrolled up (their own messages always scroll). It also stays at the bottom while the last message or the footer grows (streaming text, a typing indicator).
- Hidden and shown again (an inactive tab, `display:none`): scroll events are ignored while the thread has no size, and a thread that was at the bottom goes back to the bottom when it is shown, also after messages arrived meanwhile. A reader who had scrolled up keeps their position.
- `renderMessage(message, {grouped, newDay, locale, index})` draws each row yourself: rich `ChatMessage` children, reply cards, step lists or any node. Day separators and the scroll behaviour stay. Messages then need only `id`, `time` and what your renderer reads (`text` becomes optional, and the message type is inferred).
- `announce(message)` returns the text for the live regions, or `null` to stay silent. A string is read politely; `{ text, level }` with `level` `'polite'` or `'assertive'` can interrupt (use `assertive` for errors or urgent messages). There are two hidden regions (`role="status"` and `role="alert"`); using one clears the other, and the same text twice in a row is read twice. Without `announce` the text is "New message from {author}: text"; a message without `text` is not announced. Own messages are never announced.
- `height` (default 360px), `label`.
- `maxWidth` (number or CSS length): the column with messages, day separators, footer and empty is centered with this maximum width, while the scroll area (and its scrollbar) stays full width.
- Parts, as children (flat exports `ChatThreadFooter`, `ChatThreadEmpty`):
  - `ChatThread.Footer`: a row after the last message, inside the scrolling area but outside the `role="log"` list, so its updates are not read as messages. Use it for a typing indicator, live status, suggestion buttons or an inline panel (give a status line its own `role="status"`).
  - `ChatThread.Empty`: centered in the thread when `messages` is empty. Write the content yourself (icon, text, suggestion buttons); the Footer still renders.
- Text: `extras.chat.messages`, `.today`, `.yesterday`, `.newMessage` (with `{author}`), plus the `ChatMessage` ones.
