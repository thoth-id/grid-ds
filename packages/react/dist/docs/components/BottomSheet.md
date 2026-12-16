# BottomSheet

Group: Mobile

Import: `import { BottomSheet } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BottomSheetProps {
  children?: BottomSheetSlot;
  className?: string;
  contained?: boolean;
  defaultOpen?: boolean;
  defaultSnap?: number;
  footer?: BottomSheetSlot;
  hideClose?: boolean;
  label?: string;
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Adds padding to the body. */
  padded?: boolean;
  snap?: number;
  snapPoints?: Array<string | number>;
  title?: string;
  trigger?: ReactElement;
  onClose?: () => void;
  onOpen?: () => void;
  onSnapChange?: (index: number) => void;
}
```

A modal sheet that rises from the bottom, with a square drag handle, snap points and drag to dismiss. It follows `Dialog`: focus moves in, Tab is trapped, Escape closes, focus returns to the trigger, a tap on the scrim (`--gds-scrim`) closes it.

- `title` (or `label` when there is no visible title), `children` (or `(close) => node`), `footer` (node or `(close) => node`).
- `open`/`defaultOpen`/`onOpen`/`onClose` and a ref with `open()` and `close()`, or `trigger` (a button element) like `Dialog`.
- `snapPoints`: heights as `'40%'`, pixels or `'auto'` (default `['50%']`). `snap`/`defaultSnap`/`onSnapChange` use the index. Use `'auto'` alone, not mixed with others.
- Drag the handle or title area up or down; on release it goes to the nearest snap point, or closes when it is nearer to closed (a fast downward flick counts). Only the handle and header have `touch-action: none`, so the body still scrolls. The handle is also a button: click cycles the snap points, Up and Down arrows move between them.
- The sheet is capped below the top safe area and pads the bottom with `env(safe-area-inset-bottom)`. The page does not scroll behind it.
- `contained`: positions the sheet inside the nearest positioned ancestor instead of the viewport (previews, phone frames).
- `padded`: adds `--gds-space-4` padding around the body (the footer already has it), for plain content. Leave it off when the body holds a `List` or other edge-to-edge rows.
- `hideClose` removes the close button from the header. Transitions turn off under `prefers-reduced-motion`.
- Built-in text: `mobile.sheet.resize`, `mobile.sheet.close`.

Do: put the primary action in `footer`.
Don't: nest a sheet in a sheet; use `Dialog` for decisions that need an answer.
