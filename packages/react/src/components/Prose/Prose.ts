import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { Size } from '../../shared/types'
import type { HTMLAttributes, ReactElement } from 'react'

export type ProseSize = Size

export interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** `sm` for chat bubbles and side panels, `lg` for article pages */
  size?: ProseSize
}

function Prose(props: ProseProps): ReactElement {
  const {
    className,
    size: sizeProp,
    ...rest
  } = props
  const size = sizeProp || 'md'

  return h('div', {
    ...rest,
    className: cx('gds-prose', size !== 'md' && `gds-prose--${size}`, className)
  })
}

export { Prose }
