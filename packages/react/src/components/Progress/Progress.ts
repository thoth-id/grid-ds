import { cx } from '../../../../web/src/utils'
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

function hasProgressValue(value: number | null | undefined): value is number {
  return value !== undefined && value !== null
}

function getProgressPercent(value: number | null | undefined): number | undefined {
  if (!hasProgressValue(value)) {
    return undefined
  }

  return Math.max(0, Math.min(100, value))
}

function getProgressBarStyle(percent: number | undefined): CSSProperties | undefined {
  if (percent === undefined) {
    return undefined
  }

  return { width: percent + '%' }
}

function Progress(props: ProgressProps): ReactElement {
  const {
    className,
    label,
    tone,
    value
  } = props
  const percent = getProgressPercent(value)
  const isIndeterminate = percent === undefined

  return h('div', {
    'aria-label': label,
    'aria-valuemax': 100,
    'aria-valuemin': 0,
    'aria-valuenow': percent,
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
      style: getProgressBarStyle(percent)
    })
  )
}

export { Progress }
