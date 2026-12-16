import { cx } from '../../../../core/src/utils'
import { ALERT_ICON } from '../../shared/feedback'
import { Icon } from '../../shared/icon'
import { splitParts } from '../../shared/parts'
import { h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

export type AlertRole =
  | 'alert'
  | 'note'
  | 'status'

export interface AlertProps {
  /** `Alert.Title`, `Alert.Content` and `Alert.Actions`. The actions sit at the end, whatever their place. */
  children?: ReactNode
  className?: string
  role?: AlertRole | null
  tone?: Tone
}

export interface AlertPartProps {
  children?: ReactNode
}

export interface AlertComponent {
  (props: AlertProps): ReactElement
  Actions: (props: AlertPartProps) => ReactElement
  Content: (props: AlertPartProps) => ReactElement
  Title: (props: AlertPartProps) => ReactElement
}

function getAlertRole(tone: Tone): AlertRole {
  const isDanger = tone === 'danger'
  const isWarning = tone === 'warning'

  if (isDanger || isWarning) {
    return 'alert'
  }

  return 'status'
}

function AlertTitle(props: AlertPartProps): ReactElement {
  const {
    children
  } = props

  return h('strong', { className: 'gds-alert-title' }, children)
}

function AlertContent(props: AlertPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-alert-text' }, children)
}

function AlertActions(props: AlertPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-alert-action' }, children)
}

function Alert(props: AlertProps): ReactElement {
  const {
    children,
    className,
    role: roleProp,
    tone: toneProp
  } = props
  const tone = toneProp || 'neutral'
  const role = roleProp === undefined ? getAlertRole(tone) : roleProp
  const { parts: actions, rest } = splitParts(children, AlertActions)

  return h('div', {
    className: cx('gds-alert', 'gds-alert--' + tone, className),
    role: role ?? undefined
  },
    h(Icon, { name: ALERT_ICON[tone] }),
    h('div', { className: 'gds-alert-body' }, rest),
    actions
  )
}

const AlertExport: AlertComponent = Object.assign(Alert, {
  Actions: AlertActions,
  Content: AlertContent,
  Title: AlertTitle
})

export {
  AlertExport as Alert,
  AlertActions,
  AlertContent,
  AlertTitle
}
