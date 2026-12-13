# PageHeader

Group: Layout

Import: `import { PageHeader } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  tabs?: TabsProps;
  className?: string;
}
```

Title block for a page: optional breadcrumb, `h1` title, description, actions on the right, optional tabs, and a `line` underneath.

- `title`, `description`, `actions`: the text and buttons. Actions wrap under the title on narrow screens.
- `breadcrumb`: `Breadcrumb` items shown above the title.
- `tabs`: `Tabs` props (`items`, `value`, `onChange`, `label`). The tab bar sits on the bottom line; render the panels yourself from `onChange`.

Do: keep one primary action in `actions`.
Don't: repeat the title in the breadcrumb's last item and again in a card heading.
