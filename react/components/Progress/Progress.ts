import { cx } from '../../../core/lib/utils'
import { h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { CSSProperties, ReactElement } from 'react'

export type ProgressTone = Exclude<Tone, 'neutral'>

export interface ProgressProps {
  className?: string
  label?: string
  tone?: ProgressTone
  value?: number
}

function getProgressBarStyle(
  value: number | null | undefined
): CSSProperties | undefined {
  if (value === undefined || value === null) {
    return undefined
  }

  const upper = Math.min(100, value)
  const percent = Math.max(0, upper)

  return { width: percent + '%' }
}

function Progress(props: ProgressProps): ReactElement {
  const {
    className,
    label,
    tone,
    value
  } = props
  const isIndeterminate = value === undefined || value === null

  return h('div', {
    'aria-label': label,
    'aria-valuemax': 100,
    'aria-valuemin': 0,
    'aria-valuenow': value ?? undefined,
    className: cx(
      'gds-progress',
      isIndeterminate && 'is-indeterminate',
      tone && 'gds-progress--' + tone,
      className
    ),
    role: 'progressbar'
  },
    h('div', {
      className: 'gds-progress-bar',
      style: getProgressBarStyle(value)
    })
  )
}

export { Progress }
