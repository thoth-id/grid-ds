import { apiPart } from '../../src/page'
import OpenedFromCode from '../../../examples/dialog/opened_from_code'
import openedFromCodeRust from '../../../examples/dialog/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/dialog/opened_from_code.tsx?raw'
import { playground } from './playground'
import SidePanel from '../../../examples/dialog/side_panel'
import sidePanelRust from '../../../examples/dialog/side_panel.rs?raw'
import sidePanelTsx from '../../../examples/dialog/side_panel.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { DialogFooterProps, DialogProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Dialog>
  <Dialog.Trigger />
  <Dialog.Header>
    <Dialog.Title />
  </Dialog.Header>
  <Dialog.Content>
    <Dialog.Description />
  </Dialog.Content>
  <Dialog.Footer />
</Dialog>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<DialogProps>('Dialog', [
      { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
      {
        def: 'true',
        name: 'dismissible',
        text: 'Whether Esc, a press outside and the close button close it.',
        types: ['boolean']
      },
      { name: 'label', text: 'Accessible name when there is no Dialog.Title.', types: ['string'] },
      { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
      {
        def: 'true',
        name: 'showClose',
        text: 'Shows the close button in the corner. Ignored when not dismissible.',
        types: ['boolean']
      },
      { name: 'side', text: 'Makes it a panel that slides in from an edge.', types: ["'right'", "'left'", "'bottom'"] },
      { name: 'width', text: 'When not set, up to 440px, or 380px for a side panel.', types: ['number', 'string'] },
      { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
      { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
    ]),
    apiPart<DialogFooterProps>('Dialog.Footer', [
      { name: 'children', text: 'A function receives close.', types: ['ReactNode', '(close) => ReactNode'] },
      { name: 'className', text: 'Extra class on the part.', types: ['string'] }
    ])
  ],
  donts: ['Open a dialog from a dialog.', 'Leave it without a title or a label.'],
  dos: ['Put the confirm action last and name it with the verb: "Delete project".', 'Use Confirm for a plain yes or no question.'],
  examples: [
    {
      title: 'Side panel',
      code: { rust: sidePanelRust, tsx: sidePanelTsx },
      component: SidePanel,
      text: 'For filters and details. It slides in from an edge and stays modal.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Leave the trigger out and call open on the ref.'
    }
  ],
  instead: [
    { name: 'Confirm', text: 'A plain yes or no question.' },
    { name: 'BottomSheet', text: 'A task on a phone, with drag.' },
    { name: 'Popover', text: 'A small task that keeps the page usable.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next control and stays inside the dialog.' },
    { keys: ['Shift+Tab'], text: 'Moves to the previous control and stays inside the dialog.' },
    { keys: ['Esc'], text: 'Closes it when dismissible. Focus returns to the trigger.' }
  ],
  playground,
  summary: 'Modal window with a header, a body and a footer. With side, it is a panel that slides in from an edge.'
}

export default page
