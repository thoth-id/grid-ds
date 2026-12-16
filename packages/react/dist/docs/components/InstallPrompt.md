# InstallPrompt

Group: Mobile

Import: `import { InstallPrompt } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface InstallPromptProps {
  className?: string;
  demo?: boolean;
  dismissDays?: number;
  name?: string;
  platform?: PwaPlatform;
  storageKey?: string;
  variant?: 'card' | 'sheet';
  onClose?: () => void;
  onInstall?: (outcome: PwaInstallOutcome) => void;
}
```

A quiet card that invites people to install the app on their home screen. Pair it with `pwa.init()` at startup (see `@thoth-dev/grid-ds` README, "Install and notifications").

- Android and desktop (Chrome, Edge): shows an Install button, only after the browser fired `beforeinstallprompt`. The button calls `pwa.promptInstall()`.
- iOS has no install prompt, so the card shows the steps: Share, Add to Home Screen, Add.
- Hidden when the app already runs installed (`pwa.isStandalone()`) and after "Dismiss"; the dismissal is kept in `localStorage` for `dismissDays` (default 30).
- `name` names the app in the title. `variant`: `card` (default, in the flow) or `sheet` (fixed to the bottom edge, with safe-area padding).
- `onInstall(outcome)` gets `accepted`, `dismissed` or `unavailable`; `onClose` runs when the user closes it. `storageKey` changes the stored key.
- `platform` forces `ios`, `android` or `desktop`; `demo` shows the card regardless of install state and never stores a dismissal. Both are for previews and tests.
- Renders nothing on the server and on the first client render, so it never causes a hydration mismatch.
- Text: `pwa.install.title`, `pwa.install.titleNamed` (`{name}`), `pwa.install.body`, `pwa.install.button`, `pwa.install.dismiss`, `pwa.install.ios.title`, `pwa.install.ios.step1`, `pwa.install.ios.step2`, `pwa.install.ios.step3`.
- Icons: `add_to_home_screen`, `ios_share`, `add_box`.

Do: show it after the person has used the app a little, not on the first screen.
Don't: show it together with a `Banner` or the `NotificationPrompt`.
