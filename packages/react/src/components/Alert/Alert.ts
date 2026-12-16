import { cx } from '../../../../core/src/utils'
import { ALERT_ICON } from '../../shared/feedback'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

export type AlertRole =
  | 'alert'
  | 'note'
  | 'status'

export interface AlertProps {
  action?: ReactNode
  children?: ReactNode
  className?: string
  role?: AlertRole | null
  title?: ReactNode
  tone?: Tone
}

function getAlertRole(tone: Tone): AlertRole {
  const isDanger = tone === 'danger'
  const isWarning = tone === 'warning'

  if (isDanger || isWarning) {
    return 'alert'
  }

  return 'status'
}

function Alert(props: AlertProps): ReactElement {
  const {
    action,
    children,
    className,
    role: roleProp,
    title,
    tone: toneProp
  } = props
  const tone = toneProp || 'neutral'
  const role = roleProp === undefined ? getAlertRole(tone) : roleProp

  return h('div', {
    className: cx('gds-alert', 'gds-alert--' + tone, className),
    role: role ?? undefined
  },
    h(Icon, { name: ALERT_ICON[tone] }),
    h('div', { className: 'gds-alert-body' },
      title && h('strong', { className: 'gds-alert-title' }, title),
      children && h('div', { className: 'gds-alert-text' }, children)
    ),
    action && h('div', { className: 'gds-alert-action' }, action)
  )
}

export { Alert }
