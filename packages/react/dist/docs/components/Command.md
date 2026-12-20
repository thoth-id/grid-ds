# Command

Group: Navigation

Import: `import { Command } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CommandProps {
  autoFocus?: boolean;
  /** `Command.Empty` replaces the text shown when nothing matches. */
  children?: ReactNode;
  className?: string;
  defaultQuery?: string;
  groups: CommandGroup[];
  label?: string;
  placeholder?: string;
  onSelect?: (item: CommandItem) => void;
}
```

Search box over a grouped list of pages and actions, run with the keyboard. `CommandDialog` shows it over the page.

- `groups`: `{label?, items: {label, onSelect?, icon?, shortcut?, keywords?, disabled?}[]}[]`. `placeholder`, `onSelect(item)`. `Command.Empty` (also `CommandEmpty`) as a child replaces the text shown when nothing matches (default from `GridProvider`); a part wrapped in your own component is not found. `label` names the list for screen readers, `autoFocus` focuses the search box, `defaultQuery` sets the first text. A `shortcut` shows one key cap per key, split like the menus' (spaces, then `+` or after leading `⌃ ⌥ ⇧ ⌘`).
- Keys: ArrowDown and Tab move the active item down, ArrowUp and Shift+Tab move it up (both wrap around), Enter runs it. Focus stays in the search box (Tab never leaves the palette), which shows the 2px focus ring while it has focus.
- Filtering ignores case and accents and also searches `keywords`.
- `CommandDialog`: same props plus `open`/`defaultOpen`, `onOpen`, `onClose`, a ref with `open()` and `close()`, and `hotkey` (e.g. `"k"` for Cmd+K or Ctrl+K, or a full key string such as `"mod+shift+p"`). The hotkey works in fields and joins the registry of `useShortcuts`, so it is listed in `KeyboardShortcuts` and a second binding on the same key is reported in development. It closes after a choice.
- Grid does not run the `shortcut` of items (`G D`, `N`) on its own: the app declares them with `defineShortcuts` and binds them with `useShortcuts`, which keeps them from running while the user types or works in a form (see `KeyboardShortcuts`). `formatShortcut(keys)` turns a catalog key into the `shortcut` text.

Do: offer every main page and action here in Product apps.
Don't: make it the only way to reach something.
