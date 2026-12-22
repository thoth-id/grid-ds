# AlertDialog

A modal that interrupts for a decision that matters. Like a `Dialog` announced as an `alertdialog`, with the buttons built in and no close button.

- `title` and `description` are required. `actionLabel` (default Confirm) and `cancelLabel` (default Cancel). `width` (number or CSS length) sets the dialog width; `children` render below the description, except `AlertDialog.Trigger`.
- `destructive` makes the action a primary button with `tone="danger"`.
- Focus starts on Cancel. Escape and Cancel close it; a click on the scrim does not.
- `onAction` may return a promise: the button shows a Spinner and the dialog stays open (Cancel and Escape are off) until it resolves. If it rejects, the error message shows inline and focus returns to Cancel.
- `AlertDialog.Trigger` (flat export `AlertDialogTrigger`) wraps the element that opens it, as `Dialog.Trigger`; or `open` / `defaultOpen` / `onOpen` / `onClose`, or a ref with `open()` and `close()`.
- Text: `extras.alertDialog.cancel`, `.confirm`, `.error`.

Do: name the action with the verb ("Delete project") and say what will be lost.
Don't: use it for information the person can ignore; use `Alert` or `Banner`.
