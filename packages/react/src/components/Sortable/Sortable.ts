import { dragHold } from '../../../../core/src/hold'
import { moveItem } from '../../../../core/src/lists'
import { cx } from '../../../../core/src/utils'
import type { RowId } from '../Table/Table'
import { useHoldGuard } from '../../shared/hold'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h, useId, useRef, useState } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export type SortableLayout =
  | 'grid'
  | 'horizontal'
  | 'vertical'

export interface SortableItem {
  id: RowId
}

export interface SortableProps<Item extends SortableItem> {
  className?: string
  defaultItems?: Item[]
  disabled?: boolean
  handle?: boolean
  itemLabel?: (item: Item) => string
  items?: Item[]
  label?: string
  layout?: SortableLayout
  locked?: (item: Item) => boolean
  minWidth?: number
  renderItem?: (item: Item) => ReactNode
  onItemsChange?: (items: Item[]) => void
}

interface SortPoint {
  x: number
  y: number
}

interface SortSlot {
  height: number
  width: number
  x: number
  y: number
}

interface SortBase {
  from: number
  id: RowId
  over: number
}

interface SortKeyboard extends SortBase {
  isKeyboard: true
}

interface SortPointer extends SortBase {
  height: number
  isKeyboard?: false
  offsetX: number
  offsetY: number
  width: number
  x: number
  y: number
}

interface SortLabelSource {
  id: RowId
  label?: unknown
  title?: unknown
}

type SortDrag = SortKeyboard | SortPointer

type SortElementMap = Record<string, HTMLElement>

type SortPointMap = Record<string, SortPoint>

type SortableVars = CSSProperties & Record<`--${string}`, string | number>

const SORTABLE_EDGE = 48

function isSortableNeverLocked(): boolean {
  return false
}

function getSortableLabel(item: SortableItem): string {
  const source: SortLabelSource = item

  return String(source.label || source.title || source.id)
}

function getSortableDistance(
  layout: SortableLayout,
  slot: SortSlot,
  pointerX: number,
  pointerY: number
): number {
  const centerX = slot.x + slot.width / 2
  const centerY = slot.y + slot.height / 2

  if (layout === 'vertical') {
    return Math.abs(centerY - pointerY)
  }

  if (layout === 'horizontal') {
    return Math.abs(centerX - pointerX)
  }

  return (centerX - pointerX) * (centerX - pointerX) + (centerY - pointerY) * (centerY - pointerY)
}

function getSortableStep(key: string, layout: SortableLayout, columns: number): number {
  if (key === 'ArrowUp' && layout !== 'horizontal') {
    return -columns
  }

  if (key === 'ArrowDown' && layout !== 'horizontal') {
    return columns
  }

  if (key === 'ArrowLeft' && layout !== 'vertical') {
    return -1
  }

  if (key === 'ArrowRight' && layout !== 'vertical') {
    return 1
  }

  return 0
}

