# ChatMessage

Group: Data

Import: `import { ChatMessage } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChatMessageProps {
  author?: string;
  own?: boolean;
  time?: string | number | Date;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
  grouped?: boolean;
  locale?: string;
  className?: string;
  children?: React.ReactNode;
}
```

One message: author, time, a square bubble, file rows and, for your own messages, a status icon.

- `author`, `time`, `own`, `status` (`sent` one check, `delivered` two, `read` two in `ink`), `attachments` (`{name, size, href}` as file rows), `grouped` hides the header, `locale`.
- Text: `extras.chat.sent`, `.delivered`, `.read` name the status for screen readers.

Do: use it inside `ChatThread`, which sets `grouped` for you.
