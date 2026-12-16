# ChatMessage

Group: Data

Import: `import { ChatMessage } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChatMessageProps {
  attachments?: ChatAttachment[];
  author?: string;
  /** Message content. `ChatMessage.Actions` renders below the bubble. */
  children?: ReactNode;
  className?: string;
  grouped?: boolean;
  locale?: string;
  own?: boolean;
  status?: ChatStatus;
  time?: string | number | Date;
}
```

One message: author, time, a square bubble, file rows and, for your own messages, a status icon.

- `author`, `time`, `own`, `status` (`sent` one check, `delivered` two, `read` two in `ink`), `attachments` (`{name, size, href}` as file rows), `grouped` hides the header, `locale`.
- `<ChatMessage.Actions>` as a child: buttons for the message (copy, retry, feedback), in a row under the bubble on the same side. All other children stay the message content. They are always visible, never only on hover, and follow the bubble in tab order. Use `IconButton` with `variant="ghost"` and an `aria-label`.
- Text: `extras.chat.sent`, `.delivered`, `.read` name the status for screen readers.

Do: use it inside `ChatThread`, which sets `grouped` for you.
