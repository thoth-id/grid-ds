# AppShell

Group: Layout

Import: `import { AppShell } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AppShellProps {
  sections: SidebarProps['sections'];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  search?: React.ReactNode;
  actions?: React.ReactNode;
  label?: string;
  menuTitle?: string;
  height?: number | string;
  className?: string;
  children?: React.ReactNode;
}
```

Page frame for the Product variant: a `Sidebar` on the left, a top bar and a scrolling content area. Under 800px the sidebar moves into a left `Sheet`, opened by a menu button in the top bar.

- `sections`, `header`, `footer`, `label`: passed to `Sidebar`. `menuTitle` names the sheet (default "Menu").
- `breadcrumb`: `Breadcrumb` items, hidden on narrow screens. `search`: a node such as an `Input`. `actions`: buttons on the right.
- `height`: CSS height of the shell (default `100vh`). Only the content area scrolls.
- Put a `PageHeader` first in the children, then the page body. `gds-shell-page` pads the body and `gds-shell-stack` spaces its sections.

Do: use one shell per app and change only the children between pages.
Don't: add a second sidebar or a second top bar inside the content.
