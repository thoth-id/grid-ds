import { dragHold } from '../../../../web/src/hold'
import { kanbanNeighbor, kanbanView } from '../../../../web/src/lists'
import type { KanbanDrag, KanbanSlot } from '../../../../web/src/lists'
import { clamp, cx } from '../../../../web/src/utils'
import { Badge } from '../Badge/Badge'
import type { RowId } from '../Table/Table'
import { getFlipPoint, playFlip } from '../../shared/flip'
import { useHoldGuard } from '../../shared/hold'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useId, useRef, useState } from '../../shared/react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface KanbanItem {
  id: RowId
}

export interface KanbanColumn<Item extends KanbanItem> {
  id: RowId
  items: Item[]
  limit?: number
  title: string
}

export interface KanbanPosition {
  column: RowId
  index: number
}

export interface KanbanMove {
  from: KanbanPosition
  itemId: RowId
  to: KanbanPosition
}

export interface KanbanProps<Item extends KanbanItem> {
  cardLabel?: (item: Item) => string
  className?: string
  columns?: KanbanColumn<Item>[]
  defaultColumns?: KanbanColumn<Item>[]
  disabled?: boolean
  footer?: (column: KanbanColumn<Item>) => ReactNode
  handle?: boolean
  renderCard?: (item: Item) => ReactNode
  onColumnsChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void
}

interface KanbanPoint {
  x: number
  y: number
}

interface KanbanPointer extends KanbanDrag {
  height: number
  isKeyboard?: false
  offsetX: number
  offsetY: number
  width: number
  x: number
  y: number
}

interface KanbanKeyboard extends KanbanDrag {
  isKeyboard: true
}

interface KanbanLocation {
  column: number
  over: number
}

type KanbanState = KanbanPointer | KanbanKeyboard

type KanbanColumns<Item extends KanbanItem> = KanbanColumn<Item>[]

type KanbanElementMap = Record<string, HTMLElement>

type KanbanPointMap = Record<string, KanbanPoint>

const KANBAN_ZONE = 48
const KANBAN_ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']
const KANBAN_CONTROLS = 'a[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable], [tabindex]'

function getKanbanRamp(depth: number): number {
  return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE))
}

interface KanbanLabelSource {
  id: RowId
  label?: unknown
  title?: unknown
}

function getKanbanLabel(item: KanbanItem): string {
  const source: KanbanLabelSource = item

  return String(source.title || source.label || source.id)
}

function getKanbanDistance(x: number, box: DOMRect): number {
  if (x < box.left) {
    return box.left - x
  }

  if (x > box.right) {
    return x - box.right
  }

  return 0
}

/** The card that holds the Tab stop: the active one, else the one nearest to where it was. */
function getKanbanStop<Item extends KanbanItem>(
  columns: KanbanColumns<Item>,
  activeId: RowId | null,
  last: KanbanSlot
): KanbanSlot | null {
  for (let col = 0; col < columns.length; col++) {
    const idx = columns[col].items.findIndex((item) => item.id === activeId)

    if (idx >= 0) {
      return { col, idx }
    }
  }

  const lastCol = Math.min(last.col, columns.length - 1)
  let nearest = -1

  for (let col = 0; col < columns.length; col++) {
    const isCloser = nearest < 0 || Math.abs(col - lastCol) < Math.abs(nearest - lastCol)

    if (columns[col].items.length && isCloser) {
      nearest = col
    }
  }

  if (nearest < 0) {
    return null
  }

  return {
    col: nearest,
    idx: Math.min(last.idx, columns[nearest].items.length - 1)
  }
}

function getKanbanFocusTarget(card: HTMLElement): HTMLElement {
  return card.querySelector<HTMLElement>('.gds-sort-handle') || card
}

function getKanbanStep(key: string, backKey: string, forwardKey: string): number {
  if (key === backKey) {
    return -1
  }

  if (key === forwardKey) {
    return 1
  }

  return 0
}

