export interface BreadcrumbProps { items: { label: React.ReactNode; href?: string; onClick?: () => void }[]; label?: string; className?: string }
export declare function Breadcrumb(props: BreadcrumbProps): React.ReactElement;
