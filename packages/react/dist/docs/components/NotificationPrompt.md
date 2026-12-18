# NotificationPrompt

Group: Mobile

Import: `import { NotificationPrompt } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NotificationPromptProps {
  className?: string;
  description?: string;
  dismissDays?: number;
  platform?: PwaPlatform;
  serviceWorkerUrl?: string;
  state?: NotificationPromptState;
  storageKey?: string;
  title?: string;
  vapidPublicKey?: string;
  onError?: (error: unknown) => void;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
}
```

A soft ask for web notifications. It explains the value first; the browser's own permission dialog opens only when the person presses "Turn on", because browsers ignore requests that do not come from a click.

- States, picked from the browser: `default` (the ask, with "Turn on" and "Not now"), `granted`, `denied` (explains how to re-enable per platform: iOS Settings, Android Settings or the lock icon, desktop lock icon), `unsupported` and `needs-install` (iOS Safari outside the home screen: Web Push works only for installed apps, iOS 16.4 or newer).
- `title` and `description` replace the default ask text.
- `vapidPublicKey`: after the permission is granted, subscribes to push and passes the subscription JSON to `onSubscribe(sub)`. Without it, only the permission is requested. `serviceWorkerUrl` defaults to `/sw.js`: the app provides that file, with `push` and `notificationclick` handlers.
- `onPermission(permission)` and `onError(error)`; a failure shows a short error and keeps the button.
- "Not now" hides the card for `dismissDays` (default 14), kept in `localStorage` under `storageKey`.
- `state` and `platform` force a state and a platform; they are for previews and tests.
- Renders nothing on the server and on the first client render.
- Text: `pwa.notify.title`, `pwa.notify.body`, `pwa.notify.enable`, `pwa.notify.later`, `pwa.notify.error`, `pwa.notify.granted.title`, `pwa.notify.granted.body`, `pwa.notify.denied.title`, `pwa.notify.denied.body`, `pwa.notify.denied.ios`, `pwa.notify.denied.android`, `pwa.notify.denied.desktop`, `pwa.notify.unsupported.title`, `pwa.notify.unsupported.body`, `pwa.notify.install.title`, `pwa.notify.install.body`.
- Icons: `notifications`, `notifications_active`, `notifications_off`, `block`, `add_to_home_screen`.

Do: show it after an action that makes notifications useful (placing an order), and say what they will get.
Don't: call `pwa.requestNotifications()` on page load, or ask again after the person blocked it.
