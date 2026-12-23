import { apiPart } from '../../src/page'
import InAList from '../../../examples/badge/in_a_list'
import inAListRust from '../../../examples/badge/in_a_list.rs?raw'
import inAListTsx from '../../../examples/badge/in_a_list.tsx?raw'
import { playground } from './playground'
import Tones from '../../../examples/badge/tones'
import tonesRust from '../../../examples/badge/tones.rs?raw'
import tonesTsx from '../../../examples/badge/tones.tsx?raw'
import WithADot from '../../../examples/badge/with_a_dot'
import withADotRust from '../../../examples/badge/with_a_dot.rs?raw'
import withADotTsx from '../../../examples/badge/with_a_dot.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { BadgeProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<BadgeProps>('Badge', [
      { name: 'children', text: 'The status in one or two words.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: 'false', name: 'dot', text: 'Adds a small square in the tone colour.', types: ['boolean'] },
      {
        def: "'neutral'",
        name: 'tone',
        text: 'The meaning of the status.',
        types: ["'neutral'", "'info'", "'success'", "'warning'", "'danger'"]
      }
    ])
  ],
  donts: ['Use colour tones for categories or tags. Use neutral.', 'Let the colour be the only cue.'],
  dos: ['Write one or two words in sentence case.'],
  examples: [
    {
      title: 'Tones',
      code: { rust: tonesRust, tsx: tonesTsx },
      component: Tones,
      text: 'The text says the state and the colour backs it up.'
    },
    {
      title: 'With a dot',
      code: { rust: withADotRust, tsx: withADotTsx },
      component: WithADot,
      text: 'A square before the label, for states that change.'
    },
    {
      title: 'In a list',
      code: { rust: inAListRust, tsx: inAListTsx },
      component: InAList,
      text: 'Badges are made for lists and tables.'
    }
  ],
  instead: [
    { name: 'Alert', text: 'A message about the page.' },
    { name: 'Toast', text: 'The result of an action.' },
    { name: 'Toggle', text: 'A state the user can switch.' }
  ],
  playground,
  summary: 'Short status label. It is the main place where a status colour appears.'
}

export default page
