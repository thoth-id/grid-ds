# NotificationCenter

Group: Feedback

Import: `import { NotificationCenter } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NotificationCenterProps {
  align?: 'start' | 'end';
  className?: string;
  closeOnSelect?: boolean;
  defaultFilter?: NotificationFilter;
  defaultOpen?: boolean;
  filter?: NotificationFilter;
  infinite?: boolean;
  items: NotificationItem[];
  label?: string;
  loading?: boolean;
  locale?: string;
  now?: Date | number;
  /** Controlled state. The center asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  unreadCount?: number;
  width?: number | string;
  onFilterChange?: (filter: NotificationFilter) => void;
  onClose?: () => void;
  onLoadMore?: () => void;
  onOpen?: () => void;
  onRead?: (id: NotificationId) => void;
  onReadAll?: () => void;
  onSelect?: (item: NotificationItem) => void;
  onUnread?: (id: NotificationId) => void;
}
```

An in-app notification center: a bell with a count that opens a panel of notifications grouped by day. A popover from 640px up, a right `Dialog` panel below (the `BottomSheet` when the mobile part is loaded).

- `items`: `{id, title, body, time, icon, tone, read}`, newest first. `time` is a `Date`, timestamp or ISO string; it shows relative ("há 5 minutos") with the provider locale, and the full date on hover. `tone` (`info`, `success`, `warning`, `danger`) is the only thing that gets colour.
- Unread is a small `ink` square and a heavier title, with a hidden "Unread" for screen readers. A toned unread item uses the tone colour for the square.
- `onRead(id)`, `onUnread(id)`, `onReadAll()`: you update `items`. `onSelect(item)` runs on click or Enter; the panel then closes unless `closeOnSelect` is `false`.
- `filter` / `defaultFilter` / `onFilterChange`: `all` or `unread`.
- `onLoadMore`: shows "Load more"; with `infinite` it loads when the end of the list scrolls into view. Pass it only while there is more. `loading` shows a spinner.
- `unreadCount`: the real total when `items` is only the first page.
- `open` / `defaultOpen` / `onOpen()` / `onClose()` and a ref with `open()` and `close()`, `align` (`end` default), `width` (default 400px), `label`, `locale`, `now` (fixed clock for previews and tests).
- Keyboard: Arrow Up and Down, Home and End move between items; Arrow Right reaches the item's mark read button, Arrow Left goes back; Enter opens; Esc closes and returns focus to the bell.
- New items that arrive while open are announced politely ("2 new notifications").
- Text: `notify.title`, `.bell.unread`, `.unread`, `.markAll`, `.filter.label`, `.filter.all`, `.filter.unread`, `.today`, `.yesterday`, `.markRead`, `.markUnread`, `.unreadItem`, `.empty.title`, `.empty.desc`, `.emptyUnread.title`, `.emptyUnread.desc`, `.loadMore`, `.loading`, `.new` (the plural ones have `.one`).

Do: keep titles to one line and bodies to two.
Don't: use it for transient results of an action; that is `Toast.show()`.
