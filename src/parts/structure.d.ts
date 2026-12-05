export interface ResizablePanelProps {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  className?: string;
  children?: React.ReactNode;
}
export declare function ResizablePanel(props: ResizablePanelProps): React.ReactElement;

export interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
export declare function Resizable(props: ResizableProps): React.ReactElement;

export interface TreeNode {
  id: RowId;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[];
}
export interface TreeProps {
  items: TreeNode[];
  label?: string;
  expanded?: RowId[];
  defaultExpanded?: RowId[];
  onExpandedChange?: (expanded: RowId[]) => void;
  selected?: RowId | null;
  defaultSelected?: RowId | null;
  onSelect?: (id: RowId, node: TreeNode) => void;
  folderIcon?: IconName;
  openIcon?: IconName;
  fileIcon?: IconName;
  renderLabel?: (node: TreeNode) => React.ReactNode;
  className?: string;
}
export declare function Tree(props: TreeProps): React.ReactElement;

export interface MenubarMenu { label: string; items: MenuItem[] }
export interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}
export declare function Menubar(props: MenubarProps): React.ReactElement;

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

export interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: React.ReactNode;
}
export declare function Toolbar(props: ToolbarProps): React.ReactElement;
