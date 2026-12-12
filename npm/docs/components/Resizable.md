# Resizable

Group: Layout

Import: `import { Resizable } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
```

Panels split by 1px lines that you drag to change their sizes. Use it for editors, file browsers and inspectors.

- `Resizable` takes `ResizablePanel` children and puts a handle between each pair. `direction`: `horizontal` (default, side by side) or `vertical` (stacked). Nest one inside a panel for a mixed layout.
- `ResizablePanel`: `defaultSize`, `minSize` (default 10) and `maxSize` (default 100), all in percent. Panels without a `defaultSize` share what is left. `label` names the handle for screen readers.
- `defaultSizes` sets all sizes at once; `sizes` plus `onLayout(sizes)` controls them. `step` is the percent moved by one arrow key press (default 5).
- Pointer: drag the line with mouse, touch or pen. The line is 1px but its hit area is 9px wide.
- Keyboard: each handle is a `separator` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`. Arrows move it, Home and End go to the smallest and largest size of the panel before it.
- Give the container a height (`height: 100%` of a sized parent, or a fixed one).

Do: set `minSize` so a panel can never shrink to something unusable.
Don't: use it for two columns that never change; use a plain grid.