function Sortable<Item extends SortableItem>(props: SortableProps<Item>): ReactElement {
  const {
    className,
    defaultItems: defaultItemsProp,
    disabled: isDisabled = false,
    handle: handleProp,
    itemLabel,
    items,
    label,
    layout: layoutProp,
    locked,
    minWidth,
    renderItem,
    onItemsChange
  } = props
  const defaultItems = defaultItemsProp || []
  const hasHandle = Boolean(handleProp)
  const layout = layoutProp || 'vertical'
  const t = useT()
  const [list, setList] = useControlled<Item[]>(items, defaultItems)
  const baseId = useId()
  const [drag, setDrag] = useState<SortDrag | null>(null)
  const [message, setMessage] = useState('')
  const itemRefs = useRef<SortElementMap>({})
  const previousRef = useRef<SortPointMap>({})
  const slotsRef = useRef<SortSlot[]>([])
  const dragRef = useRef<SortDrag | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  dragRef.current = drag
  useHoldGuard(rootRef)

  const getName = itemLabel || getSortableLabel
  const isLocked = locked || isSortableNeverLocked
  const firstLocked = list.findIndex(isLocked)
  const maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1
  const order = drag ? moveItem(list, drag.from, drag.over) : list

  // FLIP: items that changed slot start at their old position and slide to the new one.
  useIsoLayoutEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const next: SortPointMap = {}
    const scrollX = window.scrollX
    const scrollY = window.scrollY

    for (const [id, element] of Object.entries(itemRefs.current)) {
      const box = element.getBoundingClientRect()
      const isDragged = Boolean(drag && !drag.isKeyboard && String(drag.id) === id)

      next[id] = {
        x: box.left + scrollX,
        y: box.top + scrollY
      }

      const previousPoint = previousRef.current[id]

      if (!previousPoint || isReduced || isDragged) {
        continue
      }

      const deltaX = previousPoint.x - next[id].x
      const deltaY = previousPoint.y - next[id].y

      if (!deltaX && !deltaY) {
        continue
      }

      element.style.transition = 'none'
      element.style.transform = 'translate(' + deltaX + 'px,' + deltaY + 'px)'
      element.getBoundingClientRect()
      element.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)'
      element.style.transform = ''
    }

    previousRef.current = next

    if (drag?.isKeyboard) {
      const card = itemRefs.current[String(drag.id)]
      let target: HTMLElement | null = null

      if (card) {
        target = card.querySelector<HTMLElement>('.gds-sort-handle') || card
      }

      if (target && document.activeElement !== target) {
        target.focus({ preventScroll: true })
      }
    }
  })

  function measure(): void {
    const scrollX = window.scrollX
    const scrollY = window.scrollY

    slotsRef.current = list.map((item) => {
      const box = itemRefs.current[String(item.id)].getBoundingClientRect()

      return {
        height: box.height,
        width: box.width,
        x: box.left + scrollX,
        y: box.top + scrollY
      }
    })
  }

  function getTarget(pointerX: number, pointerY: number): number {
    const slots = slotsRef.current
    let best = 0
    let bestDistance = Infinity

    for (let index = 0; index < slots.length; index++) {
      const distance = getSortableDistance(layout, slots[index], pointerX, pointerY)

      if (distance < bestDistance) {
        bestDistance = distance
        best = index
      }
    }

    return Math.min(best, maxOver)
  }

  function commit(from: number, to: number, item: Item): void {
    if (from === to) {
      setMessage(t('sortable.dropped', { name: getName(item) }))

      return
    }

    const next = moveItem(list, from, to)

    setList(next)
    onItemsChange?.(next)
    setMessage(t('sortable.moved', {
      n: list.length,
      name: getName(item),
      pos: to + 1
    }))
  }

  function onItemPointerDown(event: ReactPointerEvent<HTMLElement>, item: Item, index: number): void {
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
        measure()
        document.body.classList.add('gds-dragging')
        setMessage(t('sortable.picked', { name: getName(item) }))
      }

      moveEvent.preventDefault()

      if (moveEvent.clientY < SORTABLE_EDGE) {
        window.scrollBy(0, -12)
      } else if (moveEvent.clientY > window.innerHeight - SORTABLE_EDGE) {
        window.scrollBy(0, 12)
      }

      const over = getTarget(moveEvent.clientX + window.scrollX, moveEvent.clientY + window.scrollY)

      setDrag({
        from: index,
        height: cardBox.height,
        id: item.id,
        offsetX: startX - cardBox.left,
        offsetY: startY - cardBox.top,
        over,
        width: cardBox.width,
        x: moveEvent.clientX,
        y: moveEvent.clientY
      })
    }

    function stopDrag(): void {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      hold.end()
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

      const current = dragRef.current

      if (current) {
        const to = upEvent.type === 'pointercancel' ? current.from : current.over

        commit(current.from, to, item)
      }

      setDrag(null)
    }

    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
  }

  function onItemKeyDown(event: ReactKeyboardEvent<HTMLElement>, item: Item, index: number): void {
    const current = drag
    const isActivateKey = event.key === ' ' || event.key === 'Enter'
    const isCancelKey = event.key === 'Escape' || event.key === 'Tab'

    if (isActivateKey) {
      if (event.target !== event.currentTarget) {
        return
      }

      event.preventDefault()

      if (current?.isKeyboard) {
        commit(current.from, current.over, item)
        setDrag(null)
      } else {
        measure()
        setDrag({
          from: index,
          id: item.id,
          isKeyboard: true,
          over: index
        })
        setMessage(t('sortable.pickedKeyboard', {
          n: list.length,
          name: getName(item),
          pos: index + 1
        }))
      }

      return
    }

    if (!current?.isKeyboard) {
      return
    }

    if (isCancelKey) {
      if (event.key === 'Escape') {
        event.preventDefault()
      }

      setDrag(null)
      setMessage(t('sortable.cancelled'))

      return
    }

    let columns = 1

    if (layout === 'grid') {
      const slots = slotsRef.current

      columns = slots.filter((slot) => Math.abs(slot.y - slots[0].y) < 1).length || 1
    }

    const step = getSortableStep(event.key, layout, columns)

    if (!step) {
      return
    }

    event.preventDefault()

    const over = Math.max(0, Math.min(maxOver, current.over + step))

    setDrag({
      ...current,
      over
    })
    setMessage(t('sortable.position', {
      n: list.length,
      name: getName(item),
      pos: over + 1
    }))
  }

  function renderContent(item: Item): ReactElement {
    if (renderItem) {
      return h('div', { className: 'gds-sortable-content' }, renderItem(item))
    }

    return h('div', { className: 'gds-sortable-content' }, getName(item))
  }

  function renderItemNode(item: Item): ReactElement {
    const id = String(item.id)
    const index = list.findIndex((candidate) => candidate.id === item.id)
    let activeDrag: SortDrag | null = null

    if (drag && drag.id === item.id) {
      activeDrag = drag
    }

    function setRef(element: HTMLLIElement | null): void {
      if (element) {
        itemRefs.current[id] = element
      } else {
        delete itemRefs.current[id]
      }
    }

    function onPointerDown(event: ReactPointerEvent<HTMLElement>): void {
      onItemPointerDown(event, item, index)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
      onItemKeyDown(event, item, index)
    }

    if (isLocked(item)) {
      return h('li', {
        key: id,
        ref: setRef,
        className: 'gds-sortable-item is-locked'
      },
        hasHandle && h('span', {
          'aria-label': t('sortable.locked'),
          className: 'gds-sort-handle',
          role: 'img'
        },
          h(Icon, { name: 'lock' })
        ),
        renderContent(item)
      )
    }

    let stateClass = ''

    if (activeDrag) {
      stateClass = activeDrag.isKeyboard ? 'is-lifted' : 'is-placeholder'
    }

    const handlers = {
      'aria-describedby': baseId + 'help',
      'aria-pressed': activeDrag?.isKeyboard ? true : undefined,
      'aria-roledescription': t('sortable.item'),
      tabIndex: isDisabled ? -1 : 0,
      onKeyDown,
      onPointerDown
    }
    const itemHandlers = hasHandle ? {} : handlers

    return h('li', {
      ...itemHandlers,
      key: id,
      ref: setRef,
      className: cx('gds-sortable-item', stateClass, !hasHandle && 'gds-sortable-grab')
    },
      hasHandle && h('button', {
        ...handlers,
        'aria-label': t('sortable.reorder', { name: getName(item) }),
        className: 'gds-sort-handle',
        type: 'button'
      },
        h(Icon, { name: 'grip' })
      ),
      renderContent(item)
    )
  }

  let pointerDrag: SortPointer | null = null
  let style: SortableVars | undefined

  if (drag && !drag.isKeyboard) {
    pointerDrag = drag
  }

  if (layout === 'grid') {
    style = { '--gds-min': (minWidth || 160) + 'px' }
  }

  const ghostItem = pointerDrag ? list[pointerDrag.from] : null

  return h('div', {
    ref: rootRef,
    className: cx('gds-sortable', 'gds-sortable--' + layout, className),
    style
  },
    h('p', {
      className: 'gds-sr',
      id: baseId + 'help'
    },
      t('sortable.help')
    ),
    h('ul', {
      'aria-label': label,
      className: 'gds-sortable-list'
    },
      order.map(renderItemNode)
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
      h('div', { className: 'gds-sortable-item' },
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

export { Sortable }
