# AppShell

Group: Layout

Import: `import { AppShell } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AppShellProps {
  /**
   * Width in px under which `AppShell.Aside` stacks under the content, and both scroll together
   * in one column. Default 1200.
   */
  asideBreakpoint?: number;
  /**
   * Width in px under which the shell is in phone mode. Default 800. With an `AppShell.TabBar` the
   * sidebar and the menu button are hidden and the tab bar sits at the bottom. Without it,
   * the sidebar moves into a left `Dialog` opened by a menu button.
   */
  breakpoint?: number;
  breadcrumb?: BreadcrumbProps['items'];
  /**
   * `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` and `AppShell.Actions`
   * fill the top bar, `AppShell.Content` is the page, `AppShell.Aside` is a column beside it and
   * `AppShell.TabBar` holds the `TabBar` shown in phone mode.
   */
  children?: ReactNode;
  className?: string;
  /** The sidebar as an icon-only rail, controlled. The sidebar of the phone menu is never collapsed. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  height?: number | string;
  label?: string;
  menuTitle?: string;
  sections: SidebarProps['sections'];
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}
```

Page frame for the Product variant: a `Sidebar` on the left, a top bar, a scrolling content area and an optional side column. Under 800px the sidebar moves into a left `Dialog`, opened by a menu button in the top bar, or is replaced by a bottom `TabBar`.

- `sections` and `label`: passed to `Sidebar`. `menuTitle` names the sheet (default "Menu").
- `collapsed`, `defaultCollapsed`, `onCollapsedChange` and `showCollapseToggle`: the sidebar as an icon-only rail (see `Sidebar`). The phone menu is never collapsed. With `GridProvider linkComponent` the phone menu closes when an item's link is followed.
- `breadcrumb`: `Breadcrumb` items, hidden on narrow screens.
- Parts as children: `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` (a node such as an `Input`) and `AppShell.Actions` (buttons on the right) fill the top bar, and `AppShell.Content` is the page. The shell has a fixed layout, so each part goes to its own place whatever its order. Flat exports: `AppShellHeader`, `AppShellFooter`, `AppShellSearch`, `AppShellActions`, `AppShellContent`. Only the first of each part is used, and children that are not parts are ignored; development builds warn once about both. A part wrapped in your own component is not found. The search is 360px wide (shrinks to 160px) and anchored next to the actions; the breadcrumb takes the free space and cuts the current page with an ellipsis, so the search does not move with the breadcrumb length.
- `AppShell.Aside` is a column on the right of the content with its own scroll and a left border. Its width is `--gds-shell-aside` (default 320px). `label` names its `<aside>` landmark (default "Side panel"). Under `asideBreakpoint` (px, default 1200) it stacks under the content: both then scroll together in one column and the aside is full width with a top border. Nothing is hidden.
- `AppShell.TabBar` takes the app's own `TabBar` as its child (items, `value` and `onValueChange` stay in the app). Under `breakpoint` (px, default 800, also the width where the sidebar becomes a `Dialog`) the sidebar and the menu button are hidden and the tab bar sits at the bottom of the shell. Above it the tab bar is hidden. Do not set `fixed` on that `TabBar`: the shell lays it out as a row (a fixed one is made static). Without the part, narrow screens keep the menu button and the `Dialog`. Flat exports: `AppShellAside`, `AppShellTabBar`.
- The breakpoints follow the viewport width, not the width of the shell's container. With the default values (800 and 1200) CSS media queries lay out the shell, so the server render is already right on a phone. A custom `breakpoint` or `asideBreakpoint` is read with `matchMedia`: the server render shows the wide layout and the client switches before paint. The aside only stacks when there is an `AppShell.Aside`. The preview can only show the wide layout, since a narrow wrapper does not change the viewport.
- The first element of the shell is a "Skip to content" link, visible only when focused. It moves focus to the `AppShell.Content` `<main>` and leaves the URL alone.
- `height`: CSS height of the shell (default `100vh`). Only the content area scrolls.
- Put a `PageHeader` first in `AppShell.Content`, then the page body. `gds-shell-page` pads the body and `gds-shell-stack` spaces its sections.

Do: use one shell per app and change only the children between pages.
Don't: add a second sidebar or a second top bar inside the content.
