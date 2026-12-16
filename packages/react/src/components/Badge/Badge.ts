import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { Tone } from '../../shared/types'
import type { ReactElement, ReactNode } from 'react'

export interface BadgeProps {
  children?: ReactNode
  className?: string
  dot?: boolean
  tone?: Tone
}

function Badge(props: BadgeProps): ReactElement {
  const {
    children,
    className,
    dot,
    tone: toneProp
  } = props
  const tone = toneProp || 'neutral'

  return h('span', { className: cx('gds-badge', 'gds-badge--' + tone, className) },
    dot && h('span', {
      'aria-hidden': true,
      className: 'gds-badge-dot'
    }),
    children
  )
}

export { Badge }
