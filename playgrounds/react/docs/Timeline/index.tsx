import { apiPart } from '../../src/page'
import Compact from '../../../examples/timeline/compact'
import compactRust from '../../../examples/timeline/compact.rs?raw'
import compactTsx from '../../../examples/timeline/compact.tsx?raw'
import NeutralActivity from '../../../examples/timeline/neutral_activity'
import neutralActivityRust from '../../../examples/timeline/neutral_activity.rs?raw'
import neutralActivityTsx from '../../../examples/timeline/neutral_activity.tsx?raw'
import OrderHistory from '../../../examples/timeline/order_history'
import orderHistoryRust from '../../../examples/timeline/order_history.rs?raw'
import orderHistoryTsx from '../../../examples/timeline/order_history.tsx?raw'
import ShowMore from '../../../examples/timeline/show_more'
import showMoreRust from '../../../examples/timeline/show_more.rs?raw'
import showMoreTsx from '../../../examples/timeline/show_more.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { TimelineItem, TimelineProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TimelineProps>('Timeline', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "false", name: 'compact', text: 'Tightens the spacing.', types: ['boolean'] },
      { name: 'items', required: true, text: 'The history, newest first.', types: ['TimelineItem[]'] },
      { name: 'label', text: 'Names the list for screen readers.', types: ['string'] },
      { name: 'maxItems', text: 'Shows this many items and a "Show more" button.', types: ['number'] }
    ]),
    apiPart<TimelineItem>('TimelineItem', [
      { name: 'dateTime', text: 'The machine readable form of time.', types: ['string'] },
      { name: 'description', text: 'More about the item.', types: ['ReactNode'] },
      { name: 'icon', text: 'Drawn in the marker.', types: ['IconName'] },
      { name: 'id', text: 'Identifies the item. Defaults to its index.', types: ['RowId'] },
      { name: 'status', text: 'Colours the marker. A hidden word names it.', types: ["'current'", "'success'", "'warning'", "'danger'"] },
      { name: 'time', text: 'Shown in Mono, as written.', types: ['string'] },
      { name: 'title', required: true, text: 'What happened.', types: ['ReactNode'] }
    ])
  ],
  donts: ['Colour every marker.'],
  dos: ['List the newest first.', 'Give every item a time.'],
  examples: [
    {
      title: 'Order history',
      code: { rust: orderHistoryRust, tsx: orderHistoryTsx },
      component: OrderHistory,
      text: 'Only an item with a status gets colour.'
    },
    {
      title: 'Neutral activity',
      code: { rust: neutralActivityRust, tsx: neutralActivityTsx },
      component: NeutralActivity,
      text: 'Neutral is the normal state.'
    },
    {
      title: 'Show more',
      code: { rust: showMoreRust, tsx: showMoreTsx },
      component: ShowMore,
      text: 'maxItems shows that many items and a button for the rest.'
    },
    {
      title: 'Compact',
      code: { rust: compactRust, tsx: compactTsx },
      component: Compact,
      text: 'compact tightens the spacing. The Product density does it too.'
    }
  ],
  instead: [
    { name: 'Stepper', text: 'The steps of a task that is not finished.' },
    { name: 'LogView', text: 'A streaming log.' },
    { name: 'ChatThread', text: 'A conversation.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the "Show more" button.' },
    { keys: ['Enter', 'Space'], text: 'Shows the rest, or shows less.' }
  ],
  playground,
  summary: 'A vertical history of activity or an order: square markers joined by a line.'
}

export default page
