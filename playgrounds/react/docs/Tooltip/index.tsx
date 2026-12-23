import { apiPart } from '../../src/page'
import BelowTheControl from '../../../examples/tooltip/below_the_control'
import belowTheControlRust from '../../../examples/tooltip/below_the_control.rs?raw'
import belowTheControlTsx from '../../../examples/tooltip/below_the_control.tsx?raw'
import LongerDelay from '../../../examples/tooltip/longer_delay'
import longerDelayRust from '../../../examples/tooltip/longer_delay.rs?raw'
import longerDelayTsx from '../../../examples/tooltip/longer_delay.tsx?raw'
import OnIconButtons from '../../../examples/tooltip/on_icon_buttons'
import onIconButtonsRust from '../../../examples/tooltip/on_icon_buttons.rs?raw'
import onIconButtonsTsx from '../../../examples/tooltip/on_icon_buttons.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { TooltipProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TooltipProps>(
      'Tooltip',
      [
        { name: 'children', required: true, text: 'One element that can take focus.', types: ['ReactElement'] },
        { name: 'content', required: true, text: 'A few words.', types: ['ReactNode'] },
        { def: '400', name: 'delay', text: 'Milliseconds of hover or focus before it shows.', types: ['number'] },
        {
          def: "'top'",
          name: 'side',
          text: 'Side of the control. It takes the other one when there is no room.',
          types: ["'top'", "'bottom'", "'right'"]
        },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
      ],
      'The ref gives open() and close().'
    )
  ],
  donts: ['Put anything interactive or essential in it.', 'Repeat the label of a button.'],
  dos: ['Use it for icon-only buttons.', 'Keep it to a few words.'],
  examples: [
    {
      title: 'On icon buttons',
      code: { rust: onIconButtonsRust, tsx: onIconButtonsTsx },
      component: OnIconButtons,
      text: 'The most common use: it says what the icon does.'
    },
    {
      title: 'Below the control',
      code: { rust: belowTheControlRust, tsx: belowTheControlTsx },
      component: BelowTheControl,
      text: 'For a control at the top edge of the window.'
    },
    {
      title: 'Longer delay',
      code: { rust: longerDelayRust, tsx: longerDelayTsx },
      component: LongerDelay,
      text: 'For a hint that is rarely needed, so it does not get in the way.'
    }
  ],
  instead: [
    { name: 'Popover', text: 'Anything the person can click or type in.' },
    { name: 'HoverCard', text: 'A preview of a person or a link.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focus on the control shows it after the delay. Moving on hides it.' },
    { keys: ['Esc'], text: 'Hides it.' }
  ],
  playground,
  summary: 'Short label that names a control on hover or focus.'
}

export default page
