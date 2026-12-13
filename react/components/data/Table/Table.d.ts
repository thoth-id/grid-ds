export interface TableColumn<Row> {
  key: string;
  label: React.ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number;
  render?: (row: Row) => React.ReactNode;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
}
export type RowId = string | number;
export interface TableProps<Row extends Record<string, unknown>> {
  columns: TableColumn<Row>[];
  rows: Row[];
  caption?: string;
  empty?: React.ReactNode;
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  selectable?: boolean;
  selected?: RowId[];
  defaultSelected?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  toolbar?: React.ReactNode | ((context: TableContext) => React.ReactNode);
  resizable?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  virtual?: boolean;
  className?: string;
}
export interface TableContext { selected: RowId[]; clear: () => void }
export declare function Table<Row extends Record<string, unknown>>(props: TableProps<Row>): React.ReactElement;

export interface TableToolbarProps {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: { value: string; label: string; disabled?: boolean }[];
  filterType?: 'single' | 'multiple';
  filterLabel?: string;
  filterValue?: string | string[] | null;
  defaultFilterValue?: string | string[] | null;
  onFilterChange?: (value: string | string[] | null) => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  bulkActions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}
export declare function TableToolbar(props: TableToolbarProps): React.ReactElement;
