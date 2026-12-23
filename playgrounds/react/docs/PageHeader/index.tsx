import { apiPart } from '../../src/page'
import { playground } from './playground'
import TitleAndActions from '../../../examples/page_header/title_and_actions'
import titleAndActionsRust from '../../../examples/page_header/title_and_actions.rs?raw'
import titleAndActionsTsx from '../../../examples/page_header/title_and_actions.tsx?raw'
import WithABreadcrumb from '../../../examples/page_header/with_a_breadcrumb'
import withABreadcrumbRust from '../../../examples/page_header/with_a_breadcrumb.rs?raw'
import withABreadcrumbTsx from '../../../examples/page_header/with_a_breadcrumb.tsx?raw'
import WithTabs from '../../../examples/page_header/with_tabs'
import withTabsRust from '../../../examples/page_header/with_tabs.rs?raw'
import withTabsTsx from '../../../examples/page_header/with_tabs.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { PageHeaderPartProps, PageHeaderProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<PageHeader breadcrumb={items} tabs={tabs}>
  <PageHeader.Title />
  <PageHeader.Description />
  <PageHeader.Actions />
</PageHeader>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<PageHeaderProps>('PageHeader', [
      {
        name: 'children',
        text: 'Title, Description and Actions. The actions go to the end of the row.',
        types: ['ReactNode']
      },
      { name: 'breadcrumb', text: 'Path shown above the title.', types: ['BreadcrumbItem[]'] },
      { name: 'tabs', text: 'Tabs on the bottom line. You render the panels.', types: ['TabsProps'] },
      { name: 'className', text: 'Extra class on the header.', types: ['string'] }
    ]),
    apiPart<PageHeaderPartProps>(
      'PageHeader.Title, PageHeader.Description and PageHeader.Actions',
      [{ name: 'children', text: 'What the part shows. The title is the page h1.', types: ['ReactNode'] }],
      'Every part also has a flat export, such as PageHeaderTitle, for React Server Components.'
    )
  ],
  donts: ['Repeat the title in a card heading below.', 'Put several primary actions.'],
  dos: ['Keep one primary action.', 'Put one at the top of each page.'],
  examples: [
    {
      title: 'Title and actions',
      code: { rust: titleAndActionsRust, tsx: titleAndActionsTsx },
      component: TitleAndActions,
      text: 'The actions apply to the whole page and wrap under the title when there is no room.'
    },
    {
      title: 'With a breadcrumb',
      code: { rust: withABreadcrumbRust, tsx: withABreadcrumbTsx },
      component: WithABreadcrumb,
      text: 'The path sits above the title.'
    },
    {
      title: 'With tabs',
      code: { rust: withTabsRust, tsx: withTabsTsx },
      component: WithTabs,
      text: 'The tabs sit on the bottom line of the header.'
    }
  ],
  instead: [
    { name: 'AppShell', text: 'The frame of the app, with its sidebar and top bar.' },
    { name: 'AppBar', text: 'The top of a screen on a phone.' },
    { name: 'Card', text: 'The title of one block inside a page.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the breadcrumb links, the actions and the active tab.' },
    { keys: ['Left', 'Right', 'Up', 'Down', 'Home', 'End'], text: 'Moves between the tabs and opens them.' }
  ],
  playground,
  summary: 'The top of a page: title, description and actions, with an optional breadcrumb and tabs.'
}

export default page
