# Command

Group: Navigation

Import: `import { Command } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CommandProps {
  autoFocus?: boolean;
  className?: string;
  defaultQuery?: string;
  emptyText?: string;
  groups: CommandGroup[];
  label?: string;
  placeholder?: string;
  onSelect?: (item: CommandItem) => void;
}
```

Search box over a grouped list of pages and actions, run with the keyboard. `CommandDialog` shows it over the page.

- `groups`: `{label?, items: {label, onSelect?, icon?, shortcut?, keywords?, disabled?}[]}[]`. `placeholder`, `emptyText`, `onSelect(item)`. `label` names the list for screen readers, `autoFocus` focuses the search box, `defaultQuery` sets the first text.
- Filtering ignores case and accents and also searches `keywords`.
- `CommandDialog`: same props plus `open`/`defaultOpen`, `onOpen`, `onClose`, a ref with `open()` and `close()`, and `hotkey` (e.g. `"k"` for Cmd+K or Ctrl+K). It closes after a choice.

Do: offer every main page and action here in Product apps.
Don't: make it the only way to reach something.
