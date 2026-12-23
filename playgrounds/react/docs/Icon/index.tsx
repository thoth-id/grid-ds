import { apiPart } from '../../src/page'
import ColourFromTheText from '../../../examples/icon/colour_from_the_text'
import colourFromTheTextRust from '../../../examples/icon/colour_from_the_text.rs?raw'
import colourFromTheTextTsx from '../../../examples/icon/colour_from_the_text.tsx?raw'
import InControls from '../../../examples/icon/in_controls'
import inControlsRust from '../../../examples/icon/in_controls.rs?raw'
import inControlsTsx from '../../../examples/icon/in_controls.tsx?raw'
import Sizes from '../../../examples/icon/sizes'
import sizesRust from '../../../examples/icon/sizes.rs?raw'
import sizesTsx from '../../../examples/icon/sizes.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { IconProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<IconProps>('Icon', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'name', required: true, text: 'A Material Symbols name, or one of the short Grid names.', types: ['IconName'] },
      { def: "16", name: 'size', text: 'Font size in px.', types: ['number'] }
    ], 'iconNames lists the names of the icon font. Any other Material Symbols name works with the full font.')
  ],
  donts: ['Use status colours outside status components.', 'Use emoji as icons.'],
  dos: ['Put a label on the control around an icon that has no text.'],
  examples: [
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: '16px inside controls, 20px in navigation.'
    },
    {
      title: 'Colour from the text',
      code: { rust: colourFromTheTextRust, tsx: colourFromTheTextTsx },
      component: ColourFromTheText,
      text: 'It takes the text colour, ink or ink-muted.'
    },
    {
      title: 'In controls',
      code: { rust: inControlsRust, tsx: inControlsTsx },
      component: InControls,
      text: 'Put the label on the control: the icon is hidden from screen readers.'
    }
  ],
  instead: [
    { name: 'IconButton', text: 'An action shown as an icon.' },
    { name: 'Avatar', text: 'A person or a team.' }
  ],
  playground,
  summary: 'A Material Symbols Sharp glyph in the colour of the text around it.'
}

export default page
