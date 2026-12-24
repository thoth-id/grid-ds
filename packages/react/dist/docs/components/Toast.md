# Toast

Group: Feedback

Import: `import { Toast } from '@thoth-dev/grid-ds';`

Short messages that appear at the bottom right and close on their own after 5 seconds. Call `Toast.show()` from anywhere, also outside components.

- `GridProvider` draws them, so mount it once at the root. There is no component to render.
- `Toast.show(text)` or `Toast.show({title, description?, tone?, action?: {label, onClick}, duration?, onClose?})`. `tone`: `neutral`, `info`, `success`, `warning`, `danger`. Shows at most 3.
- It returns the toast id. `Toast.close(id)` closes it from code and does nothing when it is already closed.
- The time stops while the pointer is over a toast or the focus is in one, and goes on with what was left.
- `duration: Infinity` keeps it until the user or `Toast.close` closes it, for work without a known end, such as an upload.
- `onClose` runs once when the toast closes, whether by the user, the timeout, `Toast.close` or a newer toast pushing it out. It also runs after the action button.

Do: confirm actions that happen out of view and offer Undo.
Don't: put errors that need a decision here; use `Alert` or `Confirm`.

On a phone width (800px or less, or a narrow `AppShell`) the toasts show above a `TabBar` or `ChatComposer` at the bottom of the screen.
