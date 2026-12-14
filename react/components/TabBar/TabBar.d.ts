export interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** Accessible text of the badge, such as "3 unread messages". Read after the label. Without it, the count is read as is. */
  badgeLabel?: string;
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
