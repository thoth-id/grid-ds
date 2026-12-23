import { apiPart } from '../../src/page'
import AndroidAndDesktop from '../../../examples/install_prompt/android_and_desktop'
import androidAndDesktopTsx from '../../../examples/install_prompt/android_and_desktop.tsx?raw'
import AsABottomSheet from '../../../examples/install_prompt/as_a_bottom_sheet'
import asABottomSheetTsx from '../../../examples/install_prompt/as_a_bottom_sheet.tsx?raw'
import IphoneAndIpad from '../../../examples/install_prompt/iphone_and_ipad'
import iphoneAndIpadTsx from '../../../examples/install_prompt/iphone_and_ipad.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InstallPromptProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InstallPromptProps>('InstallPrompt', [
      { name: 'name', text: 'Names the app in the title.', types: ['string'] },
      {
        def: "'card'",
        name: 'layout',
        text: 'In the page flow, or fixed to the bottom edge.',
        types: ["'card'", "'sheet'"]
      },
      { def: '30', name: 'dismissDays', text: 'How long "Dismiss" keeps it hidden.', types: ['number'] },
      {
        def: "'grid-pwa-install-dismissed'",
        name: 'storageKey',
        text: 'localStorage key of the dismissal.',
        types: ['string']
      },
      { name: 'className', text: 'Extra class on the card.', types: ['string'] },
      { name: 'onInstall', text: "Gets 'accepted', 'dismissed' or 'unavailable'.", types: ['(outcome) => void'] },
      { name: 'onClose', text: 'Runs when the user dismisses it.', types: ['() => void'] },
      {
        def: 'false',
        name: 'demo',
        text: 'Always shows it and stores no dismissal. For previews and tests.',
        types: ['boolean']
      },
      {
        name: 'platform',
        text: 'Forces a platform. For previews and tests.',
        types: ["'ios'", "'android'", "'desktop'"]
      }
    ], 'Call pwa.init() at startup. Outside iOS the card shows only after the browser offers to '
      + 'install, and never inside the installed app.')
  ],
  donts: ['Show it together with a Banner or a NotificationPrompt.'],
  dos: ['Show it after the person has used the app a little.'],
  examples: [
    {
      title: 'Android and desktop',
      code: { tsx: androidAndDesktopTsx },
      component: AndroidAndDesktop,
      text: 'Install opens the browser prompt. demo and platform are only for this preview.'
    },
    {
      title: 'iPhone and iPad',
      code: { tsx: iphoneAndIpadTsx },
      component: IphoneAndIpad,
      text: 'There is no prompt on iOS, so the card shows the steps.'
    },
    {
      title: 'As a bottom sheet',
      code: { tsx: asABottomSheetTsx },
      component: AsABottomSheet,
      text: 'The sheet is fixed to the bottom of the window.'
    }
  ],
  instead: [
    { name: 'Banner', text: 'A notice across the whole page.' },
    { name: 'NotificationPrompt', text: 'The ask to turn on notifications.' },
    { name: 'Dialog', text: 'A choice the user must make now.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the buttons of the card.' },
    { keys: ['Enter', 'Space'], text: 'Presses the button.' }
  ],
  playground,
  summary: 'A quiet card that invites people to add the app to their home screen.'
}

export default page
