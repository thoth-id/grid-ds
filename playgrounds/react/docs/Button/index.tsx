import { apiPart } from '../../src/page'
import FullWidth from '../../../examples/button/full_width'
import fullWidthRust from '../../../examples/button/full_width.rs?raw'
import fullWidthTsx from '../../../examples/button/full_width.tsx?raw'
import JoinedInAGroup from '../../../examples/button/joined_in_a_group'
import joinedInAGroupRust from '../../../examples/button/joined_in_a_group.rs?raw'
import joinedInAGroupTsx from '../../../examples/button/joined_in_a_group.tsx?raw'
import Loading from '../../../examples/button/loading'
import loadingRust from '../../../examples/button/loading.rs?raw'
import loadingTsx from '../../../examples/button/loading.tsx?raw'
import { playground } from './playground'
import Sizes from '../../../examples/button/sizes'
import sizesRust from '../../../examples/button/sizes.rs?raw'
import sizesTsx from '../../../examples/button/sizes.tsx?raw'
import VariantsAndTones from '../../../examples/button/variants_and_tones'
import variantsAndTonesRust from '../../../examples/button/variants_and_tones.rs?raw'
import variantsAndTonesTsx from '../../../examples/button/variants_and_tones.tsx?raw'
import WithAnIcon from '../../../examples/button/with_an_icon'
import withAnIconRust from '../../../examples/button/with_an_icon.rs?raw'
import withAnIconTsx from '../../../examples/button/with_an_icon.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ButtonProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ButtonProps>(
      'Button',
      [
        {
          def: 'false',
          name: 'block',
          text: 'Fills the width of the container, for stacked actions on phones.',
          types: ['boolean']
        },
        {
          name: 'icon',
          text: 'Material Symbols glyph before the label.',
          types: ['IconName']
        },
        {
          def: 'false',
          name: 'loading',
          text: 'Shows the spinner and ignores presses. The button keeps the focus.',
          types: ['boolean']
        },
        {
          def: "'md'",
          name: 'size',
          text: 'Height and padding. The density changes what md means.',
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
      'Also takes every native button prop, such as disabled, onClick, type and aria-label.'
    )
  ],
  donts: ['Use the danger tone for "Cancel".', 'Put two primary buttons side by side.'],
  dos: ['Label it with a verb: "Save", "Export CSV".', 'Join related buttons with Group.'],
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
      title: 'With an icon',
      code: { rust: withAnIconRust, tsx: withAnIconTsx },
      component: WithAnIcon,
      text: 'The icon goes before the label. For a button with only an icon, use IconButton.'
    },
    {
      title: 'Loading',
      code: { rust: loadingRust, tsx: loadingTsx },
      component: Loading,
      text: 'The button ignores presses while it loads. Change the label to say what is happening.'
    },
    {
      title: 'Joined in a group',
      code: { rust: joinedInAGroupRust, tsx: joinedInAGroupTsx },
      component: JoinedInAGroup,
      text: 'Group joins related buttons, so neighbours share one border.'
    },
    {
      title: 'Full width',
      code: { rust: fullWidthRust, tsx: fullWidthTsx },
      component: FullWidth,
      text: 'Use block for stacked actions on phones.'
    }
  ],
  instead: [
    { name: 'IconButton', text: 'Only an icon, in a toolbar or a group.' },
    { name: 'Menu', text: 'Several actions behind one button.' },
    { name: 'DownloadButton', text: 'Saves a file, with progress and a retry.' }
  ],
  keyboard: [
    { keys: ['Enter'], text: 'Presses the button.' },
    { keys: ['Space'], text: 'Presses the button when the key is released.' }
  ],
  playground,
  summary: 'Triggers an action. Use one primary button per view and make the others secondary or ghost.'
}

export default page
