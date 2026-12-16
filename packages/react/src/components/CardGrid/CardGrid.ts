import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { CSSProperties, ReactElement, ReactNode } from 'react'

export interface CardGridProps {
  children?: ReactNode
  className?: string
  minWidth?: number
}

function CardGrid(props: CardGridProps): ReactElement {
  const {
    children,
    className,
    minWidth
  } = props
  const style: (CSSProperties & { '--gds-min': string }) | undefined = minWidth
    ? { '--gds-min': minWidth + 'px' }
    : undefined

  return h('div', {
    className: cx('gds-cardgrid', className),
    style
  },
    children
  )
}

export { CardGrid }
