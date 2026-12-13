# ActionSheet

Group: Mobile

Import: `import { ActionSheet } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ActionSheetProps {
  title?: string;
  label?: string;
  description?: React.ReactNode;
  actions: ActionSheetAction[];
  cancelLabel?: string;
  onSelect?: (action: ActionSheetAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  contained?: boolean;
  className?: string;
}
```

A `BottomSheet` preset for a short list of actions, with a Cancel button at the bottom. Choosing an action closes the sheet and calls it.

- `actions`: `{label, icon?, tone?, disabled?, onSelect?}`. `tone: 'danger'` sets the label in `danger` and goes last.
- `title` or `label` names the sheet; `description` adds a muted line above the actions.
- `cancelLabel`: default "Cancel" (key `mobile.action.cancel`).
- `onSelect(action)`: called when an action has no `onSelect` of its own.
- `open`/`defaultOpen`/`onOpenChange`, `trigger` and `contained` work as in `BottomSheet`. Focus starts on the first enabled action.

Do: keep it to 2 to 5 actions with verbs.
Don't: use it for navigation or forms; use `BottomSheet`.
