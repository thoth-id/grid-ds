import { flowEdgeClass, flowPath, flowTrace } from '../../../../core/src/flow'
import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useEffect, useId, useRef, useState } from '../../shared/react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

export type FlowTone =
  | 'danger'
  | 'ink'
  | 'muted'
  | 'quiet'
  | 'success'
  | 'warning'

export type FlowEdgeStyle =
  | 'dashdot'
  | 'dashed'
  | 'dotted'
  | 'solid'

export interface FlowColumn {
  align?: 'center' | 'start'
  icon?: IconName
  id: string
  label: string
}

export interface FlowNode {
  column: string
  icon?: IconName
  id: string
  subtitle?: string
  title: string
  tone?: FlowTone
}

export interface FlowEdge {
  animated?: boolean
  from: string
  style?: FlowEdgeStyle
  to: string
  tone?: FlowTone
}

export interface FlowLegendItem {
  label: string
  style?: FlowEdgeStyle
  tone?: FlowTone
}

export interface FlowGraphProps {
  actions?: ReactNode
  className?: string
  columns: FlowColumn[]
  defaultSelected?: string | null
  description?: ReactNode
  edges: FlowEdge[]
  label?: string
  legend?: FlowLegendItem[]
  nodes: FlowNode[]
  selected?: string | null
  title?: ReactNode
  onSelect?: (id: string | null) => void
}

interface FlowPosition {
  x1: number
  x2: number
  y: number
}

interface FlowGeometry {
  height: number
  positions: Record<string, FlowPosition>
  width: number
}

interface FlowPath {
  edges: Record<number, boolean>
  nodes: Record<string, boolean>
}

function roundFlowValue(value: number): number {
  return Math.round(value * 10) / 10
}

function getFlowTabId(
  current: string | null,
  selected: string | null,
  byId: Record<string, FlowNode>,
  nodes: FlowNode[]
): string | undefined {
  const hasCurrentNode = current !== null && Boolean(byId[current])
  const hasSelectedNode = selected !== null && Boolean(byId[selected])

  if (hasCurrentNode) {
    return current
  }

  if (hasSelectedNode) {
    return selected
  }

  return nodes[0]?.id
}

