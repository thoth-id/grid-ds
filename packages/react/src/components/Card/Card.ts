import { cx } from '../../../../core/src/utils'
import { splitParts } from '../../shared/parts'
import { React, h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface CardProps {
  /** `Card.Header`, `Card.Content` and `Card.Footer`, rendered in the order written. */
  children?: ReactNode
  className?: string
  /** Heading level of `Card.Title`, 2 to 6. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export interface CardPartProps {
  children?: ReactNode
  className?: string
}

export interface CardHeaderProps {
  /** `Card.Title` and `Card.Description`, plus `Card.Actions` at the end of the row. */
  children?: ReactNode
  className?: string
}

export interface CardActionsProps {
  children?: ReactNode
}

export interface CardComponent {
  (props: CardProps): ReactElement
  Actions: (props: CardActionsProps) => ReactElement
  Content: (props: CardPartProps) => ReactElement
  Description: (props: CardPartProps) => ReactElement
  Footer: (props: CardPartProps) => ReactElement
  Header: (props: CardHeaderProps) => ReactElement
  Title: (props: CardPartProps) => ReactElement
}

const CardLevelContext = React.createContext(3)

function CardActions(props: CardActionsProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function CardHeader(props: CardHeaderProps): ReactElement {
  const {
    children,
    className
  } = props
  const { parts, rest } = splitParts(children, CardActions)

  return h('header', { className: cx('gds-card-head', className) },
    h('div', null, rest),
    parts
  )
}

function CardTitle(props: CardPartProps): ReactElement {
  const {
    children,
    className
  } = props
  const level = React.useContext(CardLevelContext)

  return h('h' + level, { className: cx('gds-card-title', className) }, children)
}

function CardDescription(props: CardPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('p', { className: cx('gds-card-desc', className) }, children)
}

function CardContent(props: CardPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('div', { className: cx('gds-card-body', className) }, children)
}

function CardFooter(props: CardPartProps): ReactElement {
  const {
    children,
    className
  } = props

  return h('footer', { className: cx('gds-card-foot', className) }, children)
}

function Card(props: CardProps): ReactElement {
  const {
    children,
    className,
    headingLevel
  } = props

  return h('section', { className: cx('gds-card', className) },
    h(CardLevelContext.Provider, { value: headingLevel || 3 }, children)
  )
}

const CardExport: CardComponent = Object.assign(Card, {
  Actions: CardActions,
  Content: CardContent,
  Description: CardDescription,
  Footer: CardFooter,
  Header: CardHeader,
  Title: CardTitle
})

export {
  CardExport as Card,
  CardActions,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
}
