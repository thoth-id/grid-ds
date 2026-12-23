import { apiPart } from '../../src/page'
import NoResults from '../../../examples/empty_state/no_results'
import noResultsRust from '../../../examples/empty_state/no_results.rs?raw'
import noResultsTsx from '../../../examples/empty_state/no_results.tsx?raw'
import NothingYet from '../../../examples/empty_state/nothing_yet'
import nothingYetRust from '../../../examples/empty_state/nothing_yet.rs?raw'
import nothingYetTsx from '../../../examples/empty_state/nothing_yet.tsx?raw'
import { playground } from './playground'
import WithoutAnAction from '../../../examples/empty_state/without_an_action'
import withoutAnActionRust from '../../../examples/empty_state/without_an_action.rs?raw'
import withoutAnActionTsx from '../../../examples/empty_state/without_an_action.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { EmptyStatePartProps, EmptyStateProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<EmptyState>
  <EmptyState.Title />
  <EmptyState.Description />
  <EmptyState.Actions />
</EmptyState>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<EmptyStateProps>('EmptyState', [
      {
        name: 'children',
        text: 'EmptyState.Title, EmptyState.Description and EmptyState.Actions, in the order written.',
        types: ['ReactNode']
      },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "'inbox'", name: 'icon', text: 'Material Symbols glyph in the square.', types: ['IconName'] }
    ]),
    apiPart<EmptyStatePartProps>(
      'EmptyState.Title, EmptyState.Description and EmptyState.Actions',
      [{ name: 'children', text: 'What the part shows.', types: ['ReactNode'] }],
      'Every part also has a flat export, such as EmptyStateTitle, for React Server Components.'
    )
  ],
  donts: ['Use jokes or illustrations.', 'Show it while the content is still loading.'],
  dos: ['Say what will appear here and how to add the first one.'],
  examples: [
    {
      title: 'Nothing yet',
      code: { rust: nothingYetRust, tsx: nothingYetTsx },
      component: NothingYet,
      text: 'Say what will appear here and offer the action that creates it.'
    },
    {
      title: 'No results',
      code: { rust: noResultsRust, tsx: noResultsTsx },
      component: NoResults,
      text: 'When a search or a filter matches nothing, offer the way back.'
    },
    {
      title: 'Without an action',
      code: { rust: withoutAnActionRust, tsx: withoutAnActionTsx },
      component: WithoutAnAction,
      text: 'Leave the actions out when there is nothing to do.'
    }
  ],
  instead: [
    { name: 'Skeleton', text: 'Content that is still loading.' },
    { name: 'Spinner', text: 'A short wait.' },
    { name: 'Alert', text: 'Something went wrong.' }
  ],
  playground,
  summary: 'What a list or page shows when it has nothing yet: an icon, a title, a sentence and an action.'
}

export default page
