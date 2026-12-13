export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  tabs?: TabsProps;
  className?: string;
}
export declare function PageHeader(props: PageHeaderProps): React.ReactElement;
