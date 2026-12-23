import { apiPart } from '../../src/page'
import BetweenGroups from '../../../examples/separator/between_groups'
import betweenGroupsRust from '../../../examples/separator/between_groups.rs?raw'
import betweenGroupsTsx from '../../../examples/separator/between_groups.tsx?raw'
import BetweenLinks from '../../../examples/separator/between_links'
import betweenLinksRust from '../../../examples/separator/between_links.rs?raw'
import betweenLinksTsx from '../../../examples/separator/between_links.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { SeparatorProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SeparatorProps>('Separator', [
      { name: 'className', text: 'Extra class on the line.', types: ['string'] },
      {
        def: "'horizontal'",
        name: 'orientation',
        text: 'Direction of the line.',
        types: ["'horizontal'", "'vertical'"]
      }
    ])
  ],
  donts: ['Stack it next to a border. One line is enough.'],
  dos: ['Use it between groups of content in one surface.'],
  examples: [
    {
      title: 'Between groups',
      code: { rust: betweenGroupsRust, tsx: betweenGroupsTsx },
      component: BetweenGroups,
      text: 'A horizontal line between groups in one surface.'
    },
    {
      title: 'Between links',
      code: { rust: betweenLinksRust, tsx: betweenLinksTsx },
      component: BetweenLinks,
      text: 'A vertical line stretches to the height of its row.'
    }
  ],
  instead: [
    { name: 'Card', text: 'Groups that need a border of their own.' },
    { name: 'Accordion', text: 'Groups that open and close.' },
    { name: 'List', text: 'Rows, which are already split by lines.' }
  ],
  playground,
  summary: 'A 1px line between groups of content, horizontal or vertical.'
}

export default page
