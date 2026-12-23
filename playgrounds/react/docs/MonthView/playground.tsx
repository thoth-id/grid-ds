import { MonthView } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type MonthViewValues = {
  maxEvents: '1' | '2' | '3'
  weekStart: '0' | '1'
}

const EVENTS = [
  { id: 'e1', start: '2026-03-10T10:00', title: 'Ana Lima' },
  { id: 'e2', start: '2026-03-18T08:30', title: 'Renato Dias' },
  { id: 'e3', start: '2026-03-18T09:30', title: 'João Pereira' },
  { id: 'e4', start: '2026-03-18T11:00', title: 'Fernanda Costa' }
]

function getCode(values: MonthViewValues): string {
  const props = [
    'date="2026-03-01"',
    'events={EVENTS}',
    values.maxEvents !== '3' && `maxEvents={${values.maxEvents}}`,
    values.weekStart !== '0' && `weekStart={${values.weekStart}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { MonthView } from '@thoth-dev/grid-ds'

const EVENTS = [
${EVENTS.map(({ id, start, title }) => `  { id: '${id}', start: '${start}', title: '${title}' }`).join(',\n')}
]

${formatTag('MonthView', props, true)}`
}

function MonthViewPreview(props: { values: MonthViewValues }): ReactElement {
  const {
    maxEvents,
    weekStart
  } = props.values

  return (
    <div style={{ height: 600, minWidth: 0, overflow: 'auto', width: '100%' }}>
      <MonthView
        date={'2026-03-01'}
        events={EVENTS}
        maxEvents={Number(maxEvents)}
        now={'2026-03-18T12:00'}
        weekStart={weekStart === '1' ? 1 : 0}
      />
    </div>
  )
}

export const playground = definePlayground<MonthViewValues>({
  controls: [
    { name: 'maxEvents', options: ['1', '2', '3'], type: 'segmented' },
    { name: 'weekStart', options: ['0', '1'], type: 'segmented' }
  ],
  initial: {
    maxEvents: '3',
    weekStart: '0'
  },
  isSingleTheme: true,
  preview: MonthViewPreview,
  code: getCode
})
