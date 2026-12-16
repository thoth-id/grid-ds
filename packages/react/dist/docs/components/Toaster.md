# Toaster

Group: Feedback

Import: `import { Toaster } from '@thoth-dev/grid-ds';`

Short messages that appear at the bottom right and close on their own after 5 seconds. Call `toast()` from anywhere.

- Mount `<Toaster />` once, near the root.
- `toast(text)` or `toast({title, description?, tone?, action?: {label, onClick}, duration?})`. `tone`: `neutral`, `info`, `success`, `warning`, `danger`. Shows at most 3.
- `duration: Infinity` keeps it until dismissed.
- `toast()` returns the toast id. `toast.dismiss(id)` closes it from code (a no-op when it is already closed).
- `onDismiss` runs once when the toast closes, whether by the user, the timeout, `toast.dismiss` or a newer toast pushing it out. It also runs after the action button.

Do: confirm actions that happen out of view and offer Undo.
Don't: put errors that need a decision here; use `Alert` or `Dialog`.
