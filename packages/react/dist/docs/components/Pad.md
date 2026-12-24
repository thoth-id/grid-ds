# Pad

Group: Actions

Import: `import { Pad } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PadProps extends Omit<PadButtonAttributes, 'onSelect' | 'children'> {
  active?: boolean;
  disabled?: boolean;
  icon?: IconName;
  label: ReactNode;
  meta?: ReactNode;
  progress?: number;
  selected?: boolean;
  shortcut?: string;
  onSelect?: () => void;
  onTrigger?: () => void;
}
```

Trigger tile for soundboards, scene launchers and shortcut grids; a real button with a label, an optional key cap and a duration.

- `label`, `shortcut` (drawn as a `gds-kbd`, also set as `aria-keyshortcuts`; Grid does not bind the key, you do), `meta` (mono caption such as a duration "0:04"), `icon`.
- `onTrigger()` runs on click, Enter and Space.
- `onSelect()` selects the pad without triggering it: right-click, Shift+click or Shift+Enter. Without it, those gestures just trigger. Screen readers hear how to select it.
- `selected` uses `surface-pressed`. It also sets `aria-current`.
- `active` marks a pad that is playing or running: it sets `aria-pressed` and shows `progress` (0 to 100) as a thin `Progress` bar along the bottom edge. Leave `active` unset for a pad that only fires.
- `disabled` dims it and removes it from the arrow-key order.
- Put several in a `Group` with `layout="grid"` and a `label`: they share 1px `line` borders and one tab stop, and the arrow keys, Home and End move between them. A pad alone has its own border.
- Hover uses `surface-hover`. Transitions take 120ms and stop under reduced motion.

Do: put the key on the pad so people learn it, and keep labels to one or two words.
Don't: use a pad for a setting that stays on; use `Toggle` or `Input.Switch`.
