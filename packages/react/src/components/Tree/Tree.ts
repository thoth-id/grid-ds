import { treeFlat } from '../../../../core/src/lists'
import { cx, norm } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { h, useRef, useState } from '../../shared/react'
import type { IconName } from '../../../../core/src/icons'
import type { RowId } from '../Table/Table'
import type { TreeRow } from '../../../../core/src/lists'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface TreeNode {
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[]
  disabled?: boolean
  icon?: IconName
  id: RowId
  label: string
}

export interface TreeProps {
  className?: string
  defaultExpanded?: RowId[]
  defaultSelected?: RowId | null
  expanded?: RowId[]
  fileIcon?: IconName
  folderIcon?: IconName
  items: TreeNode[]
  label?: string
  openIcon?: IconName
  renderLabel?: (node: TreeNode) => ReactNode
  selected?: RowId | null
  onExpandedChange?: (expanded: RowId[]) => void
  onSelect?: (id: RowId, node: TreeNode) => void
}

interface TreeAhead {
  at: number
  text: string
}

type TreeElementMap = Record<string, HTMLElement>

type TreeTabbable = RowId | null | undefined

type TreeVars = CSSProperties & Record<`--${string}`, string | number>

const TREE_AHEAD_MS = 600

function getTreeOpenIcon(
  openIcon: IconName | undefined,
  folderIcon: IconName | undefined
): IconName {
  if (openIcon) {
    return openIcon
  }

  if (folderIcon) {
    return folderIcon
  }

  return 'folder_open'
}

