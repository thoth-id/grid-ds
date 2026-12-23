import { apiPart } from '../../src/page'
import WithALabel from '../../../examples/toggle/with_a_label'
import withALabelRust from '../../../examples/toggle/with_a_label.rs?raw'
import withALabelTsx from '../../../examples/toggle/with_a_label.tsx?raw'
import IconOnly from '../../../examples/toggle/icon_only'
import iconOnlyRust from '../../../examples/toggle/icon_only.rs?raw'
import iconOnlyTsx from '../../../examples/toggle/icon_only.tsx?raw'
import Controlled from '../../../examples/toggle/controlled'
import controlledRust from '../../../examples/toggle/controlled.rs?raw'
import controlledTsx from '../../../examples/toggle/controlled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ToggleProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ToggleProps>(
      'Toggle',
      [
        { def: 'false', name: 'defaultPressed', text: 'Starts it pressed.', types: ['boolean'] },
        { name: 'pressed', text: 'Controlled state.', types: ['boolean'] },
        {
          name: 'onPressedChange',
          text: 'Runs when the user turns it on or off.',
          types: ['(pressed: boolean) => void']
        },
        { name: 'icon', text: 'Material Symbols glyph before the label.', types: ['IconName'] },
        {
          def: "'md'",
          name: 'size',
          text: 'Height and padding. The density changes what md means.',
          types: ["'sm'", "'md'", "'lg'"]
        },
        {
          name: 'children',
          text: 'The label. Leave it out for an icon-only toggle and set aria-label.',
          types: ['ReactNode']
        }
      ],
      'Also takes every native button prop, such as disabled, onClick and aria-label.'
    )
  ],
  donts: [
    'Use it for a setting that is saved; use InputSwitch.',
    'Change the label with the state.'
  ],
  dos: [
    'Use it for view options in toolbars.',
    'Name an icon-only toggle.'
  ],
  examples: [
    {
      title: 'With a label',
      code: { rust: withALabelRust, tsx: withALabelTsx },
      component: WithALabel,
      text: 'Each toggle is on or off by itself. A disabled one cannot be pressed.'
    },
    {
      title: 'Icon only',
      code: { rust: iconOnlyRust, tsx: iconOnlyTsx },
      component: IconOnly,
      text: 'A square button. Give it a name, which screen readers say.'
    },
    {
      title: 'Controlled',
      code: { rust: controlledRust, tsx: controlledTsx },
      component: Controlled,
      text: 'The app owns the value and shows it next to the button.'
    }
  ],
  instead: [
    { name: 'InputSwitch', text: 'A setting that is on or off.' },
    { name: 'ToggleGroup', text: 'Related toggles joined together.' },
    { name: 'HoldButton', text: 'On only while it is held, such as push to talk.' },
    { name: 'Button', text: 'An action that does not stay on.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the toggle.' },
    { keys: ['Enter', 'Space'], text: 'Turns it on or off.' }
  ],
  playground,
  summary: 'A button that stays pressed or not, for view options in a toolbar.'
}

export default page
