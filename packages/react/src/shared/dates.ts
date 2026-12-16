import {
  NUDGE_KEYS,
  SCHED_ICON,
  SCHED_MIN,
  SCHED_SLOT_PX,
  sameDay,
  schedAdd,
  schedAt,
  schedCmp,
  schedDate,
  schedDiff,
  schedKey,
  schedLayout,
  schedMin,
  schedOff,
  schedOn,
  schedRange,
  schedSegs,
  schedStatus,
  schedStr
} from '../../../core/src/dates'
import { dragHold } from '../../../core/src/hold'
import { gridFmt } from '../../../core/src/i18n'
import { clamp, cx } from '../../../core/src/utils'
import { useHoldGuard } from './hold'
import { useIsoLayoutEffect } from './hooks'
import { useLocale, useT } from './i18n'
import { Icon } from './icon'
import { React, h, useEffect, useId, useRef, useState } from './react'
import type {
  SchedCol as CoreSchedCol,
  SchedEvent as CoreSchedEvent,
  SchedItem as CoreSchedItem,
  SchedSeg as CoreSchedSeg
} from '../../../core/src/dates'
import type { IconName } from '../../../core/src/icons'
import type { Tone } from './types'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

type SchedId = string | number

export interface SchedEvent extends CoreSchedEvent {
  location?: string
  resourceId?: SchedId
  title: string
  tone?: Tone
}

/** An event with its dates parsed (the result of schedNorm). */
export type SchedItem = CoreSchedItem<SchedEvent>

export interface SchedCol extends CoreSchedCol {
  aria: string
  head: ReactNode
  rid?: SchedId
  today?: boolean
}

/** A timed event inside a column, in minutes of the day. col and cols are set by schedLayout. */
type SchedSeg = CoreSchedSeg<SchedEvent>

interface SchedMove {
  e: Date
  id: string
  rid?: SchedId
  s: Date
}

interface SchedDragCreate {
  columnIndex: number
  end: number
  kind: 'create'
  start: number
}

interface SchedDragMove extends SchedMove {
  kind: 'move' | 'resize'
}

type SchedDrag = SchedDragCreate | SchedDragMove

interface SchedNav {
  key: string
  start: number
}

interface SchedHandlers {
  end: (isCancelled: boolean, isStarted: boolean) => void
  move: (x: number, y: number) => void
}

interface SchedArrow {
  column: number
  row: number
}

export type SchedSlot =
  | 15
  | 30
  | 60

export interface SchedChange {
  end: string
  resourceId?: SchedId
  start: string
}

export interface SchedGridProps {
  allDayRow?: boolean
  className?: string
  cols: SchedCol[]
  endHour?: number
  height?: number
  items: SchedItem[]
  label?: string
  locale?: string
  now: Date
  readOnly?: boolean
  renderEvent?: (event: SchedEvent) => ReactNode
  slot?: SchedSlot
  startHour?: number
  workDays?: number[]
  workEnd?: number
  workStart?: number
  onCreate?: (start: string, end: string, resourceId?: SchedId) => void
  onEventChange?: (event: SchedEvent, change: SchedChange) => void
  onSelect?: (event: SchedEvent) => void
  onSlotClick?: (start: string, resourceId?: SchedId) => void
}

const SCHED_ICONS: Record<string, IconName | undefined> = SCHED_ICON

const SCHED_HELP = 'Use the arrow keys to move between events and Enter to open one. '
  + 'Alt and arrows move an event, Shift, Alt and up or down arrows change its end.'

const SCHED_ARROWS: Record<string, SchedArrow | undefined> = {
  ArrowDown: { column: 0, row: 1 },
  ArrowLeft: { column: -1, row: 0 },
  ArrowRight: { column: 1, row: 0 },
  ArrowUp: { column: 0, row: -1 }
}

function useSchedNow(prop?: Date | string | null): Date {
  const [clock, setClock] = useState(() => new Date())
  const isFixed = Boolean(prop)

  useEffect(() => {
    if (isFixed) {
      return
    }

    const id = setInterval(() => {
      setClock(new Date())
    }, 60000)

    return () => {
      clearInterval(id)
    }
  }, [isFixed])

  return schedDate(prop) || clock
}

function getSchedDistance(x: number, rect: DOMRect): number {
  if (x < rect.left) {
    return rect.left - x
  }

  if (x > rect.right) {
    return x - rect.right
  }

  return 0
}

