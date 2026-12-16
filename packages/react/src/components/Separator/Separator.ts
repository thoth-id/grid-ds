import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface SeparatorProps {
  className?: string
  orientation?: 'horizontal' | 'vertical'
}

function Separator(props: SeparatorProps): ReactElement {
  const {
    className,
    orientation
  } = props
  const isVertical = orientation === 'vertical'

  return h(isVertical ? 'span' : 'hr', {
    'aria-orientation': isVertical ? 'vertical' : undefined,
    className: cx('gds-sep', isVertical && 'gds-sep--v', className),
    role: isVertical ? 'separator' : undefined
  })
}

export { Separator }
