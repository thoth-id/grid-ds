import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface GroupProps {
  children?: ReactNode
  className?: string
  label?: string
  orientation?: 'horizontal' | 'vertical'
}

function Group(props: GroupProps): ReactElement {
  const {
    children,
    className,
    label,
    orientation
  } = props
  const isVertical = orientation === 'vertical'

  return h('div', {
    'aria-label': label,
    className: cx('gds-group', isVertical && 'gds-group--v', className),
    role: 'group'
  },
    children
  )
}

export { Group }
