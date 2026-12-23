import { apiPart } from '../../src/page'
import Blocked from '../../../examples/notification_prompt/blocked'
import blockedTsx from '../../../examples/notification_prompt/blocked.tsx?raw'
import OnAndUnavailable from '../../../examples/notification_prompt/on_and_unavailable'
import onAndUnavailableTsx from '../../../examples/notification_prompt/on_and_unavailable.tsx?raw'
import OnIphoneBeforeInstall from '../../../examples/notification_prompt/on_iphone_before_install'
import onIphoneBeforeInstallTsx from '../../../examples/notification_prompt/on_iphone_before_install.tsx?raw'
import TheAsk from '../../../examples/notification_prompt/the_ask'
import theAskTsx from '../../../examples/notification_prompt/the_ask.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { NotificationPromptProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<NotificationPromptProps>('NotificationPrompt', [
      { def: "'Stay up to date'", name: 'title', text: 'Title of the ask.', types: ['string'] },
      { name: 'description', text: 'Replaces the text of the ask.', types: ['string'] },
      { def: '14', name: 'dismissDays', text: 'How long "Not now" keeps it hidden.', types: ['number'] },
      {
        def: "'grid-pwa-notify-dismissed'",
        name: 'storageKey',
        text: 'localStorage key of the dismissal.',
        types: ['string']
      },
      { name: 'vapidPublicKey', text: 'After the permission, subscribes to push.', types: ['string'] },
      {
        def: "'/sw.js'",
        name: 'serviceWorkerUrl',
        text: 'Service worker that the app provides for push.',
        types: ['string']
      },
      { name: 'className', text: 'Extra class on the card.', types: ['string'] },
      { name: 'onPermission', text: 'Gets the answer of the browser.', types: ['(permission) => void'] },
      { name: 'onSubscribe', text: 'Gets the push subscription.', types: ['(subscription) => void'] },
      { name: 'onError', text: 'Asking or subscribing failed.', types: ['(error) => void'] },
      {
        name: 'state',
        text: 'Forces a state. For previews and tests.',
        types: ["'default'", "'granted'", "'denied'", "'unsupported'", "'needs-install'"]
      },
      {
        name: 'platform',
        text: 'Forces a platform. For previews and tests.',
        types: ["'ios'", "'android'", "'desktop'"]
      }
    ])
  ],
  donts: ['Ask for permission on page load, or ask again after it was blocked.'],
  dos: ['Show it after an action that makes notifications useful, and say what they will get.'],
  examples: [
    {
      title: 'The ask',
      code: { tsx: theAskTsx },
      component: TheAsk,
      text: '"Turn on" opens the permission dialog of your browser. state is only for this preview.'
    },
    {
      title: 'Blocked',
      code: { tsx: blockedTsx },
      component: Blocked,
      text: 'Says how to allow them again, per platform.'
    },
    {
      title: 'On iPhone before install',
      code: { tsx: onIphoneBeforeInstallTsx },
      component: OnIphoneBeforeInstall,
      text: 'iOS sends Web Push only to installed apps.'
    },
    {
      title: 'On and unavailable',
      code: { tsx: onAndUnavailableTsx },
      component: OnAndUnavailable,
      text: 'The granted and unsupported states have no buttons.'
    }
  ],
  instead: [
    { name: 'InstallPrompt', text: 'The invitation to add the app to the home screen.' },
    { name: 'Banner', text: 'A notice across the whole page.' },
    { name: 'Switch', text: 'A setting the user changes at any time.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the buttons of the card.' },
    { keys: ['Enter', 'Space'], text: 'Presses the button.' }
  ],
  playground,
  summary: 'A soft ask for web notifications. The browser dialog opens only after "Turn on".'
}

export default page
