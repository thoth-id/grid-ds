import { ScheduleToolbar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import { useState } from 'react'
import type { ScheduleViewName } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ScheduleToolbarValues = {
  agendaDays: '7' | '14'
  views: 'all' | 'day and week'
  weekStart: '0' | '1'
}

const NOW = '2026-03-18T10:20'

function getCode(values: ScheduleToolbarValues): string {
  const props = [
    values.agendaDays !== '14' && `agendaDays={${values.agendaDays}}`,
    'date={date}',
    'view={view}',
    values.views !== 'all' && "views={['day', 'week']}",
    values.weekStart !== '0' && `weekStart={${values.weekStart}}`,
    'onDateChange={setDate}',
    'onViewChange={setView}'
  ].filter((prop) => typeof prop === 'string')

  return `import { ScheduleToolbar } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ScheduleViewName } from '@thoth-dev/grid-ds'

export default function Calendar() {
  const [view, setView] = useState<ScheduleViewName>('week')
  const [date, setDate] = useState('2026-03-18')

  return (
${formatTag('ScheduleToolbar', props, true).replace(/^/gm, '    ')}
  )
}`
}

function ScheduleToolbarPreview(props: { values: ScheduleToolbarValues }): ReactElement {
  const {
    agendaDays,
    views,
    weekStart
  } = props.values
  const [view, setView] = useState<ScheduleViewName>('week')
  const [date, setDate] = useState('2026-03-18')
  const isLimited = views !== 'all'
  const isOffered = !isLimited || view === 'day' || view === 'week'

  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <ScheduleToolbar
        agendaDays={Number(agendaDays)}
        date={date}
        now={NOW}
        view={isOffered ? view : 'week'}
        views={isLimited ? ['day', 'week'] : undefined}
        weekStart={weekStart === '1' ? 1 : 0}
        onDateChange={setDate}
        onViewChange={setView}
      />
    </div>
  )
}

export const playground = definePlayground<ScheduleToolbarValues>({
  controls: [
    { name: 'views', options: ['all', 'day and week'], type: 'segmented' },
    { name: 'weekStart', options: ['0', '1'], type: 'segmented' },
    { name: 'agendaDays', options: ['7', '14'], type: 'segmented' }
  ],
  initial: {
    agendaDays: '14',
    views: 'all',
    weekStart: '0'
  },
  isSingleTheme: true,
  preview: ScheduleToolbarPreview,
  code: getCode
})
