export interface NavigationLink {
  label: string;
  description?: string;
  href?: string;
  icon?: IconName;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}
export interface NavigationItem {
  label: string;
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[];
  href?: string;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2;
  align?: 'start' | 'end';
}
export interface NavigationMenuProps {
  items: NavigationItem[];
  label?: string;
  /** Index of the item whose panel starts open. */
  defaultOpen?: number;
  className?: string;
}
export declare function NavigationMenu(props: NavigationMenuProps): React.ReactElement;