function Tree(props: TreeProps): ReactElement {
  const {
    className,
    defaultExpanded: defaultExpandedProp,
    defaultSelected,
    expanded: expandedProp,
    fileIcon: fileIconProp,
    folderIcon,
    items: itemsProp,
    label,
    openIcon,
    renderLabel,
    selected: selectedProp,
    onExpandedChange,
    onSelect
  } = props
  const defaultExpanded = defaultExpandedProp || []
  const fileIcon = fileIconProp || 'description'
  const items = itemsProp || []
  const [expanded, setExpanded] = useControlled<RowId[]>(expandedProp, defaultExpanded)
  const [selected, setSelected] = useControlled<RowId | null>(selectedProp, defaultSelected ?? null)
  const [focusId, setFocusId] = useState<RowId | null>(null)
  const itemRefs = useRef<TreeElementMap>({})
  const aheadRef = useRef<TreeAhead>({
    at: 0,
    text: ''
  })
  const rows = treeFlat<TreeNode>(items, expanded, 0, null, [])
  const closedIcon = folderIcon || 'folder'
  const openedIcon = getTreeOpenIcon(openIcon, folderIcon)

  function hasRow(id: RowId | null): boolean {
    return id !== null && rows.some((row) => row.node.id === id)
  }

  function getTabbable(): TreeTabbable {
    if (hasRow(focusId)) {
      return focusId
    }

    if (hasRow(selected)) {
      return selected
    }

    return rows[0]?.node.id
  }

  const tabbable = getTabbable()

  function getRowIcon(row: TreeRow<TreeNode>): IconName {
    if (row.node.icon) {
      return row.node.icon
    }

    if (!row.folder) {
      return fileIcon
    }

    return row.open ? openedIcon : closedIcon
  }

  function setOpen(id: RowId, shouldOpen: boolean): void {
    const isOpen = expanded.indexOf(id) >= 0

    if (isOpen === shouldOpen) {
      return
    }

    let next = expanded.filter((item) => item !== id)

    if (shouldOpen) {
      next = expanded.concat(id)
    }

    setExpanded(next)
    onExpandedChange?.(next)
  }

  function pick(row: TreeRow<TreeNode>): void {
    if (row.node.disabled) {
      return
    }

    setSelected(row.node.id)
    onSelect?.(row.node.id, row.node)
  }

  function activate(row: TreeRow<TreeNode>): void {
    pick(row)

    if (row.folder && !row.node.disabled) {
      setOpen(row.node.id, !row.open)
    }
  }

  function focusRow(row: TreeRow<TreeNode> | undefined): void {
    if (!row) {
      return
    }

    setFocusId(row.node.id)
    itemRefs.current[row.node.id]?.focus()
  }

  function expandSiblings(row: TreeRow<TreeNode>): void {
    const next = expanded.slice()

    for (const item of rows) {
      const isSibling = item.folder && item.level === row.level && item.parentId === row.parentId

      if (isSibling && next.indexOf(item.node.id) < 0) {
        next.push(item.node.id)
      }
    }

    setExpanded(next)
    onExpandedChange?.(next)
  }

  function focusTypeAhead(key: string, index: number): void {
    const now = Date.now()
    const ahead = aheadRef.current

    ahead.text = now - ahead.at > TREE_AHEAD_MS ? key : ahead.text + key
    ahead.at = now

    const query = norm(ahead.text)
    const start = ahead.text.length === 1 ? index + 1 : index
    let hit: TreeRow<TreeNode> | undefined

    for (let offset = 0; offset < rows.length && !hit; offset++) {
      const candidate = rows[(start + offset) % rows.length]

      if (norm(candidate.node.label).indexOf(query) === 0) {
        hit = candidate
      }
    }

    focusRow(hit)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    let target: Element | null = null

    if (event.target instanceof Element) {
      target = event.target.closest('[role="treeitem"]')
    }

    if (!target) {
      return
    }

    const index = Number(target.getAttribute('data-i') || 0)
    const row = rows[index]
    const key = event.key

    if (!row) {
      return
    }

    switch (key) {
      case 'ArrowDown':
        focusRow(rows[Math.min(rows.length - 1, index + 1)])
        break

      case 'ArrowUp':
        focusRow(rows[Math.max(0, index - 1)])
        break

      case 'Home':
        focusRow(rows[0])
        break

      case 'End':
        focusRow(rows[rows.length - 1])
        break

      case 'ArrowRight':
        if (!row.folder) {
          return
        }

        if (!row.open) {
          setOpen(row.node.id, true)
        } else if (rows[index + 1]?.parentId === row.node.id) {
          focusRow(rows[index + 1])
        }

        break

      case 'ArrowLeft':
        if (row.folder && row.open) {
          setOpen(row.node.id, false)
        } else if (row.level > 0) {
          focusRow(rows.find((item) => item.node.id === row.parentId))
        }

        break

      case 'Enter':
      case ' ':
        activate(row)
        break

      case '*':
        expandSiblings(row)
        break

      default: {
        const hasModifier = event.ctrlKey || event.metaKey || event.altKey

        if (key.length !== 1 || hasModifier) {
          return
        }

        focusTypeAhead(key, index)
        break
      }
    }

    event.preventDefault()
  }

  function renderRow(row: TreeRow<TreeNode>, index: number): ReactElement {
    const {
      node
    } = row
    const isSelected = node.id === selected

    function setRef(element: HTMLDivElement | null): void {
      if (element) {
        itemRefs.current[node.id] = element
      } else {
        delete itemRefs.current[node.id]
      }
    }

    function onFocus(event: ReactFocusEvent<HTMLDivElement>): void {
      if (event.target === event.currentTarget) {
        setFocusId(node.id)
      }
    }

    function onClick(): void {
      activate(row)
    }

    function onCaretClick(event: ReactMouseEvent<HTMLSpanElement>): void {
      event.stopPropagation()
      setFocusId(node.id)
      itemRefs.current[node.id]?.focus()
      setOpen(node.id, !row.open)
    }

    const style: TreeVars = { '--gds-lvl': row.level }
    let caret = h('span', { className: 'gds-tree-caret' })

    if (row.folder) {
      caret = h('span', {
        className: 'gds-tree-caret',
        onClick: onCaretClick
      },
        h(Icon, {
          name: row.open ? 'arrow_drop_down' : 'arrow_right',
          size: 20
        })
      )
    }

    return h('div', {
      key: node.id,
      ref: setRef,
      'aria-disabled': node.disabled || undefined,
      'aria-expanded': row.folder ? row.open : undefined,
      'aria-level': row.level + 1,
      'aria-posinset': row.pos,
      'aria-selected': isSelected,
      'aria-setsize': row.size,
      className: cx('gds-tree-item', isSelected && 'is-selected'),
      'data-i': index,
      role: 'treeitem',
      style,
      tabIndex: node.id === tabbable ? 0 : -1,
      onClick,
      onFocus
    },
      caret,
      h(Icon, {
        className: 'gds-tree-icon',
        name: getRowIcon(row)
      }),
      h('span', { className: 'gds-tree-label' }, renderLabel ? renderLabel(node) : node.label)
    )
  }

  return h('div', {
    'aria-label': label,
    className: cx('gds-tree', className),
    role: 'tree',
    onKeyDown
  },
    rows.map(renderRow)
  )
}

export { Tree }
