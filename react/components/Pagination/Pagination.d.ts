export interface PaginationProps { pageCount: number; page?: number; defaultPage?: number; onChange?: (page: number) => void; label?: string; previousLabel?: string; nextLabel?: string; className?: string }
export declare function Pagination(props: PaginationProps): React.ReactElement;
