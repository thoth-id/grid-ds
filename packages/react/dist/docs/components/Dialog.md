# Dialog

Group: Overlays

Import: `import { Dialog } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DialogProps {
  alert?: boolean;
  children?: ReactNode;
  defaultOpen?: boolean;
  description?: ReactNode;
  footer?: ReactNode | ((close: () => void) => ReactNode);
  open?: boolean;
  title: ReactNode;
  trigger?: ReactElement;
  width?: number | string;
  onOpenChange?: (open: boolean) => void;
}
```

Modal window over an `scrim` backdrop, with header, body and footer split by `line`.

- `title` (required), `description`, `children`, `footer` (node, or a function that receives `close`).
- `trigger`: an element that opens it (its own `onClick` still runs); or control it with `open` and `onOpenChange`.
- `alert`: makes it an `alertdialog` that only closes from its buttons.
- `width` (default up to 440px). Esc closes, Tab stays inside, the rest of the page is `inert` while it is open, focus returns to the trigger.
- `defaultOpen` starts it open.

Do: put the confirm action last and name it with the verb ("Delete project").
Don't: open a dialog from a dialog.
