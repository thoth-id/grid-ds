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

- `side`: `right` (default), `left` or `bottom` (a drawer on phones). Other props as `Dialog`: `title`, `children`, `footer`, `trigger`, `open`, `onOpen`, `onClose` and the ref.
- The body scrolls; header and footer stay.

Do: use `bottom` in the App variant, `right` on desktop.
Don't: put a whole page flow in it.
