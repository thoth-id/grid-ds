import { apiPart } from '../../src/page'
import ActionsBehindAButton from '../../../examples/menu/actions_behind_a_button'
import actionsBehindAButtonRust from '../../../examples/menu/actions_behind_a_button.rs?raw'
import actionsBehindAButtonTsx from '../../../examples/menu/actions_behind_a_button.tsx?raw'
import FromAnIconButton from '../../../examples/menu/from_an_icon_button'
import fromAnIconButtonRust from '../../../examples/menu/from_an_icon_button.rs?raw'
import fromAnIconButtonTsx from '../../../examples/menu/from_an_icon_button.tsx?raw'
import GroupsAndDisabledItems from '../../../examples/menu/groups_and_disabled_items'
import groupsAndDisabledItemsRust from '../../../examples/menu/groups_and_disabled_items.rs?raw'
import groupsAndDisabledItemsTsx from '../../../examples/menu/groups_and_disabled_items.tsx?raw'
import OnRightClick from '../../../examples/menu/on_right_click'
import onRightClickRust from '../../../examples/menu/on_right_click.rs?raw'
import onRightClickTsx from '../../../examples/menu/on_right_click.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { MenuContentProps, MenuHandle, MenuItem, MenuProps, MenuTriggerProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Menu>
  <Menu.Trigger />
  <Menu.Content />
</Menu>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<MenuProps>('Menu', [
      {
        def: "'start'",
        name: 'align',
        text: 'Edge of the trigger it lines up with. Ignored when it opens at a point.',
        types: ["'start'", "'end'"]
      },
      {
        name: 'children',
        text: 'Menu.Trigger and Menu.Content. Without a trigger it opens from code or a context menu.',
        types: ['ReactNode']
      },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
      { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
      { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
      { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
    ]),
    apiPart<MenuTriggerProps>('Menu.Trigger', [
      { name: 'children', required: true, text: 'The one element that opens the menu.', types: ['ReactElement'] }
    ]),
    apiPart<MenuContentProps>('Menu.Content', [
      {
        name: 'items',
        required: true,
        text: "Actions, { type: 'separator' } and { type: 'label', label }.",
        types: ['MenuItem[]']
      },
      { name: 'label', text: 'Name of the menu. Defaults to the name of the trigger.', types: ['string'] }
    ]),
    apiPart<Extract<MenuItem, { type?: undefined }>>('MenuItem', [
      { name: 'label', required: true, text: 'Text of the action.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Dims the item and ignores it.', types: ['boolean'] },
      { name: 'icon', text: 'Glyph before the label.', types: ['IconName'] },
      { name: 'shortcut', text: 'Keys shown on the right. It does not bind them.', types: ['string'] },
      {
        def: "'neutral'",
        name: 'tone',
        text: 'Danger only for actions that cannot be undone.',
        types: ["'neutral'", "'danger'"]
      },
      { name: 'onSelect', text: 'Runs when the item is chosen. The menu closes after it.', types: ['() => void'] }
    ]),
    apiPart<MenuHandle>(
      'MenuHandle',
      [
        {
          name: 'open',
          text: 'Opens at the trigger, or at a viewport point.',
          types: ['(at?: { x, y, returnTo? }) => void']
        },
        { name: 'close', text: 'Closes it.', types: ['() => void'] }
      ],
      'What the ref gives. Spread menuContextProps(ref) on an element to give it this menu on right-click.'
    )
  ],
  donts: ['Use it to pick a value.', 'Put actions only in a context menu.'],
  dos: ['Start each item with a verb: "Rename", "Delete".', 'Put destructive items last, after a separator.'],
  examples: [
    {
      title: 'Actions behind a button',
      code: { rust: actionsBehindAButtonRust, tsx: actionsBehindAButtonTsx },
      component: ActionsBehindAButton,
      text: 'Put the destructive action last, after a separator.'
    },
    {
      title: 'Groups and disabled items',
      code: { rust: groupsAndDisabledItemsRust, tsx: groupsAndDisabledItemsTsx },
      component: GroupsAndDisabledItems,
      text: 'A label names a group. A disabled item stays visible and cannot be chosen.'
    },
    {
      title: 'From an icon button',
      code: { rust: fromAnIconButtonRust, tsx: fromAnIconButtonTsx },
      component: FromAnIconButton,
      text: 'Align it to the end when the button sits at the right edge.'
    },
    {
      title: 'On right-click',
      code: { rust: onRightClickRust, tsx: onRightClickTsx },
      component: OnRightClick,
      text: 'A right-click is hidden on touch, so offer the same actions somewhere visible too.'
    }
  ],
  instead: [
    { name: 'InputSelect', text: 'Picks a value for a field.' },
    { name: 'ActionSheet', text: 'A short list of actions on a phone.' },
    { name: 'Command', text: 'Every page and action, with search.' }
  ],
  keyboard: [
    { keys: ['Enter'], text: 'On the trigger, opens it with the first item focused. On an item, chooses it.' },
    { keys: ['Space'], text: 'On the trigger, opens it. On an item, chooses it.' },
    { keys: ['Down'], text: 'On the trigger, opens it. Inside, moves to the next item.' },
    { keys: ['Up'], text: 'Moves to the previous item.' },
    { keys: ['Home'], text: 'Moves to the first item.' },
    { keys: ['End'], text: 'Moves to the last item.' },
    { keys: ['A to Z'], text: 'Jumps to the next item that starts with what you type.' },
    { keys: ['Esc'], text: 'Closes it. Focus returns to the trigger.' },
    { keys: ['Tab'], text: 'Closes it and moves on.' },
    { keys: ['Shift+F10', 'Menu', 'Ctrl+Enter'], text: 'Opens a context menu on the focused element. Ctrl+Enter is for macOS.' }
  ],
  mouse: [
    { gesture: ['Right click'], text: 'Opens a context menu at the pointer, on an element with menuContextProps.' }
  ],
  playground,
  summary: 'List of actions that opens from a button, from a right-click on an element or from code.'
}

export default page
