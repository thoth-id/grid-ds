export interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  href?: string;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}
export interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}
export declare function TabBar(props: TabBarProps): React.ReactElement;
