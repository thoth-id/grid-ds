# ChatThread

A scrollable conversation with day separators and grouped messages. Pair it with `ChatComposer`.

- `messages`: `{id, author, own, time, text, status, attachments}`. `locale` formats times and dates.
- Consecutive messages from the same author within 5 minutes share one header. Own messages align right on `surface-pressed`; others sit on `surface`. All bubbles are square.
- It scrolls to the bottom on a new message, unless the reader scrolled up (their own messages always scroll). A hidden polite live region announces new incoming messages only.
- `renderMessage(message, {grouped, newDay, locale, index})` draws each row yourself: rich `ChatMessage` children, reply cards, step lists or any node. Day separators and the scroll behaviour stay. Messages then need only `id`, `time` and what your renderer reads (`text` becomes optional, and the message type is inferred).
- `announce(message)` returns the text for the live region, or `null` to stay silent. Without it the default text is "New message from {author}: text"; a message without `text` is not announced.
- `height` (default 360px), `label`.
- Text: `extras.chat.messages`, `.today`, `.yesterday`, `.newMessage` (with `{author}`), plus the `ChatMessage` ones.
