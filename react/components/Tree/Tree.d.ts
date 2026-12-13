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
