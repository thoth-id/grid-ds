# Tabs

Group: Navigation

Import: `import { Tabs } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TabsProps {
  className?: string;
  defaultValue?: string;
  items: TabItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
```

Switches between panels of one page; the active tab has a 2px `ink` underline.

- `items`: `{value, label, content?, count?, disabled?}[]`, `value`/`defaultValue`, `onValueChange`, `label`.
- Leave `content` out to use it as page navigation and render the panel yourself.
- Arrow keys, Home and End move between tabs.

Do: keep labels to one or two words.
Don't: use more than about 6 tabs; use a side navigation.
