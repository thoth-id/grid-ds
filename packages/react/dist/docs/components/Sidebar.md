# Sidebar

Group: Navigation

Import: `import { Sidebar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SidebarProps {
  /** `Sidebar.Header` above the sections and `Sidebar.Footer` below them. */
  children?: ReactNode;
  className?: string;
  /** Icon-only rail, controlled. Item names stay announced and show as tooltips. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  label?: string;
  sections: SidebarSection[];
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}
```

Left navigation column on `surface`, with sections, icons, counts, a header and a footer.

- `sections`: `{label?, items: {label, icon?, href?, onClick?, active?, badge?, shortcut?}[]}[]`, `label`. `icon` is a Material Symbols name or your own node (16px, hidden from screen readers). `onClick(event)` gets the click event.
- `GridProvider linkComponent` draws the items with `href` through your router's link (see `GridProvider`).
- Collapsed rail: `collapsed` with `onCollapsedChange`, or `defaultCollapsed`; `showCollapseToggle` draws the button. Only icons show (an item without one shows its first letter), names stay announced and appear in a tooltip on the right, a count badge sits on the icon and any other badge node becomes a dot (read by screen readers, drawn in the tooltip). Section names stay for screen readers. Grid does not save the state: persist it in the app. `Sidebar.Header` and `Sidebar.Footer` are clipped to the rail, so draw a compact version when you control `collapsed`.
- Parts as children: `Sidebar.Header` above the sections and `Sidebar.Footer` below them. The sidebar has a fixed layout, so they sit there whatever their order. Flat exports: `SidebarHeader`, `SidebarFooter`. Only the first of each part is used, and children that are not parts are ignored; development builds warn once about both. A part wrapped in your own component is not found.
- `shortcut` (for example `G D`) is drawn at the end of the item as one `gds-kbd` per key, split like the menus'; it is hidden from screen readers and only labels the keys, you bind them.
- Fills the height of its parent; the list scrolls on its own. When the active item changes or the list changes length (a filter), the list scrolls just enough to show the active item; a click on a visible item does not move it.
- The current page uses `surface-pressed`, not colour.

Do: use in the Product variant; on phones, put the same sections in a `Dialog` with `side="left"`.
Don't: nest more than one level.
