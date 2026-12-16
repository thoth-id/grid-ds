# PageHeader

Group: Layout

Import: `import { PageHeader } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PageHeaderProps {
  breadcrumb?: BreadcrumbProps['items'];
  /** `PageHeader.Title`, `PageHeader.Description` and `PageHeader.Actions`. The actions sit at the end of the row. */
  children?: ReactNode;
  className?: string;
  tabs?: TabsProps;
}
```

Title block for a page: optional breadcrumb, `h1` title, description, actions on the right, optional tabs, and a `line` underneath.

- Parts as children: `PageHeader.Title`, `PageHeader.Description` and `PageHeader.Actions`. The title and description render in the order written; the actions sit at the end of the row whatever their place, and wrap under the title on narrow screens. Flat exports: `PageHeaderTitle`, `PageHeaderDescription`, `PageHeaderActions`. A part wrapped in your own component is not found.
- `breadcrumb`: `Breadcrumb` items shown above the title.
- `tabs`: `Tabs` props (`items`, `value`, `onValueChange`, `label`). The tab bar sits on the bottom line; render the panels yourself from `onValueChange`.

Do: keep one primary action in `actions`.
Don't: repeat the title in the breadcrumb's last item and again in a card heading.