function getSchedResourceId(
  column: SchedCol,
  fallback: SchedId | undefined
): SchedId | undefined {
  if (column.rid !== undefined) {
    return column.rid
  }

  return fallback
}

function getSchedNearest(list: SchedNav[], from: number): SchedNav | null {
  let nearest: SchedNav | null = null

  for (const entry of list) {
    const isCloser = !nearest || Math.abs(entry.start - from) < Math.abs(nearest.start - from)

    if (isCloser) {
      nearest = entry
    }
  }

  return nearest
}

function renderSchedIcon(tone: Tone): ReactElement | undefined {
  const icon = SCHED_ICONS[tone]

  if (!icon) {
    return undefined
  }

  return h(Icon, {
    name: icon,
    size: 12
  })
}

function SchedGrid(props: SchedGridProps): ReactElement {
  const {
    allDayRow: hasAllDayRow = false,
    className,
    cols,
    endHour,
    height,
    items,
    label,
    locale: localeProp,
    now,
    readOnly: isReadOnly = false,
    renderEvent,
    slot: slotProp,
    startHour,
    workDays,
    workEnd,
    workStart,
    onCreate,
    onEventChange,
    onSelect,
    onSlotClick
  } = props
  const t = useT()
  const locale = useLocale(localeProp)
  const autoId = useId()
  const slot = slotProp || 30
  const canEdit = !isReadOnly
  const rangeStart = (startHour ?? 8) * 60
  const rangeEnd = Math.min(24, endHour ?? 18) * 60
  const range = rangeEnd - rangeStart
  const slotPx = SCHED_SLOT_PX[slot] || 28
  const hourPx = slotPx * 60 / slot
  const timeFormat = new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit'
  })
  const dateFormat = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    weekday: 'short'
  })
  const [drag, setDrag] = useState<SchedDrag | null>(null)
  const [active, setActive] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const columnsRef = useRef<HTMLElement[]>([])
  const elementsRef = useRef<Record<string, HTMLElement>>({})
  const navRef = useRef<SchedNav[][]>([])
  const focusIdRef = useRef<string | null>(null)
  const draggedRef = useRef(false)
  const latestRef = useRef<SchedDrag | null>(null)
  const stopDragRef = useRef<(() => void) | null>(null)

  useHoldGuard(rootRef)

  useEffect(() => {
    return () => {
      stopDragRef.current?.()
    }
  }, [])

  useIsoLayoutEffect(() => {
    const id = focusIdRef.current

    if (id === null) {
      return
    }

    focusIdRef.current = null

    const key = Object.keys(elementsRef.current).find((name) => {
      return elementsRef.current[name].getAttribute('data-eid') === id
    })

    if (key) {
      elementsRef.current[key].focus({ preventScroll: true })
    }
  })

  let shown: SchedItem[] = items

  const isDragMove = drag !== null && drag.kind !== 'create'

  if (isDragMove) {
    const {
      e: end,
      id,
      rid,
      s: start
    } = drag

    shown = items.map((item) => {
      if (item.id === id) {
        return { ...item, e: end, rid, s: start }
      }

      return item
    })
  }

  const data = cols.map((col) => {
    const segments: SchedSeg[] = schedSegs(shown, col, rangeStart, rangeEnd)

    schedLayout(segments)

    const allDayItems: SchedItem[] = shown
      .filter((item) => {
        const isOnDay = schedOn(item, col.date)
        const isInColumn = col.rid === undefined || item.rid === col.rid

        return item.allDay && isOnDay && isInColumn
      })
      .sort(schedCmp)
    const offRanges = schedOff(
      col,
      {
        workDays,
        workEnd,
        workStart
      },
      rangeStart,
      rangeEnd
    )

    return {
      allDayItems,
      col,
      offRanges,
      segments
    }
  })
  const hasAll = hasAllDayRow || data.some((column) => column.allDayItems.length > 0)

  navRef.current = data.map((column) => {
    const timed = column.segments
      .slice()
      .sort((first, second) => first.s - second.s || first.e - second.e)
    const allNav = column.allDayItems.map((item) => ({
      key: schedKey(item.id, column.col),
      start: -1
    }))
    const timedNav = timed.map((seg) => ({
      key: schedKey(seg.it.id, column.col),
      start: seg.s
    }))

    return allNav.concat(timedNav)
  })

  const isActiveKnown = navRef.current.some((list) => {
    return list.some((entry) => entry.key === active)
  })
  const firstList = navRef.current.find((list) => list.length > 0)
  let activeKey = ''

  if (isActiveKnown) {
    activeKey = active || ''
  } else if (firstList) {
    activeKey = firstList[0].key
  }

  function openEvent(event: SchedEvent): void {
    onSelect?.(event)
  }

  function getColumnRect(columnIndex: number): DOMRect {
    return columnsRef.current[columnIndex].getBoundingClientRect()
  }

  function getRawMinute(columnIndex: number, y: number): number {
    const rect = getColumnRect(columnIndex)

    return rangeStart + clamp((y - rect.top) / rect.height) * range
  }

  function snapMinute(minute: number): number {
    return Math.round(minute / slot) * slot
  }

  function floorMinute(minute: number): number {
    return Math.min(Math.floor(minute / slot) * slot, rangeEnd - slot)
  }

  function getNearestColumn(x: number): number {
    let nearest = 0
    let best = Infinity

    for (let index = 0; index < columnsRef.current.length; index++) {
      const rect = columnsRef.current[index].getBoundingClientRect()
      const distance = getSchedDistance(x, rect)

      if (distance < best) {
        best = distance
        nearest = index
      }
    }

    return nearest
  }

  // Shared pointer flow: a mouse or pen drags after 5px, touch after a 300ms hold.
  // handlers.end gets (cancelled, started).
  function trackPointer(
    event: ReactPointerEvent<HTMLElement>,
    element: Element,
    handlers: SchedHandlers
  ): void {
    const { pointerId } = event
    const startX = event.clientX
    const startY = event.clientY
    const hold = dragHold(event, element, false)
    let isStarted = false

    draggedRef.current = false

    function stop(): void {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('keydown', onKey)
      hold.end()
      document.body.classList.remove('gds-dragging')
      stopDragRef.current = null
    }

    function onMove(moveEvent: PointerEvent): void {
      if (moveEvent.pointerId !== pointerId) {
        return
      }

      if (!hold.armed) {
        if (hold.slipped(moveEvent)) {
          stop()
        }

        return
      }

      if (!isStarted) {
        const distance = Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY)

        if (distance < 5) {
          return
        }

        isStarted = true
        draggedRef.current = true

        try {
          rootRef.current?.setPointerCapture(pointerId)
        } catch {
          // Capture can fail for a pointer that is not really down; the window listeners still work.
        }

        document.body.classList.add('gds-dragging')
      }

      moveEvent.preventDefault()
      handlers.move(moveEvent.clientX, moveEvent.clientY)
    }

    function onUp(upEvent: PointerEvent): void {
      if (upEvent.pointerId !== pointerId) {
        return
      }

      stop()
      handlers.end(upEvent.type === 'pointercancel', isStarted)
    }

    function onKey(keyEvent: KeyboardEvent): void {
      if (keyEvent.key !== 'Escape') {
        return
      }

      stop()
      handlers.end(true, isStarted)
    }

    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('keydown', onKey)
    stopDragRef.current = stop
  }

  function onColumnDown(event: ReactPointerEvent<HTMLElement>, columnIndex: number): void {
    const { target } = event
    const isOnEvent = target instanceof Element
      && Boolean(target.closest('.gds-sched-ev, .gds-sched-chip'))

    if (event.button !== 0 || !canEdit || isOnEvent) {
      return
    }

    const col = cols[columnIndex]
    const anchor = floorMinute(getRawMinute(columnIndex, event.clientY))

    function onMove(x: number, y: number): void {
      const current = floorMinute(getRawMinute(columnIndex, y))
      const next: SchedDrag = {
        columnIndex,
        end: Math.min(Math.max(anchor, current) + slot, rangeEnd),
        kind: 'create',
        start: Math.min(anchor, current)
      }

      latestRef.current = next
      setDrag(next)
    }

    function onEnd(isCancelled: boolean, isStarted: boolean): void {
      const last = latestRef.current

      latestRef.current = null
      setDrag(null)

      if (isCancelled) {
        return
      }

      const isClick = !isStarted || !last || last.kind !== 'create'

      if (isClick) {
        if (onSlotClick) {
          const start = schedAt(col.date, anchor)

          onSlotClick(schedStr(start), col.rid)
        }

        return
      }

      if (onCreate) {
        const start = schedAt(col.date, last.start)
        const end = schedAt(col.date, last.end)

        onCreate(schedStr(start), schedStr(end), col.rid)
      }
    }

    trackPointer(event, columnsRef.current[columnIndex], {
      end: onEnd,
      move: onMove
    })
  }

  function commitMove(item: SchedItem, move: SchedMove): void {
    const isSameStart = move.s.getTime() === item.s.getTime()
    const isSameEnd = move.e.getTime() === item.e.getTime()
    const isSameResource = move.rid === item.rid

    if (isSameStart && isSameEnd && isSameResource) {
      return
    }

    focusIdRef.current = item.id

    if (onEventChange) {
      const change: SchedChange = {
        start: schedStr(move.s),
        end: schedStr(move.e),
        resourceId: move.rid
      }

      onEventChange(item.ev, change)
    }

    const template = t('schedule.changed', '{title} changed to {when}')
    const startText = timeFormat.format(move.s)
    const endText = timeFormat.format(move.e)
    const when = dateFormat.format(move.s) + ', ' + startText + ' - ' + endText

    const text = gridFmt(template, {
      title: item.ev.title,
      when
    })

    setMessage(text)
  }

  function onEventDown(
    event: ReactPointerEvent<HTMLElement>,
    seg: SchedSeg,
    columnIndex: number,
    kind: 'move' | 'resize'
  ): void {
    draggedRef.current = false

    if (event.button !== 0 || !canEdit) {
      return
    }

    const item = seg.it
    const col = cols[columnIndex]
    const element = event.currentTarget.closest('.gds-sched-ev')

    if (!element) {
      return
    }

    const duration = Math.max(schedDiff(item.e, item.s), SCHED_MIN)
    const startMinute = schedMin(item.s, col.date)
    const grab = getRawMinute(columnIndex, event.clientY) - startMinute

    function onMove(x: number, y: number): void {
      let next: SchedDrag

      if (kind === 'move') {
        const target = getNearestColumn(x)
        const targetCol = cols[target]
        const rawMinute = getRawMinute(target, y)
        const minute = Math.max(rangeStart, Math.min(rangeEnd - slot, snapMinute(rawMinute - grab)))
        const start = schedAt(targetCol.date, minute)

        next = {
          e: schedAdd(start, duration),
          id: item.id,
          kind: 'move',
          rid: getSchedResourceId(targetCol, item.rid),
          s: start
        }
      } else {
        const rawMinute = getRawMinute(columnIndex, y)
        const endMinute = Math.max(startMinute + slot, Math.min(rangeEnd, snapMinute(rawMinute)))

        next = {
          e: schedAt(col.date, endMinute),
          id: item.id,
          kind: 'resize',
          rid: item.rid,
          s: item.s
        }
      }

      latestRef.current = next
      setDrag(next)
    }

    function onEnd(isCancelled: boolean, isStarted: boolean): void {
      const last = latestRef.current

      latestRef.current = null
      setDrag(null)

      const isIgnored = isCancelled || !isStarted
      const hasNoMove = !last || last.kind === 'create'

      if (isIgnored || hasNoMove) {
        return
      }

      commitMove(item, last)
    }

    trackPointer(event, element, {
      end: onEnd,
      move: onMove
    })
  }

  // Alt+arrows move the event by a slot or to the next column; Shift+Alt+up/down changes its end.
  function nudge(
    event: ReactKeyboardEvent<HTMLElement>,
    seg: SchedSeg,
    columnIndex: number
  ): void {
    const item = seg.it
    const col = cols[columnIndex]
    const startMinute = schedMin(item.s, col.date)
    const duration = Math.max(schedDiff(item.e, item.s), SCHED_MIN)
    const isUp = event.key === 'ArrowUp'
    const isDown = event.key === 'ArrowDown'
    let move: SchedMove

    if (event.shiftKey) {
      if (!isUp && !isDown) {
        return
      }

      const itemEnd = schedMin(item.e, col.date)
      const steppedEnd = isDown
        ? Math.floor(itemEnd / slot) + 1
        : Math.ceil(itemEnd / slot) - 1
      const endMinute = Math.max(startMinute + slot, Math.min(rangeEnd, steppedEnd * slot))

      move = {
        e: schedAt(col.date, endMinute),
        id: item.id,
        rid: item.rid,
        s: item.s
      }
    } else if (isUp || isDown) {
      const steppedStart = isDown
        ? Math.floor(startMinute / slot) + 1
        : Math.ceil(startMinute / slot) - 1
      const minute = Math.max(rangeStart, Math.min(rangeEnd - slot, steppedStart * slot))
      const start = schedAt(col.date, minute)

      move = {
        e: schedAdd(start, duration),
        id: item.id,
        rid: item.rid,
        s: start
      }
    } else {
      const target = columnIndex + (event.key === 'ArrowRight' ? 1 : -1)

      const isBeforeFirst = target < 0
      const isAfterLast = target >= cols.length

      if (isBeforeFirst || isAfterLast) {
        return
      }

      const targetCol = cols[target]
      const start = schedAt(targetCol.date, startMinute)

      move = {
        e: schedAdd(start, duration),
        id: item.id,
        rid: getSchedResourceId(targetCol, item.rid),
        s: start
      }
    }

    commitMove(item, move)
  }

  function onEventKey(
    event: ReactKeyboardEvent<HTMLElement>,
    entryKey: string,
    schedEvent: SchedEvent,
    seg?: SchedSeg,
    columnIndex?: number
  ): void {
    const { key } = event

    const isOpenKey = key === 'Enter' || key === ' '

    if (isOpenKey) {
      event.preventDefault()
      openEvent(schedEvent)

      return
    }

    const hasModifier = event.altKey && !event.ctrlKey && !event.metaKey
    const isNudgeKey = NUDGE_KEYS.includes(key)

    if (hasModifier && isNudgeKey && seg && columnIndex !== undefined) {
      event.preventDefault()

      if (canEdit) {
        nudge(event, seg, columnIndex)
      }

      return
    }

    const arrow = SCHED_ARROWS[key]

    if (!arrow) {
      return
    }

    let listIndex = -1
    let entryIndex = -1

    for (const [listPosition, list] of navRef.current.entries()) {
      for (const [entryPosition, entry] of list.entries()) {
        if (entry.key === entryKey) {
          listIndex = listPosition
          entryIndex = entryPosition
        }
      }
    }

    if (listIndex < 0) {
      return
    }

    const lists = navRef.current
    let target: SchedNav | null = null

    if (arrow.row) {
      target = lists[listIndex][entryIndex + arrow.row]
    } else {
      let nextIndex = listIndex + arrow.column
      const from = lists[listIndex][entryIndex].start

      while (lists[nextIndex]?.length === 0) {
        nextIndex += arrow.column
      }

      if (lists[nextIndex]) {
        target = getSchedNearest(lists[nextIndex], from)
      }
    }

    if (!target) {
      return
    }

    event.preventDefault()
    elementsRef.current[target.key].focus()
  }

  function getEventRef(key: string): (element: HTMLElement | null) => void {
    function setEventRef(element: HTMLElement | null): void {
      if (element) {
        elementsRef.current[key] = element
      } else {
        delete elementsRef.current[key]
      }
    }

    return setEventRef
  }

  function renderEventContent(schedEvent: SchedEvent, tone: Tone, time: string): ReactNode {
    if (renderEvent) {
      return renderEvent(schedEvent)
    }

    return h(React.Fragment, null,
      h('span', { className: 'gds-sched-ev-main' },
        renderSchedIcon(tone),
        h('span', { className: 'gds-sched-ev-title' }, schedEvent.title)
      ),
      h('span', { className: 'gds-sched-ev-time' }, time),
      schedEvent.location && h('span', { className: 'gds-sched-ev-loc' }, schedEvent.location)
    )
  }

  function renderSeg(seg: SchedSeg, columnIndex: number): ReactElement {
    const item = seg.it
    const schedEvent = item.ev
    const tone = schedEvent.tone || 'neutral'
    const key = schedKey(item.id, cols[columnIndex])
    const minutes = seg.e - seg.s
    const status = schedStatus(t, schedEvent)
    const time = schedRange(timeFormat, item)
    const isDragging = isDragMove && drag.id === item.id
    const label = [schedEvent.title, time, status]
      .filter(Boolean)
      .join(', ')

    function onFocus(): void {
      setActive(key)
    }

    function onPointerDown(event: ReactPointerEvent<HTMLElement>): void {
      onEventDown(event, seg, columnIndex, 'move')
    }

    function onClick(): void {
      if (draggedRef.current) {
        draggedRef.current = false
      } else {
        openEvent(schedEvent)
      }
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
      onEventKey(event, key, schedEvent, seg, columnIndex)
    }

    function onResizeDown(event: ReactPointerEvent<HTMLElement>): void {
      event.stopPropagation()
      onEventDown(event, seg, columnIndex, 'resize')
    }

    return h('div', {
      key,
      ref: getEventRef(key),
      'aria-label': label,
      className: cx(
        'gds-sched-ev',
        'gds-sched-ev--' + tone,
        minutes <= 30 && 'is-short',
        minutes >= 60 && 'is-tall',
        (seg.col || 0) > 0 && 'is-sub',
        isDragging && 'is-dragging',
        canEdit && 'gds-sched-grab'
      ),
      'data-eid': item.id,
      role: 'button',
      style: {
        height: minutes / range * 100 + '%',
        left: (seg.col || 0) / (seg.cols || 1) * 100 + '%',
        top: (seg.s - rangeStart) / range * 100 + '%',
        width: 100 / (seg.cols || 1) + '%'
      },
      tabIndex: key === activeKey ? 0 : -1,
      onClick,
      onFocus,
      onKeyDown,
      onPointerDown
    },
      renderEventContent(schedEvent, tone, time),
      status && h('span', { className: 'gds-sr' }, ', ' + status),
      canEdit && !seg.bot && h('span', {
        'aria-hidden': true,
        className: 'gds-sched-resize',
        onPointerDown: onResizeDown
      })
    )
  }

  function renderAll(item: SchedItem, columnIndex: number): ReactElement {
    const schedEvent = item.ev
    const tone = schedEvent.tone || 'neutral'
    const key = schedKey(item.id, cols[columnIndex])
    const status = schedStatus(t, schedEvent)
    const label = [schedEvent.title, t('schedule.allDay', 'All day'), status]
      .filter(Boolean)
      .join(', ')

    function onFocus(): void {
      setActive(key)
    }

    function onClick(): void {
      openEvent(schedEvent)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
      onEventKey(event, key, schedEvent)
    }

    return h('div', {
      key,
      ref: getEventRef(key),
      'aria-label': label,
      className: cx('gds-sched-chip', 'gds-sched-chip--' + tone),
      'data-eid': item.id,
      role: 'button',
      tabIndex: key === activeKey ? 0 : -1,
      onClick,
      onFocus,
      onKeyDown
    },
      renderSchedIcon(tone),
      h('span', { className: 'gds-sched-chip-title' }, schedEvent.title)
    )
  }

  const hours: number[] = []
  const rules: ReactElement[] = []
  const hourRules: ReactElement[] = []

  for (let hour = Math.ceil(rangeStart / 60); hour * 60 < rangeEnd; hour++) {
    hours.push(hour)
  }

  for (let minute = rangeStart; minute < rangeEnd; minute += slot) {
    const isHour = (minute - rangeStart) % 60 === 0
    const line = h('div', {
      key: minute,
      className: cx('gds-sched-ln', isHour && 'is-hour'),
      style: { top: (minute - rangeStart) / range * 100 + '%' }
    })

    rules.push(line)

    if (isHour) {
      hourRules.push(line)
    }
  }

  const columnRules = h('div', {
    'aria-hidden': true,
    className: 'gds-sched-lines'
  },
    rules
  )
  const gutterRules = h('div', { className: 'gds-sched-lines' },
    hourRules
  )
  const rootStyle: CSSProperties & Record<`--${string}`, string | number> = {
    '--gds-sched-hour': hourPx + 'px',
    '--gds-sched-hours': range / 60,
    '--gds-sched-n': cols.length,
    '--gds-sched-slot': slotPx + 'px',
    maxHeight: height
  }

  function renderHeadRow(): ReactElement {
    return h('div', {
      className: 'gds-sched-row gds-sched-head',
      role: 'row'
    },
      h('div', {
        'aria-hidden': true,
        className: 'gds-sched-gutter'
      }),
      cols.map((col) => {
        return h('div', {
          key: col.key,
          'aria-current': col.today ? 'date' : undefined,
          className: cx('gds-sched-colhead', col.today && 'is-today'),
          role: 'columnheader'
        },
          col.head
        )
      })
    )
  }

  function renderAllDayRow(): ReactElement {
    return h('div', {
      className: 'gds-sched-row gds-sched-allday',
      role: 'row'
    },
      h('div', {
        className: 'gds-sched-gutter gds-sched-alldaylabel',
        role: 'rowheader'
      },
        t('schedule.allDay', 'All day')
      ),
      data.map((column, columnIndex) => {
        return h('div', {
          key: column.col.key,
          'aria-label': column.col.aria,
          className: 'gds-sched-adcell',
          role: 'gridcell'
        },
          column.allDayItems.map((item) => renderAll(item, columnIndex))
        )
      })
    )
  }

  function getCreateDrag(columnIndex: number): SchedDragCreate | null {
    if (drag?.kind !== 'create') {
      return null
    }

    if (drag.columnIndex === columnIndex) {
      return drag
    }

    return null
  }

  function renderBodyColumn(
    column: (typeof data)[number],
    columnIndex: number
  ): ReactElement {
    const isToday = Boolean(now) && sameDay(now, column.col.date)
    const nowMinute = isToday ? schedMin(now, column.col.date) : -1
    const hasNow = nowMinute >= rangeStart && nowMinute <= rangeEnd
    const ghost = getCreateDrag(columnIndex)
    const ghostStart = ghost ? timeFormat.format(schedAt(column.col.date, ghost.start)) : ''
    const ghostEnd = ghost ? timeFormat.format(schedAt(column.col.date, ghost.end)) : ''

    function setColumnRef(element: HTMLElement | null): void {
      if (element) {
        columnsRef.current[columnIndex] = element
      }
    }

    function onPointerDown(event: ReactPointerEvent<HTMLElement>): void {
      onColumnDown(event, columnIndex)
    }

    return h('div', {
      key: column.col.key,
      ref: setColumnRef,
      'aria-label': column.col.aria,
      className: cx('gds-sched-col', canEdit && 'gds-sched-grab'),
      'data-col': columnIndex,
      role: 'gridcell',
      onPointerDown
    },
      columnRules,
      column.offRanges.map((offRange: number[], index: number) => {
        return h('div', {
          key: 'o' + index,
          className: 'gds-sched-off',
          style: {
            height: offRange[1] - offRange[0] + '%',
            top: offRange[0] + '%'
          }
        })
      }),
      column.segments.map((seg) => renderSeg(seg, columnIndex)),
      hasNow && h('div', {
        className: 'gds-sched-now',
        style: { top: (nowMinute - rangeStart) / range * 100 + '%' }
      }),
      ghost && h('div', {
        'aria-hidden': true,
        className: 'gds-sched-ghost',
        style: {
          height: (ghost.end - ghost.start) / range * 100 + '%',
          top: (ghost.start - rangeStart) / range * 100 + '%'
        }
      },
        ghostStart + ' - ' + ghostEnd
      )
    )
  }

  function renderBodyRow(): ReactElement {
    return h('div', {
      className: 'gds-sched-row gds-sched-body',
      role: 'row'
    },
      h('div', {
        'aria-hidden': true,
        className: 'gds-sched-gutter gds-sched-hours'
      },
        gutterRules,
        hours.map((hour) => {
          return h('span', {
            key: hour,
            className: 'gds-sched-hr',
            style: { top: (hour * 60 - rangeStart) / range * 100 + '%' }
          },
            timeFormat.format(new Date(2000, 0, 1, hour))
          )
        })
      ),
      data.map(renderBodyColumn)
    )
  }

  return h(React.Fragment, null,
    h('div', {
      ref: rootRef,
      'aria-describedby': autoId + 'h',
      'aria-label': label,
      'aria-readonly': isReadOnly || undefined,
      className: cx('gds-sched', className),
      role: 'grid',
      style: rootStyle
    },
      h('p', {
        'aria-hidden': true,
        className: 'gds-sr',
        id: autoId + 'h'
      },
        t('schedule.help', SCHED_HELP)
      ),
      h('div', {
        className: 'gds-sched-inner',
        role: 'presentation'
      },
        renderHeadRow(),
        hasAll && renderAllDayRow(),
        renderBodyRow()
      )
    ),
    h('div', {
      'aria-live': 'polite',
      className: 'gds-sr'
    },
      message
    )
  )
}

export { SchedGrid, useSchedNow }
