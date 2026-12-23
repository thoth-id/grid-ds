import { Calendar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

interface CalendarValues {
  limits: boolean
  locale: 'en-US' | 'pt-BR'
  weekStart: 'monday' | 'sunday'
}

const INITIAL: CalendarValues = {
  limits: false,
  locale: 'en-US',
  weekStart: 'sunday'
}

function getCode(values: CalendarValues): string {
  const props = [
    'defaultValue="2026-12-18"',
    values.locale !== 'en-US' && `locale="${values.locale}"`,
    values.limits && 'max="2026-12-24"',
    values.limits && 'min="2026-12-10"',
    values.weekStart === 'monday' && 'weekStart={1}'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Calendar } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Calendar', props, true)
  ].join('\n')
}

function CalendarPreview(props: { values: CalendarValues }): ReactElement {
  const {
    limits,
    locale,
    weekStart
  } = props.values

  return (
    <Calendar
      key={String(limits)}
      defaultValue={'2026-12-18'}
      locale={locale}
      max={limits ? '2026-12-24' : undefined}
      min={limits ? '2026-12-10' : undefined}
      weekStart={weekStart === 'monday' ? 1 : 0}
    />
  )
}

export const playground = definePlayground<CalendarValues>({
  controls: [
    { name: 'locale', options: ['en-US', 'pt-BR'], type: 'segmented' },
    { name: 'weekStart', options: ['sunday', 'monday'], type: 'segmented' },
    { name: 'limits', type: 'switch' }
  ],
  initial: INITIAL,
  preview: CalendarPreview,
  code: getCode
})
