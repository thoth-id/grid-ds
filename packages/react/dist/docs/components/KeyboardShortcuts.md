# KeyboardShortcuts

Group: Overlays

Import: `import { KeyboardShortcuts } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface KeyboardShortcutsProps {
  defaultOpen?: boolean;
  groups: KeyboardShortcutsGroup[];
  /** The key that opens it from anywhere, `?` by default. `false` or `null` turns it off. */
  hotkey?: string | false | null;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** The heading and accessible name. Default "Keyboard shortcuts", translated. */
  title?: string;
  trigger?: ReactElement;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
```

A `Dialog` that lists the keyboard shortcuts of an app, like the "Keyboard shortcuts" dialog of GitHub. Groups are bordered boxes with a title row, then one row per shortcut: the label on the left and one key cap per key on the right. Groups flow into two columns when the dialog is wide enough and stack on narrow screens.

- `groups`: `{label, items: {label, keys}[]}[]`. `keys` is split like a menu `shortcut` (spaces, then `+` or after leading `⌃ ⌥ ⇧ ⌘`): `'G D'` is two caps, `'⌘K'` and `'Ctrl+K'` too. An array lists alternatives, shown with a muted "or" (`['O', '↵']`).
- `hotkey`: the key that opens it from anywhere, `'?'` by default. `false` or `null` turns it off. It is ignored on purpose while focus is in a field or anywhere inside a form, so nobody loses work (see below).
- `title`: heading and accessible name, "Keyboard shortcuts" by default (translated). `width` (default up to 720px), `trigger` (an element that opens it), as in `Dialog`.
- Opening and closing follow ADR 0009: `defaultOpen`, or `open` with `onOpen` and `onClose`, or a ref with `open()` and `close()` (`OpenHandle`). Esc and the close button close it; focus returns to where it was.
- Screen readers: the key caps are hidden from them, since the keys are the content here. Each row instead reads its label followed by the keys in words: "Go to dashboard: G then D", "Open command palette: Command K", "Open: O or Enter". Symbol keys (`⌘ ⌃ ⌥ ⇧ ↵ ↑ ↓ ← →`) get their names from the language table, the other keys are read as written.

## Binding keys safely

Grid does not bind keys. `ignoresShortcut(event)` (exported) is the guard the `hotkey` uses, and the one to call first in your own single-key shortcuts (`G D`, `N`, `J`). It is true, so you must do nothing, when:

- the target or the focused element is an `input`, `textarea`, `select`, a `contenteditable`, or has the role `textbox`, `combobox`, `searchbox`, `spinbutton`, `listbox` or `slider`;
- focus is anywhere inside a `<form>` (a checkbox or a button of a half-filled form counts);
- an IME is composing (`isComposing`, key code 229), the key is held down (`repeat`), or another handler already called `preventDefault()`;
- Ctrl, Meta or Alt is held, so `Ctrl+K` is never a typed key. Shift is allowed (`?` needs it, so add your own `shiftKey` check for letters), and so are AltGr (layouts that type `?` or `@` with it) and, on macOS, Option with one character;
- another `[aria-modal="true"]` is open.

```js
document.addEventListener('keydown', (e) => {
  if (e.shiftKey || Grid.ignoresShortcut(e)) return
  if (e.key === 'n') newProject()
})

h(KeyboardShortcuts, {
  groups: [
    { label: 'Site-wide', items: [
      { label: 'Show keyboard shortcuts', keys: '?' },
      { label: 'Go to dashboard', keys: 'G D' },
      { label: 'Open', keys: ['O', '↵'] }
    ] }
  ]
})
```

Do: list only shortcuts that work, and group them by where they work.
Don't: bind a single key without `ignoresShortcut`, or the user loses work typing in a field.
