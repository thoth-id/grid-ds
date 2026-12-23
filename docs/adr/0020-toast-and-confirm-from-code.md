# 0020. Toast.show and Confirm.ask, drawn by GridProvider

- Status: Accepted
- Date: 2026-12-23

## Context

A toast was `toast({...})` plus a `<Toaster />` that every app had to mount. A confirmation needed a rendered `<Confirm>` with a ref or a trigger, although most are asked in the middle of an event handler, where `await` reads better. The owner's apps already do this with a helper of their own (`await dialog.confirm({...})` in tork track).

Something mounted still has to draw both. A React root made by the function itself would sit outside the app and lose the language of `GridProvider`.

## Decision

- Calls from code are a verb on the component's name: `Toast.show`, `Toast.close`, `Confirm.ask` (resolves to `true` or `false`) and `Confirm.alert` (one button). `toast` and `Toaster` are removed, with no alias. `<Confirm>` stays for a trigger, a ref or a controlled `open`.
- `GridProvider` draws the toasts and the queue of confirmations, one confirmation at a time. With several providers only one draws: the outermost, and of providers side by side the first one mounted.
- Without a provider mounted, `Confirm.ask` and `Confirm.alert` reject, so an `await` never hangs, and `Toast.show` warns in development.
- In GPUI the names are the same (`Toast::show(cx, ..)`, `Confirm::ask(options, window, cx).await`) and each window draws its own through plugins of `gpui_base::Root`, so there is nothing to mount.

## Consequences

- Apps that show toasts need `GridProvider`, also in English.
- `GridProvider` now brings `Dialog`, `Alert`, `Button` and the toast into the bundle of every app that uses it.
- Rejected: loose `alert()` and `confirm()`, which have the names of the browser's own functions, so a forgotten import calls the native box. Rejected: `dialog.confirm()`, because the component is called `Confirm`. Rejected: a host component for each, one more thing to remember.
