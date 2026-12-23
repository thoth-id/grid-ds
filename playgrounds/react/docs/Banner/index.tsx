import { apiPart } from '../../src/page'
import ClosedByTheUser from '../../../examples/banner/closed_by_the_user'
import closedByTheUserRust from '../../../examples/banner/closed_by_the_user.rs?raw'
import closedByTheUserTsx from '../../../examples/banner/closed_by_the_user.tsx?raw'
import Tones from '../../../examples/banner/tones'
import tonesRust from '../../../examples/banner/tones.rs?raw'
import tonesTsx from '../../../examples/banner/tones.tsx?raw'
import WithATitleAndAnAction from '../../../examples/banner/with_a_title_and_an_action'
import withATitleAndAnActionRust from '../../../examples/banner/with_a_title_and_an_action.rs?raw'
import withATitleAndAnActionTsx from '../../../examples/banner/with_a_title_and_an_action.tsx?raw'
import WithAnotherIcon from '../../../examples/banner/with_another_icon'
import withAnotherIconRust from '../../../examples/banner/with_another_icon.rs?raw'
import withAnotherIconTsx from '../../../examples/banner/with_another_icon.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { BannerPartProps, BannerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<BannerProps>('Banner', [
      { name: 'children', text: 'Banner.Title, Banner.Content and Banner.Actions.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "false", name: 'dismissible', text: 'Adds a close button.', types: ['boolean'] },
      { name: 'icon', text: 'Replaces the icon of the tone.', types: ['IconName'] },
      { def: "false", name: 'sticky', text: 'Keeps it at the top of the scroll area.', types: ['boolean'] },
      { def: "'neutral'", name: 'tone', text: 'What the notice means.', types: ["'neutral'", "'info'", "'warning'", "'danger'"] },
      { name: 'onClose', text: 'Runs when the user closes it.', types: ['() => void'] }
    ], 'warning and danger have role="alert", the others role="status".'),
    apiPart<BannerPartProps>('Banner.Title, Banner.Content, Banner.Actions', [
      { name: 'children', text: 'The bold start, the text or the button.', types: ['ReactNode'] }
    ], 'Also exported as BannerTitle, BannerContent and BannerActions.')
  ],
  donts: ['Stack more than one banner.'],
  dos: ['Keep it to one line and one action.'],
  examples: [
    {
      title: 'Tones',
      code: { rust: tonesRust, tsx: tonesTsx },
      component: Tones,
      text: 'Pick a tone. Only warning and danger tint the background.'
    },
    {
      title: 'With a title and an action',
      code: { rust: withATitleAndAnActionRust, tsx: withATitleAndAnActionTsx },
      component: WithATitleAndAnAction,
      text: 'The title and the content render in the order written. The action sits after the text.'
    },
    {
      title: 'Closed by the user',
      code: { rust: closedByTheUserRust, tsx: closedByTheUserTsx },
      component: ClosedByTheUser,
      text: 'dismissible adds a close button, and onClose reports it.'
    },
    {
      title: 'With another icon',
      code: { rust: withAnotherIconRust, tsx: withAnotherIconTsx },
      component: WithAnotherIcon,
      text: 'icon replaces the glyph of the tone.'
    }
  ],
  instead: [
    { name: 'Alert', text: 'A message inside the content.' },
    { name: 'Toast', text: 'The result of an action.' },
    { name: 'Dialog', text: 'A decision that blocks the page.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the action and to the close button.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button.' }
  ],
  playground,
  summary: 'A notice across the top of a page or app.'
}

export default page
