export interface SortableProps<Item extends { id: RowId }> {
  items?: Item[];
  defaultItems?: Item[];
  onChange?: (items: Item[]) => void;
  renderItem?: (item: Item) => React.ReactNode;
  itemLabel?: (item: Item) => string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  minWidth?: number;
  handle?: boolean;
  locked?: (item: Item) => boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}
export declare function Sortable<Item extends { id: RowId }>(props: SortableProps<Item>): React.ReactElement;
