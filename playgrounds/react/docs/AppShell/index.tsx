import { apiPart } from '../../src/page'
import APageFrame from '../../../examples/app_shell/a_page_frame'
import aPageFrameRust from '../../../examples/app_shell/a_page_frame.rs?raw'
import aPageFrameTsx from '../../../examples/app_shell/a_page_frame.tsx?raw'
import CollapsedSidebar from '../../../examples/app_shell/collapsed_sidebar'
import collapsedSidebarRust from '../../../examples/app_shell/collapsed_sidebar.rs?raw'
import collapsedSidebarTsx from '../../../examples/app_shell/collapsed_sidebar.tsx?raw'
import MenuOnAPhone from '../../../examples/app_shell/menu_on_a_phone'
import menuOnAPhoneRust from '../../../examples/app_shell/menu_on_a_phone.rs?raw'
import menuOnAPhoneTsx from '../../../examples/app_shell/menu_on_a_phone.tsx?raw'
import OnAPhone from '../../../examples/app_shell/on_a_phone'
import onAPhoneRust from '../../../examples/app_shell/on_a_phone.rs?raw'
import onAPhoneTsx from '../../../examples/app_shell/on_a_phone.tsx?raw'
import { playground } from './playground'
import WithASideColumn from '../../../examples/app_shell/with_a_side_column'
import withASideColumnRust from '../../../examples/app_shell/with_a_side_column.rs?raw'
import withASideColumnTsx from '../../../examples/app_shell/with_a_side_column.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { AppShellAsideProps, AppShellContentProps, AppShellPartProps, AppShellProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<AppShell sections={sections}>
  <AppShell.Header />
  <AppShell.Footer />
  <AppShell.Search />
  <AppShell.Actions />
  <AppShell.Content />
  <AppShell.Aside />
  <AppShell.TabBar />
</AppShell>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<AppShellProps>('AppShell', [
      { name: 'sections', required: true, text: 'Passed to the Sidebar.', types: ['SidebarSection[]'] },
      { name: 'children', text: 'The parts. Other children are ignored.', types: ['ReactNode'] },
      { name: 'breadcrumb', text: 'Path in the top bar, hidden on a phone.', types: ['BreadcrumbItem[]'] },
      { def: '800', name: 'breakpoint', text: 'Window width under which it is in phone mode.', types: ['number'] },
      { def: '1200', name: 'asideBreakpoint', text: 'Window width under which the aside stacks.', types: ['number'] },
      {
        def: "'100vh'",
        name: 'height',
        text: 'Height of the shell. Only the content scrolls.',
        types: ['number', 'string']
      },
      { def: "'Main'", name: 'label', text: 'Names the sidebar navigation.', types: ['string'] },
      {
        def: "'Menu'",
        name: 'menuTitle',
        text: 'Title of the sheet that holds the sidebar on a phone.',
        types: ['string']
      },
      { name: 'collapsed', text: 'Controls the rail of icons. The phone menu is never collapsed. Your app saves it.', types: ['boolean'] },
      { def: 'false', name: 'defaultCollapsed', text: 'Starts as a rail of icons.', types: ['boolean'] },
      { name: 'onCollapsedChange', text: 'The button asks to collapse or expand.', types: ['(collapsed: boolean) => void'] },
      { def: 'false', name: 'showCollapseToggle', text: 'Draws the button that collapses and expands it.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the shell.', types: ['string'] }
    ]),
    apiPart<AppShellAsideProps>('AppShell.Aside', [
      { name: 'children', text: 'The side column, with its own scroll.', types: ['ReactNode'] },
      { def: "'Side panel'", name: 'label', text: 'Names the landmark.', types: ['string'] },
      { name: 'className', text: 'Extra class on the column.', types: ['string'] }
    ]),
    apiPart<AppShellContentProps>('AppShell.Content', [
      { name: 'children', text: 'The page. It is the main landmark and it scrolls.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the main.', types: ['string'] }
    ]),
    apiPart<AppShellPartProps>(
      'AppShell.Header, Footer, Search, Actions and TabBar',
      [
        {
          name: 'children',
          text: 'Header and Footer fill the sidebar, Search and Actions the top bar, TabBar the bottom.',
          types: ['ReactNode']
        }
      ],
      'Every part also has a flat export, such as AppShellContent, for React Server Components.'
    )
  ],
  donts: ['Add a second sidebar or top bar inside the content.', 'Set fixed on the TabBar of the shell.'],
  dos: ['Use one shell per app and change only its children.', 'Put a PageHeader first in the content.'],
  examples: [
    {
      title: 'A page frame',
      code: { rust: aPageFrameRust, tsx: aPageFrameTsx },
      component: APageFrame,
      text: 'A sidebar, a top bar and the page. Your app keeps the current item.'
    },
    {
      title: 'With a side column',
      code: { rust: withASideColumnRust, tsx: withASideColumnTsx },
      component: WithASideColumn,
      text: 'The column has its own scroll. In a window under 1200px it stacks under the content.'
    },
    {
      title: 'On a phone',
      code: { rust: onAPhoneRust, tsx: onAPhoneTsx },
      component: OnAPhone,
      text: 'With a TabBar part, the sidebar goes away and the bar sits at the bottom.'
    },
    {
      title: 'Menu on a phone',
      code: { rust: menuOnAPhoneRust, tsx: menuOnAPhoneTsx },
      component: MenuOnAPhone,
      text: 'Without a TabBar part, a menu button opens the sidebar in a sheet.'
    },
    {
      title: 'Collapsed sidebar',
      code: { rust: collapsedSidebarRust, tsx: collapsedSidebarTsx },
      component: CollapsedSidebar,
      text: 'The sidebar as a rail of icons. The menu on a phone is never collapsed.'
    }
  ],
  instead: [
    { name: 'Sidebar', text: 'The navigation column alone, in your own frame.' },
    { name: 'NavigationMenu', text: 'The header of a site.' },
    { name: 'AppBar', text: 'The top of a screen in a phone app.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Reaches "Skip to content" first, then the sidebar, the bar and the page.' },
    { keys: ['Enter'], text: 'Opens the focused item, or the menu on a phone.' },
    { keys: ['Space'], text: 'Runs the focused item when it has no href, or opens the menu.' },
    { keys: ['Esc'], text: 'Closes the menu sheet.' }
  ],
  playground,
  summary: 'The frame of an app: a sidebar, a top bar, a scrolling page and an optional side column.'
}

export default page
