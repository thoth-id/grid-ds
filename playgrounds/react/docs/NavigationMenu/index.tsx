import { apiPart } from '../../src/page'
import ASiteHeader from '../../../examples/navigation_menu/a_site_header'
import aSiteHeaderRust from '../../../examples/navigation_menu/a_site_header.rs?raw'
import aSiteHeaderTsx from '../../../examples/navigation_menu/a_site_header.tsx?raw'
import Controlled from '../../../examples/navigation_menu/controlled'
import controlledRust from '../../../examples/navigation_menu/controlled.rs?raw'
import controlledTsx from '../../../examples/navigation_menu/controlled.tsx?raw'
import { playground } from './playground'
import TwoColumns from '../../../examples/navigation_menu/two_columns'
import twoColumnsRust from '../../../examples/navigation_menu/two_columns.rs?raw'
import twoColumnsTsx from '../../../examples/navigation_menu/two_columns.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { NavigationItem, NavigationLink, NavigationMenuProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<NavigationMenuProps>('NavigationMenu', [
      { name: 'items', required: true, text: 'The items of the bar.', types: ['NavigationItem[]'] },
      { name: 'label', text: 'Names the navigation.', types: ['string'] },
      { name: 'value', text: 'Value of the item whose panel is open, or null.', types: ['string | null'] },
      { def: 'null', name: 'defaultValue', text: 'Panel that starts open.', types: ['string | null'] },
      {
        name: 'onValueChange',
        text: 'The user opens, switches or closes a panel.',
        types: ['(value: string | null) => void']
      },
      { name: 'className', text: 'Extra class on the nav.', types: ['string'] }
    ]),
    apiPart<NavigationItem>('NavigationItem', [
      { name: 'label', required: true, text: 'Text in the bar.', types: ['string'] },
      { name: 'links', text: 'With links the item opens a panel.', types: ['NavigationLink[]'] },
      { name: 'href', text: 'Address of a plain link.', types: ['string'] },
      { name: 'onClick', text: 'Click on a plain link.', types: ['MouseEventHandler<HTMLAnchorElement>'] },
      { def: 'false', name: 'active', text: 'Marks a plain link as the current page.', types: ['boolean'] },
      { def: '2 for more than 3 links', name: 'columns', text: 'Columns of the panel.', types: ['1', '2'] },
      {
        def: "'start'",
        name: 'align',
        text: 'Side of the item the panel lines up with.',
        types: ["'start'", "'end'"]
      },
      { def: 'the index', name: 'value', text: 'Stable id of the item.', types: ['string'] }
    ]),
    apiPart<NavigationLink>('NavigationLink', [
      { name: 'label', required: true, text: 'Title of the link.', types: ['string'] },
      { name: 'description', text: 'Muted line under the title.', types: ['string'] },
      { name: 'href', text: 'Address. Without it the link cannot take the focus.', types: ['string'] },
      { name: 'icon', text: 'Icon before the text.', types: ['IconName'] },
      { def: 'false', name: 'active', text: 'Marks the current page.', types: ['boolean'] },
      { name: 'onClick', text: 'Click on the link.', types: ['MouseEventHandler<HTMLAnchorElement>'] }
    ])
  ],
  donts: ['Put actions such as Delete in it.', 'Nest a panel inside another panel.'],
  dos: ['Give every link an href.', 'Use align end for an item near the right edge.'],
  examples: [
    {
      title: 'A site header',
      code: { rust: aSiteHeaderRust, tsx: aSiteHeaderTsx },
      component: ASiteHeader,
      text: 'Items with links open a panel on hover or click. The others are plain links.'
    },
    {
      title: 'Two columns',
      code: { rust: twoColumnsRust, tsx: twoColumnsTsx },
      component: TwoColumns,
      text: 'A long list of links splits into two columns. The current page is marked.'
    },
    {
      title: 'Controlled',
      code: { rust: controlledRust, tsx: controlledTsx },
      component: Controlled,
      text: 'Your app keeps the value of the open panel.'
    }
  ],
  instead: [
    { name: 'Sidebar', text: 'The navigation of an app.' },
    { name: 'Menubar', text: 'Menus of commands in a desktop style app.' },
    { name: 'Tabs', text: 'Views of the same page.' }
  ],
  keyboard: [
    { keys: ['Left', 'Right'], text: 'Moves between the items of the bar.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or last item, or link in a panel.' },
    { keys: ['Enter', 'Space'], text: 'Opens or closes the panel of an item.' },
    { keys: ['Down'], text: 'Opens the panel and focuses its first link.' },
    { keys: ['Up', 'Down', 'Left', 'Right'], text: 'Moves between the links of a panel.' },
    { keys: ['Enter'], text: 'Follows the focused link.' },
    { keys: ['Tab'], text: 'Moves on in page order, through the links too.' },
    { keys: ['Esc'], text: 'Closes the panel and returns to its item.' }
  ],
  playground,
  summary: 'The top bar of a site, where an item opens a panel of links.'
}

export default page
