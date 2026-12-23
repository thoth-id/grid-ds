# Breadcrumb

Group: Navigation

Import: `import { Breadcrumb } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BreadcrumbProps {
  className?: string;
  items: BreadcrumbItem[];
  label?: string;
}
```

Path from the top of the app to the current page, separated by `/`.

- `items`: `{label, icon?, href?, onClick?}[]` (`icon` is a Material Symbols name or a node, `onClick(event)` gets the click); the last one is the current page and is not a link. `label` names the nav. Links use `GridProvider linkComponent` when set.

Do: use from the third level of depth.
Don't: repeat the page title right under it.
