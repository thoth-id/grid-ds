import { apiPart } from '../../src/page'
import ActionsOnAnOrder from '../../../examples/action_sheet/actions_on_an_order'
import actionsOnAnOrderRust from '../../../examples/action_sheet/actions_on_an_order.rs?raw'
import actionsOnAnOrderTsx from '../../../examples/action_sheet/actions_on_an_order.tsx?raw'
import WithADescription from '../../../examples/action_sheet/with_a_description'
import withADescriptionRust from '../../../examples/action_sheet/with_a_description.rs?raw'
import withADescriptionTsx from '../../../examples/action_sheet/with_a_description.tsx?raw'
import OpenedFromCode from '../../../examples/action_sheet/opened_from_code'
import openedFromCodeRust from '../../../examples/action_sheet/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/action_sheet/opened_from_code.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ActionSheetProps, ActionSheetTriggerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ActionSheetProps>(
      'ActionSheet',
      [
        { name: 'actions', required: true, text: 'The actions, in order.', types: ['ActionSheetAction[]'] },
        { name: 'title', text: 'Heading that names the sheet.', types: ['string'] },
        { name: 'label', text: 'Accessible name when there is no title.', types: ['string'] },
        { name: 'description', text: 'A muted line above the actions.', types: ['ReactNode'] },
        { def: "'Cancel'", name: 'cancelLabel', text: 'Text of the last button.', types: ['string'] },
        { name: 'onSelect', text: 'Runs for an action with no onSelect of its own.', types: ['(action) => void'] },
        { name: 'children', text: 'ActionSheet.Trigger.', types: ['ReactNode'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] },
        { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
        { def: 'false', name: 'contained', text: 'Stays inside the nearest positioned ancestor.', types: ['boolean'] },
        { name: 'className', text: 'Extra class on the sheet.', types: ['string'] }
      ],
      'An action is { label, icon?, tone?, disabled?, onSelect? }. The ref gives open() and close().'
    ),
    apiPart<ActionSheetTriggerProps>(
      'ActionSheet.Trigger',
      [
        { name: 'children', required: true, text: 'The one element that opens it.', types: ['ReactElement'] }
      ]
    )
  ],
  donts: [
    'Use it for navigation or forms; use BottomSheet.',
    'Leave it without a title or a label.'
  ],
  dos: [
    'Keep it to 2 to 5 actions.',
    'Start each action with a verb.'
  ],
  examples: [
    {
      title: 'Actions on an order',
      code: { rust: actionsOnAnOrderRust, tsx: actionsOnAnOrderTsx },
      component: ActionsOnAnOrder,
      text: 'The danger action goes last. A disabled one cannot be chosen. onSelect gets the action.'
    },
    {
      title: 'With a description',
      code: { rust: withADescriptionRust, tsx: withADescriptionTsx },
      component: WithADescription,
      text: 'A muted line above the actions, and another label for Cancel.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Leave the trigger out and call open on the ref.'
    }
  ],
  instead: [
    { name: 'BottomSheet', text: 'Navigation, forms or other content.' },
    { name: 'Menu', text: 'Actions next to a button on a wide screen.' },
    { name: 'Confirm', text: 'A plain yes or no question.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next action and stays inside the sheet.' },
    { keys: ['Shift+Tab'], text: 'Moves to the previous action and stays inside the sheet.' },
    { keys: ['Enter', 'Space'], text: 'Chooses the focused action.' },
    { keys: ['Esc'], text: 'Closes it. Focus returns to the trigger.' }
  ],
  playground,
  summary: 'A bottom sheet with a short list of actions and a Cancel button. Choosing one closes it.'
}

export default page
