import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface SkeletonProps {
  className?: string
  height?: number | string
  width?: number | string
}

function Skeleton(props: SkeletonProps): ReactElement {
  const {
    className,
    height,
    width
  } = props

  return h('span', {
    'aria-hidden': true,
    className: cx('gds-skeleton', className),
    style: {
      height,
      width
    }
  })
}

export { Skeleton }
