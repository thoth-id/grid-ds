import { apiPart } from '../../src/page'
import ADisabledItem from '../../../examples/tab_bar/a_disabled_item'
import aDisabledItemRust from '../../../examples/tab_bar/a_disabled_item.rs?raw'
import aDisabledItemTsx from '../../../examples/tab_bar/a_disabled_item.tsx?raw'
import MainDestinations from '../../../examples/tab_bar/main_destinations'
import mainDestinationsRust from '../../../examples/tab_bar/main_destinations.rs?raw'
import mainDestinationsTsx from '../../../examples/tab_bar/main_destinations.tsx?raw'
import { playground } from './playground'
import WithBadges from '../../../examples/tab_bar/with_badges'
import withBadgesRust from '../../../examples/tab_bar/with_badges.rs?raw'
import withBadgesTsx from '../../../examples/tab_bar/with_badges.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { TabBarItem, TabBarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TabBarProps>('TabBar', [
      { name: 'items', required: true, text: 'Up to 5 destinations. Extra ones are dropped.', types: ['TabBarItem[]'] },
      { name: 'value', text: 'Value of the current destination.', types: ['string'] },
      { def: 'the first item', name: 'defaultValue', text: 'Current destination at the start.', types: ['string'] },
      { name: 'onValueChange', text: 'The user chooses a destination.', types: ['(value: string) => void'] },
      { def: "'Main navigation'", name: 'label', text: 'Names the navigation.', types: ['string'] },
      { def: 'true', name: 'fixed', text: 'Stays at the bottom of the window.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the nav.', types: ['string'] }
    ]),
    apiPart<TabBarItem>('TabBarItem', [
      { name: 'value', required: true, text: 'Id of the destination.', types: ['string'] },
      { name: 'label', required: true, text: 'Text under the icon.', types: ['string'] },
      { name: 'icon', required: true, text: 'Icon over the label, by name or your own (24px).', types: ['IconName', 'ReactNode'] },
      { name: 'badge', text: 'Count over the icon. Above 99 it reads 99+.', types: ['number'] },
      { name: 'badgeLabel', text: 'What the count means, read after the label.', types: ['string'] },
      { name: 'href', text: 'Makes the item a link.', types: ['string'] },
      { def: 'false', name: 'disabled', text: 'Shown, but skipped. A link ignores it.', types: ['boolean'] },
      { name: 'onClick', text: 'Click on the item.', types: ['(event: MouseEvent) => void'] }
    ], 'An item with href uses the linkComponent of GridProvider, for the links of your router.')
  ],
  donts: ['Put actions such as New order in it.', 'Disable the current destination.'],
  dos: ['Use it for 3 to 5 main destinations.', 'Keep each label to one word.'],
  examples: [
    {
      title: 'Main destinations',
      code: { rust: mainDestinationsRust, tsx: mainDestinationsTsx },
      component: MainDestinations,
      text: 'The bar at the bottom of a phone screen. The chosen item is the current page.'
    },
    {
      title: 'With badges',
      code: { rust: withBadgesRust, tsx: withBadgesTsx },
      component: WithBadges,
      text: 'A badge counts what is new. badgeLabel says what it counts.'
    },
    {
      title: 'A disabled item',
      code: { rust: aDisabledItemRust, tsx: aDisabledItemTsx },
      component: ADisabledItem,
      text: 'A destination that is not available yet keeps its place.'
    }
  ],
  instead: [
    { name: 'Sidebar', text: 'Navigation on a wide screen.' },
    { name: 'Tabs', text: 'Views of one page.' },
    { name: 'AppShell', text: 'A frame that switches from a sidebar to this bar.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters the bar on the current item, or the first one when there is none, and leaves it.' },
    { keys: ['Left', 'Right'], text: 'Moves the focus between the items.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or last item.' },
    { keys: ['Enter', 'Space'], text: 'Chooses the focused item. A link takes Enter only.' }
  ],
  playground,
  summary: 'The main navigation of a phone app, at the bottom of the screen.'
}

export default page
