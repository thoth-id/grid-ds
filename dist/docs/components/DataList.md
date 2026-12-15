# DataList

Group: Data

Import: `import { DataList } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DataListProps {
  items: {
    label: ReactNode;
    value: ReactNode;
  }[];
  className?: string;
}
```

Label and value pairs in rows split by `line`, for detail pages and summaries.

- `items`: `{label, value}[]`; `value` can be any node.

Do: keep labels short and in the same order across records.
Don't: use for data that people compare across records; use `Table`.
