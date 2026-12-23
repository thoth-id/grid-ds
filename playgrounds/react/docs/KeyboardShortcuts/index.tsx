import { apiPart } from '../../src/page'
import GroupsOfShortcuts from '../../../examples/keyboard_shortcuts/groups_of_shortcuts'
import groupsOfShortcutsRust from '../../../examples/keyboard_shortcuts/groups_of_shortcuts.rs?raw'
import groupsOfShortcutsTsx from '../../../examples/keyboard_shortcuts/groups_of_shortcuts.tsx?raw'
import AlternativeKeys from '../../../examples/keyboard_shortcuts/alternative_keys'
import alternativeKeysRust from '../../../examples/keyboard_shortcuts/alternative_keys.rs?raw'
import alternativeKeysTsx from '../../../examples/keyboard_shortcuts/alternative_keys.tsx?raw'
import OpenedFromCode from '../../../examples/keyboard_shortcuts/opened_from_code'
import openedFromCodeRust from '../../../examples/keyboard_shortcuts/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/keyboard_shortcuts/opened_from_code.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { KeyboardShortcutsProps, KeyboardShortcutsTriggerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<KeyboardShortcutsProps>(
      'KeyboardShortcuts',
      [
        {
          name: 'groups',
          text: 'A fixed list. Without it, the shortcuts that are active now.',
          types: ['KeyboardShortcutsGroup[]']
        },
        {
          def: "'?'",
          name: 'hotkey',
          text: 'The key that opens it. false or null turns it off.',
          types: ['string', 'false', 'null']
        },
        {
          def: "'Keyboard shortcuts'",
          name: 'title',
          text: 'Heading and accessible name, translated by default.',
          types: ['string']
        },
        { def: "'min(720px, 100%)'", name: 'width', text: 'Width of the dialog.', types: ['number', 'string'] },
        { name: 'children', text: 'KeyboardShortcuts.Trigger.', types: ['ReactNode'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'onOpen', text: 'Runs when it is asked to open.', types: ['() => void'] },
        { name: 'onClose', text: 'Runs when it is asked to close.', types: ['() => void'] }
      ],
      'A group is { label, items }. An item is { label, keys }, where keys is a string or a list of alternatives. The ref gives open() and close().'
    ),
    apiPart<KeyboardShortcutsTriggerProps>(
      'KeyboardShortcuts.Trigger',
      [
        { name: 'children', required: true, text: 'The one element that opens it.', types: ['ReactElement'] }
      ]
    )
  ],
  donts: [
    'Keep a second copy of keys the app already declares.',
    'Bind a key that a text field needs.'
  ],
  dos: [
    'Group shortcuts by what they act on.',
    'List only keys that work.'
  ],
  examples: [
    {
      title: 'Groups of shortcuts',
      code: { rust: groupsOfShortcutsRust, tsx: groupsOfShortcutsTsx },
      component: GroupsOfShortcuts,
      text: 'Press ? or the button. The list is grouped by what the keys act on.'
    },
    {
      title: 'Alternative keys',
      code: { rust: alternativeKeysRust, tsx: alternativeKeysTsx },
      component: AlternativeKeys,
      text: 'A row can have more than one way to do it. No key opens this one.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Leave the trigger out and call open on the ref.'
    }
  ],
  instead: [
    { name: 'Command', text: 'Searching for an action and running it.' },
    { name: 'Dialog', text: 'Other help content.' }
  ],
  keyboard: [
    { keys: ['?'], text: 'Opens it, unless focus is in a text field or another layer. hotkey changes the key.' },
    { keys: ['Enter', 'Space'], text: 'On the trigger, opens it.' },
    { keys: ['Tab'], text: 'Stays inside the dialog.' },
    { keys: ['Esc'], text: 'Closes it.' }
  ],
  playground,
  summary: 'A dialog that lists the keyboard shortcuts of an app in groups, one row each with its key caps.'
}

export default page
