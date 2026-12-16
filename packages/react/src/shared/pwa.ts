import type { IconName } from '../../../core/src/icons'
import { cx } from '../../../core/src/utils'
import { IconButton } from '../components/IconButton/IconButton'
import { Icon } from './icon'
import { h } from './react'
import type { ReactElement, ReactNode } from 'react'

export interface PwaCardProps {
  action?: ReactNode
  children?: ReactNode
  className?: string
  dismissLabel: string
  icon: IconName
  sheet?: boolean
  title: string
  onDismiss?: () => void
}

function PwaCard(props: PwaCardProps): ReactElement {
  const {
    action,
    children,
    className,
    dismissLabel,
    icon,
    sheet,
    title,
    onDismiss
  } = props

  return h('div', {
    'aria-label': title,
    className: cx('gds-pwa', sheet && 'is-sheet', className),
    role: 'region'
  },
    h(Icon, {
      className: 'gds-pwa-icon',
      name: icon
    }),
    h('div', { className: 'gds-pwa-text' },
      h('strong', { className: 'gds-pwa-title' }, title),
      h('div', { className: 'gds-pwa-body' }, children),
      action && h('div', { className: 'gds-pwa-action' }, action)
    ),
    onDismiss && h(IconButton, {
      'aria-label': dismissLabel,
      icon: 'close',
      size: 'sm',
      variant: 'ghost',
      onClick: onDismiss
    })
  )
}

export { PwaCard }
