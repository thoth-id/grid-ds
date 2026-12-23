# Command

Group: Navigation

Import: `import { Command } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CommandProps {
  /** Focuses the search box on mount, with `inline`. The modal always focuses it. */
  autoFocus?: boolean;
  /** `Command.Trigger` opens it and `Command.Empty` replaces the text shown when nothing matches. */
  children?: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  defaultQuery?: string;
  groups: CommandGroup[];
  /** `k` opens it with Cmd or Ctrl and K. A full key string such as `mod+shift+p` also works. */
  hotkey?: string;
  /**
   * Shows it in the page instead of in a modal. `defaultOpen`, `hotkey`, `open`, `onOpen`, the ref and
   * `Command.Trigger` do nothing then, and `onClose` runs on Esc.
   */
  inline?: boolean;
  label?: string;
  /** Controlled state. The modal asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  placeholder?: string;
  onClose?: () => void;
  onOpen?: () => void;
  onSelect?: (item: CommandItem) => void;
}
```

Search box over a grouped list of pages and actions, run with the keyboard. It opens in a modal over the page; `inline` shows it in the page instead.

- `groups`: `{label?, items: {label, onSelect?, icon?, shortcut?, keywords?, disabled?}[]}[]`. `placeholder`, `onSelect(item)`. `Command.Empty` (also `CommandEmpty`) as a child replaces the text shown when nothing matches (default from `GridProvider`); a part wrapped in your own component is not found. `label` names the list for screen readers, `defaultQuery` sets the first text. A `shortcut` shows one key cap per key, split like the menus' (spaces, then `+` or after leading `⌃ ⌥ ⇧ ⌘`).
- Keys: ArrowDown and Tab move the active item down, ArrowUp and Shift+Tab move it up (both wrap around), Enter runs it. Focus stays in the search box (Tab never leaves the palette), which shows the 2px focus ring while it has focus.
- Filtering ignores case and accents and also searches `keywords`.
- Open it with `Command.Trigger` (also `CommandTrigger`) around one element, `hotkey` (e.g. `"k"` for Cmd+K or Ctrl+K, or a full key string such as `"mod+shift+p"`), a ref with `open()` and `close()`, or `open`/`defaultOpen` with `onOpen` and `onClose`. Escape, a press outside and a choice close it, and focus goes back to where it was. The page behind is inert while it is open.
- The hotkey works in fields and joins the registry of `useShortcuts`, so it is listed in `KeyboardShortcuts` and a second binding on the same key is reported in development.
- `inline`: always visible, with a border, for a page or a panel of your own. The opening props, the ref and `Command.Trigger` do nothing then; `autoFocus` focuses the search box on mount and `onClose` runs on Escape.
- Grid does not run the `shortcut` of items (`G D`, `N`) on its own: the app declares them with `defineShortcuts` and binds them with `useShortcuts`, which keeps them from running while the user types or works in a form (see `KeyboardShortcuts`). `formatShortcut(keys)` turns a catalog key into the `shortcut` text.

Do: offer every main page and action here in Product apps.
Don't: make it the only way to reach something.
