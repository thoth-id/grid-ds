import { apiPart } from '../../src/page'
import InThePage from '../../../examples/command/in_the_page'
import inThePageRust from '../../../examples/command/in_the_page.rs?raw'
import inThePageTsx from '../../../examples/command/in_the_page.tsx?raw'
import OpenedByAButton from '../../../examples/command/opened_by_a_button'
import openedByAButtonRust from '../../../examples/command/opened_by_a_button.rs?raw'
import openedByAButtonTsx from '../../../examples/command/opened_by_a_button.tsx?raw'
import { playground } from './playground'
import WithAHotkey from '../../../examples/command/with_a_hotkey'
import withAHotkeyRust from '../../../examples/command/with_a_hotkey.rs?raw'
import withAHotkeyTsx from '../../../examples/command/with_a_hotkey.tsx?raw'
import type { PageDoc } from '../../src/page'
import type {
  CommandEmptyProps,
  CommandGroup,
  CommandItem,
  CommandProps,
  CommandTriggerProps,
  OpenHandle
} from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CommandProps>('Command', [
      { name: 'groups', required: true, text: 'The items, in groups.', types: ['CommandGroup[]'] },
      { name: 'children', text: 'Command.Trigger and Command.Empty.', types: ['ReactNode'] },
      { def: 'false', name: 'inline', text: 'Shows it in the page instead of a modal.', types: ['boolean'] },
      { name: 'hotkey', text: "'k' opens it with Cmd or Ctrl and K. A full key string also works.", types: ['string'] },
      {
        name: 'onSelect',
        text: 'Runs with the chosen item, after its own onSelect.',
        types: ['(item: CommandItem) => void']
      },
      { name: 'open', text: 'Controlled state of the modal.', types: ['boolean'] },
      { def: 'false', name: 'defaultOpen', text: 'Starts open.', types: ['boolean'] },
      { name: 'onOpen', text: 'The user asks to open it.', types: ['() => void'] },
      { name: 'onClose', text: 'The user asks to close it, or presses Esc when inline.', types: ['() => void'] },
      { name: 'placeholder', text: 'Text of the empty search box.', types: ['string'] },
      { name: 'label', text: 'Names the search box, the list and the modal.', types: ['string'] },
      { name: 'defaultQuery', text: 'First text of the search box.', types: ['string'] },
      { def: 'false', name: 'autoFocus', text: 'Focuses the search box on mount, when inline.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the palette.', types: ['string'] }
    ], 'ref takes an OpenHandle for the modal.'),
    apiPart<OpenHandle>('ref', [
      { name: 'open', text: 'Opens the modal.', types: ['() => void'] },
      { name: 'close', text: 'Closes the modal.', types: ['() => void'] }
    ]),
    apiPart<CommandGroup>('CommandGroup', [
      { name: 'items', required: true, text: 'The items of the group.', types: ['CommandItem[]'] },
      { name: 'label', text: 'Muted title over the group.', types: ['string'] }
    ]),
    apiPart<CommandItem>('CommandItem', [
      { name: 'label', required: true, text: 'Text of the item, which the search reads.', types: ['string'] },
      { name: 'keywords', text: 'Extra words the search matches.', types: ['string'] },
      { name: 'icon', text: 'Icon before the label.', types: ['IconName'] },
      { name: 'shortcut', text: 'Keys shown at the end. It does not bind them.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Shown, but it does not run.', types: ['boolean'] },
      { name: 'onSelect', text: 'Runs when the item is chosen.', types: ['() => void'] }
    ]),
    apiPart<CommandTriggerProps>('Command.Trigger', [
      { name: 'children', required: true, text: 'The one element that opens the modal.', types: ['ReactElement'] }
    ]),
    apiPart<CommandEmptyProps>(
      'Command.Empty',
      [{ name: 'children', text: 'Shown when nothing matches.', types: ['ReactNode'] }],
      'Command.Trigger and Command.Empty also have the flat exports CommandTrigger and CommandEmpty.'
    )
  ],
  donts: ['Make it the only way to reach something.', 'Take Cmd+K when your app already uses it.'],
  dos: ['Offer every main page and action.', 'Add keywords for other names people use.'],
  examples: [
    {
      title: 'In the page',
      code: { rust: inThePageRust, tsx: inThePageTsx },
      component: InThePage,
      text: 'With inline it is always visible, for a page or a panel of your own.'
    },
    {
      title: 'Opened by a button',
      code: { rust: openedByAButtonRust, tsx: openedByAButtonTsx },
      component: OpenedByAButton,
      text: 'A choice, Esc or a press outside closes the modal.'
    },
    {
      title: 'With a hotkey',
      code: { rust: withAHotkeyRust, tsx: withAHotkeyTsx },
      component: WithAHotkey,
      text: 'The hotkey also works while the user types in a field.'
    }
  ],
  instead: [
    { name: 'Menu', text: 'A short list of actions behind a button.' },
    { name: 'InputCombobox', text: 'Picks a value in a form.' },
    { name: 'KeyboardShortcuts', text: 'Lists the keys of the app.' }
  ],
  keyboard: [
    { keys: ['Down', 'Tab'], text: 'Moves to the next item and wraps.' },
    { keys: ['Up', 'Shift+Tab'], text: 'Moves to the previous item and wraps.' },
    { keys: ['Enter'], text: 'Runs the highlighted item.' },
    { keys: ['Esc'], text: 'Closes the modal. Inline, it runs onClose.' },
    { keys: ['Ctrl+K', 'Cmd+K'], text: 'Opens or closes the modal when hotkey is k.' }
  ],
  playground,
  summary: 'A search box over a grouped list of pages and actions, run with the keyboard.'
}

export default page
