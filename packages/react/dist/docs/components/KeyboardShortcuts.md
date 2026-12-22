# KeyboardShortcuts

Group: Overlays

Import: `import { KeyboardShortcuts } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface KeyboardShortcutsProps {
  /** `KeyboardShortcuts.Trigger`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /**
   * A static list. Without it the dialog lists the shortcuts that are active now (`useShortcuts` and the `hotkey`
   * of `CommandDialog` and this dialog), grouped by their `group`.
   */
  groups?: KeyboardShortcutsGroup[];
  /** The key that opens it from anywhere, `?` by default. `false` or `null` turns it off. */
  hotkey?: string | false | null;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** The heading and accessible name. Default "Keyboard shortcuts", translated. */
  title?: string;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
```

A `Dialog` that lists the keyboard shortcuts of an app, like the "Keyboard shortcuts" dialog of GitHub. Groups are bordered boxes with a title row, then one row per shortcut: the label on the left and one key cap per key on the right. Groups flow into two columns when the dialog is wide enough and stack on narrow screens.

- `groups`: a static list, `{label, items: {label, keys}[]}[]`. `keys` is split like a menu `shortcut` (spaces, then `+` or after leading `⌃ ⌥ ⇧ ⌘`): `'G D'` is two caps, `'⌘K'` and `'Ctrl+K'` too. An array lists alternatives, shown with a muted "or" (`['O', '↵']`). Leave it out to list the shortcuts that are active now (see below).
- `hotkey`: the key that opens it from anywhere, `'?'` by default. `false` or `null` turns it off. It joins the same registry as `useShortcuts`, so it never runs while focus is in a field or anywhere inside a form, and two bindings on the same key are reported in development.
- `title`: heading and accessible name, "Keyboard shortcuts" by default (translated). `width` (default up to 720px), `KeyboardShortcuts.Trigger` (flat export `KeyboardShortcutsTrigger`) as a child wraps an element that opens it, as `Dialog.Trigger`.
- Opening and closing follow ADR 0009: `defaultOpen`, or `open` with `onOpen` and `onClose`, or a ref with `open()` and `close()` (`OpenHandle`). Esc and the close button close it; focus returns to where it was.
- Screen readers: the key caps are hidden from them, since the keys are the content here. Each row instead reads its label followed by the keys in words: "Go to dashboard: G then D", "Open command palette: Command K", "Open: O or Enter". Symbol keys (`⌘ ⌃ ⌥ ⇧ ↵ ↑ ↓ ← →`) get their names from the language table, the other keys are read as written.

## Declare shortcuts once, bind them where they are used

An app lists its shortcuts in one file with `defineShortcuts`, gives the catalog to `GridProvider` and binds ids to functions with `useShortcuts`.

```ts
// shortcuts.ts
import { defineShortcuts } from '@thoth-dev/grid-ds'

export const shortcuts = defineShortcuts({
  'go.dashboard': { keys: 'g d', label: 'Go to dashboard', group: 'Navigation' },
  'project.new': { keys: 'n', label: 'New project', group: 'Projects' },
  'invoice.new': { keys: 'n', label: 'New invoice', group: 'Invoices' },
  'doc.save': { keys: 'mod+s', label: 'Save', group: 'Document' }
})

declare module '@thoth-dev/grid-ds' {
  interface Register { shortcuts: typeof shortcuts }
}
```

```tsx
<GridProvider shortcuts={shortcuts}>
  <KeyboardShortcuts />
  <App />
</GridProvider>

function Projects() {
  useShortcuts({ 'project.new': () => createProject() })
  return ...
}

function Invoices() {
  const area = useRef(null)
  useShortcuts({ 'invoice.new': () => createInvoice() }, { within: area })
  return <div ref={area} tabIndex={0}>...</div>
}
```

