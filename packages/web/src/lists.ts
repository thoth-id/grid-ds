export interface KanbanDrag {
  col: number
  fromCol: number
  fromIdx: number
  id: string | number
  over: number
}

export interface TreeNodeLike<N> {
  children?: N[]
  id: string | number
}

export interface TreeRow<N extends TreeNodeLike<N>> {
  folder: boolean
  level: number
  node: N
  open: boolean
  parentId: string | number | null | undefined
  pos: number
  size: number
}

export interface KanbanSlot {
  col: number
  idx: number
}

/**
 * The card an arrow key, Home or End moves focus to from a card, or null when it stays.
 * Up and Down do not wrap. Left and Right go to the nearest column with cards, at the same index
 * or the last one if it is shorter. `lengths` has the size of each column.
 */
export function kanbanNeighbor(key: string, lengths: number[], from: KanbanSlot): KanbanSlot | null {
  const { col, idx } = from

  if (key === 'ArrowUp') {
    return idx > 0 ? { col, idx: idx - 1 } : null
  }

  if (key === 'ArrowDown') {
    return idx < lengths[col] - 1 ? { col, idx: idx + 1 } : null
  }

  if (key === 'Home') {
    return { col, idx: 0 }
  }

  if (key === 'End') {
    return { col, idx: lengths[col] - 1 }
  }

  let step = 0

  if (key === 'ArrowLeft') {
    step = -1
  } else if (key === 'ArrowRight') {
    step = 1
  }

  for (let next = col + step; step && next >= 0 && next < lengths.length; next += step) {
    if (lengths[next] > 0) {
      return { col: next, idx: Math.min(idx, lengths[next] - 1) }
    }
  }

  return null
}

export function kanbanView<I extends { id: string | number }>(
  columns: { items: I[] }[],
  drag?: KanbanDrag | null
): I[][] {
  if (!drag) {
    return columns.map((column) => column.items)
  }

  const item = columns[drag.fromCol].items[drag.fromIdx]

  return columns.map((column, index) => {
    const items = column.items.filter((other) => other.id !== drag.id)

    if (index === drag.col) {
      items.splice(drag.over, 0, item)
    }

    return items
  })
}

export function pageList(page: number, count: number): (number | string)[] {
  const pages: (number | string)[] = []

  if (count <= 7) {
    for (let i = 1; i <= count; i++) {
      pages.push(i)
    }

    return pages
  }

  let start = page - 1
  let end = page + 1

  if (page >= count - 2) {
    start = count - 4
    end = count - 1
  }

  if (page <= 3) {
    start = 2
    end = 5
  }

  pages.push(1)

  if (start > 2) {
    pages.push('gap-s')
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (end < count - 1) {
    pages.push('gap-e')
  }

  pages.push(count)

  return pages
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  const copy = items.slice()
  const moved = copy.splice(from, 1)[0]

  copy.splice(to, 0, moved)

  return copy
}

export function treeFlat<N extends TreeNodeLike<N>>(
  nodes: N[],
  openIds: (string | number)[],
  level: number,
  parentId: string | number | null | undefined,
  rows: TreeRow<N>[]
): TreeRow<N>[] {
  for (const [index, node] of nodes.entries()) {
    const isFolder = Array.isArray(node.children)
    const isOpen = isFolder && openIds.indexOf(node.id) >= 0

    rows.push({
      folder: isFolder,
      level,
      node,
      open: isOpen,
      parentId,
      pos: index + 1,
      size: nodes.length
    })

    if (isOpen && node.children) {
      treeFlat(node.children, openIds, level + 1, node.id, rows)
    }
  }

  return rows
}
