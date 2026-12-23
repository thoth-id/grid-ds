import { apiPart } from '../../src/page'
import InAList from '../../../examples/avatar/in_a_list'
import inAListRust from '../../../examples/avatar/in_a_list.rs?raw'
import inAListTsx from '../../../examples/avatar/in_a_list.tsx?raw'
import Sizes from '../../../examples/avatar/sizes'
import sizesRust from '../../../examples/avatar/sizes.rs?raw'
import sizesTsx from '../../../examples/avatar/sizes.tsx?raw'
import WithAPicture from '../../../examples/avatar/with_a_picture'
import withAPictureRust from '../../../examples/avatar/with_a_picture.rs?raw'
import withAPictureTsx from '../../../examples/avatar/with_a_picture.tsx?raw'
import WithoutAPicture from '../../../examples/avatar/without_a_picture'
import withoutAPictureRust from '../../../examples/avatar/without_a_picture.rs?raw'
import withoutAPictureTsx from '../../../examples/avatar/without_a_picture.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { AvatarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<AvatarProps>('Avatar', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'name', text: 'Gives the initials and the accessible name, "Avatar" when missing.', types: ['string'] },
      { def: "'md'", name: 'size', text: '24, 32 or 40px.', types: ["'sm'", "'md'", "'lg'"] },
      { name: 'src', text: 'The picture. It falls back to the initials if it fails.', types: ['string'] }
    ])
  ],
  donts: ['Round it. Grid keeps avatars square.'],
  dos: ['Use the same size in a list.', 'Set the name: it gives the initials and the accessible name.'],
  examples: [
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'sm is 24px, md is 32px and lg is 40px.'
    },
    {
      title: 'With a picture',
      code: { rust: withAPictureRust, tsx: withAPictureTsx },
      component: WithAPicture,
      text: 'A picture that fails to load falls back to the initials, as the second one does.'
    },
    {
      title: 'Without a picture',
      code: { rust: withoutAPictureRust, tsx: withoutAPictureTsx },
      component: WithoutAPicture,
      text: 'The initials of up to two words, or a person icon without a name.'
    },
    {
      title: 'In a list',
      code: { rust: inAListRust, tsx: inAListTsx },
      component: InAList,
      text: 'Use it at the start of a row, next to the name.'
    }
  ],
  instead: [
    { name: 'Icon', text: 'To stand for a kind of thing, not a person.' },
    { name: 'Badge', text: 'To name a role or a status.' }
  ],
  playground,
  summary: 'A square picture of a person or team, with initials when there is no picture.'
}

export default page
