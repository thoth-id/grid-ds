import { apiPart } from '../../src/page'
import ADeepPath from '../../../examples/breadcrumb/a_deep_path'
import aDeepPathRust from '../../../examples/breadcrumb/a_deep_path.rs?raw'
import aDeepPathTsx from '../../../examples/breadcrumb/a_deep_path.tsx?raw'
import FollowingAClick from '../../../examples/breadcrumb/following_a_click'
import followingAClickRust from '../../../examples/breadcrumb/following_a_click.rs?raw'
import followingAClickTsx from '../../../examples/breadcrumb/following_a_click.tsx?raw'
import WithIcons from '../../../examples/breadcrumb/with_icons'
import withIconsRust from '../../../examples/breadcrumb/with_icons.rs?raw'
import withIconsTsx from '../../../examples/breadcrumb/with_icons.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { BreadcrumbItem, BreadcrumbProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<BreadcrumbProps>('Breadcrumb', [
      {
        name: 'items',
        required: true,
        text: 'The path. The last item is the current page.',
        types: ['BreadcrumbItem[]']
      },
      { def: "'Breadcrumb'", name: 'label', text: 'Names the navigation for screen readers.', types: ['string'] },
      { name: 'className', text: 'Extra class on the nav.', types: ['string'] }
    ]),
    apiPart<BreadcrumbItem>('BreadcrumbItem', [
      { name: 'label', required: true, text: 'What the item shows.', types: ['ReactNode'] },
      { name: 'href', text: 'Address of the link. Without it the link is not reached by Tab.', types: ['string'] },
      { name: 'icon', text: 'Icon before the label, by name or your own (16px).', types: ['IconName', 'ReactNode'] },
      { name: 'onClick', text: 'Runs on click. The last item ignores it, and href.', types: ['(event: MouseEvent) => void'] }
    ], 'An item with href uses the linkComponent of GridProvider, for the links of your router.')
  ],
  donts: ['Repeat the page title right under it.', 'Use it for the steps of a flow.'],
  dos: ['Use it from the third level of depth.', 'Keep each label short.'],
  examples: [
    {
      title: 'Following a click',
      code: { rust: followingAClickRust, tsx: followingAClickTsx },
      component: FollowingAClick,
      text: 'Every level but the last is a link.'
    },
    {
      title: 'A deep path',
      code: { rust: aDeepPathRust, tsx: aDeepPathTsx },
      component: ADeepPath,
      text: 'A long path wraps to the next line. label renames the navigation.'
    },
    {
      title: 'With icons',
      code: { rust: withIconsRust, tsx: withIconsTsx },
      component: WithIcons,
      text: 'An icon before a label, by name or your own.'
    }
  ],
  instead: [
    { name: 'Tabs', text: 'Sections at the same level.' },
    { name: 'Stepper', text: 'The steps of a flow.' },
    { name: 'PageHeader', text: 'The path together with the title of a page.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the links.' },
    { keys: ['Enter'], text: 'Follows the focused link.' }
  ],
  playground,
  summary: 'The path from the top of the app to the current page, separated by slashes.'
}

export default page
