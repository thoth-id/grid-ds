import { apiPart } from '../../src/page'
import ALink from '../../../examples/qr_code/a_link'
import aLinkRust from '../../../examples/qr_code/a_link.rs?raw'
import aLinkTsx from '../../../examples/qr_code/a_link.tsx?raw'
import Sizes from '../../../examples/qr_code/sizes'
import sizesRust from '../../../examples/qr_code/sizes.rs?raw'
import sizesTsx from '../../../examples/qr_code/sizes.tsx?raw'
import ValueThatDoesNotFit from '../../../examples/qr_code/value_that_does_not_fit'
import valueThatDoesNotFitRust from '../../../examples/qr_code/value_that_does_not_fit.rs?raw'
import valueThatDoesNotFitTsx from '../../../examples/qr_code/value_that_does_not_fit.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { QrCodeProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<QrCodeProps>('QrCode', [
      { name: 'value', required: true, text: 'Text of the code, up to 412 bytes.', types: ['string'] },
      { def: '192', name: 'size', text: 'Width and height in px, margin included.', types: ['number'] },
      { def: "'QR code'", name: 'label', text: 'Accessible name.', types: ['string'] },
      { name: 'className', text: 'Extra class on the image.', types: ['string'] }
    ])
  ],
  donts: ['Recolour the modules or put a logo over them.'],
  dos: ['Keep the white margin around the code.'],
  examples: [
    {
      title: 'A link',
      code: { rust: aLinkRust, tsx: aLinkTsx },
      component: ALink,
      text: 'Name it after what it opens.'
    },
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'Keep it at 160px or more. The default is 192px.'
    },
    {
      title: 'Value that does not fit',
      code: { rust: valueThatDoesNotFitRust, tsx: valueThatDoesNotFitTsx },
      component: ValueThatDoesNotFit,
      text: 'An empty value or one over 412 bytes shows an error box.'
    }
  ],
  instead: [
    { name: 'PixPayment', text: 'A Pix charge, with amount, copy button and state.' },
    { name: 'CodeBlock', text: 'Text the user reads or copies.' }
  ],
  playground,
  summary: 'A QR code of a text, always dark on white so scanners can read it in both themes.'
}

export default page
