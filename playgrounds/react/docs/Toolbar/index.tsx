import { apiPart } from '../../src/page'
import GroupsOfControls from '../../../examples/toolbar/groups_of_controls'
import groupsOfControlsRust from '../../../examples/toolbar/groups_of_controls.rs?raw'
import groupsOfControlsTsx from '../../../examples/toolbar/groups_of_controls.tsx?raw'
import Vertical from '../../../examples/toolbar/vertical'
import verticalRust from '../../../examples/toolbar/vertical.rs?raw'
import verticalTsx from '../../../examples/toolbar/vertical.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ToolbarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ToolbarProps>(
      'Toolbar',
      [
        { name: 'children', text: 'IconButton, Toggle, ToggleGroup, Separator, Menu and links.', types: ['ReactNode'] },
        { name: 'label', text: 'Accessible name.', types: ['string'] },
        {
          def: "'horizontal'",
          name: 'orientation',
          text: 'Direction of the controls and of the arrow keys.',
          types: ["'horizontal'", "'vertical'"]
        },
        { name: 'className', text: 'Extra class on the toolbar.', types: ['string'] }
      ],
      'A Separator turns the right way by itself. An a with class gds-link sits apart from the buttons.'
    )
  ],
  donts: [
    'Put inputs in it.',
    'Put more than about ten controls in it; move the rest into a Menu.'
  ],
  dos: [
    'Group by task and keep each group to a handful of controls.',
    'Name icon-only controls.'
  ],
  examples: [
    {
      title: 'Groups of controls',
      code: { rust: groupsOfControlsRust, tsx: groupsOfControlsTsx },
      component: GroupsOfControls,
      text: 'Separators set the groups apart. A disabled button is skipped by the arrow keys.'
    },
    {
      title: 'Vertical',
      code: { rust: verticalRust, tsx: verticalTsx },
      component: Vertical,
      text: 'A column of tools. Up and Down move between them.'
    }
  ],
  instead: [
    { name: 'Group', text: 'Joined controls that stay separate tab stops.' },
    { name: 'ToggleGroup', text: 'Only joined toggles.' },
    { name: 'Menu', text: 'Actions that do not all fit.' },
    { name: 'Menubar', text: 'The menus of an application.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters on the control used last, and leaves the toolbar.' },
    { keys: ['Left', 'Right'], text: 'Move between the controls of a horizontal toolbar, wrapping around.' },
    { keys: ['Up', 'Down'], text: 'Move between the controls of a vertical toolbar, wrapping around.' },
    { keys: ['Home'], text: 'Moves to the first control.' },
    { keys: ['End'], text: 'Moves to the last control.' },
    { keys: ['Enter', 'Space'], text: 'Runs the control.' }
  ],
  playground,
  summary: 'A row or column of related controls that is one tab stop.'
}

export default page
