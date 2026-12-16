import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface EmptyStateProps {
  action?: ReactNode
  className?: string
  description?: ReactNode
  icon?: IconName
  title: ReactNode
}

function EmptyState(props: EmptyStateProps): ReactElement {
  const {
    action,
    className,
    description,
    icon: iconProp,
    title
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
    h('p', { className: 'gds-empty-title' }, title),
    description && h('p', { className: 'gds-empty-desc' }, description),
    action && h('div', { className: 'gds-empty-action' }, action)
  )
}

export { EmptyState }
