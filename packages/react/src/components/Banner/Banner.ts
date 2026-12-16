import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export type BannerTone =
  | 'danger'
  | 'info'
  | 'neutral'
  | 'warning'

export interface BannerProps {
  action?: ReactNode
  children?: ReactNode
  className?: string
  dismissible?: boolean
  icon?: IconName
  sticky?: boolean
  title?: ReactNode
  tone?: BannerTone
  onDismiss?: () => void
}

const BANNER_ICON: Record<BannerTone, IconName> = {
  danger: 'danger',
  info: 'info',
  neutral: 'info',
  warning: 'warning'
}

function Banner(props: BannerProps): ReactElement | null {
  const {
    action,
    children,
    className,
    dismissible,
    icon,
    sticky,
    title,
    tone: toneProp,
    onDismiss
  } = props
  const tone = toneProp || 'neutral'
  const t = useT()
  const [isHidden, setHidden] = useState(false)
  const isDanger = tone === 'danger'
  const isWarning = tone === 'warning'
  const isUrgent = isDanger || isWarning

  function onHide(): void {
    setHidden(true)
    onDismiss?.()
  }

  if (isHidden) {
    return null
  }

  return h('div', {
    className: cx('gds-banner', 'gds-banner--' + tone, sticky && 'is-sticky', className),
    role: isUrgent ? 'alert' : 'status'
  },
    h(Icon, { name: icon || BANNER_ICON[tone] }),
    h('div', { className: 'gds-banner-text' },
      title && h('strong', { className: 'gds-banner-title' }, title),
      children
    ),
    action && h('div', { className: 'gds-banner-action' }, action),
    dismissible && h(IconButton, {
      'aria-label': t('extras.banner.dismiss', 'Dismiss'),
      icon: 'close',
      size: 'sm',
      variant: 'ghost',
      onClick: onHide
    })
  )
}

export { Banner }
