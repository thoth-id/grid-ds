# Table

Group: Data

Import: `import { Table } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TableProps<Row extends Record<string, unknown>> {
  caption?: string;
  /** `Table.Empty` replaces the text shown when there are no rows. */
  children?: ReactNode;
  className?: string;
  columns: TableColumn<Row>[];
  defaultSelected?: RowId[];
  defaultSort?: TableSort;
  maxHeight?: number | string;
  resizable?: boolean;
  rows: Row[];
  selectable?: boolean;
  selected?: RowId[];
  stickyHeader?: boolean;
  toolbar?: ReactNode | ((context: TableContext) => ReactNode);
  virtual?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  onSelectionChange?: (ids: RowId[]) => void;
}
```

Data table where every cell shares one `line`, with a `surface` header row.

- `columns`: `{key, label, width?, align?, numeric?, render?(row)}[]`; `numeric` uses tabular figures.
- `rows`: objects (an `id` field becomes the key). `Table.Empty` (also `TableEmpty`) as a child replaces the text shown when there are no rows; without it the text comes from `GridProvider`. A part wrapped in your own component is not found. `caption` for screen readers.
- `sortable` on a column makes its header a sort button (ascending, descending, off); `sortValue(row)` sorts by something other than the shown value. `defaultSort`: `{key, dir}`.
- `selectable` adds a checkbox column with select-all; `selected`/`defaultSelected` (row ids) and `onSelectionChange`.
- `toolbar`: a node, or `(ctx) => node` with `ctx = {selected, clear}`, drawn above the grid. Use `TableToolbar` in it (below).
- `resizable` adds a drag handle on each header's right edge. Column `minWidth` (default 48), `maxWidth` and `resizable: false` per column; `onColumnResize(key, width)` fires when a drag ends and on each key press. The handle is a focusable `separator`: Left and Right resize by 10px (Shift: 50px), Home goes to `minWidth`, End to `maxWidth`. On touch screens the handle is 16px wide. A drag starts from the width the column renders at, even when that is under `minWidth`. Columns use fixed layout while resizable, so `width` counts the padding and long cells are cut with an ellipsis.
- `stickyHeader` pins the header while the body scrolls inside the table box. Set `maxHeight` (number or CSS length) so there is something to scroll.
  With a mouse or trackpad (`pointer: fine`) the native scrollbars are replaced by thin square ones, like `grid-gpui`, so the vertical track starts below the header row. Scrolling, keyboard and screen readers still use the native scroll area. Touch screens keep the native scrollbars.
- `virtual` renders only the visible rows (plus a few above and below) for lists of thousands. Rows have the fixed height of the density (`--gds-h`), so cells do not wrap: keep rendered content on one line. It implies `stickyHeader` and a default `maxHeight` of 400. `aria-rowcount` and `aria-rowindex` describe the full list. Keyboard: Tab reaches one row, then Up, Down, PageUp, PageDown, Home and End move between rows (scrolling as needed) and Space toggles its selection when `selectable`. Sorting runs on all rows, so keep `rows` and `columns` referentially stable between renders.
- Scrolls sideways inside its own box on small screens.

## TableToolbar

Filter bar for a `Table`. Inside a table's `toolbar` it reads the selection from the table; elsewhere pass `selectedCount` and `onClearSelection`. It never filters rows: apply `search` and the filters to `rows` yourself.

- `onSearchChange(value)` shows a search input; `search`/`defaultSearch`, `searchLabel`, `searchPlaceholder`.
- `filters`: `{value, label, disabled?}[]` drawn as toggle chips; `filterType` (`multiple` by default or `single`), `filterValue`/`defaultFilterValue`, `onFilterChange`, `filterLabel`.
- With rows selected the right side shows "N selected" (announced politely), `bulkActions` and a Clear button. With none selected it shows `children`, for actions like "New invoice".
- Row selection counts, the search label and the empty text come from `GridProvider`; `Table.Empty`, `searchPlaceholder` and `searchLabel` override them.

Do: right-align money and counts.
Don't: colour whole rows; put a `Badge` in a status column.
