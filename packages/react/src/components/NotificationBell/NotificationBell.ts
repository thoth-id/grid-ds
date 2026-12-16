import { notifyPlural } from '../../../../core/src/i18n'
import { cx } from '../../../../core/src/utils'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number
  label?: string
}

function getNotificationBellCount(count: number): string {
  return count > 99 ? '99+' : String(count)
}

function NotificationBell(props: NotificationBellProps): ReactElement {
  const {
    className,
    count: countProp,
    label,
    ...rest
  } = props
  const count = countProp || 0
  const t = useT()
  const hasUnread = count > 0

  function getLabel(): string {
    if (label) {
      return label
    }

    if (hasUnread) {
      return notifyPlural(
        t,
        'notify.bell.unread',
        count,
        'Notifications, {n} unread',
        'Notifications, {n} unread'
      )
    }

    return t('notify.title', 'Notifications')
  }

  return h(Button, {
    variant: 'ghost',
    ...rest,
    'aria-label': getLabel(),
    className: cx('gds-btn--icon gds-nc-bell', className)
  },
    h(Icon, { name: 'notifications' }),
    hasUnread && h('span', {
      'aria-hidden': true,
      className: 'gds-nc-badge'
    }, getNotificationBellCount(count))
  )
}

export { NotificationBell }
