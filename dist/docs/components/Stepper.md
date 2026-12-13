# Stepper

Group: Navigation

Import: `import { Stepper } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}
```

Step indicator for a wizard, drawn as joined square cells that share borders.

- `steps`: `{label, description?, error?}[]`. `current` is the index of the active step; earlier steps are complete.
- Each cell shows a number, a check when complete, or an alert mark when `error` is set. The current cell sits on `surface` with an `ink` outlined number and a bold label; a failed step shows its mark and label in `danger`, never a coloured border.
- `orientation`: `horizontal` (default) or `vertical`. On narrow screens the horizontal layout stacks the mark over the label and hides descriptions.
- `onStepClick(index)` makes completed steps buttons; later steps are never clickable. Without it the cells are plain text.
- It renders an ordered list; the current item has `aria-current="step"` and completed or failed steps add a screen reader note. Use `label` to name the list.

Do: keep the content area and the Back/Next buttons next to the stepper in the same container.
Don't: use it to move between unrelated pages; use Tabs.
