import { apiPart } from '../../src/page'
import Inbox from '../../../examples/notification_center/inbox'
import inboxRust from '../../../examples/notification_center/inbox.rs?raw'
import inboxTsx from '../../../examples/notification_center/inbox.tsx?raw'
import LoadingMore from '../../../examples/notification_center/loading_more'
import loadingMoreRust from '../../../examples/notification_center/loading_more.rs?raw'
import loadingMoreTsx from '../../../examples/notification_center/loading_more.tsx?raw'
import OpenedFromCode from '../../../examples/notification_center/opened_from_code'
import openedFromCodeRust from '../../../examples/notification_center/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/notification_center/opened_from_code.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { NotificationCenterProps, NotificationItem } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<NotificationCenterProps>('NotificationCenter', [
      { name: 'items', required: true, text: 'The notifications, newest first.', types: ['NotificationItem[]'] },
      {
        def: "'end'",
        name: 'align',
        text: 'Edge of the bell the popover lines up with.',
        types: ["'start'", "'end'"]
      },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: 'true', name: 'closeOnSelect', text: 'Closes the panel after onSelect.', types: ['boolean'] },
      { def: "'all'", name: 'defaultFilter', text: 'Filter it starts with.', types: ["'all'", "'unread'"] },
      { name: 'filter', text: 'Controlled filter.', types: ["'all'", "'unread'"] },
      {
        def: 'false',
        name: 'infinite',
        text: 'Loads more when the end of the list scrolls into view.',
        types: ['boolean']
      },
      { def: "'Notifications'", name: 'label', text: 'Title and name of the panel.', types: ['string'] },
      { def: 'false', name: 'loading', text: 'Shows a spinner after the last item.', types: ['boolean'] },
      { name: 'locale', text: 'Language of the dates. Defaults to the GridProvider one.', types: ['string'] },
      { name: 'now', text: 'Fixes the clock, for tests and previews.', types: ['Date', 'number'] },
      { name: 'unreadCount', text: 'The real total when items is only the first page.', types: ['number'] },
      { def: '400', name: 'width', text: 'Width of the popover.', types: ['number', 'string'] },
      { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
      { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
      { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] },
      { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
      { name: 'onFilterChange', text: 'Gets the new filter.', types: ['(filter) => void'] },
      { name: 'onLoadMore', text: 'Shows "Load more". Pass it only while there is more.', types: ['() => void'] },
      { name: 'onRead', text: 'The user marked an item read.', types: ['(id) => void'] },
      { name: 'onUnread', text: 'The user marked an item unread.', types: ['(id) => void'] },
      { name: 'onReadAll', text: 'The user marked all read.', types: ['() => void'] },
      { name: 'onSelect', text: 'The user opened an item.', types: ['(item) => void'] }
    ], 'The ref gives open() and close().'),
    apiPart<NotificationItem>('NotificationItem', [
      { name: 'id', required: true, text: 'Unique in the list.', types: ['string', 'number'] },
      { name: 'title', required: true, text: 'First line.', types: ['ReactNode'] },
      { name: 'body', text: 'Up to two lines.', types: ['ReactNode'] },
      { def: "'notifications'", name: 'icon', text: 'Icon of the item.', types: ['IconName'] },
      { def: 'false', name: 'read', text: 'Unread items have a square and a heavier title.', types: ['boolean'] },
      { name: 'time', text: 'Shown relative, with the full date on hover.', types: ['Date', 'number', 'string'] },
      {
        name: 'tone',
        text: 'Colour of the icon and the unread square.',
        types: ["'info'", "'success'", "'warning'", "'danger'"]
      }
    ])
  ],
  donts: ['Use it for short results of an action. Use Toast.show().'],
  dos: ['Keep titles to one line and bodies to two.'],
  examples: [
    {
      title: 'Inbox',
      code: { rust: inboxRust, tsx: inboxTsx },
      component: Inbox,
      text: 'The app keeps the items and marks them read. Only the tone gets colour.'
    },
    {
      title: 'Loading more',
      code: { rust: loadingMoreRust, tsx: loadingMoreTsx },
      component: LoadingMore,
      text: 'Pass the load handler only while there is more.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Open it from another control with a ref or a handle.'
    }
  ],
  instead: [
    { name: 'Toast', text: 'The result of an action the user just took.' },
    { name: 'Banner', text: 'A notice across the whole page.' },
    { name: 'Timeline', text: 'The activity of one record.' },
    { name: 'NotificationBell', text: 'Only the count, with your own panel.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space'], text: 'On the bell, opens the panel. On an item, opens it.' },
    { keys: ['Down'], text: 'Next item.' },
    { keys: ['Up'], text: 'Previous item.' },
    { keys: ['Home'], text: 'First item.' },
    { keys: ['End'], text: 'Last item.' },
    { keys: ['Right'], text: 'Goes to the mark read button of the item.' },
    { keys: ['Left'], text: 'Goes back to the item.' },
    { keys: ['Tab'], text: 'Moves between the button, the filter and the list.' },
    { keys: ['Esc'], text: 'Closes the panel. Focus returns to the bell.' }
  ],
  playground,
  summary: 'A bell that opens a panel of notifications grouped by day, a popover from 640px up '
    + 'and a side panel or sheet below.'
}

export default page
