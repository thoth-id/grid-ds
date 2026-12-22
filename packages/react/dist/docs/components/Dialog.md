# Dialog

Group: Overlays

Import: `import { Dialog } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DialogProps {
  /** `Dialog.Trigger`, then `Dialog.Header`, `.Content` and `.Footer`, rendered in the order written. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /**
   * Whether Esc, a press outside and the close button close it. Defaults to true. With `false` only the
   * dialog's own buttons (`Dialog.Footer` `close`), the ref and a controlled `open` close it, and
   * `showClose` is ignored.
   */
  dismissible?: boolean;
  /** Accessible name when there is no `Dialog.Title`. */
  label?: string;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Shows the close button in the corner. Defaults to true, and is never shown when not `dismissible`. */
  showClose?: boolean;
  /** Makes it a panel that slides in from an edge instead of a centred dialog. */
  side?: DialogSide;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
```

Modal window over an `scrim` backdrop, with header, body and footer split by `line`. With `side` it is a panel that slides in from an edge: filters, details, mobile menus.

- Sections are parts passed as children, rendered in the order written: `Dialog.Trigger`, `Dialog.Header` (holds `Dialog.Title`), `Dialog.Content` (the body, which can hold `Dialog.Description`) and `Dialog.Footer` (a node, or a function that receives `close`). Each part also has a flat export (`DialogTrigger`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogContent`, `DialogFooter`). A part wrapped in your own component is not found.
- `Dialog.Title` names the dialog (`aria-labelledby`) and `Dialog.Description` describes it (`aria-describedby`); both find their `id` from the dialog. `label` is the accessible name when there is no title part; with neither, development builds warn once that the dialog has no name. Children that are not parts render outside the content and development builds warn about them.
- `Dialog.Trigger` wraps the one element that opens it, and sets `aria-haspopup="dialog"` on it. The element's own `onClick` still runs; `preventDefault()` in it keeps the dialog closed. Or control it with `open`, `onOpen` and `onClose`, or with a ref (`ref.current.open()` and `ref.current.close()`, type `OpenHandle`). `onOpen` and `onClose` run when the user or the ref asks, not when `open` changes from outside.
- `showClose` (default true) draws the close button in the top corner, first in the tab order, with or without a header part; the header, or a content part written first, keeps room for it.
- `dismissible` (default true). With `dismissible={false}` Esc, a press outside and the close button do not close it, and `showClose` is ignored (no close button is drawn): only the dialog's own buttons (`close` in `Dialog.Footer`), the ref and a controlled `open` close it. The role stays `dialog`; `AlertDialog` is the one that announces as `alertdialog`.
- `side`: `right`, `left` or `bottom` (a drawer on phones, `BottomSheet` is the drag version). Without it the dialog is centred. The content scrolls; header and footer stay.
- `width` (default up to 440px, ignored by `side` panels, which are 380px wide). Esc closes, Tab stays inside, the rest of the page is `inert` while it is open, focus returns to the trigger.
- `defaultOpen` starts it open.

Do: put the confirm action last and name it with the verb ("Delete project").
Don't: open a dialog from a dialog.

```js
h(Dialog, null,
  h(Dialog.Trigger, null, h(Button, null, 'Delete')),
  h(Dialog.Header, null, h(Dialog.Title, null, 'Delete project?')),
  h(Dialog.Content, null, h(Dialog.Description, null, 'You cannot undo this.')),
  h(Dialog.Footer, null, (close) => h(Button, { onClick: close }, 'Cancel')))
```
