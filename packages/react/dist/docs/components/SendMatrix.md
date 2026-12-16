# SendMatrix

Group: Audio

Import: `import { SendMatrix } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SendMatrixProps {
  className?: string;
  columns: SendMatrixColumn[];
  control?: 'fader' | 'knob';
  defaultValue?: SendMatrixValue;
  label: string;
  master?: Record<string, number>;
  masterLabel?: string;
  rowActions?: (row: SendMatrixRow) => ReactNode;
  rows: SendMatrixRow[];
  unit?: 'db' | 'percent';
  value?: SendMatrixValue;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  onMasterChange?: (next: Record<string, number>) => void;
  onValueChange?: (next: SendMatrixValue) => void;
}
```

Routing grid where each row is a source channel, each column a mix, and each cell one send with a level and an on/off switch.

- `rows`: `{id, label, icon?, description?, level?, muted?}`. `level` (a `Meter` value in dB) draws a thin meter under the label and, with faders, a post-send meter in each cell. A `muted` row dims its cells and disables their controls.
- `columns`: `{id, label, icon?, description?, hidden?}`. Each header has a button to hide the column; a hidden column collapses to a narrow strip with the icon and a button to show it. The app owns `hidden`: update it in `onHiddenChange(columnId, hidden)`.
- `value` / `defaultValue` / `onValueChange(next)`: `{[rowId]: {[columnId]: {level, on}}}`. A missing cell is off at level 0. `level` is in the control's unit.
- `control`: `fader` (default, a horizontal `Fader` with its meter) or `knob` (an inline `Knob`, more compact). `unit`: `percent` (default, 0 to 100) or `db` (-60 to 6).
- `master` and `onMasterChange(next)`: one level per column, `{[columnId]: number}`, shown as a last row (`masterLabel`, default "Master"). The row is left out when `master` is not given.
- `rowActions(row)`: content at the end of each row header, such as a mute `Toggle`.
- `label` names the table (required). The grid scrolls sideways inside the component when it is narrower than its minimum width.
- Exposed as `role="table"` with rows, column headers, row headers and cells, so a screen reader reads each control and its switch as "Mic to Chat". Every control follows the `Fader` or `Knob` keyboard rules. There is no grid navigation: Tab moves through the controls, row by row.

Do: keep the on/off switch even at level 0, so a send can be muted without losing its level.
Don't: use it for more than about eight columns; split the mixes or hide some.
