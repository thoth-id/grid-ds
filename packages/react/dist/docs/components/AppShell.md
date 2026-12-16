# AppShell

Group: Layout

Import: `import { AppShell } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AppShellProps {
  breadcrumb?: BreadcrumbProps['items'];
  /**
   * `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` and `AppShell.Actions`
   * fill the top bar, and `AppShell.Content` is the page.
   */
  children?: ReactNode;
  className?: string;
  height?: number | string;
  label?: string;
  menuTitle?: string;
  sections: SidebarProps['sections'];
}
```

Page frame for the Product variant: a `Sidebar` on the left, a top bar and a scrolling content area. Under 800px the sidebar moves into a left `Sheet`, opened by a menu button in the top bar.

- `sections` and `label`: passed to `Sidebar`. `menuTitle` names the sheet (default "Menu").
- `breadcrumb`: `Breadcrumb` items, hidden on narrow screens.
- Parts as children: `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` (a node such as an `Input`) and `AppShell.Actions` (buttons on the right) fill the top bar, and `AppShell.Content` is the page. The shell has a fixed layout, so each part goes to its own place whatever its order. Flat exports: `AppShellHeader`, `AppShellFooter`, `AppShellSearch`, `AppShellActions`, `AppShellContent`. Only the first of each part is used, and children that are not parts are ignored; development builds warn once about both. A part wrapped in your own component is not found.
- `height`: CSS height of the shell (default `100vh`). Only the content area scrolls.
- Put a `PageHeader` first in `AppShell.Content`, then the page body. `gds-shell-page` pads the body and `gds-shell-stack` spaces its sections.

Do: use one shell per app and change only the children between pages.
Don't: add a second sidebar or a second top bar inside the content.
