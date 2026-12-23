import { apiPart } from '../../src/page'
import AnEditor from '../../../examples/menubar/an_editor'
import anEditorRust from '../../../examples/menubar/an_editor.rs?raw'
import anEditorTsx from '../../../examples/menubar/an_editor.tsx?raw'
import Controlled from '../../../examples/menubar/controlled'
import controlledRust from '../../../examples/menubar/controlled.rs?raw'
import controlledTsx from '../../../examples/menubar/controlled.tsx?raw'
import IconsAndDangerItems from '../../../examples/menubar/icons_and_danger_items'
import iconsAndDangerItemsRust from '../../../examples/menubar/icons_and_danger_items.rs?raw'
import iconsAndDangerItemsTsx from '../../../examples/menubar/icons_and_danger_items.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { MenubarMenu, MenubarProps, MenuItem } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<MenubarProps>('Menubar', [
      { name: 'menus', required: true, text: 'The menus, left to right.', types: ['MenubarMenu[]'] },
      { name: 'label', text: 'Names the bar for screen readers.', types: ['string'] },
      { name: 'value', text: 'Value of the open menu, or null.', types: ['string | null'] },
      { def: 'null', name: 'defaultValue', text: 'Value of the menu that starts open.', types: ['string | null'] },
      {
        name: 'onValueChange',
        text: 'The user opens, switches or closes a menu.',
        types: ['(value: string | null) => void']
      },
      { name: 'className', text: 'Extra class on the bar.', types: ['string'] }
    ]),
    apiPart<MenubarMenu>('MenubarMenu', [
      { name: 'label', required: true, text: 'Name in the bar.', types: ['string'] },
      { name: 'items', required: true, text: 'The rows of the menu.', types: ['MenuItem[]'] },
      { def: 'the index', name: 'value', text: 'Stable id of the menu.', types: ['string'] }
    ]),
    apiPart<Extract<MenuItem, { type?: undefined }>>('MenuItem: an action', [
      { name: 'label', required: true, text: 'Text of the row.', types: ['string'] },
      { name: 'onSelect', text: 'Runs when the row is chosen.', types: ['() => void'] },
      { name: 'icon', text: 'Icon before the label.', types: ['IconName'] },
      { name: 'shortcut', text: 'Keys shown at the end. It does not bind them.', types: ['string'] },
      {
        def: "'neutral'",
        name: 'tone',
        text: 'danger is for actions that cannot be undone.',
        types: ["'neutral'", "'danger'"]
      },
      { def: 'false', name: 'disabled', text: 'Shown, but skipped.', types: ['boolean'] }
    ]),
    apiPart<Extract<MenuItem, { type: 'separator' }>>('MenuItem: a separator', [
      { name: 'type', required: true, text: 'A line between groups.', types: ["'separator'"] }
    ]),
    apiPart<Extract<MenuItem, { type: 'label' }>>('MenuItem: a label', [
      { name: 'type', required: true, text: 'A muted title over a group.', types: ["'label'"] },
      { name: 'label', required: true, text: 'Text of the title.', types: ['string'] }
    ])
  ],
  donts: ['Use it for the navigation of a site.', 'Use more than seven menus.'],
  dos: ['Keep each name to one word.', 'Put the danger action last, after a separator.'],
  examples: [
    {
      title: 'An editor',
      code: { rust: anEditorRust, tsx: anEditorTsx },
      component: AnEditor,
      text: 'With one menu open, pointing at another name switches to it.'
    },
    {
      title: 'Icons and danger items',
      code: { rust: iconsAndDangerItemsRust, tsx: iconsAndDangerItemsTsx },
      component: IconsAndDangerItems,
      text: 'The rows are those of Menu: icons, labels, separators, disabled and danger.'
    },
    {
      title: 'Controlled',
      code: { rust: controlledRust, tsx: controlledTsx },
      component: Controlled,
      text: 'Your app keeps the value of the open menu.'
    }
  ],
  instead: [
    { name: 'Menu', text: 'One list of actions behind a button.' },
    { name: 'NavigationMenu', text: 'The header of a site.' },
    { name: 'Toolbar', text: 'A row of controls that are always visible.' }
  ],
  keyboard: [
    { keys: ['Left', 'Right'], text: 'Moves between the names, and between open menus.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or last name, or row inside a menu.' },
    { keys: ['Down', 'Up', 'Enter', 'Space'], text: 'Opens the menu on its first row.' },
    { keys: ['Up'], text: 'On a name whose menu is open, goes to the last row.' },
    { keys: ['Down', 'Up'], text: 'Moves between the rows.' },
    { keys: ['Enter', 'Space'], text: 'Runs the highlighted row.' },
    { keys: ['A to Z'], text: 'Jumps to the next row that starts with what you type.' },
    { keys: ['Esc'], text: 'Closes the menu and returns to the name.' },
    { keys: ['Tab'], text: 'Leaves the bar and closes the menu.' }
  ],
  playground,
  summary: 'A row of menus such as File, Edit and View, for apps that work like desktop apps.'
}

export default page
