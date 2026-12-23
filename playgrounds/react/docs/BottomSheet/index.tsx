import { apiPart } from '../../src/page'
import AShortTask from '../../../examples/bottom_sheet/a_short_task'
import aShortTaskRust from '../../../examples/bottom_sheet/a_short_task.rs?raw'
import aShortTaskTsx from '../../../examples/bottom_sheet/a_short_task.tsx?raw'
import AsTallAsItsContent from '../../../examples/bottom_sheet/as_tall_as_its_content'
import asTallAsItsContentRust from '../../../examples/bottom_sheet/as_tall_as_its_content.rs?raw'
import asTallAsItsContentTsx from '../../../examples/bottom_sheet/as_tall_as_its_content.tsx?raw'
import OpenedFromCode from '../../../examples/bottom_sheet/opened_from_code'
import openedFromCodeRust from '../../../examples/bottom_sheet/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/bottom_sheet/opened_from_code.tsx?raw'
import { playground } from './playground'
import SnapPoints from '../../../examples/bottom_sheet/snap_points'
import snapPointsRust from '../../../examples/bottom_sheet/snap_points.rs?raw'
import snapPointsTsx from '../../../examples/bottom_sheet/snap_points.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { BottomSheetPartProps, BottomSheetProps, BottomSheetSlotProps, BottomSheetTriggerProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<BottomSheet>
  <BottomSheet.Trigger />
  <BottomSheet.Header>
    <BottomSheet.Title />
  </BottomSheet.Header>
  <BottomSheet.Content />
  <BottomSheet.Footer />
</BottomSheet>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<BottomSheetProps>(
      'BottomSheet',
      [
        {
          def: "['50%']",
          name: 'snapPoints',
          text: "Heights as '40%', pixels or 'auto'. Use 'auto' alone.",
          types: ['Array<string | number>']
        },
        { name: 'snap', text: 'Controlled index into the snap points.', types: ['number'] },
        { def: '0', name: 'defaultSnap', text: 'Snap point it starts at.', types: ['number'] },
        {
          name: 'onSnapChange',
          text: 'Runs when the user moves it to another snap point.',
          types: ['(index: number) => void']
        },
        {
          def: 'false',
          name: 'padded',
          text: 'Adds padding to the content. Leave it off for rows that run edge to edge.',
          types: ['boolean']
        },
        { def: 'true', name: 'showClose', text: 'Shows the close button in the header.', types: ['boolean'] },
        {
          def: 'false',
          name: 'contained',
          text: 'Stays inside the nearest positioned ancestor, for a preview or a phone frame.',
          types: ['boolean']
        },
        { name: 'label', text: 'Accessible name when there is no BottomSheet.Title.', types: ['string'] },
        { name: 'className', text: 'Extra class on the sheet.', types: ['string'] },
        { name: 'children', text: 'The parts.', types: ['ReactNode'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
      ],
      'The ref gives open() and close().'
    ),
    apiPart<BottomSheetTriggerProps>('BottomSheet.Trigger', [
      { name: 'children', required: true, text: 'The one element that opens it.', types: ['ReactElement'] }
    ]),
    apiPart<BottomSheetPartProps>('BottomSheet.Header and BottomSheet.Title', [
      { name: 'children', text: 'The title under the drag handle.', types: ['ReactNode'] }
    ]),
    apiPart<BottomSheetSlotProps>('BottomSheet.Content and BottomSheet.Footer', [
      { name: 'children', text: 'A function receives close.', types: ['ReactNode', '(close) => ReactNode'] }
    ])
  ],
  donts: ['Open a sheet from a sheet.', 'Use it for a decision that needs an answer.'],
  dos: ['Put the primary action in the footer.'],
  examples: [
    {
      title: 'A short task',
      code: { rust: aShortTaskRust, tsx: aShortTaskTsx },
      component: AShortTask,
      text: 'A few choices and one action in the footer, which closes the sheet.'
    },
    {
      title: 'Snap points',
      code: { rust: snapPointsRust, tsx: snapPointsTsx },
      component: SnapPoints,
      text: 'It opens at the first height. Drag the handle, or press it, to change.'
    },
    {
      title: 'As tall as its content',
      code: { rust: asTallAsItsContentRust, tsx: asTallAsItsContentTsx },
      component: AsTallAsItsContent,
      text: 'For a few lines. Use auto alone.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Leave the trigger out and call open on the ref.'
    }
  ],
  instead: [
    { name: 'Dialog', text: 'A decision that needs an answer, or a form on a wide screen.' },
    { name: 'ActionSheet', text: 'A short list of actions.' },
    { name: 'Popover', text: 'A small task that keeps the page usable.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next control and stays inside the sheet.' },
    { keys: ['Shift+Tab'], text: 'Moves to the previous control and stays inside the sheet.' },
    { keys: ['Up'], text: 'On the handle, goes to the next taller snap point.' },
    { keys: ['Down'], text: 'On the handle, goes to the next shorter snap point.' },
    { keys: ['Enter', 'Space'], text: 'On the handle, cycles through the snap points.' },
    { keys: ['Esc'], text: 'Closes it. Focus returns to the trigger.' }
  ],
  mouse: [
    { gesture: ['Drag'], target: 'the handle or header', text: 'Moves the sheet. It settles on the nearest snap point, or closes near the bottom.' },
    { gesture: ['Click'], target: 'the handle', text: 'Cycles through the snap points.' }
  ],
  playground,
  summary: 'Modal sheet that rises from the bottom, with a drag handle and snap points, for a task on a phone.'
}

export default page
