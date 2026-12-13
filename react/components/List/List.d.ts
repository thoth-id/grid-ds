export interface ListItem { title: React.ReactNode; description?: React.ReactNode; leading?: React.ReactNode; trailing?: React.ReactNode; onClick?: () => void; href?: string; id?: RowId }
export interface ListProps { items: ListItem[]; label?: string; className?: string }
export declare function List(props: ListProps): React.ReactElement;
