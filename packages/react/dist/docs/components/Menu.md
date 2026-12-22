# Menu

Group: Actions

Import: `import { Menu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MenuProps {
  /** Which edge of the trigger the menu lines up with. Ignored when it opens at a point. */
  align?: 'start' | 'end';
  /** `Menu.Trigger` and `Menu.Content`. Without a trigger the menu opens from code or from `menuContextProps`. */
  children?: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  /** Controlled state. The menu asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  onClose?: () => void;
  onOpen?: () => void;
}
```

List of actions that opens from a button, from a right-click on any element or from code. Built on `Anchor` (dismissal, focus and position come from there).

```js
// Button menu
h(Menu, null,
  h(Menu.Trigger, null, h(Button, null, 'Actions')),
  h(Menu.Content, { items }))

// Context menu on any element: spread `menuContextProps` and render a Menu with the same ref
const menu = useRef(null)
h('tr', menuContextProps(menu), cells)
h(Menu, { ref: menu }, h(Menu.Content, { items }))
```

- `Menu.Trigger` wraps one element: it gets `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`, and its own `onClick` still runs (`preventDefault()` keeps the menu closed). Enter, Space or Down on it open the menu with the first item focused.
- `Menu.Content`: `items` are `{label, onSelect?, icon?, shortcut?, tone?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`; `label` names the menu for screen readers (it defaults to the trigger's `aria-label`). A `shortcut` shows one `gds-kbd` per key: a sequence splits on spaces (`G D`), and each part on `+` (`Ctrl+Shift+Z`) or else after each leading `⌃ ⌥ ⇧ ⌘` (`⇧⌘Z`); any other text (`F2`, `Esc`) is one key. It is hidden from screen readers, so the item's name stays its label.
- `align` (`start` or `end`) lines the menu up with the trigger. `className` goes on the root.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside.
- The ref (`MenuHandle`) gives `open()` (at the trigger), `open({x, y, returnTo})` and `close()`. `x` and `y` are viewport coordinates (`clientX`, `clientY`); the menu is `position: fixed` there, flips and shifts to stay inside the window, and works inside a scrolling cell or an open `Dialog`. `returnTo` is the element that gets the focus back when the menu closes with focus inside it; it defaults to the trigger. A second `open({x, y})` while open moves the menu.
- `menuContextProps(ref)` returns `onContextMenu` and `onKeyDown` for any element. A right-click opens the menu at the pointer. Shift+F10, the Menu key and Ctrl+Return on macOS open it at the bottom left corner of the focused element (it was the area's top left), so give the element or its rows `tabIndex`. Editable text (inputs, textareas, contenteditable) keeps the native menu, and events from inside the open menu are ignored. The focused element is the `returnTo`.
- Opened from the keyboard, focus goes to the first item; opened with the mouse, the menu takes focus and no item is marked until an arrow key, like native menus.
- Keyboard: arrows, Home, End move; typing letters jumps to the next enabled item whose label starts with them (case-insensitive, wraps, resets after 700ms); Esc closes and returns focus. It also closes when focus lands outside the trigger and the menu, and then focus stays where it went.

Do: put destructive items last, after a separator; offer a context menu's actions somewhere visible too, because right-click is hidden on touch.
Don't: use it to pick a value (use `Input.Select`), or put actions only in a context menu.
