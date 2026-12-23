import { apiPart } from '../../src/page'
import ClearingTheCount from '../../../examples/notification_bell/clearing_the_count'
import clearingTheCountRust from '../../../examples/notification_bell/clearing_the_count.rs?raw'
import clearingTheCountTsx from '../../../examples/notification_bell/clearing_the_count.tsx?raw'
import NamedAndDisabled from '../../../examples/notification_bell/named_and_disabled'
import namedAndDisabledRust from '../../../examples/notification_bell/named_and_disabled.rs?raw'
import namedAndDisabledTsx from '../../../examples/notification_bell/named_and_disabled.tsx?raw'
import UnreadCounts from '../../../examples/notification_bell/unread_counts'
import unreadCountsRust from '../../../examples/notification_bell/unread_counts.rs?raw'
import unreadCountsTsx from '../../../examples/notification_bell/unread_counts.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { NotificationBellProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<NotificationBellProps>('NotificationBell', [
      { def: '0', name: 'count', text: 'Unread notifications.', types: ['number'] },
      {
        name: 'label',
        text: 'Replaces the accessible name, "Notifications, 3 unread" by default.',
        types: ['string']
      },
      { def: 'false', name: 'disabled', text: 'Turns the button off.', types: ['boolean'] },
      { def: "'md'", name: 'size', text: 'Size of the button.', types: ["'sm'", "'md'", "'lg'"] },
      {
        def: "'ghost'",
        name: 'variant',
        text: 'Style of the button.',
        types: ["'primary'", "'secondary'", "'ghost'"]
      },
      { name: 'className', text: 'Extra class on the button.', types: ['string'] },
      { name: 'onClick', text: 'Runs on a click, Enter or Space.', types: ['(event) => void'] }
    ], 'The other props of Button also pass through, except icon, loading and children.')
  ],
  donts: ['Colour the badge. The count is the signal.'],
  dos: ['Keep the badge for unread, not for the total.'],
  examples: [
    {
      title: 'Unread counts',
      code: { rust: unreadCountsRust, tsx: unreadCountsTsx },
      component: UnreadCounts,
      text: '0 hides the badge and above 99 it reads 99+.'
    },
    {
      title: 'Clearing the count',
      code: { rust: clearingTheCountRust, tsx: clearingTheCountTsx },
      component: ClearingTheCount,
      text: 'The app owns the count.'
    },
    {
      title: 'Named and disabled',
      code: { rust: namedAndDisabledRust, tsx: namedAndDisabledTsx },
      component: NamedAndDisabled,
      text: 'A label replaces the default name, "Notifications".'
    }
  ],
  instead: [
    { name: 'NotificationCenter', text: 'The list of notifications, with its own bell.' },
    { name: 'IconButton', text: 'Any other action shown as an icon.' },
    { name: 'Badge', text: 'A state or a count in text.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the bell.' },
    { keys: ['Enter', 'Space'], text: 'Presses the bell.' }
  ],
  playground,
  summary: 'A ghost icon button with a square count badge, the trigger of NotificationCenter.'
}

export default page
