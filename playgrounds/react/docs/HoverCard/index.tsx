import { apiPart } from '../../src/page'
import ProfilePreview from '../../../examples/hover_card/profile_preview'
import profilePreviewRust from '../../../examples/hover_card/profile_preview.rs?raw'
import profilePreviewTsx from '../../../examples/hover_card/profile_preview.tsx?raw'
import AlignedToTheEnd from '../../../examples/hover_card/aligned_to_the_end'
import alignedToTheEndRust from '../../../examples/hover_card/aligned_to_the_end.rs?raw'
import alignedToTheEndTsx from '../../../examples/hover_card/aligned_to_the_end.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { HoverCardContentProps, HoverCardProps, HoverCardTriggerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<HoverCardProps>(
      'HoverCard',
      [
        { name: 'children', text: 'HoverCard.Trigger and HoverCard.Content.', types: ['ReactNode'] },
        {
          def: "'start'",
          name: 'align',
          text: 'Which edge of the trigger it lines up with.',
          types: ["'start'", "'end'"]
        },
        { def: '280', name: 'width', text: 'Width of the card.', types: ['number', 'string'] },
        { def: '700', name: 'openDelay', text: 'Ms before it opens.', types: ['number'] },
        { def: '300', name: 'closeDelay', text: 'Ms before it closes.', types: ['number'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'onOpen', text: 'Runs when it is asked to open.', types: ['() => void'] },
        { name: 'onClose', text: 'Runs when it is asked to close.', types: ['() => void'] },
        { name: 'className', text: 'Extra class on the card.', types: ['string'] }
      ],
      'The ref gives open() and close(). Only one card is open at a time.'
    ),
    apiPart<HoverCardTriggerProps>(
      'HoverCard.Trigger',
      [
        {
          name: 'children',
          required: true,
          text: 'One focusable element, such as a link or a button.',
          types: ['ReactElement']
        }
      ]
    ),
    apiPart<HoverCardContentProps>(
      'HoverCard.Content',
      [
        { name: 'children', text: 'The content of the card.', types: ['ReactNode'] }
      ]
    )
  ],
  donts: [
    'Put forms or required details in it; touch does not open it.',
    'Use it as the only way to an action.'
  ],
  dos: [
    'Use it for profile and record previews.',
    'Put the same information on the page the trigger leads to.'
  ],
  examples: [
    {
      title: 'Profile preview',
      code: { rust: profilePreviewRust, tsx: profilePreviewTsx },
      component: ProfilePreview,
      text: 'Hover or focus the name. Everything in the card is also on the profile page.'
    },
    {
      title: 'Aligned to the end',
      code: { rust: alignedToTheEndRust, tsx: alignedToTheEndTsx },
      component: AlignedToTheEnd,
      text: 'The card lines up with the right edge of the trigger and opens sooner.'
    }
  ],
  instead: [
    { name: 'Popover', text: 'Content to use, opened by a click.' },
    { name: 'Tooltip', text: 'A short name or hint.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focus on the trigger opens the card after the delay. It stays open while focus is inside.' },
    { keys: ['Esc'], text: 'Closes the card.' }
  ],
  playground,
  summary: 'A square card that previews a link or a name when the pointer rests on it or it gets keyboard focus.'
}

export default page