function FlowGraph(props: FlowGraphProps): ReactElement {
  const {
    actions,
    className,
    columns: columnsProp,
    defaultSelected,
    description,
    edges: edgesProp,
    label,
    legend,
    nodes: nodesProp,
    selected: selectedProp,
    title,
    onSelect
  } = props
  const columns = columnsProp || []
  const edges = edgesProp || []
  const nodes = nodesProp || []
  const t = useT()
  const [selectedValue, setSelected] = useControlled<string | null | undefined>(
    selectedProp,
    defaultSelected
  )
  const autoId = useId()
  const [current, setCurrent] = useState<string | null>(null)
  const [geometry, setGeometry] = useState<FlowGeometry | null>(null)
  const [message, setMessage] = useState('')
  const innerRef = useRef<HTMLDivElement>(null)
  const elementsRef = useRef<Record<string, HTMLElement | null>>({})
  const lastKeyRef = useRef('')
  const previousSelectedRef = useRef<string | null>(null)
  const selected = selectedValue ?? null
  const byId: Record<string, FlowNode> = {}

  for (const node of nodes) {
    byId[node.id] = node
  }

  const columnNodes = columns.map((column) => nodes.filter((node) => node.column === column.id))
  const nodeKey = nodes.map((node) => node.id).join('|')

  function select(id: string | null): void {
    setSelected(id)
    onSelect?.(id)
  }

  function measure(): void {
    const root = innerRef.current

    if (!root) {
      return
    }

    const rootBox = root.getBoundingClientRect()
    const positions: Record<string, FlowPosition> = {}

    for (const id of Object.keys(elementsRef.current)) {
      const element = elementsRef.current[id]

      if (!element) {
        continue
      }

      const box = element.getBoundingClientRect()

      positions[id] = {
        x1: roundFlowValue(box.left - rootBox.left),
        x2: roundFlowValue(box.right - rootBox.left),
        y: roundFlowValue((box.top + box.bottom) / 2 - rootBox.top)
      }
    }

    const next: FlowGeometry = {
      height: root.offsetHeight,
      positions,
      width: root.offsetWidth
    }
    const key = JSON.stringify(next)

    if (key === lastKeyRef.current) {
      return
    }

    lastKeyRef.current = key
    setGeometry(next)
  }

  useIsoLayoutEffect(measure)

  useEffect(() => {
    const root = innerRef.current

    if (typeof ResizeObserver === 'undefined' || !root) {
      return
    }

    const observer = new ResizeObserver(measure)
    const fonts = document.fonts

    observer.observe(root)

    for (const id of Object.keys(elementsRef.current)) {
      const element = elementsRef.current[id]

      if (element) {
        observer.observe(element)
      }
    }

    if (fonts?.ready) {
      fonts.ready.then(measure)
    }

    return () => {
      observer.disconnect()
    }
  }, [nodeKey])

  let path: FlowPath | null = null

  const hasSelectedNode = selected !== null && Boolean(byId[selected])

  if (hasSelectedNode) {
    const up = flowTrace(edges, selected, 'up')
    const down = flowTrace(edges, selected, 'down')

    path = {
      edges: {
        ...up.edges,
        ...down.edges
      },
      nodes: {
        ...up.nodes,
        ...down.nodes
      }
    }
  }

  useEffect(() => {
    if (selected === previousSelectedRef.current) {
      return
    }

    previousSelectedRef.current = selected

    const node = selected === null ? null : byId[selected]

    if (!node) {
      setMessage(t('flow.cleared'))

      return
    }

    const column = columns.find((item) => item.id === node.column)
    const feederTitles: string[] = []
    const consumerTitles: string[] = []
    const selectedKey = column ? 'flow.selectedIn' : 'flow.selected'

    for (const edge of edges) {
      const isFeeder = edge.to === node.id && Boolean(byId[edge.from])
      const isConsumer = edge.from === node.id && Boolean(byId[edge.to])

      if (isFeeder) {
        feederTitles.push(byId[edge.from].title)
      }

      if (isConsumer) {
        consumerTitles.push(byId[edge.to].title)
      }
    }

    const selectedText = t(selectedKey, {
      column: column?.label,
      title: node.title
    })
    let feederText = t('flow.noInputs')
    let consumerText = t('flow.noOutputs')

    if (feederTitles.length) {
      feederText = t('flow.fedBy', { list: feederTitles.join(', ') })
    }

    if (consumerTitles.length) {
      consumerText = t('flow.feeds', { list: consumerTitles.join(', ') })
    }

    setMessage(selectedText + ' ' + feederText + ' ' + consumerText)
  }, [selected])

  const tabId = getFlowTabId(current, selected, byId, nodes)
  const minWidth = columns.length * 160 + Math.max(0, columns.length - 1) * 40

  function focusNode(id: string): void {
    elementsRef.current[id]?.focus()
  }

  function getNodeY(id: string): number {
    return geometry?.positions[id]?.y ?? 0
  }

  function isColumnOutOfRange(index: number): boolean {
    return index < 0 || index >= columns.length
  }

  function getNextNode(
    event: ReactKeyboardEvent<HTMLDivElement>,
    node: FlowNode,
    id: string
  ): FlowNode | undefined {
    const columnIndex = columns.map((column) => column.id).indexOf(node.column)
    const isVertical = event.key === 'ArrowUp' || event.key === 'ArrowDown'
    const isHorizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight'
    const isEdge = event.key === 'Home' || event.key === 'End'

    if (isVertical) {
      const list = columnNodes[columnIndex]
      const step = event.key === 'ArrowDown' ? 1 : -1
      const index = list.indexOf(node) + step
      const cappedIndex = Math.min(list.length - 1, index)
      const clampedIndex = Math.max(0, cappedIndex)

      return list[clampedIndex]
    }

    if (isHorizontal) {
      const step = event.key === 'ArrowRight' ? 1 : -1
      let targetColumn = columnIndex + step

      while (!isColumnOutOfRange(targetColumn) && !columnNodes[targetColumn].length) {
        targetColumn += step
      }

      if (isColumnOutOfRange(targetColumn)) {
        event.preventDefault()

        return undefined
      }

      const linked: Record<string, boolean> = {}

      for (const edge of edges) {
        if (edge.from === id) {
          linked[edge.to] = true
        }

        if (edge.to === id) {
          linked[edge.from] = true
        }
      }

      const near = columnNodes[targetColumn].filter((item) => linked[item.id])
      const pool = near.length ? near : columnNodes[targetColumn]
      const nodeY = getNodeY(id)
      const sorted = pool
        .slice()
        .sort((first, second) => {
          return Math.abs(getNodeY(first.id) - nodeY) - Math.abs(getNodeY(second.id) - nodeY)
        })

      return sorted[0]
    }

    if (isEdge) {
      const list = columnNodes[columnIndex]

      return event.key === 'Home' ? list[0] : list[list.length - 1]
    }

    return undefined
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      if (selected !== null) {
        event.preventDefault()
        select(null)
      }

      return
    }

    const target = event.target instanceof Element ? event.target.closest('[data-flow-node]') : null

    if (!target) {
      return
    }

    const id = target.getAttribute('data-flow-node') || ''
    const node = byId[id]

    if (!node) {
      return
    }

    const next = getNextNode(event, node, id)

    if (!next) {
      return
    }

    event.preventDefault()
    focusNode(next.id)
  }

  function onRootClick(event: ReactMouseEvent<HTMLDivElement>): void {
    const isOnNode = event.target instanceof Element && event.target.closest('[data-flow-node]')

    const shouldClear = selected !== null && !isOnNode

    if (shouldClear) {
      select(null)
    }
  }

  function renderEdge(
    currentGeometry: FlowGeometry,
    edge: FlowEdge,
    index: number
  ): ReactElement | null {
    const from = currentGeometry.positions[edge.from]
    const to = currentGeometry.positions[edge.to]

    if (!from || !to) {
      return null
    }

    const pathData = flowPath(from.x2, from.y, to.x1, to.y)
    const isSolid = (edge.style || 'solid') === 'solid'
    const edgeClass = flowEdgeClass(edge.style, edge.tone)
    const isDimmed = Boolean(path && !path.edges[index])

    return h('g', {
      key: index,
      className: cx('gds-flow-edgeg', isDimmed && 'is-dim')
    },
      h('path', {
        className: edgeClass,
        d: pathData
      }),
      edge.animated && isSolid && h('path', {
        className: 'gds-flow-flow gds-flow-tone--' + (edge.tone || 'ink'),
        d: pathData
      })
    )
  }

  function renderGraph(currentGeometry: FlowGeometry): ReactElement {
    return h('svg', {
      'aria-hidden': true,
      className: 'gds-flow-svg',
      focusable: 'false',
      height: currentGeometry.height,
      viewBox: '0 0 ' + currentGeometry.width + ' ' + currentGeometry.height,
      width: currentGeometry.width
    },
      edges.map((edge, index) => renderEdge(currentGeometry, edge, index))
    )
  }

  function renderNode(node: FlowNode): ReactElement {
    const isSelected = selected === node.id
    const isDimmed = Boolean(path && !path.nodes[node.id])

    function setRef(element: HTMLButtonElement | null): void {
      elementsRef.current[node.id] = element
    }

    function onFocus(): void {
      setCurrent(node.id)
    }

    function onClick(): void {
      select(isSelected ? null : node.id)
    }

    return h('button', {
      key: node.id,
      ref: setRef,
      'aria-pressed': isSelected,
      className: cx(
        'gds-flow-node',
        'gds-flow-tone--' + (node.tone || 'ink'),
        isSelected && 'is-on',
        isDimmed && 'is-dim'
      ),
      'data-flow-node': node.id,
      tabIndex: node.id === tabId ? 0 : -1,
      type: 'button',
      onClick,
      onFocus
    },
      node.icon && h(Icon, {
        className: 'gds-flow-nodeicon',
        name: node.icon
      }),
      h('span', { className: 'gds-flow-nodetext' },
        h('span', { className: 'gds-flow-nodetitle' }, node.title),
        node.subtitle && h('span', { className: 'gds-flow-nodesub' }, node.subtitle)
      )
    )
  }

  function renderColumn(column: FlowColumn, index: number): ReactElement {
    return h('div', {
      key: column.id,
      'aria-label': column.label,
      className: 'gds-flow-col',
      role: 'group'
    },
      h('div', { className: 'gds-flow-colhead' },
        column.icon && h(Icon, { name: column.icon }),
        h('span', null, column.label)
      ),
      h('div', { className: cx('gds-flow-colbody', column.align === 'start' && 'is-start') },
        columnNodes[index].map(renderNode)
      )
    )
  }

  function renderLegendItem(item: FlowLegendItem, index: number): ReactElement {
    return h('li', {
      key: index,
      className: 'gds-flow-legenditem'
    },
      h('svg', {
        'aria-hidden': true,
        focusable: 'false',
        height: 8,
        viewBox: '0 0 28 8',
        width: 28
      },
        h('path', {
          className: flowEdgeClass(item.style, item.tone),
          d: 'M0,4H28'
        })
      ),
      h('span', null, item.label)
    )
  }

  const head = (title || description || actions) && h('header', { className: 'gds-flow-head' },
    h('div', { className: 'gds-flow-headtext' },
      title && h('h3', {
        className: 'gds-card-title',
        id: autoId + '-t'
      },
        title
      ),
      description && h('p', { className: 'gds-card-desc' }, description)
    ),
    actions
  )

  const fallbackLabel = label || t('flow.label')

  return h('section', {
    'aria-label': title ? undefined : fallbackLabel,
    'aria-labelledby': title ? autoId + '-t' : undefined,
    className: cx('gds-flow', className)
  },
    head,
    h('div', { className: 'gds-flow-scroll gds-scroll' },
      h('div', {
        ref: innerRef,
        className: 'gds-flow-inner',
        style: { minWidth },
        onClick: onRootClick,
        onKeyDown
      },
        geometry && renderGraph(geometry),
        h('div', { className: 'gds-flow-cols' }, columns.map(renderColumn))
      )
    ),
    legend && legend.length > 0 && h('ul', { className: 'gds-flow-legend' },
      legend.map(renderLegendItem)
    ),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr',
      role: 'status'
    },
      message
    )
  )
}

export { FlowGraph }
