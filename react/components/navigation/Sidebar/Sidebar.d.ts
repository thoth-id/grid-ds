export interface SidebarItem { label: React.ReactNode; icon?: IconName; href?: string; onClick?: () => void; active?: boolean; badge?: React.ReactNode; shortcut?: string }
export interface SidebarProps { sections: { label?: string; items: SidebarItem[] }[]; header?: React.ReactNode; footer?: React.ReactNode; label?: string; className?: string }
export declare function Sidebar(props: SidebarProps): React.ReactElement;
