import { apiPart } from '../../src/page'
import StatusPicker from '../../../examples/anchor/status_picker'
import statusPickerRust from '../../../examples/anchor/status_picker.rs?raw'
import statusPickerTsx from '../../../examples/anchor/status_picker.tsx?raw'
import HoverHint from '../../../examples/anchor/hover_hint'
import hoverHintRust from '../../../examples/anchor/hover_hint.rs?raw'
import hoverHintTsx from '../../../examples/anchor/hover_hint.tsx?raw'
import SidesAndAlignment from '../../../examples/anchor/sides_and_alignment'
import sidesAndAlignmentRust from '../../../examples/anchor/sides_and_alignment.rs?raw'
import sidesAndAlignmentTsx from '../../../examples/anchor/sides_and_alignment.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { AnchorContentProps, AnchorProps, AnchorTriggerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<AnchorProps>(
      'Anchor',
      [
        { name: 'children', text: 'Anchor.Trigger and Anchor.Content.', types: ['ReactNode'] },
        {
          def: "'bottom'",
          name: 'side',
          text: 'The side the panel opens on.',
          types: ["'bottom'", "'top'", "'left'", "'right'"]
        },
        {
          def: "'start'",
          name: 'align',
          text: 'How the panel lines up along the trigger.',
          types: ["'start'", "'center'", "'end'"]
        },
        { def: '4', name: 'offset', text: 'Gap to the trigger, in px.', types: ['number'] },
        { def: 'true', name: 'flip', text: 'Opens on the opposite side when it does not fit.', types: ['boolean'] },
        { def: "'click'", name: 'mode', text: 'What opens it.', types: ["'click'", "'hover'"] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'onOpen', text: 'Runs when it is asked to open.', types: ['() => void'] },
        { name: 'onClose', text: 'Runs when it is asked to close.', types: ['() => void'] }
      ],
      'The ref gives open() and close().'
    ),
    apiPart<AnchorTriggerProps>(
      'Anchor.Trigger',
      [
        { name: 'children', required: true, text: 'The one element that opens the panel.', types: ['ReactElement'] }
      ]
    ),
    apiPart<AnchorContentProps>(
      'Anchor.Content',
      [
        { name: 'children', text: 'What the panel shows.', types: ['ReactNode'] },
        { name: 'label', text: 'Accessible name of the panel.', types: ['string'] },
        { name: 'role', text: 'Role of the panel. It is group when only label is given.', types: ['string'] },
        { name: 'className', text: 'Extra class on the panel.', types: ['string'] },
        { name: 'style', text: 'Style of the panel.', types: ['CSSProperties'] }
      ]
    )
  ],
  donts: [
    'Put controls in a panel that opens on hover.',
    'Use it where Popover or Menu already fits.'
  ],
  dos: [
    'Draw the panel with tokens and a 1px border.',
    'Give a panel with controls a name.'
  ],
  examples: [
    {
      title: 'Status picker',
      code: { rust: statusPickerRust, tsx: statusPickerTsx },
      component: StatusPicker,
      text: 'A click opens the panel. Picking a status closes it from code.'
    },
    {
      title: 'Hover hint',
      code: { rust: hoverHintRust, tsx: hoverHintTsx },
      component: HoverHint,
      text: 'With mode hover it opens on hover or focus and never takes the focus.'
    },
    {
      title: 'Sides and alignment',
      code: { rust: sidesAndAlignmentRust, tsx: sidesAndAlignmentTsx },
      component: SidesAndAlignment,
      text: 'Side picks where the panel opens and align how it lines up.'
    }
  ],
  instead: [
    { name: 'Popover', text: 'A panel that already has a Grid surface.' },
    { name: 'Menu', text: 'A list of actions.' },
    { name: 'HoverCard', text: 'A preview card for a link or a name.' },
    { name: 'Tooltip', text: 'A short name or hint.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space'], text: 'In click mode, opens or closes the panel.' },
    { keys: ['Tab'], text: 'Moves through the panel. It closes when focus leaves it.' },
    { keys: ['Esc'], text: 'Closes it. In click mode focus returns to the trigger.' }
  ],
  playground,
  summary: 'A floating panel attached to a trigger, with no style of its own. You draw what is inside.'
}

export default page
