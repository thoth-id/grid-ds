import { Agenda } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type AgendaValues = {
  days: 'all' | '1' | '7'
  location: boolean
  pageSize: '2' | '4' | '8'
  selectable: boolean
}

const NOW = '2026-03-16T08:00'

const EVENTS = [
  { id: 'e1', location: 'Room 1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { id: 'e2', location: 'Room 2', start: '2026-03-16T10:00', title: 'Ana Lima', tone: 'warning' as const },
  { id: 'e3', location: 'Room 1', start: '2026-03-17T09:00', title: 'João Pereira', tone: 'danger' as const },
  { id: 'e4', location: 'Room 2', start: '2026-03-24T11:00', title: 'Renato Dias' }
]

function getEventCode(event: typeof EVENTS[number], values: AgendaValues): string {
  const {
    id,
    location,
    start,
    title,
    tone
  } = event
  const lines = [
    `id: '${id}'`,
    values.location && `location: '${location}'`,
    `start: '${start}'`,
    `title: '${title}'`,
    tone && `tone: '${tone}' as const`
  ].filter((line) => typeof line === 'string')

  return `  {\n${lines.map((line) => `    ${line}`).join(',\n')}\n  }`
}

function getCode(values: AgendaValues): string {
  const isRanged = values.days !== 'all'
  const props = [
    isRanged && 'date="2026-03-16"',
    isRanged && `days={${values.days}}`,
    'events={EVENTS}',
    `now="${NOW}"`,
    values.pageSize !== '8' && `pageSize={${values.pageSize}}`,
    values.selectable && 'onSelect={(event) => console.log(event.title)}'
  ].filter((prop) => typeof prop === 'string')

  return `import { Agenda } from '@thoth-dev/grid-ds'

const EVENTS = [
${EVENTS.map((event) => getEventCode(event, values)).join(',\n')}
]

${formatTag('Agenda', props, true)}`
}

function AgendaPreview(props: { values: AgendaValues }): ReactElement {
  const {
    days,
    location,
    pageSize,
    selectable
  } = props.values
  const events = location ? EVENTS : EVENTS.map((event) => ({ ...event, location: undefined }))

  return (
    <div style={{ height: 360, minWidth: 0, overflow: 'auto', width: '100%' }}>
      <Agenda
        key={`${days} ${pageSize}`}
        date={days === 'all' ? undefined : '2026-03-16'}
        days={days === 'all' ? undefined : Number(days)}
        events={events}
        now={NOW}
        pageSize={Number(pageSize)}
        onSelect={selectable ? () => undefined : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<AgendaValues>({
  controls: [
    { name: 'days', options: ['all', '1', '7'], type: 'segmented' },
    { name: 'pageSize', options: ['2', '4', '8'], type: 'segmented' },
    { name: 'selectable', type: 'switch' },
    { isContent: true, name: 'location', type: 'switch' }
  ],
  initial: {
    days: 'all',
    location: true,
    pageSize: '8',
    selectable: false
  },
  isSingleTheme: true,
  preview: AgendaPreview,
  code: getCode
})
