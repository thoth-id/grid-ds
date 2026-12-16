# ChatComposer

Group: Data

Import: `import { ChatComposer } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChatComposerProps {
  autoFocus?: boolean;
  /** `ChatComposer.Leading`, `.Trailing` and `.Action` slots. */
  children?: ReactNode;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  label?: string;
  maxRows?: number;
  placeholder?: string;
  /** Ref to the textarea, to focus it or read the selection. */
  textareaRef?: Ref<HTMLTextAreaElement>;
  value?: string;
  onAttach?: () => void;
  onSend?: (text: string) => void;
  onValueChange?: (value: string) => void;
}
```

A message box: optional slots, a textarea that grows to 6 lines (`maxRows`), and a send button that stays disabled while the text is empty.

- Enter sends, Shift+Enter adds a new line (not while an input method is composing). `onSend(text)` gets the trimmed text and the box clears.
- `value` / `defaultValue` / `onValueChange`, `placeholder`, `label`, `disabled`, `autoFocus`, `textareaRef` (object or callback ref of the textarea).
- Slots are children, picked by type and placed in a fixed order whatever order you write them: `onAttach` button, `<ChatComposer.Leading>`, the textarea, `<ChatComposer.Trailing>`, then the action. Any other child is ignored. `onAttach` still adds an attach button first; prefer `Leading` for anything new.
- `<ChatComposer.Action>` replaces the built-in Send button with whatever the page needs (Send, Stop, a microphone). Its child is a node, or a function that gets `{send, value, empty, disabled}`: `send()` sends the trimmed text and clears the box, `empty` is true for blank text. Without it the default Send stays.
- Without `onSend` nothing can send: the default button is disabled, Enter does nothing and the text is kept, while the textarea stays usable. Add or drop `onSend` to block or allow sending.
- Text: `extras.chat.attach`, `.send`, `.message`, `.placeholder`.

Do: keep the draft if sending fails (control `value` and clear it yourself).
