# Sheet

Group: Overlays

Import: `import { Sheet } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SheetProps extends DialogProps {
  side?: DialogSide;
}
```

Panel that slides in from an edge over a `scrim`: filters, details, mobile menus. A `Dialog` with `side`.

- `side`: `right` (default), `left` or `bottom` (a drawer on phones). Other props as `Dialog`: `label`, `showClose` (default true), `open`, `onOpen`, `onClose` and the ref. The parts are the same, in the order written: `Sheet.Trigger` (the element that opens it), `Sheet.Header`, `Sheet.Title`, `Sheet.Description`, `Sheet.Content` and `Sheet.Footer` (flat exports `SheetTrigger`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetContent`, `SheetFooter`). `Sheet.Title` and `Sheet.Description` name and describe the panel. A part wrapped in your own component is not found. The name and loose-children warnings of `Dialog` apply.
- The content scrolls; header and footer stay.

Do: use `bottom` in the App variant, `right` on desktop.
Don't: put a whole page flow in it.