function Kanban<Item extends KanbanItem>(props: KanbanProps<Item>): ReactElement {
  const {
    cardLabel,
    className,
    columns: columnsProp,
    defaultColumns: defaultColumnsProp,
    disabled: isDisabled = false,
    footer,
    handle: handleProp,
    renderCard,
    onColumnsChange
  } = props
  const defaultColumns = defaultColumnsProp || []
  const hasHandle = Boolean(handleProp)
  const t = useT()
  const [columns, setColumns] = useControlled<KanbanColumns<Item>>(columnsProp, defaultColumns)
  const baseId = useId()
  const [drag, setDrag] = useState<KanbanState | null>(null)
  const [message, setMessage] = useState('')
  const [activeId, setActiveId] = useState<RowId | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)
  const columnRefs = useRef<HTMLElement[]>([])
  const listRefs = useRef<HTMLElement[]>([])
  const itemRefs = useRef<KanbanElementMap>({})
  const previousRef = useRef<KanbanPointMap>({})
  const latestRef = useRef<KanbanPointer | null>(null)
  const focusIdRef = useRef<RowId | null>(null)
  const stopRef = useRef<KanbanSlot>({ col: 0, idx: 0 })
  const getName = cardLabel || getKanbanLabel
  const view = kanbanView(columns, drag)
  const stop = getKanbanStop(columns, activeId, stopRef.current)
  let stopId: RowId | null = null

  if (stop) {
    stopRef.current = stop
    stopId = columns[stop.col].items[stop.idx].id
  }

  useHoldGuard(boardRef)

  // FLIP: cards that changed slot start at their old position and slide to the new one.
  useIsoLayoutEffect(() => {
    const board = boardRef.current

    if (!board) {
      return
    }

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next: KanbanPointMap = {}
    const boardBox = board.getBoundingClientRect()
    const scrollY = window.scrollY

    for (const [id, element] of Object.entries(itemRefs.current)) {
      const box = element.getBoundingClientRect()
      const isDragged = Boolean(drag && !drag.isKeyboard && String(drag.id) === id)

      const point = getFlipPoint(element, box)

      next[id] = {
        x: point.x - boardBox.left + board.scrollLeft,
        y: point.y + scrollY
      }

      const previousPoint = previousRef.current[id]

      if (!previousPoint || isReduced || isDragged) {
        continue
      }

      playFlip(element, previousPoint, next[id])
    }

    previousRef.current = next

    if (focusIdRef.current !== null) {
      const card = itemRefs.current[String(focusIdRef.current)]
      let target: HTMLElement | null = null

      if (card) {
        target = getKanbanFocusTarget(card)
      }

      focusIdRef.current = null

      if (target && document.activeElement !== target) {
        target.focus({ preventScroll: true })
      }
    }
  })

  // The board is one Tab stop: controls inside the other cards leave the Tab order until their card is active.
  useIsoLayoutEffect(() => {
    for (const [id, card] of Object.entries(itemRefs.current)) {
      const isStop = isDisabled || id === String(stopId)

      for (const control of Array.from(card.querySelectorAll<HTMLElement>(KANBAN_CONTROLS))) {
        if (control.classList.contains('gds-sort-handle')) {
          continue
        }

        const saved = control.getAttribute('data-gds-tab')

        if (isStop && saved !== null) {
          if (saved) {
            control.setAttribute('tabindex', saved)
          } else {
            control.removeAttribute('tabindex')
          }

          control.removeAttribute('data-gds-tab')
        } else if (!isStop) {
          // A tabindex other than -1 here was written by the card's own render since the last run.
          if (saved === null || control.tabIndex !== -1) {
            control.setAttribute('data-gds-tab', control.getAttribute('tabindex') || '')
          }

          control.tabIndex = -1
        }
      }
    }
  })

  function locate(id: RowId, pointerX: number, pointerY: number): KanbanLocation {
    let column = 0
    let bestDistance = Infinity
    let over = 0

    for (let index = 0; index < columnRefs.current.length; index++) {
      const element = columnRefs.current[index]

      if (!element) {
        continue
      }

      const distance = getKanbanDistance(pointerX, element.getBoundingClientRect())

      if (distance < bestDistance) {
        bestDistance = distance
        column = index
      }
    }

    const list = listRefs.current[column]
    const y = pointerY - list.getBoundingClientRect().top

    for (const child of Array.from(list.children)) {
      if (!(child instanceof HTMLElement)) {
        continue
      }

      if (child.getAttribute('data-id') === String(id)) {
        continue
      }

      if (child.offsetTop + child.offsetHeight / 2 < y) {
        over++
      }
    }

    return {
      column,
      over
    }
  }

  function commit(result: KanbanDrag, item: Item): void {
    const from = {
      column: columns[result.fromCol].id,
      index: result.fromIdx
    }
    const to = {
      column: columns[result.col].id,
      index: result.over
    }

    const isSameColumn = result.fromCol === result.col
    const isSameIndex = result.fromIdx === result.over

    if (isSameColumn && isSameIndex) {
      setMessage(t('sortable.dropped', { name: getName(item) }))

      return
    }

    const items = kanbanView(columns, result)
    const next = columns.map((column, index) => ({
      ...column,
      items: items[index]
    }))

    setColumns(next)
    onColumnsChange?.(next, {
      itemId: item.id,
      from,
      to
    })
    setMessage(t('kanban.moved', {
      column: columns[result.col].title,
      n: items[result.col].length,
      name: getName(item),
      pos: result.over + 1
    }))
  }

  function onCardPointerDown(
    event: ReactPointerEvent<HTMLElement>,
    item: Item,
    columnIndex: number,
    index: number
  ): void {
    if (event.button !== 0 || isDisabled) {
      return
    }

    const isInteractive = event.target instanceof Element
      && event.target.closest('button, a, input, select, textarea, [data-no-drag]')

    if (!hasHandle && isInteractive) {
      return
    }

    const startX = event.clientX
    const startY = event.clientY
    const pointerId = event.pointerId
    const card = itemRefs.current[String(item.id)]
    const cardBox = card.getBoundingClientRect()
    const hold = dragHold(event, card, hasHandle)
    let isStarted = false
    let frame = 0
    let lastPoint: KanbanPoint | null = null

    function update(x: number, y: number): void {
      const dropLocation = locate(item.id, x, y)
      const next: KanbanPointer = {
        col: dropLocation.column,
        fromCol: columnIndex,
        fromIdx: index,
        height: cardBox.height,
        id: item.id,
        offsetX: startX - cardBox.left,
        offsetY: startY - cardBox.top,
        over: dropLocation.over,
        width: cardBox.width,
        x,
        y
      }

      latestRef.current = next
      setDrag(next)
    }

    function tick(): void {
      frame = 0

      const board = boardRef.current

      if (!isStarted || !lastPoint || !board) {
        return
      }

      const boardBox = board.getBoundingClientRect()
      const scrollLeft = board.scrollLeft
      let isMoved = false

      if (lastPoint.y < KANBAN_ZONE) {
        window.scrollBy(0, -getKanbanRamp(KANBAN_ZONE - lastPoint.y))
        isMoved = true
      } else if (lastPoint.y > window.innerHeight - KANBAN_ZONE) {
        window.scrollBy(0, getKanbanRamp(lastPoint.y - window.innerHeight + KANBAN_ZONE))
        isMoved = true
      }

      if (lastPoint.x < boardBox.left + KANBAN_ZONE) {
        board.scrollLeft -= getKanbanRamp(boardBox.left + KANBAN_ZONE - lastPoint.x)
      } else if (lastPoint.x > boardBox.right - KANBAN_ZONE) {
        board.scrollLeft += getKanbanRamp(lastPoint.x - boardBox.right + KANBAN_ZONE)
      }

      if (board.scrollLeft !== scrollLeft) {
        isMoved = true
      }

      if (isMoved) {
        update(lastPoint.x, lastPoint.y)
      }

      frame = requestAnimationFrame(tick)
    }

    function onMove(moveEvent: PointerEvent): void {
      if (moveEvent.pointerId !== pointerId) {
        return
      }

      if (!hold.armed) {
        if (hold.slipped(moveEvent)) {
          stopDrag()
        }

        return
      }

      if (!isStarted) {
        const distance = Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY)

        if (distance < 5) {
          return
        }

        isStarted = true

        // A card that changes column is remounted; capture on the board so touch keeps sending events.
        const board = boardRef.current

        if (board?.setPointerCapture) {
          board.setPointerCapture(pointerId)
        }

        document.body.classList.add('gds-dragging')
        setMessage(t('sortable.picked', { name: getName(item) }))
      }

      moveEvent.preventDefault()
      lastPoint = {
        x: moveEvent.clientX,
        y: moveEvent.clientY
      }
      update(lastPoint.x, lastPoint.y)

      if (!frame) {
        frame = requestAnimationFrame(tick)
      }
    }

    function stopDrag(): void {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      hold.end()

      if (frame) {
        cancelAnimationFrame(frame)
      }
    }

    function onUp(upEvent: PointerEvent): void {
      if (upEvent.pointerId !== pointerId) {
        return
      }

      stopDrag()
      document.body.classList.remove('gds-dragging')

      if (!isStarted) {
        return
      }

      const latest = latestRef.current

      if (latest) {
        let result: KanbanDrag = latest

        if (upEvent.type === 'pointercancel') {
          result = {
            ...latest,
            col: latest.fromCol,
            over: latest.fromIdx
          }
        }

        commit(result, item)
      }

      setDrag(null)
    }

    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  function onCardArrow(event: ReactKeyboardEvent<HTMLElement>, columnIndex: number, index: number): void {
    const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey

    if (isDisabled || hasModifier || event.target !== event.currentTarget || !KANBAN_ARROWS.includes(event.key)) {
      return
    }

    event.preventDefault()

    const next = kanbanNeighbor(event.key, columns.map((column) => column.items.length), {
      col: columnIndex,
      idx: index
    })

    if (!next) {
      return
    }

    const card = itemRefs.current[String(columns[next.col].items[next.idx].id)]

    if (card) {
      getKanbanFocusTarget(card).focus()
    }
  }

  function onCardKeyDown(
    event: ReactKeyboardEvent<HTMLElement>,
    item: Item,
    columnIndex: number,
    index: number
  ): void {
    const current = drag

    const isActivateKey = event.key === ' ' || event.key === 'Enter'
    const isCancelKey = event.key === 'Escape' || event.key === 'Tab'

    if (isActivateKey) {
      if (event.target !== event.currentTarget) {
        return
      }

      event.preventDefault()
      focusIdRef.current = item.id

      if (current?.isKeyboard) {
        commit(current, item)
        setDrag(null)
      } else {
        setDrag({
          col: columnIndex,
          fromCol: columnIndex,
          fromIdx: index,
          id: item.id,
          isKeyboard: true,
          over: index
        })
        setMessage(t('kanban.pickedKeyboard', {
          column: columns[columnIndex].title,
          n: columns[columnIndex].items.length,
          name: getName(item),
          pos: index + 1
        }))
      }

      return
    }

    if (!current?.isKeyboard) {
      if (!current) {
        onCardArrow(event, columnIndex, index)
      }

      return
    }

    if (isCancelKey) {
      if (event.key === 'Escape') {
        event.preventDefault()
        focusIdRef.current = item.id
      }

      setDrag(null)
      setMessage(t('sortable.cancelled'))

      return
    }

    const columnStep = getKanbanStep(event.key, 'ArrowLeft', 'ArrowRight')
    const rowStep = getKanbanStep(event.key, 'ArrowUp', 'ArrowDown')

    if (!columnStep && !rowStep) {
      return
    }

    event.preventDefault()

    const column = Math.max(0, Math.min(columns.length - 1, current.col + columnStep))
    const isSameColumn = column === current.col
    const columnLength = view[column].length
    let size = columnLength
    let target = Math.min(current.over, size)

    if (isSameColumn) {
      size = columnLength - 1
      target = current.over + rowStep
    }

    const over = Math.max(0, Math.min(size, target))

    if (isSameColumn && over === current.over) {
      return
    }

    focusIdRef.current = item.id
    setDrag({
      ...current,
      col: column,
      over
    })
    setMessage(t('kanban.position', {
      column: columns[column].title,
      n: size + 1,
      name: getName(item),
      pos: over + 1
    }))
  }

  function renderContent(item: Item): ReactElement {
    if (renderCard) {
      return h('div', { className: 'gds-kanban-content' }, renderCard(item))
    }

    return h('div', { className: 'gds-kanban-content' }, getName(item))
  }

  function renderCardItem(column: KanbanColumn<Item>, columnIndex: number, item: Item): ReactElement {
    const id = String(item.id)
    const index = column.items.findIndex((candidate) => candidate.id === item.id)
    let activeDrag: KanbanState | null = null

    if (drag && drag.id === item.id) {
      activeDrag = drag
    }

    const fromIndex = activeDrag ? activeDrag.fromIdx : index
    const fromColumn = activeDrag ? activeDrag.fromCol : columnIndex
    let stateClass = ''

    if (activeDrag) {
      stateClass = activeDrag.isKeyboard ? 'is-lifted' : 'is-placeholder'
    }

    function setRef(element: HTMLLIElement | null): void {
      if (element) {
        itemRefs.current[id] = element
      } else {
        delete itemRefs.current[id]
      }
    }

    function onPointerDown(event: ReactPointerEvent<HTMLElement>): void {
      onCardPointerDown(event, item, fromColumn, fromIndex)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
      onCardKeyDown(event, item, fromColumn, fromIndex)
    }

    function onFocus(): void {
      setActiveId(item.id)
    }

    const handlers = {
      'aria-describedby': baseId + 'help',
      'aria-pressed': activeDrag?.isKeyboard ? true : undefined,
      'aria-roledescription': t('kanban.card'),
      tabIndex: !isDisabled && item.id === stopId ? 0 : -1,
      onKeyDown,
      onPointerDown
    }
    const cardHandlers = hasHandle ? {} : handlers

    return h('li', {
      ...cardHandlers,
      key: id,
      onFocus,
      ref: setRef,
      className: cx(
        'gds-kanban-card',
        stateClass,
        !hasHandle && !isDisabled && 'gds-kanban-grab'
      ),
      'data-id': id
    },
      hasHandle && h('button', {
        ...handlers,
        'aria-label': t('kanban.move', { name: getName(item) }),
        className: 'gds-sort-handle',
        type: 'button'
      },
        h(Icon, { name: 'grip' })
      ),
      renderContent(item)
    )
  }

  function renderColumn(column: KanbanColumn<Item>, columnIndex: number): ReactElement {
    const items = view[columnIndex]
    const count = items.length
    const limit = column.limit ?? null
    const isOverLimit = limit !== null && count > limit

    function setColumnRef(element: HTMLElement | null): void {
      if (element) {
        columnRefs.current[columnIndex] = element
      }
    }

    function setListRef(element: HTMLUListElement | null): void {
      if (element) {
        listRefs.current[columnIndex] = element
      }
    }

    function renderCardOf(item: Item): ReactElement {
      return renderCardItem(column, columnIndex, item)
    }

    let counter: ReactElement = h('span', { className: 'gds-kanban-count' }, count, limit !== null && ' / ' + limit)

    if (isOverLimit) {
      counter = h(Badge, {
        dot: true,
        tone: 'warning'
      },
        count + ' / ' + limit,
        h('span', { className: 'gds-sr' }, t('kanban.overLimit'))
      )
    }

    return h('section', {
      key: column.id,
      ref: setColumnRef,
      'aria-label': column.title,
      className: 'gds-kanban-col'
    },
      h('header', { className: 'gds-kanban-head' },
        h('h3', { className: 'gds-kanban-title' }, column.title),
        counter
      ),
      h('ul', {
        ref: setListRef,
        'aria-label': t('kanban.cards', { title: column.title }),
        className: 'gds-kanban-list'
      },
        items.map(renderCardOf)
      ),
      count === 0 && h('div', { className: 'gds-kanban-empty' }, t('kanban.empty')),
      footer && h('div', { className: 'gds-kanban-foot' }, footer(column))
    )
  }

  let pointerDrag: KanbanPointer | null = null

  if (drag && !drag.isKeyboard) {
    pointerDrag = drag
  }

  const ghostItem = pointerDrag ? columns[pointerDrag.fromCol].items[pointerDrag.fromIdx] : null

  return h('div', { className: cx('gds-kanban', className) },
    h('p', {
      className: 'gds-sr',
      id: baseId + 'help'
    },
      t('kanban.help')
    ),
    h('div', {
      ref: boardRef,
      className: 'gds-kanban-board'
    },
      columns.map(renderColumn)
    ),
    ghostItem && pointerDrag && h('div', {
      'aria-hidden': true,
      className: 'gds-sort-ghost',
      style: {
        height: pointerDrag.height,
        left: pointerDrag.x - pointerDrag.offsetX,
        top: pointerDrag.y - pointerDrag.offsetY,
        width: pointerDrag.width
      }
    },
      h('div', { className: 'gds-kanban-card' },
        hasHandle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
        renderContent(ghostItem)
      )
    ),
    h('div', {
      'aria-live': 'assertive',
      className: 'gds-sr'
    },
      message
    )
  )
}

export { Kanban }
