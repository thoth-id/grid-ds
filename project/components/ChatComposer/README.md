# ChatComposer

A message box: attach button, a textarea that grows to 6 lines (`maxRows`), and a send button that stays disabled while the text is empty.

- Enter sends, Shift+Enter adds a new line (not while an input method is composing). `onSend(text)` gets the trimmed text and the box clears.
- `value` / `defaultValue` / `onChange`, `onAttach` (no attach button without it), `placeholder`, `label`, `disabled`.
- Text: `extras.chat.attach`, `.send`, `.message`, `.placeholder`.

Do: keep the draft if sending fails (control `value` and clear it yourself).
