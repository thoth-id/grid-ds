# TabBar

Group: Mobile

Import: `import { TabBar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TabBarProps {
  className?: string;
  defaultValue?: string;
  fixed?: boolean;
  items: TabBarItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
```

Bottom navigation for the App variant: 3 to 5 items, each an icon over a label, with an optional badge count. Fixed to the bottom with `env(safe-area-inset-bottom)` padding and a 1px top line. The active item is `ink` with a semibold label; the others are `ink-muted`. Targets are at least 44px.

- `items`: `{value, label, icon, badge?, badgeLabel?, href?, disabled?, onClick?}`. More than 5 are ignored. `badge` shows a count, `99+` above 99. `badgeLabel` is the accessible text of that badge ("3 new orders"), read after the label as "Orders, 3 new orders". Pass it in the language of the page: a count can mean unread, pending or anything else, so Grid has no default word for it. Without `badgeLabel` the item is read as "Orders, 3".
- `value`/`defaultValue`/`onValueChange(value)`: the active item.
- `label`: name of the landmark (default "Main navigation", key `mobile.tabbar.label`).
- `fixed={false}`: lays out in the flow instead of fixing it to the viewport, for frames and previews. When fixed, add bottom padding to the page so content is not hidden.
- Pattern: a `nav` landmark with `aria-current="page"` on the active item, not `role="tablist"`. A tablist swaps panels inside one page and needs `aria-controls` to a tabpanel; this bar moves between screens, which is navigation. Items are buttons, or links when `href` is set.
- Keyboard: one tab stop (the active item, or the first enabled one when `value` matches none). Left and Right move focus between items, Home and End jump to the first and last. Moving focus does not navigate; Enter or Space does.

Do: keep the same 3 to 5 destinations on every screen.
Don't: use it for actions or for switching views inside a page (`Tabs`, `SegmentedControl`).

`icon` is a Material Symbols name or your own node (24px). With `GridProvider linkComponent`, items with `href` use your router's link; a Cmd, Ctrl or middle click opens a new tab and leaves the selected item as it is.
