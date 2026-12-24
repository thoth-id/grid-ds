import { apiPart } from '../../src/page'
import ActionsInTheHeader from '../../../examples/card/actions_in_the_header'
import actionsInTheHeaderRust from '../../../examples/card/actions_in_the_header.rs?raw'
import actionsInTheHeaderTsx from '../../../examples/card/actions_in_the_header.tsx?raw'
import OnlyContent from '../../../examples/card/only_content'
import onlyContentRust from '../../../examples/card/only_content.rs?raw'
import onlyContentTsx from '../../../examples/card/only_content.tsx?raw'
import { playground } from './playground'
import WithAFooter from '../../../examples/card/with_a_footer'
import withAFooterRust from '../../../examples/card/with_a_footer.rs?raw'
import withAFooterTsx from '../../../examples/card/with_a_footer.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { CardActionsProps, CardHeaderProps, CardPartProps, CardProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Card>
  <Card.Header>
    <Card.Title />
    <Card.Description />
    <Card.Actions />
  </Card.Header>
  <Card.Content />
  <Card.Footer />
</Card>`

const PART_ROWS = [
  { name: 'children' as const, text: 'What the part shows.', types: ['ReactNode'] },
  { name: 'className' as const, text: 'Extra class on the part.', types: ['string'] }
]

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<CardProps>('Card', [
      { name: 'children', text: 'Card.Header, Card.Content and Card.Footer, in the order written.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: '3', name: 'headingLevel', text: 'Heading level of Card.Title.', types: ['2', '3', '4', '5', '6'] }
    ]),
    apiPart<CardHeaderProps>('Card.Header', [
      { name: 'children', text: 'Title, description and Card.Actions, which goes to the end of the row.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the part.', types: ['string'] }
    ]),
    apiPart<CardActionsProps>('Card.Actions', [
      { name: 'children', text: 'Buttons or a badge.', types: ['ReactNode'] }
    ]),
    apiPart<CardPartProps>(
      'Card.Title, Card.Description, Card.Content and Card.Footer',
      PART_ROWS,
      'Every part also has a flat export, such as CardFooter, for React Server Components.'
    )
  ],
  donts: ['Nest cards.', 'Add a coloured edge or a shadow.', 'Leave content outside Card.Content.'],
  dos: ['Keep one topic per card.', 'Put the actions of the card in the footer.'],
  examples: [
    {
      title: 'With a footer',
      code: { rust: withAFooterRust, tsx: withAFooterTsx },
      component: WithAFooter,
      text: 'The footer sits on a surface background and holds the actions of the card.'
    },
    {
      title: 'Actions in the header',
      code: { rust: actionsInTheHeaderRust, tsx: actionsInTheHeaderTsx },
      component: ActionsInTheHeader,
      text: 'Actions go to the end of the header row, for a button or a badge.'
    },
    {
      title: 'Only content',
      code: { rust: onlyContentRust, tsx: onlyContentTsx },
      component: OnlyContent,
      text: 'Every part is optional.'
    }
  ],
  instead: [
    { name: 'Group', text: 'Several cards that share their lines, with layout="grid".' },
    { name: 'Stat', text: 'One metric and its change.' },
    { name: 'DataList', text: 'The fields of one record.' },
    { name: 'List', text: 'Rows of people or settings.' }
  ],
  playground,
  summary: 'Bordered container for a summary or a form, with a header, a body and a footer split by lines.'
}

export default page
