import { apiPart } from '../../src/page'
import AsPageNavigation from '../../../examples/tabs/as_page_navigation'
import asPageNavigationRust from '../../../examples/tabs/as_page_navigation.rs?raw'
import asPageNavigationTsx from '../../../examples/tabs/as_page_navigation.tsx?raw'
import CountsAndDisabledTabs from '../../../examples/tabs/counts_and_disabled_tabs'
import countsAndDisabledTabsRust from '../../../examples/tabs/counts_and_disabled_tabs.rs?raw'
import countsAndDisabledTabsTsx from '../../../examples/tabs/counts_and_disabled_tabs.tsx?raw'
import { playground } from './playground'
import WithPanels from '../../../examples/tabs/with_panels'
import withPanelsRust from '../../../examples/tabs/with_panels.rs?raw'
import withPanelsTsx from '../../../examples/tabs/with_panels.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { TabItem, TabsProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TabsProps>('Tabs', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'defaultValue', text: 'The tab chosen at first. Defaults to the first item.', types: ['string'] },
      { name: 'items', required: true, text: 'The tabs, in order.', types: ['TabItem[]'] },
      { name: 'label', text: 'Names the tab list for screen readers.', types: ['string'] },
      { name: 'value', text: 'Controlled chosen tab.', types: ['string'] },
      { name: 'onValueChange', text: 'Runs when the user chooses a tab.', types: ['(value: string) => void'] }
    ]),
    apiPart<TabItem>('TabItem', [
      { name: 'content', text: 'The panel under the tabs. Leave it out to draw it yourself.', types: ['ReactNode'] },
      { name: 'count', text: 'A number after the label, such as open tasks.', types: ['number'] },
      { def: 'false', name: 'disabled', text: 'Dims the tab and skips it.', types: ['boolean'] },
      { name: 'label', required: true, text: 'The text of the tab.', types: ['ReactNode'] },
      { name: 'value', required: true, text: 'Identifies the tab.', types: ['string'] }
    ])
  ],
  donts: ['Use more than about six tabs. Use a sidebar.', 'Use tabs for steps that happen in order.'],
  dos: ['Keep labels to one or two words.'],
  examples: [
    {
      title: 'With panels',
      code: { rust: withPanelsRust, tsx: withPanelsTsx },
      component: WithPanels,
      text: 'Give each item its content and the tabs show the panel of the chosen one.'
    },
    {
      title: 'Counts and disabled tabs',
      code: { rust: countsAndDisabledTabsRust, tsx: countsAndDisabledTabsTsx },
      component: CountsAndDisabledTabs,
      text: 'A count tells how much is in a tab. A disabled tab cannot be chosen.'
    },
    {
      title: 'As page navigation',
      code: { rust: asPageNavigationRust, tsx: asPageNavigationTsx },
      component: AsPageNavigation,
      text: 'Leave content out, keep the value in your app and draw the page yourself.'
    }
  ],
  instead: [
    { name: 'SegmentedControl', text: 'Switch the view of the same data.' },
    { name: 'Sidebar', text: 'The destinations of an app.' },
    { name: 'Stepper', text: 'Steps that happen in order.' },
    { name: 'Accordion', text: 'Sections that may be open together.' }
  ],
  keyboard: [
    { keys: ['Right', 'Down'], text: 'Chooses the next tab, back to the first after the last.' },
    { keys: ['Left', 'Up'], text: 'Chooses the previous tab.' },
    { keys: ['Home'], text: 'Chooses the first tab.' },
    { keys: ['End'], text: 'Chooses the last tab.' },
    { keys: ['Tab'], text: 'Moves from the chosen tab to the panel.' }
  ],
  playground,
  summary: 'Switches between the panels of one page. The chosen tab has a 2px underline.'
}

export default page
