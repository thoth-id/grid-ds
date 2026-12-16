# Tree

Group: Data

Import: `import { Tree } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TreeProps {
  className?: string;
  defaultExpanded?: RowId[];
  defaultSelected?: RowId | null;
  expanded?: RowId[];
  fileIcon?: IconName;
  folderIcon?: IconName;
  items: TreeNode[];
  label?: string;
  openIcon?: IconName;
  renderLabel?: (node: TreeNode) => ReactNode;
  selected?: RowId | null;
  onExpandedChange?: (expanded: RowId[]) => void;
  onSelect?: (id: RowId, node: TreeNode) => void;
}
```

File and folder tree with expand, collapse and single selection, following the WAI-ARIA tree view pattern.

- `items`: nodes `{id, label, icon?, disabled?, children?}`. A node with a `children` array is a folder, even when empty.
- `expanded` or `defaultExpanded` (ids) with `onExpandedChange`; `selected` or `defaultSelected` (one id) with `onSelect(id, node)`. `label` names the tree.
- Icons are Material Symbols names. Folders use `folderIcon` (`folder`), open folders `openIcon` (`folder_open`, or `folderIcon` when you set only that), files `fileIcon` (`description`). A node's own `icon` wins. `renderLabel(node)` draws custom text.
- Click a row to select it and toggle a folder; click the arrow to toggle only.
- Keyboard: Up and Down move, Right opens a folder or enters it, Left closes it or goes to the parent, Home and End jump, Enter or Space selects, `*` opens all siblings, typing letters jumps to a match. One row is in the tab order.
- Wrap it in a bordered box or a `ResizablePanel`; the tree itself has no border.

Do: give every id a stable unique value, such as the file path.
Don't: use it for navigation between pages; use `Sidebar`.
