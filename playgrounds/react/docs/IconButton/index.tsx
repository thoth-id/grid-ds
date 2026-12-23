import { apiPart } from '../../src/page'
import JoinedInAGroup from '../../../examples/icon_button/joined_in_a_group'
import joinedInAGroupRust from '../../../examples/icon_button/joined_in_a_group.rs?raw'
import joinedInAGroupTsx from '../../../examples/icon_button/joined_in_a_group.tsx?raw'
import { playground } from './playground'
import Sizes from '../../../examples/icon_button/sizes'
import sizesRust from '../../../examples/icon_button/sizes.rs?raw'
import sizesTsx from '../../../examples/icon_button/sizes.tsx?raw'
import VariantsAndTones from '../../../examples/icon_button/variants_and_tones'
import variantsAndTonesRust from '../../../examples/icon_button/variants_and_tones.rs?raw'
import variantsAndTonesTsx from '../../../examples/icon_button/variants_and_tones.tsx?raw'
import WithATooltip from '../../../examples/icon_button/with_a_tooltip'
import withATooltipRust from '../../../examples/icon_button/with_a_tooltip.rs?raw'
import withATooltipTsx from '../../../examples/icon_button/with_a_tooltip.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { IconButtonProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<IconButtonProps>(
      'IconButton',
      [
        { name: 'aria-label', required: true, text: 'Names the action for screen readers.', types: ['string'] },
        { name: 'icon', required: true, text: 'Material Symbols glyph.', types: ['IconName'] },
        { def: 'false', name: 'block', text: 'Fills the width of the container.', types: ['boolean'] },
        {
          def: "'md'",
          name: 'size',
          text: 'Height and width. The density changes what md means.',
          types: ["'sm'", "'md'", "'lg'"]
        },
        {
          def: "'neutral'",
          name: 'tone',
          text: 'Danger only for actions that cannot be undone.',
          types: ["'neutral'", "'danger'"]
        },
        {
          def: "'secondary'",
          name: 'variant',
          text: 'Weight of the action in the view.',
          types: ["'primary'", "'secondary'", "'ghost'"]
        }
      ],
      'Also takes every native button prop, such as disabled, onClick and type. It has no loading prop.'
    )
  ],
  donts: ['Use it for the main action of a page.'],
  dos: [
    'Name it with the action: "Delete", not "Trash icon".',
    'Wrap it in Tooltip when the icon is not obvious.'
  ],
  examples: [
    {
      title: 'Variants and tones',
      code: { rust: variantsAndTonesRust, tsx: variantsAndTonesTsx },
      component: VariantsAndTones,
      text: 'The variant sets the weight of the action. The danger tone is only for actions that cannot be undone.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'Leave size out to follow the density. Set it only to match a neighbour.'
    },
    {
      title: 'With a tooltip',
      code: { rust: withATooltipRust, tsx: withATooltipTsx },
      component: WithATooltip,
      text: 'Name the action in a tooltip when the icon alone is not obvious.'
    },
    {
      title: 'Joined in a group',
      code: { rust: joinedInAGroupRust, tsx: joinedInAGroupTsx },
      component: JoinedInAGroup,
      text: 'The button is as wide as it is tall, so a row of them lines up.'
    }
  ],
  instead: [
    { name: 'Button', text: 'The main action of a page, or any action that needs a label.' },
    { name: 'Menu', text: 'Several actions behind one button.' },
    { name: 'Toggle', text: 'A pressed state in a toolbar.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space'], text: 'Presses the button.' }
  ],
  playground,
  summary: 'Square button that holds one icon, with the variants and sizes of Button.'
}

export default page
