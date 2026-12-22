# BottomSheet

Group: Mobile

Import: `import { BottomSheet } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BottomSheetProps {
  /** `BottomSheet.Trigger`, `.Header`, `.Content` and `.Footer`. The header always sits under the grab handle. */
  children?: ReactNode;
  className?: string;
  contained?: boolean;
  defaultOpen?: boolean;
  defaultSnap?: number;
  /** Accessible name when there is no `BottomSheet.Title`. */
  label?: string;
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Adds padding to the content. */
  padded?: boolean;
  /** Shows the close button in the header. Defaults to true. */
  showClose?: boolean;
  snap?: number;
  snapPoints?: Array<string | number>;
  onClose?: () => void;
  onOpen?: () => void;
  onSnapChange?: (index: number) => void;
}
```

A modal sheet that rises from the bottom, with a square drag handle, snap points and drag to dismiss. It follows `Dialog`: focus moves in, Tab is trapped, the page behind is `inert`, Escape closes, focus returns to the trigger, a tap on the scrim (`--gds-scrim`) closes it.

- Sections are parts passed as children: `BottomSheet.Trigger` (the one element that opens it), `BottomSheet.Header` (holds `BottomSheet.Title`; it always sits under the drag handle, next to the close button), `BottomSheet.Content` (a node, or `(close) => node`) and `BottomSheet.Footer` (node or `(close) => node`), the content and footer in the order written. Flat exports: `BottomSheetTrigger`, `BottomSheetHeader`, `BottomSheetTitle`, `BottomSheetContent`, `BottomSheetFooter`. A part wrapped in your own component is not found.
- `BottomSheet.Title` names the sheet (`aria-labelledby`). `label` is the accessible name when there is no title part; with neither, development builds warn once that the sheet has no name. Only the first `BottomSheet.Header` is used, and children that are not parts render under the header; development builds warn about both.
- `open`/`defaultOpen`/`onOpen`/`onClose` and a ref with `open()` and `close()`, or `BottomSheet.Trigger` like `Dialog.Trigger`.
- `snapPoints`: heights as `'40%'`, pixels or `'auto'` (default `['50%']`). `snap`/`defaultSnap`/`onSnapChange` use the index. Use `'auto'` alone, not mixed with others.
- Drag the handle or title area up or down; on release it goes to the nearest snap point, or closes when it is nearer to closed (a fast downward flick counts). Only the handle and header have `touch-action: none`, so the body still scrolls. The handle is also a button: click cycles the snap points, Up and Down arrows move between them.
- The sheet is capped below the top safe area and pads the bottom with `env(safe-area-inset-bottom)`. The page does not scroll behind it and is `inert`: it is restored on close.
- `contained`: positions the sheet inside the nearest positioned ancestor instead of the viewport (previews, phone frames). Only what is inside that ancestor is made `inert`, so several contained sheets can sit side by side.
- `padded`: adds `--gds-space-4` padding around the content (the footer already has it), for plain content. Leave it off when the content holds a `List` or other edge-to-edge rows.
- `showClose` (default true) shows the close button in the header; `showClose={false}` removes it. Transitions turn off under `prefers-reduced-motion`.
- Built-in text: `mobile.sheet.resize`, `mobile.sheet.close`.

Do: put the primary action in `BottomSheet.Footer`.
Don't: nest a sheet in a sheet; use `Dialog` for decisions that need an answer.
