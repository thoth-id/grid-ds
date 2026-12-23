import { Timeline } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { TimelineItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type TimelineValues = {
  compact: boolean
  icons: boolean
  maxItems: '2' | '3' | 'unset'
  status: boolean
}

const HISTORY = [
  { icon: 'local_shipping', status: 'current', time: '14 Nov, 08:42', title: 'Order on its way' },
  { icon: 'check', status: 'success', time: '13 Nov, 16:05', title: 'Payment confirmed' },
  { icon: 'edit', time: '13 Nov, 15:40', title: 'Address changed' },
  { icon: 'add', time: '13 Nov, 15:32', title: 'Order created' }
] as const

function getItems(values: TimelineValues): TimelineItem[] {
  return HISTORY.map((item) => ({
    icon: values.icons ? item.icon : undefined,
    status: values.status && 'status' in item ? item.status : undefined,
    time: item.time,
    title: item.title
  }))
}

function formatItem(item: TimelineItem): string {
  const fields = [
    item.icon && `icon: '${item.icon}'`,
    item.status && `status: '${item.status}'`,
    `time: '${item.time}'`,
    `title: '${String(item.title)}'`
  ].filter(Boolean)
  const line = `  { ${fields.join(', ')} }`

  if (line.length <= 79) {
    return line
  }

  return `  {\n    ${fields.join(',\n    ')}\n  }`
}

function getCode(values: TimelineValues): string {
  const props = [
    values.compact && 'compact',
    'items={HISTORY}',
    'label="Order history"',
    values.maxItems !== 'unset' && `maxItems={${values.maxItems}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Timeline } from '@thoth-dev/grid-ds'
import type { TimelineItem } from '@thoth-dev/grid-ds'

const HISTORY: TimelineItem[] = [
${getItems(values).map(formatItem).join(',\n')}
]

${formatTag('Timeline', props, true)}`
}

function TimelinePreview(props: { values: TimelineValues }): ReactElement {
  const {
    compact,
    maxItems
  } = props.values

  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Timeline
        compact={compact}
        items={getItems(props.values)}
        label={'Order history'}
        maxItems={maxItems === 'unset' ? undefined : Number(maxItems)}
      />
    </div>
  )
}

export const playground = definePlayground<TimelineValues>({
  controls: [
    { name: 'compact', type: 'switch' },
    { name: 'maxItems', options: ['unset', '2', '3'], type: 'segmented' },
    { name: 'status', type: 'switch' },
    { name: 'icons', type: 'switch' }
  ],
  initial: {
    compact: false,
    icons: true,
    maxItems: 'unset',
    status: true
  },
  isSingleTheme: true,
  preview: TimelinePreview,
  code: getCode
})
