# TabBar

Group: Mobile

Import: `import { TabBar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}
```

Bottom navigation for the App variant: 3 to 5 items, each an icon over a label, with an optional badge count. Fixed to the bottom with `env(safe-area-inset-bottom)` padding and a 1px top line. The active item is `ink` with a semibold label; the others are `ink-muted`. Targets are at least 44px.

- `items`: `{value, label, icon, badge?, href?, disabled?, onClick?}`. More than 5 are ignored. `badge` shows a count, `99+` above 99, and is read as "3 unread" (`mobile.tabbar.unread`).
- `value`/`defaultValue`/`onChange(value)`: the active item.
- `label`: name of the landmark (default "Main navigation", key `mobile.tabbar.label`).
- `fixed={false}`: lays out in the flow instead of fixing it to the viewport, for frames and previews. When fixed, add bottom padding to the page so content is not hidden.
- Pattern: a `nav` landmark with `aria-current="page"` on the active item, not `role="tablist"`. A tablist swaps panels inside one page and needs `aria-controls` to a tabpanel; this bar moves between screens, which is navigation. Items are buttons, or links when `href` is set.
- Keyboard: one tab stop (the active item). Left and Right move focus between items, Home and End jump to the first and last. Moving focus does not navigate; Enter or Space does.

Do: keep the same 3 to 5 destinations on every screen.
Don't: use it for actions or for switching views inside a page (`Tabs`, `SegmentedControl`).
