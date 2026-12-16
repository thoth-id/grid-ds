import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface EmptyStateProps {
  /** `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`, rendered in the order written. */
  children?: ReactNode
  className?: string
  icon?: IconName
}

export interface EmptyStatePartProps {
  children?: ReactNode
}

export interface EmptyStateComponent {
  (props: EmptyStateProps): ReactElement
  Actions: (props: EmptyStatePartProps) => ReactElement
  Description: (props: EmptyStatePartProps) => ReactElement
  Title: (props: EmptyStatePartProps) => ReactElement
}

function EmptyStateTitle(props: EmptyStatePartProps): ReactElement {
  const {
    children
  } = props

  return h('p', { className: 'gds-empty-title' }, children)
}

function EmptyStateDescription(props: EmptyStatePartProps): ReactElement {
  const {
    children
  } = props

  return h('p', { className: 'gds-empty-desc' }, children)
}

function EmptyStateActions(props: EmptyStatePartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-empty-action' }, children)
}

function EmptyState(props: EmptyStateProps): ReactElement {
  const {
    children,
    className,
    icon: iconProp
  } = props
  const icon = iconProp || 'inbox'

  return h('div', { className: cx('gds-empty-state', className) },
    h('span', {
      'aria-hidden': true,
      className: 'gds-empty-icon'
    },
      h(Icon, {
        name: icon,
        size: 20
      })
    ),
    children
  )
}

const EmptyStateExport: EmptyStateComponent = Object.assign(EmptyState, {
  Actions: EmptyStateActions,
  Description: EmptyStateDescription,
  Title: EmptyStateTitle
})

export {
  EmptyStateExport as EmptyState,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateTitle
}
