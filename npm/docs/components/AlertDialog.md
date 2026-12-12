# AlertDialog

Group: Feedback

Import: `import { AlertDialog } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AlertDialogProps {
  title: React.ReactNode;
  description: React.ReactNode;
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onAction?: () => void | Promise<unknown>;
  width?: number | string;
  children?: React.ReactNode;
}
```

A modal that interrupts for a decision that matters. Like `Dialog` with `alert`, but with the buttons built in.

- `title` and `description` are required. `actionLabel` (default Confirm) and `cancelLabel` (default Cancel).
- `destructive` makes the action a danger button.
- Focus starts on Cancel. Escape and Cancel close it; a click on the scrim does not.
- `onAction` may return a promise: the button shows a Spinner and the dialog stays open (Cancel and Escape are off) until it resolves. If it rejects, the error message shows inline and focus returns to Cancel.
- `trigger`, or `open` / `defaultOpen` / `onOpenChange`.
- Text: `extras.alertDialog.cancel`, `.confirm`, `.error`.

Do: name the action with the verb ("Delete project") and say what will be lost.
Don't: use it for information the person can ignore; use `Alert` or `Banner`.
