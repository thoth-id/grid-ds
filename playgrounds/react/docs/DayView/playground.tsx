import { DayView } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type DayViewValues = {
  allDayRow: boolean
  readOnly: boolean
  resources: boolean
  slot: '15' | '30' | '60'
  workHours: boolean
}

const RESOURCES = [
  { id: 'camila', name: 'Dr. Camila' },
  { id: 'andre', name: 'Dr. André' }
]

const EVENTS = [
  { end: '2026-03-16T10:00', id: 'e1', resourceId: 'camila', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-16T11:30', id: 'e2', resourceId: 'andre', start: '2026-03-16T10:00', title: 'Ana Lima' }
]

function getCode(values: DayViewValues): string {
  const props = [
    values.allDayRow && 'allDayRow',
    'date="2026-03-16"',
    'endHour={13}',
    'events={EVENTS}',
    'height={360}',
    values.readOnly && 'readOnly',
    values.resources && 'resources={RESOURCES}',
    values.slot !== '30' && `slot={${values.slot}}`,
    values.workHours && 'workEnd={12}',
    values.workHours && 'workStart={9}'
  ].filter((prop) => typeof prop === 'string')
  const events = EVENTS.map((event) => [
    '  {',
    `    end: '${event.end}',`,
    `    id: '${event.id}',`,
    ...values.resources ? [`    resourceId: '${event.resourceId}',`] : [],
    `    start: '${event.start}',`,
    `    title: '${event.title}'`,
    '  }'
  ].join('\n'))
  const resources = values.resources
    ? `const RESOURCES = [
${RESOURCES.map(({ id, name }) => `  { id: '${id}', name: '${name}' }`).join(',\n')}
]

`
    : ''

  return `import { DayView } from '@thoth-dev/grid-ds'

${resources}const EVENTS = [
${events.join(',\n')}
]

${formatTag('DayView', props, true)}`
}

function DayViewPreview(props: { values: DayViewValues }): ReactElement {
  const {
    allDayRow,
    readOnly,
    resources,
    slot,
    workHours
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <DayView
        allDayRow={allDayRow}
        date={'2026-03-16'}
        endHour={13}
        events={EVENTS}
        height={360}
        now={'2026-03-16T11:40'}
        readOnly={readOnly}
        resources={resources ? RESOURCES : undefined}
        slot={slot === '15' ? 15 : slot === '30' ? 30 : 60}
        workEnd={workHours ? 12 : undefined}
        workStart={workHours ? 9 : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<DayViewValues>({
  controls: [
    { name: 'slot', options: ['15', '30', '60'], type: 'segmented' },
    { name: 'allDayRow', type: 'switch' },
    { name: 'readOnly', type: 'switch' },
    { name: 'workHours', type: 'switch' },
    { isContent: true, name: 'resources', type: 'switch' }
  ],
  initial: {
    allDayRow: false,
    readOnly: false,
    resources: true,
    slot: '30',
    workHours: false
  },
  isSingleTheme: true,
  preview: DayViewPreview,
  code: getCode
})
