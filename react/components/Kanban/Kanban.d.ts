export interface KanbanColumn<Item extends { id: RowId }> {
  id: RowId;
  title: string;
  limit?: number;
  items: Item[];
}
export interface KanbanMove {
  itemId: RowId;
  from: { column: RowId; index: number };
  to: { column: RowId; index: number };
}
export interface KanbanProps<Item extends { id: RowId }> {
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  onChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
  renderCard?: (item: Item) => React.ReactNode;
  cardLabel?: (item: Item) => string;
  footer?: (column: KanbanColumn<Item>) => React.ReactNode;
  handle?: boolean;
  disabled?: boolean;
  className?: string;
}
export declare function Kanban<Item extends { id: RowId }>(props: KanbanProps<Item>): React.ReactElement;
