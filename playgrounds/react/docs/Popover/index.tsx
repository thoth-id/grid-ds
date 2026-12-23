import { apiPart } from '../../src/page'
import AlignedToTheEnd from '../../../examples/popover/aligned_to_the_end'
import alignedToTheEndRust from '../../../examples/popover/aligned_to_the_end.rs?raw'
import alignedToTheEndTsx from '../../../examples/popover/aligned_to_the_end.tsx?raw'
import ASmallForm from '../../../examples/popover/a_small_form'
import aSmallFormRust from '../../../examples/popover/a_small_form.rs?raw'
import aSmallFormTsx from '../../../examples/popover/a_small_form.tsx?raw'
import ClosedFromCode from '../../../examples/popover/closed_from_code'
import closedFromCodeRust from '../../../examples/popover/closed_from_code.rs?raw'
import closedFromCodeTsx from '../../../examples/popover/closed_from_code.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { PopoverContentProps, PopoverProps, PopoverTriggerProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Popover>
  <Popover.Trigger />
  <Popover.Content />
</Popover>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<PopoverProps>(
      'Popover',
      [
        { def: "'start'", name: 'align', text: 'Edge of the trigger it lines up with.', types: ["'start'", "'end'"] },
        { name: 'children', text: 'Popover.Trigger and Popover.Content.', types: ['ReactNode'] },
        { name: 'label', text: 'Name of the panel for screen readers.', types: ['string'] },
        {
          def: "'click'",
          name: 'openOn',
          text: 'Hover opens on focus, or 300ms after the pointer enters. For previews only.',
          types: ["'click'", "'hover'"]
        },
        { def: '260px', name: 'width', text: 'Width of the panel.', types: ['number', 'string'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
      ],
      'The ref gives open() and close().'
    ),
    apiPart<PopoverTriggerProps>('Popover.Trigger', [
      { name: 'children', required: true, text: 'The one element that opens the panel.', types: ['ReactElement'] }
    ]),
    apiPart<PopoverContentProps>('Popover.Content', [
      { name: 'children', text: 'What the panel holds.', types: ['ReactNode'] }
    ])
  ],
  donts: ['Put essential information only in a hover card.', 'Put a long form in it.'],
  dos: ['Keep it to one short task.'],
  examples: [
    {
      title: 'A small form',
      code: { rust: aSmallFormRust, tsx: aSmallFormTsx },
      component: ASmallForm,
      text: 'Keep it to one short task. Opening it moves focus to the field.'
    },
    {
      title: 'Aligned to the end',
      code: { rust: alignedToTheEndRust, tsx: alignedToTheEndTsx },
      component: AlignedToTheEnd,
      text: 'For a trigger at the right edge. The panel also moves to stay inside the window.'
    },
    {
      title: 'Closed from code',
      code: { rust: closedFromCodeRust, tsx: closedFromCodeTsx },
      component: ClosedFromCode,
      text: 'Close it after the task with the ref.'
    }
  ],
  instead: [
    { name: 'Tooltip', text: 'Only a few words that name a control.' },
    { name: 'HoverCard', text: 'A preview of a person or a link on hover.' },
    { name: 'Dialog', text: 'A decision that blocks the page.' },
    { name: 'Anchor', text: 'A floating panel with your own look.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space'], text: 'On the trigger, opens it and moves focus inside.' },
    { keys: ['Tab'], text: 'Moves through the panel, and closes it on the way out.' },
    { keys: ['Esc'], text: 'Closes it. Focus returns to the trigger.' }
  ],
  playground,
  summary: 'Floating panel under a trigger, for one small form or a few details.'
}

export default page
