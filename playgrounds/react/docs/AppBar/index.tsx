import { apiPart } from '../../src/page'
import ABackButton from '../../../examples/app_bar/a_back_button'
import aBackButtonRust from '../../../examples/app_bar/a_back_button.rs?raw'
import aBackButtonTsx from '../../../examples/app_bar/a_back_button.tsx?raw'
import ALargeTitle from '../../../examples/app_bar/a_large_title'
import aLargeTitleRust from '../../../examples/app_bar/a_large_title.rs?raw'
import aLargeTitleTsx from '../../../examples/app_bar/a_large_title.tsx?raw'
import { playground } from './playground'
import TitleAndActions from '../../../examples/app_bar/title_and_actions'
import titleAndActionsRust from '../../../examples/app_bar/title_and_actions.rs?raw'
import titleAndActionsTsx from '../../../examples/app_bar/title_and_actions.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { AppBarAction, AppBarProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<AppBarProps>('AppBar', [
      { name: 'title', required: true, text: 'Title of the screen, its h1.', types: ['string'] },
      { name: 'actions', text: 'Up to 2 icon buttons at the end.', types: ['AppBarAction[]'] },
      { name: 'onBack', text: 'Shows the back button and runs on it.', types: ['() => void'] },
      { def: "'Back'", name: 'backLabel', text: 'Name of the back button.', types: ['string'] },
      { def: 'false', name: 'large', text: 'A large title that collapses into the bar.', types: ['boolean'] },
      {
        def: 'the window',
        name: 'scrollRef',
        text: 'The element that scrolls, for the large title.',
        types: ['RefObject<HTMLElement>']
      },
      { name: 'className', text: 'Extra class on the bar.', types: ['string'] }
    ]),
    apiPart<AppBarAction>('AppBarAction', [
      { name: 'icon', required: true, text: 'Icon of the button.', types: ['IconName'] },
      { name: 'label', required: true, text: 'Name of the button.', types: ['string'] },
      { name: 'onClick', text: 'The user presses it.', types: ['() => void'] }
    ])
  ],
  donts: ['Add more than 2 actions.', 'Show a second h1 on the same screen.'],
  dos: ['Keep the title short.', 'Show back on every screen under the first.'],
  examples: [
    {
      title: 'Title and actions',
      code: { rust: titleAndActionsRust, tsx: titleAndActionsTsx },
      component: TitleAndActions,
      text: 'The title of the screen and up to two icon actions.'
    },
    {
      title: 'A back button',
      code: { rust: aBackButtonRust, tsx: aBackButtonTsx },
      component: ABackButton,
      text: 'With onBack the bar shows a button that returns to the screen before.'
    },
    {
      title: 'A large title',
      code: { rust: aLargeTitleRust, tsx: aLargeTitleTsx },
      component: ALargeTitle,
      text: 'Scroll the screen: the large title moves under the bar and shows in it.'
    }
  ],
  instead: [
    { name: 'PageHeader', text: 'The title of a page on a wide screen.' },
    { name: 'AppShell', text: 'The frame of a whole app.' },
    { name: 'Toolbar', text: 'A row of controls for the content.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through back and the actions.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'The bar at the top of a phone screen, with its title, back and actions.'
}

export default page
