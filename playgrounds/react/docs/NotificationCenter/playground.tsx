import { NotificationCenter } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { NotificationCenterProps, NotificationItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type NotificationCenterValues = Required<Pick<NotificationCenterProps, 'align' | 'closeOnSelect' | 'loading'>> & {
  empty: boolean
}

const ITEMS: NotificationItem[] = [
  { body: 'The package arrives by Thursday.', id: 1, time: Date.now() - 360_000, title: 'Order #4821 shipped' },
  { id: 2, read: true, time: Date.now() - 172_800_000, title: 'Report ready' }
]

function getCode(values: NotificationCenterValues): string {
  const props = [
    values.align === 'start' && 'align="start"',
    !values.closeOnSelect && 'closeOnSelect={false}',
    'items={items}',
    values.loading && 'loading',
    'onRead={markRead}',
    'onReadAll={markAllRead}',
    'onUnread={markUnread}'
  ].filter((prop) => typeof prop === 'string')

  return `import { NotificationCenter } from '@thoth-dev/grid-ds'

${formatTag('NotificationCenter', props, true)}`
}

function Center(props: { values: NotificationCenterValues }): ReactElement {
  const {
    align,
    closeOnSelect,
    empty,
    loading
  } = props.values
  const [items, setItems] = useState(empty ? [] : ITEMS)

  function mark(read: boolean, id?: NotificationItem['id']): void {
    setItems(items.map((item) => id === undefined || item.id === id ? { ...item, read } : item))
  }

  return (
    <NotificationCenter
      align={align}
      closeOnSelect={closeOnSelect}
      items={items}
      loading={loading}
      onRead={(id) => mark(true, id)}
      onReadAll={() => mark(true)}
      onUnread={(id) => mark(false, id)}
    />
  )
}

// The key drops the marks when the list is switched.
function NotificationCenterPreview(props: { values: NotificationCenterValues }): ReactElement {
  const {
    values
  } = props

  return <Center key={String(values.empty)} values={values} />
}

export const playground = definePlayground<NotificationCenterValues>({
  controls: [
    { name: 'align', options: ['start', 'end'], type: 'segmented' },
    { name: 'closeOnSelect', type: 'switch' },
    { name: 'loading', type: 'switch' },
    { isContent: true, name: 'empty', type: 'switch' }
  ],
  initial: { align: 'end', closeOnSelect: true, empty: false, loading: false },
  preview: NotificationCenterPreview,
  code: getCode
})
