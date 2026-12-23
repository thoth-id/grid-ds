import { apiPart } from '../../src/page'
import AFieldAndAButton from '../../../examples/group/a_field_and_a_button'
import aFieldAndAButtonRust from '../../../examples/group/a_field_and_a_button.rs?raw'
import aFieldAndAButtonTsx from '../../../examples/group/a_field_and_a_button.tsx?raw'
import ActionsSideBySide from '../../../examples/group/actions_side_by_side'
import actionsSideBySideRust from '../../../examples/group/actions_side_by_side.rs?raw'
import actionsSideBySideTsx from '../../../examples/group/actions_side_by_side.tsx?raw'
import Stacked from '../../../examples/group/stacked'
import stackedRust from '../../../examples/group/stacked.rs?raw'
import stackedTsx from '../../../examples/group/stacked.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { GroupProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<GroupProps>(
      'Group',
      [
        { name: 'children', text: 'Button, Input, InputSelect or any element with a 1px border.', types: ['ReactNode'] },
        { name: 'label', text: 'Becomes the aria-label of the group.', types: ['string'] },
        {
          def: "'horizontal'",
          name: 'orientation',
          text: 'Side by side or stacked.',
          types: ["'horizontal'", "'vertical'"]
        },
        { name: 'className', text: 'Extra class on the group.', types: ['string'] }
      ]
    )
  ],
  donts: [
    'Put labelled fields in a horizontal group; labels break the shared edge.',
    'Join controls that are not related.'
  ],
  dos: [
    'Use it for segmented choices and search plus button.',
    'Name the group with label.'
  ],
  examples: [
    {
      title: 'A field and a button',
      code: { rust: aFieldAndAButtonRust, tsx: aFieldAndAButtonTsx },
      component: AFieldAndAButton,
      text: 'A search box and its action read as one control.'
    },
    {
      title: 'Actions side by side',
      code: { rust: actionsSideBySideRust, tsx: actionsSideBySideTsx },
      component: ActionsSideBySide,
      text: 'Related actions that move through the same thing.'
    },
    {
      title: 'Stacked',
      code: { rust: stackedRust, tsx: stackedTsx },
      component: Stacked,
      text: 'A vertical group for related actions.'
    }
  ],
  instead: [
    { name: 'ToggleGroup', text: 'Buttons that stay pressed.' },
    { name: 'SegmentedControl', text: 'Exactly one choice is on.' },
    { name: 'Toolbar', text: 'Many controls as one tab stop.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next control. Each one is a tab stop.' },
    { keys: ['Enter', 'Space'], text: 'Presses a button.' }
  ],
  playground,
  summary: 'Joins neighbouring controls so they share one border line.'
}

export default page
