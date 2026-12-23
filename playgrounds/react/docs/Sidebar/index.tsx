import { apiPart } from '../../src/page'
import CollapsedRail from '../../../examples/sidebar/collapsed_rail'
import collapsedRailRust from '../../../examples/sidebar/collapsed_rail.rs?raw'
import collapsedRailTsx from '../../../examples/sidebar/collapsed_rail.tsx?raw'
import HeaderAndFooter from '../../../examples/sidebar/header_and_footer'
import headerAndFooterRust from '../../../examples/sidebar/header_and_footer.rs?raw'
import headerAndFooterTsx from '../../../examples/sidebar/header_and_footer.tsx?raw'
import KeyboardShortcuts from '../../../examples/sidebar/keyboard_shortcuts'
import keyboardShortcutsRust from '../../../examples/sidebar/keyboard_shortcuts.rs?raw'
import keyboardShortcutsTsx from '../../../examples/sidebar/keyboard_shortcuts.tsx?raw'
import { playground } from './playground'
import SectionsAndCounts from '../../../examples/sidebar/sections_and_counts'
import sectionsAndCountsRust from '../../../examples/sidebar/sections_and_counts.rs?raw'
import sectionsAndCountsTsx from '../../../examples/sidebar/sections_and_counts.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { SidebarItem, SidebarPartProps, SidebarProps, SidebarSection } from '@thoth-dev/grid-ds'

const ANATOMY = `<Sidebar sections={sections}>
  <Sidebar.Header />
  <Sidebar.Footer />
</Sidebar>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<SidebarProps>('Sidebar', [
      { name: 'sections', required: true, text: 'The groups of items.', types: ['SidebarSection[]'] },
      {
        name: 'children',
        text: 'Sidebar.Header and Sidebar.Footer. Other children are ignored.',
        types: ['ReactNode']
      },
      { def: "'Main'", name: 'label', text: 'Names the navigation for screen readers.', types: ['string'] },
      { name: 'collapsed', text: 'Controls the rail of icons. Your app saves it.', types: ['boolean'] },
      { def: 'false', name: 'defaultCollapsed', text: 'Starts as a rail of icons.', types: ['boolean'] },
      { name: 'onCollapsedChange', text: 'The button asks to collapse or expand.', types: ['(collapsed: boolean) => void'] },
      { def: 'false', name: 'showCollapseToggle', text: 'Draws the button that collapses and expands it.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the nav.', types: ['string'] }
    ]),
    apiPart<SidebarSection>('SidebarSection', [
      { name: 'items', required: true, text: 'The items of the group.', types: ['SidebarItem[]'] },
      { name: 'label', text: 'Muted title over the group.', types: ['string'] }
    ]),
    apiPart<SidebarItem>('SidebarItem', [
      { name: 'label', required: true, text: 'What the item shows.', types: ['ReactNode'] },
      { name: 'active', text: 'Marks the current page. Your app keeps it.', types: ['boolean'] },
      { name: 'badge', text: 'A count or short word at the end.', types: ['ReactNode'] },
      { name: 'href', text: 'Makes the item a link. Without it, a button.', types: ['string'] },
      { name: 'icon', text: 'Icon before the label, by name or your own (16px).', types: ['IconName', 'ReactNode'] },
      { name: 'onClick', text: 'Runs on click.', types: ['(event: MouseEvent) => void'] },
      { name: 'shortcut', text: 'Keys such as G D, shown as key caps. You bind them.', types: ['string'] }
    ], 'An item with href uses the linkComponent of GridProvider, for the links of your router.'),
    apiPart<SidebarPartProps>(
      'Sidebar.Header and Sidebar.Footer',
      [{ name: 'children', text: 'What the part shows, above or below the sections.', types: ['ReactNode'] }],
      'Every part also has a flat export, such as SidebarHeader, for React Server Components.'
    )
  ],
  donts: ['Nest more than one level.', 'Keep it open on a phone. Put the sections in a Dialog there.'],
  dos: ['Mark the current page with active.', 'Group long lists with section labels.'],
  examples: [
    {
      title: 'Header and footer',
      code: { rust: headerAndFooterRust, tsx: headerAndFooterTsx },
      component: HeaderAndFooter,
      text: 'The header and the footer stay in place while the items scroll.'
    },
    {
      title: 'Sections and counts',
      code: { rust: sectionsAndCountsRust, tsx: sectionsAndCountsTsx },
      component: SectionsAndCounts,
      text: 'Each section has a muted label. A badge shows a count.'
    },
    {
      title: 'Keyboard shortcuts',
      code: { rust: keyboardShortcutsRust, tsx: keyboardShortcutsTsx },
      component: KeyboardShortcuts,
      text: 'shortcut only shows the keys. Bind them with useShortcuts.'
    },
    {
      title: 'Collapsed rail',
      code: { rust: collapsedRailRust, tsx: collapsedRailTsx },
      component: CollapsedRail,
      text: 'Only the icons show. Hover or focus one to read its name.'
    }
  ],
  instead: [
    { name: 'AppShell', text: 'The whole frame, which holds a Sidebar.' },
    { name: 'TabBar', text: 'The main destinations on a phone.' },
    { name: 'Tabs', text: 'Views within one page.' },
    { name: 'Tree', text: 'Files and other nested data.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the items.' },
    { keys: ['Enter'], text: 'Opens the focused item.' },
    { keys: ['Space'], text: 'Runs the focused item when it has no href.' }
  ],
  playground,
  summary: 'The navigation column of an app, with sections, icons, counts, a header and a footer.'
}

export default page
