import { cx } from '../../../../core/src/utils'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface CardProps {
  actions?: ReactNode
  children?: ReactNode
  className?: string
  description?: ReactNode
  footer?: ReactNode
  /** Heading level of the title, 2 to 6. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  title?: ReactNode
}

function Card(props: CardProps): ReactElement {
  const {
    actions,
    children,
    className,
    description,
    footer,
    headingLevel,
    title
  } = props

  return h('section', { className: cx('gds-card', className) },
    (title || actions) && h('header', { className: 'gds-card-head' },
      h('div', null,
        title && h('h' + (headingLevel || 3), { className: 'gds-card-title' }, title),
        description && h('p', { className: 'gds-card-desc' }, description)
      ),
      actions
    ),
    h('div', { className: 'gds-card-body' }, children),
    footer && h('footer', { className: 'gds-card-foot' }, footer)
  )
}

export { Card }
