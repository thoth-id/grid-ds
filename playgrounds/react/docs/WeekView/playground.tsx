import { WeekView } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type WeekViewValues = {
  allDayRow: boolean
  readOnly: boolean
  slot: '15' | '30' | '60'
  weekStart: 'monday' | 'sunday'
  workHours: boolean
}

const EVENTS = [
  { end: '2026-03-16T10:00', id: 'e1', start: '2026-03-16T09:00', title: 'Paulo Mendes' },
  { end: '2026-03-18T11:30', id: 'e2', start: '2026-03-18T10:00', title: 'Ana Lima' }
]

function getCode(values: WeekViewValues): string {
  const props = [
    values.allDayRow && 'allDayRow',
    'date="2026-03-16"',
    'endHour={13}',
    'events={EVENTS}',
    'height={360}',
    values.readOnly && 'readOnly',
    values.slot !== '30' && `slot={${values.slot}}`,
    values.weekStart === 'monday' && 'weekStart={1}',
    values.workHours && 'workDays={[1, 2, 3, 4, 5]}',
    values.workHours && 'workEnd={12}',
    values.workHours && 'workStart={9}'
  ].filter((prop) => typeof prop === 'string')
  const events = EVENTS.map((event) => [
    '  {',
    `    end: '${event.end}',`,
    `    id: '${event.id}',`,
    `    start: '${event.start}',`,
    `    title: '${event.title}'`,
    '  }'
  ].join('\n'))

  return `import { WeekView } from '@thoth-dev/grid-ds'

const EVENTS = [
${events.join(',\n')}
]

${formatTag('WeekView', props, true)}`
}

function WeekViewPreview(props: { values: WeekViewValues }): ReactElement {
  const {
    allDayRow,
    readOnly,
    slot,
    weekStart,
    workHours
  } = props.values

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <WeekView
        allDayRow={allDayRow}
        date={'2026-03-16'}
        endHour={13}
        events={EVENTS}
        height={360}
        now={'2026-03-18T10:20'}
        readOnly={readOnly}
        slot={slot === '15' ? 15 : slot === '30' ? 30 : 60}
        weekStart={weekStart === 'monday' ? 1 : 0}
        workDays={workHours ? [1, 2, 3, 4, 5] : undefined}
        workEnd={workHours ? 12 : undefined}
        workStart={workHours ? 9 : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<WeekViewValues>({
  controls: [
    { name: 'slot', options: ['15', '30', '60'], type: 'segmented' },
    { name: 'weekStart', options: ['sunday', 'monday'], type: 'segmented' },
    { name: 'allDayRow', type: 'switch' },
    { name: 'readOnly', type: 'switch' },
    { name: 'workHours', type: 'switch' }
  ],
  initial: {
    allDayRow: false,
    readOnly: false,
    slot: '30',
    weekStart: 'sunday',
    workHours: false
  },
  isSingleTheme: true,
  isWide: true,
  preview: WeekViewPreview,
  code: getCode
})
