import { cx } from '../../../../web/src/utils'
import type { RowId } from '../Table/Table'
import { Icon, renderIcon } from '../../shared/icon'
import type { IconSource } from '../../shared/icon'
import { LinkCtx, renderLink } from '../../shared/link'
import type { GridLinkComponent } from '../../shared/link'
import { createPart, splitParts, warnLooseParts } from '../../shared/parts'
import { React, h } from '../../shared/react'
import type { ActionTone } from '../../shared/types'
import type { MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

export interface ListItem {
  description?: ReactNode
  href?: string
  /** Trailing `chevron_right` icon, after `trailing`. For rows that open something. */
  chevron?: boolean
  /** Leading icon in muted ink. `leading` wins when both are set. */
  icon?: IconSource
  id?: RowId
  leading?: ReactNode
  /** Title and description in subtle ink, for an unavailable or inactive row. */
  muted?: boolean
  /** `danger` colours the title, icon and chevron, for rows that destroy data. */
  tone?: ActionTone
  title: ReactNode
  trailing?: ReactNode
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void
}

export interface ListProps {
  /** `List.Row` elements, rendered after `items`. */
  children?: ReactNode
  className?: string
  /** Rows from data. Use `List.Row` when a row needs parts. */
  items?: ListItem[]
  label?: string
  /** Descriptions wrap onto several lines instead of one line with an ellipsis. */
  wrap?: boolean
}

export interface ListRowProps {
  /** `List.Leading`, `List.Trailing` and `List.Actions`. */
  children?: ReactNode
  className?: string
  chevron?: boolean
  description?: ReactNode
  href?: string
  icon?: IconSource
  muted?: boolean
  tone?: ActionTone
  title: ReactNode
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void
}

export interface ListPartProps {
  children?: ReactNode
}

export interface ListComponent {
  (props: ListProps): ReactElement
  Actions: (props: ListPartProps) => ReactElement
  Leading: (props: ListPartProps) => ReactElement
  Row: (props: ListRowProps) => ReactElement
  Trailing: (props: ListPartProps) => ReactElement
}

interface RowParts {
  actions?: ReactNode
  leading?: ReactNode
  trailing?: ReactNode
}

const ListActions = createPart('ListActions')
const ListLeading = createPart('ListLeading')
const ListTrailing = createPart('ListTrailing')

function renderRow(
  row: ListItem & RowParts & { className?: string },
  link: GridLinkComponent | null,
  key?: RowId
): ReactElement {
  const {
    actions,
    chevron,
    className,
    description,
    href,
    icon,
    leading,
    muted,
    title,
    tone,
    trailing,
    onClick
  } = row
  const lead = leading || renderIcon(icon)
  const inner = [
    lead && h('span', {
      key: 'l',
      className: cx('gds-li-lead', !leading && 'gds-li-lead--icon')
    },
      lead
    ),
    h('span', {
      key: 't',
      className: 'gds-li-text'
    },
      h('span', { className: 'gds-li-title' }, title),
      description && h('span', { className: 'gds-li-desc' }, description)
    ),
    trailing && h('span', {
      key: 'r',
      className: 'gds-li-trail'
    },
      trailing
    ),
    chevron && h('span', {
      key: 'c',
      className: 'gds-li-trail gds-li-chevron'
    },
      h(Icon, { name: 'chevron_right' })
    )
  ]
  const isAction = Boolean(onClick || href)
  const liClass = cx(
    tone === 'danger' && 'gds-li--danger',
    muted && 'gds-li--muted',
    actions && 'gds-li--actions',
    className
  )
  const rowClass = cx('gds-li', isAction && 'gds-li--action')
  function renderBody(): ReactElement {
    if (!isAction) {
      return h('div', { className: rowClass }, inner)
    }

    if (href) {
      return renderLink(link, { className: rowClass, href, onClick }, inner)
    }

    return h('button', { className: rowClass, type: 'button', onClick }, inner)
  }

  return h('li', {
    key,
    className: liClass || undefined
  },
    renderBody(),
    actions && h('div', { className: 'gds-li-actions' }, actions)
  )
}

function ListRow(props: ListRowProps): ReactElement {
  const {
    children,
    ...rest
  } = props
  const link = React.useContext(LinkCtx)

  warnLooseParts(
    'List.Row',
    children,
    [ListActions, ListLeading, ListTrailing],
    [ListActions, ListLeading, ListTrailing]
  )

  const leading = splitParts(children, ListLeading).parts[0]
  const trailing = splitParts(children, ListTrailing).parts[0]
  const actions = splitParts(children, ListActions).parts[0]

  return renderRow({
    ...rest,
    actions: actions?.props.children,
    leading: leading?.props.children,
    trailing: trailing?.props.children
  }, link)
}

function List(props: ListProps): ReactElement {
  const {
    children,
    className,
    items: itemsProp,
    label,
    wrap
  } = props
  const items = itemsProp || []
  const link = React.useContext(LinkCtx)
  const { parts } = splitParts(children, ListRow)

  warnLooseParts('List', children, [ListRow])

  return h('ul', {
    'aria-label': label,
    className: cx('gds-listview', wrap && 'gds-listview--wrap', className)
  },
    items.map((item, index) => renderRow(item, link, item.id ?? index)),
    parts
  )
}

const ListExport: ListComponent = Object.assign(List, {
  Actions: ListActions,
  Leading: ListLeading,
  Row: ListRow,
  Trailing: ListTrailing
})

export { ListExport as List, ListActions, ListLeading, ListRow, ListTrailing }