- Keys, as in VS Code: `+` joins keys held together, a space separates the steps of a sequence (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`, `alt+enter`). `mod` is Cmd on macOS and Ctrl elsewhere; the others are `shift`, `alt` and `ctrl`. Named keys are `enter`, `esc`, `tab`, `space`, `backspace`, `delete`, `insert`, `home`, `end`, `pageup`, `pagedown`, `arrowup`, `arrowdown`, `arrowleft`, `arrowright`, `f1` to `f12` and `plus`; all lowercase. For a symbol write the character (`?`, `/`, `!`): the character already says that Shift is held, so `shift+?` and `?` are the same key. A sequence continues while each key comes within one second of the last. `alt+k` and `alt+space` also match on macOS, where Option types another character; dead keys (Option+E, Option+`) cannot be bound. A shifted symbol is written as the character: `mod+?`, not `mod+shift+/`; the key `+` is `plus`.
- `defineShortcuts` checks the keys while you type: the editor completes one chord and the first step of a sequence, and a malformed string (`'mod+'`, `'g xx'`, `'N'`) is a type error. `declare module` with `Register` lets `useShortcuts` know the ids without passing the catalog; without it ids are plain strings.
- The catalog reaches `useShortcuts` through `GridProvider shortcuts={catalog}` (a nested provider adds to its parent's). Pass it once at the root and define it at module level (a constant, as above); the bindings follow the ids' keys and labels, so an inline object does not re-register, but a constant is the intended use. An id that is not in the catalog is ignored and reported in development.
- `useShortcuts(handlers, { within?, enabled? })`: `handlers` maps ids to functions (an id whose value is `undefined`, as in `{ save: canSave ? save : undefined }`, is not bound), called with the `KeyboardEvent` after `preventDefault()`. The bindings live while the component is mounted; the latest handlers run, so closures are never stale. `within` is a ref or a list of refs: the bindings run only while focus is inside one of them (give the element a `tabIndex` if it holds nothing focusable). `enabled` turns them on and off with the state of your component.
- When several bindings are active on the same key, the one whose `within` is deepest wins, then the last one registered. A binding without `within` is the page's.
- A binding is active when it is mounted, enabled and focus is inside its `within`. While a modal (`[aria-modal="true"]`: `Dialog`, `BottomSheet`, `CommandDialog`) is open, only bindings whose `within` is inside that modal are active, so give every binding in a dialog a `within`.
- Safety: bindings without Ctrl, Cmd or Alt never run while focus is in a field (`input`, `textarea`, `select`, a contenteditable, or a role such as `textbox`, `combobox`, `listbox`, `slider`) or anywhere inside a `<form>`, nor in the steps of a sequence typed there. Bindings with a modifier (`mod+s`) do. No binding runs during IME composition, on a held key (`repeat`) or on a key that another handler already handled (`preventDefault()`). AltGr characters count as typed (`?` on layouts that need AltGr).
- Development builds (`console.warn`, once per message) report two bindings on the same key that are active together without a `within` to tell them apart, a shorter sequence that hides a longer one (`g` and `g d`), and an id that is not in the catalog. The same key twice in one `useShortcuts` call is a `console.error`. Conflicts that depend on state show only when that state happens; for complex rules, use one binding with an `if`.
- Without `groups`, `KeyboardShortcuts` lists the active bindings, one per key, grouped by `group` (default "General", translated), live as components mount and focus moves. Open from a focused area and its bindings are listed; the `hotkey` of `CommandDialog` and this dialog are listed too.
- `formatShortcut(keys)` gives the text of a key string for this platform, as a menu `shortcut` or `Command` item takes it: `formatShortcut('mod+shift+z')` is `⇧⌘Z` on macOS and `Ctrl+Shift+Z` elsewhere.
- The catalog is static: per-user rebinding is not supported.

```tsx
<KeyboardShortcuts
  groups={[
    { label: 'Site-wide', items: [
      { label: 'Show keyboard shortcuts', keys: '?' },
      { label: 'Go to dashboard', keys: 'G D' },
      { label: 'Open', keys: ['O', '↵'] }
    ] }
  ]}
/>
```

Do: declare every shortcut in the catalog and bind it with `useShortcuts`; list only shortcuts that work, grouped by where they work.
Don't: add your own `keydown` listener for a single key, or the user loses work typing in a field.
