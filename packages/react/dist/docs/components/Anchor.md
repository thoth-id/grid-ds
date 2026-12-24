# Anchor

Group: Overlays

Import: `import { Anchor } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AnchorProps {
  /** Where the panel lines up along the trigger. Defaults to `start`. */
  align?: AnchorAlign;
  /** `Anchor.Trigger` and `Anchor.Content`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /** Opens on the opposite side when the panel does not fit in the viewport. Defaults to true. */
  flip?: boolean;
  /** `click` toggles on press. `hover` opens after a short delay on hover, at once on focus, and never takes the focus. */
  mode?: 'click' | 'hover';
  /** Gap between the trigger and the panel, in px. Defaults to 4. */
  offset?: number;
  /** Controlled state. The anchor asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** The side of the trigger the panel opens on. Defaults to `bottom`. */
  side?: AnchorSide;
  onClose?: () => void;
  onOpen?: () => void;
}
```

Unstyled floating panel hung from a trigger, the base to build your own (a swatch picker, a mention list, a custom menu). It has no border, padding or shadow: style `Anchor.Content` with a `className` and tokens. `Popover` is Anchor plus the Grid box.

- Parts as children: `Anchor.Trigger` wraps one element, the opener (its own `onClick` still runs; `preventDefault()` keeps it from toggling), and `Anchor.Content` is the panel. Each also has a flat export (`AnchorTrigger`, `AnchorContent`). `Anchor.Content` takes `className`, `style`, `label` (`aria-label`) and `role`.
- `side`: `bottom` (default), `top`, `left` or `right` of the trigger. `align`: `start` (default), `center` or `end` along the trigger. `offset`: gap in px (default 4).
- `flip` (default true): when the panel does not fit on its side inside the window, it opens on the opposite side if that has more room. It also shifts along the other axis to stay inside the window (8px from the edge). It is measured before paint, again on resize and scroll while open, and when the content changes. `data-side` on the panel tells the side it ended on. A panel that fits is not moved.
- `mode`: `click` (default) toggles on press and moves focus into the panel (the first control, or the panel itself). `hover` opens after 300ms on hover or at once on focus, closes 150ms after leaving, and never takes focus.
- Esc, a press outside, focus leaving the anchor and focus return to the trigger come from the shared base. In `hover` mode focus is left alone.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. A ref gives `open()` and `close()` (`OpenHandle`).
- Accessibility: in `click` mode the trigger gets `aria-expanded` and `aria-controls`, and `aria-haspopup` when `role` is `dialog`, `menu`, `listbox`, `tree` or `grid`. Anchor sets no role on the panel, except `group` when you pass `label` without `role` (a name needs a role): pass `role` and `label` for what you build (a dialog for a form, a listbox for choices) and give it the keyboard that role needs. In `hover` mode the trigger gets `aria-describedby` and the content must not hold anything essential.

Do: give the panel a role, a name and a visible focus style.
Don't: use it for a plain box with the Grid look (use `Popover`) or for a menu (use `Menu`).

```js
h(Anchor, { side: 'right', align: 'center' },
  h(Anchor.Trigger, null, h(Button, null, 'Tone')),
  h(Anchor.Content, { role: 'dialog', label: 'Tone', className: 'swatches' }, swatches))
```
