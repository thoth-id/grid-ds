# Dialog

Modal window over an `overlay` backdrop, with header, body and footer split by `line`.

- `title` (required), `description`, `children`, `footer` (node, or a function that receives `close`).
- `trigger`: an element that opens it; or control it with `open` and `onOpenChange`.
- `alert`: makes it an `alertdialog` that only closes from its buttons.
- `width` (default up to 440px). Esc closes, Tab stays inside, focus returns to the trigger.

Do: put the confirm action last and name it with the verb ("Delete project").
Don't: open a dialog from a dialog.
