import { LogView } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type LogViewValues = {
  follow: boolean
  showFilter: boolean
  showTime: boolean
}

const ENTRIES = [
  { id: 1, text: 'Deploy started', time: '09:12:01', tone: 'info' as const },
  { id: 2, text: 'Installed 214 packages in 8.2s', time: '09:12:14' },
  { id: 3, text: 'Peer dependency is out of date', time: '09:12:15', tone: 'warning' as const },
  { id: 4, text: 'Health check returned 503', time: '09:13:20', tone: 'danger' as const }
]

function getCode(values: LogViewValues): string {
  const props = [
    'entries={ENTRIES}',
    !values.follow && 'follow={false}',
    'height={240}',
    values.showFilter && 'showFilter',
    !values.showTime && 'showTime={false}'
  ].filter((prop) => typeof prop === 'string')
  const rows = ENTRIES.map(({ id, text, time, tone }) => [
    '  {',
    `    id: ${id},`,
    `    text: '${text}',`,
    ...tone ? [`    time: '${time}',`, `    tone: '${tone}' as const`] : [`    time: '${time}'`],
    '  }'
  ].join('\n'))

  return `import { LogView } from '@thoth-dev/grid-ds'

const ENTRIES = [
${rows.join(',\n')}
]

${formatTag('LogView', props, true)}`
}

function LogViewPreview(props: { values: LogViewValues }): ReactElement {
  const {
    follow,
    showFilter,
    showTime
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <LogView
        entries={ENTRIES}
        follow={follow}
        height={240}
        showFilter={showFilter}
        showTime={showTime}
      />
    </div>
  )
}

export const playground = definePlayground<LogViewValues>({
  controls: [
    { name: 'follow', type: 'switch' },
    { name: 'showFilter', type: 'switch' },
    { name: 'showTime', type: 'switch' }
  ],
  initial: {
    follow: true,
    showFilter: false,
    showTime: true
  },
  isSingleTheme: true,
  preview: LogViewPreview,
  code: getCode
})
