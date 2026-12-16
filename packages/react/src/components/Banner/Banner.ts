import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { splitParts } from '../../shared/parts'
import { React, h, useState } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export type BannerTone =
  | 'danger'
  | 'info'
  | 'neutral'
  | 'warning'

export interface BannerProps {
  /** `Banner.Title`, `Banner.Content` and `Banner.Actions`. The actions sit after the text, whatever their place. */
  children?: ReactNode
  className?: string
  dismissible?: boolean
  icon?: IconName
  sticky?: boolean
  tone?: BannerTone
  onClose?: () => void
}

export interface BannerPartProps {
  children?: ReactNode
}

export interface BannerComponent {
  (props: BannerProps): ReactElement | null
  Actions: (props: BannerPartProps) => ReactElement
  Content: (props: BannerPartProps) => ReactElement
  Title: (props: BannerPartProps) => ReactElement
}

const BANNER_ICON: Record<BannerTone, IconName> = {
  danger: 'danger',
  info: 'info',
  neutral: 'info',
  warning: 'warning'
}

function BannerTitle(props: BannerPartProps): ReactElement {
  const {
    children
  } = props

  return h('strong', { className: 'gds-banner-title' }, children)
}

function BannerContent(props: BannerPartProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function BannerActions(props: BannerPartProps): ReactElement {
  const {
    children
  } = props

  return h('div', { className: 'gds-banner-action' }, children)
}

function Banner(props: BannerProps): ReactElement | null {
  const {
    children,
    className,
    dismissible,
    icon,
    sticky,
    tone: toneProp,
    onClose
  } = props
  const tone = toneProp || 'neutral'
  const t = useT()
  const [isHidden, setHidden] = useState(false)
  const isDanger = tone === 'danger'
  const isWarning = tone === 'warning'
  const isUrgent = isDanger || isWarning
  const { parts: actions, rest } = splitParts(children, BannerActions)

  function onHide(): void {
    setHidden(true)
    onClose?.()
  }

  if (isHidden) {
    return null
  }

  return h('div', {
    className: cx('gds-banner', 'gds-banner--' + tone, sticky && 'is-sticky', className),
    role: isUrgent ? 'alert' : 'status'
  },
    h(Icon, { name: icon || BANNER_ICON[tone] }),
    h('div', { className: 'gds-banner-text' }, rest),
    actions,
    dismissible && h(IconButton, {
      'aria-label': t('extras.banner.dismiss', 'Dismiss'),
      icon: 'close',
      size: 'sm',
      variant: 'ghost',
      onClick: onHide
    })
  )
}

const BannerExport: BannerComponent = Object.assign(Banner, {
  Actions: BannerActions,
  Content: BannerContent,
  Title: BannerTitle
})

export {
  BannerExport as Banner,
  BannerActions,
  BannerContent,
  BannerTitle
}
