# Breadcrumb

Group: Navigation

Import: `import { Breadcrumb } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BreadcrumbProps {
  items: {
    label: ReactNode;
    href?: string;
    onClick?: () => void;
  }[];
  label?: string;
  className?: string;
}
```

Path from the top of the app to the current page, separated by `/`.

- `items`: `{label, href?, onClick?}[]`; the last one is the current page and is not a link. `label` names the nav.

Do: use from the third level of depth.
Don't: repeat the page title right under it.
