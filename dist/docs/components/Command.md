# Command

Group: Navigation

Import: `import { Command } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CommandProps {
  groups: {
    label?: string;
    items: CommandItem[];
  }[];
  placeholder?: string;
  emptyText?: string;
  label?: string;
  onSelect?: (item: CommandItem) => void;
  defaultQuery?: string;
  autoFocus?: boolean;
  className?: string;
}
```

Search box over a grouped list of pages and actions, run with the keyboard. `CommandDialog` shows it over the page.

- `groups`: `{label?, items: {label, onSelect?, icon?, shortcut?, keywords?, disabled?}[]}[]`. `placeholder`, `emptyText`, `onSelect(item)`.
- Filtering ignores case and accents and also searches `keywords`.
- `CommandDialog`: same props plus `open`/`defaultOpen`, `onOpenChange` and `hotkey` (e.g. `"k"` for Cmd+K or Ctrl+K). It closes after a choice.

Do: offer every main page and action here in Product apps.
Don't: make it the only way to reach something.
