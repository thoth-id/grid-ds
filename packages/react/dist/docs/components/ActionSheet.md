# ActionSheet

Group: Mobile

Import: `import { ActionSheet } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ActionSheetProps {
  actions: ActionSheetAction[];
  cancelLabel?: string;
  /** `ActionSheet.Trigger`. */
  children?: ReactNode;
  className?: string;
  contained?: boolean;
  defaultOpen?: boolean;
  description?: ReactNode;
  label?: string;
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  title?: string;
  onClose?: () => void;
  onOpen?: () => void;
  onSelect?: (action: ActionSheetAction) => void;
}
```

A `BottomSheet` preset for a short list of actions, with a Cancel button at the bottom. Choosing an action closes the sheet and calls it.

- `actions`: `{label, icon?, tone?, disabled?, onSelect?}`. `tone: 'danger'` (default `'neutral'`) sets the label in `danger`; put that action last.
- `title` or `label` names the sheet; `description` adds a muted line above the actions.
- `cancelLabel`: default "Cancel" (key `mobile.action.cancel`).
- `onSelect(action)`: called when an action has no `onSelect` of its own.
- `open`/`defaultOpen`/`onOpen`/`onClose` and a ref with `open()` and `close()`, `ActionSheet.Trigger` (flat export `ActionSheetTrigger`, a child) and `contained` work as in `BottomSheet`. Focus starts on the first enabled action.

Do: keep it to 2 to 5 actions with verbs.
Don't: use it for navigation or forms; use `BottomSheet`.
