# ChatThread

Group: Data

Import: `import { ChatThread } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChatThreadProps {
  messages: ChatMessageData[];
  locale?: string;
  label?: string;
  height?: number | string;
  className?: string;
}
```

A scrollable conversation with day separators and grouped messages. Pair it with `ChatComposer`.

- `messages`: `{id, author, own, time, text, status, attachments}`. `locale` formats times and dates.
- Consecutive messages from the same author within 5 minutes share one header. Own messages align right on `surface-pressed`; others sit on `surface`. All bubbles are square.
- It scrolls to the bottom on a new message, unless the reader scrolled up (their own messages always scroll). A hidden polite live region announces new incoming messages only.
- `height` (default 360px), `label`.
- Text: `extras.chat.messages`, `.today`, `.yesterday`, `.newMessage` (with `{author}`), plus the `ChatMessage` ones.
