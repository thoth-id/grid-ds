# NotificationBell

Group: Feedback

Import: `import { NotificationBell } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}
```

A ghost icon button with a square count badge, the trigger of `NotificationCenter`.

- `count`: unread notifications. 0 hides the badge; above 99 it reads `99+`. The badge is `ink`, not a status colour.
- `label`: replaces the accessible name. By default it is "Notifications", or "Notifications, 3 unread" when `count` is above 0 (the real number, never `99+`).
- Any other prop (`onClick`, `aria-expanded`, `disabled`...) goes to the button.
- Text: `notify.title`, `notify.bell.unread` (and `.one`).

Do: keep the badge for unread, not for total.
Don't: colour the badge; the count is the signal.
