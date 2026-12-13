export interface AppShellProps {
  sections: SidebarProps['sections'];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  search?: React.ReactNode;
  actions?: React.ReactNode;
  label?: string;
  menuTitle?: string;
  height?: number | string;
  className?: string;
  children?: React.ReactNode;
}
export declare function AppShell(props: AppShellProps): React.ReactElement;
