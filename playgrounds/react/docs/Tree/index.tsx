import { apiPart } from '../../src/page'
import Files from '../../../examples/tree/files'
import filesRust from '../../../examples/tree/files.rs?raw'
import filesTsx from '../../../examples/tree/files.tsx?raw'
import IconsAndDisabledNodes from '../../../examples/tree/icons_and_disabled_nodes'
import iconsAndDisabledNodesRust from '../../../examples/tree/icons_and_disabled_nodes.rs?raw'
import iconsAndDisabledNodesTsx from '../../../examples/tree/icons_and_disabled_nodes.tsx?raw'
import OpenAndCloseFromOutside from '../../../examples/tree/open_and_close_from_outside'
import openAndCloseFromOutsideRust from '../../../examples/tree/open_and_close_from_outside.rs?raw'
import openAndCloseFromOutsideTsx from '../../../examples/tree/open_and_close_from_outside.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { TreeNode, TreeProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TreeProps>('Tree', [
      { name: 'items', required: true, text: 'The top nodes.', types: ['TreeNode[]'] },
      { name: 'label', text: 'Accessible name of the tree.', types: ['string'] },
      { name: 'expanded', text: 'Controlled open folders.', types: ['RowId[]'] },
      { name: 'defaultExpanded', text: 'Folders open at the start.', types: ['RowId[]'] },
      { name: 'onExpandedChange', text: 'A folder was opened or closed.', types: ['(expanded: RowId[]) => void'] },
      { name: 'selected', text: 'Controlled selected node.', types: ['RowId', 'null'] },
      { name: 'defaultSelected', text: 'Selected node at the start.', types: ['RowId', 'null'] },
      { name: 'onSelect', text: 'A node was selected.', types: ['(id, node) => void'] },
      { def: "'folder'", name: 'folderIcon', text: 'Icon of closed folders, and of open ones without openIcon.', types: ['IconName'] },
      { def: "'folder_open'", name: 'openIcon', text: 'Icon of open folders.', types: ['IconName'] },
      { def: "'description'", name: 'fileIcon', text: 'Icon of files.', types: ['IconName'] },
      { name: 'renderLabel', text: 'Draws the text of a row.', types: ['(node) => ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<TreeNode>(
      'TreeNode',
      [
      { name: 'id', required: true, text: 'Stable and unique, such as the file path.', types: ['RowId'] },
      { name: 'label', required: true, text: 'The text of the row, used by type to find.', types: ['string'] },
      { name: 'children', text: 'Makes the node a folder.', types: ['TreeNode[]'] },
      { name: 'icon', text: 'Replaces the icon of its kind.', types: ['IconName'] },
      { def: 'false', name: 'disabled', text: 'Cannot be selected. The caret and the arrow keys still open and close a disabled folder.', types: ['boolean'] }
      ],
      'A node with a children array is a folder, also when the array is empty.'
    )
  ],
  donts: ['Use it for navigation between pages. Use Sidebar.'],
  dos: ['Give every node a stable unique id, such as the file path.', 'Put it in a bordered box. The tree has no border.'],
  examples: [
    {
      title: 'Files',
      code: { rust: filesRust, tsx: filesTsx },
      component: Files,
      text: 'Click a row to select it and to open or close a folder.'
    },
    {
      title: 'Open and close from outside',
      code: { rust: openAndCloseFromOutsideRust, tsx: openAndCloseFromOutsideTsx },
      component: OpenAndCloseFromOutside,
      text: 'Keep the open folders in your state to drive them from buttons.'
    },
    {
      title: 'Icons and disabled nodes',
      code: { rust: iconsAndDisabledNodesRust, tsx: iconsAndDisabledNodesTsx },
      component: IconsAndDisabledNodes,
      text: 'A node can have its own icon. A disabled one cannot be selected.'
    }
  ],
  instead: [
    { name: 'Sidebar', text: 'Navigation between pages.' },
    { name: 'Accordion', text: 'Sections of one page that open.' },
    { name: 'List', text: 'Rows without nesting.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters the tree. One row is in the tab order.' },
    { keys: ['Up', 'Down'], text: 'Moves to the previous or next row.' },
    { keys: ['Right'], text: 'Opens a folder, or goes into an open one.' },
    { keys: ['Left'], text: 'Closes a folder, or goes to the parent.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or last row.' },
    { keys: ['Enter', 'Space'], text: 'Selects the row and opens or closes a folder.' },
    { keys: ['*'], text: 'Opens all folders at the same level.' },
    { keys: ['A to Z'], text: 'Jumps to the row that starts with what you type.' }
  ],
  playground,
  summary: 'File and folder tree with expand, collapse and one selected node.'
}

export default page
