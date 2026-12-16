import { mobileSnapPx } from '../../../core/lib/layout'
import { cx } from '../../../core/lib/utils'
import { IconButton } from '../IconButton/IconButton'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type {
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface BottomSheetProps {
  children?: ReactNode | ((close: () => void) => ReactNode)
  className?: string
  contained?: boolean
  defaultOpen?: boolean
  defaultSnap?: number
  footer?: ReactNode | ((close: () => void) => ReactNode)
  hideClose?: boolean
  label?: string
  open?: boolean
  /** Adds padding to the body. */
  padded?: boolean
  snap?: number
  snapPoints?: Array<string | number>
  title?: string
  trigger?: ReactElement
  onOpenChange?: (open: boolean) => void
  onSnapChange?: (index: number) => void
}

type BottomSheetSlot = ReactNode | ((close: () => void) => ReactNode)

interface BottomSheetDrag {
  lastTime: number
  lastY: number
  snapHeights: number[]
  startHeight: number
  startY: number
  velocity: number
}

interface BottomSheetTriggerProps {
  'aria-haspopup'?: 'dialog'
  onClick?: () => void
}

interface BottomSheetMetrics {
  height: number
  snapHeights: number[]
}

const BOTTOM_SHEET_DEFAULT_SNAPS = ['50%']

const BOTTOM_SHEET_FOCUSABLE = [
  'button:not(:disabled)',
  'input:not(:disabled)',
  'select',
  'textarea',
  'a[href]',
  '[tabindex="0"]'
].join(', ')

function getBottomSheetSlot(slot: BottomSheetSlot, close: () => void): ReactNode {
  if (typeof slot === 'function') {
    return slot(close)
  }

  return slot
}

function getBottomSheetHeight(
  dragHeight: number | null,
  snap: string | number
): string {
  if (dragHeight != null) {
    return `${dragHeight}px`
  }

  if (snap === 'auto') {
    return 'auto'
  }

  if (typeof snap === 'number') {
    return `${snap}px`
  }

  return snap
}

function BottomSheet(props: BottomSheetProps): ReactElement {
  const {
    children,
    className,
    contained,
    defaultOpen: defaultOpenProp,
    defaultSnap: defaultSnapProp,
    footer,
    hideClose: hideCloseProp,
    label,
    open: openProp,
    padded,
    snap: snapProp,
    snapPoints,
    title,
    trigger,
    onOpenChange,
    onSnapChange
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const defaultSnap = defaultSnapProp || 0
  const shouldHideClose = hideCloseProp === true
  const t = useT()
  const autoId = useId()
  const [isOpen, setOpenRaw] = useControlled(openProp, defaultOpen)
  const [snap, setSnapRaw] = useControlled(snapProp, defaultSnap)
  const [dragHeight, setDragHeight] = useState<number | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLElement | SVGElement | null>(null)
  const dragRef = useRef<BottomSheetDrag | null>(null)
  const hasMovedRef = useRef(false)
  const dragEndRef = useRef(0)
  let snaps: Array<string | number> = BOTTOM_SHEET_DEFAULT_SNAPS

  if (snapPoints?.length) {
    snaps = snapPoints
  }

  const index = Math.max(0, Math.min(snaps.length - 1, snap))

  function setOpen(value: boolean): void {
    setOpenRaw(value)
    onOpenChange?.(value)
  }

  function setSnap(next: number): void {
    setSnapRaw(next)
    onSnapChange?.(next)
  }

  function close(): void {
    setOpen(false)
  }

  useEffect(() => {
    const panel = panelRef.current

    if (!isOpen || !panel) {
      return
    }

    const active = document.activeElement
    const canRestore = active instanceof HTMLElement || active instanceof SVGElement

    backRef.current = canRestore ? active : null

    const autofocus = panel.querySelector<HTMLElement>('[data-autofocus]')
    const focusTarget = autofocus || panel

    focusTarget.focus({ preventScroll: true })

    const root = document.documentElement
    const previous = root.style.overflow

    if (!contained) {
      root.style.overflow = 'hidden'
    }

    return () => {
      root.style.overflow = previous

      if (backRef.current && backRef.current.focus) {
        backRef.current.focus()
      }
    }
  }, [isOpen])

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close()

      return
    }

    const panel = panelRef.current
    const isNotTab = event.key !== 'Tab'

    if (isNotTab || !panel) {
      return
    }

    const focusable = panel.querySelectorAll<HTMLElement>(BOTTOM_SHEET_FOCUSABLE)

    if (!focusable.length) {
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement
    const isOnFirst = active === first || active === panel
    const isOnLast = active === last

    if (event.shiftKey && isOnFirst) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && isOnLast) {
      event.preventDefault()
      first.focus()
    }
  }

  function getMetrics(): BottomSheetMetrics | null {
    const overlay = overlayRef.current
    const panel = panelRef.current

    if (!overlay || !panel) {
      return null
    }

    const overlayHeight = overlay.clientHeight
    const height = panel.offsetHeight

    return {
      height,
      snapHeights: snaps.map((point) => {
        return mobileSnapPx(point, overlayHeight, height)
      })
    }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>): void {
    const target = event.target instanceof Element ? event.target : null
    const isNotPrimary = event.button > 0
    const isOnButton = Boolean(
      target && target.closest('button') && !target.closest('[data-handle]')
    )

    if (isNotPrimary || isOnButton) {
      return
    }

    const metrics = getMetrics()

    if (!metrics) {
      return
    }

    dragRef.current = {
      lastTime: event.timeStamp,
      lastY: event.clientY,
      snapHeights: metrics.snapHeights,
      startHeight: metrics.height,
      startY: event.clientY,
      velocity: 0
    }
    hasMovedRef.current = false

    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // synthetic or finished pointer
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const delta = event.clientY - drag.startY

    if (Math.abs(delta) >= 4) {
      hasMovedRef.current = true
    }

    if (!hasMovedRef.current) {
      return
    }

    const elapsed = Math.max(event.timeStamp - drag.lastTime, 1)
    const tallest = Math.max(...drag.snapHeights)

    drag.velocity = Math.max(-3, Math.min(3, (event.clientY - drag.lastY) / elapsed))
    drag.lastY = event.clientY
    drag.lastTime = event.timeStamp
    setDragHeight(Math.max(0, Math.min(tallest, drag.startHeight - delta)))
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    dragRef.current = null

    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }

    if (!drag || !hasMovedRef.current) {
      setDragHeight(null)

      return
    }

    dragEndRef.current = performance.now()

    const tallest = Math.max(...drag.snapHeights)
    const delta = event.clientY - drag.startY
    const current = Math.max(0, Math.min(tallest, drag.startHeight - delta))
    const settled = current - drag.velocity * 120
    let best = -1
    let bestDistance = Math.abs(settled)

    for (let position = 0; position < drag.snapHeights.length; position++) {
      const distance = Math.abs(settled - drag.snapHeights[position])

      if (distance < bestDistance) {
        bestDistance = distance
        best = position
      }
    }

    setDragHeight(null)

    if (best < 0) {
      close()

      return
    }

    if (best !== index) {
      setSnap(best)
    }
  }

  function onPointerCancel(): void {
    dragRef.current = null
    setDragHeight(null)
  }

  function stepSnap(direction: number): void {
    const next = Math.max(0, Math.min(snaps.length - 1, index + direction))

    if (next !== index) {
      setSnap(next)
    }
  }

  function onHandleKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      stepSnap(1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      stepSnap(-1)
    }
  }

  function onHandleClick(): void {
    if (performance.now() - dragEndRef.current < 100) {
      return
    }

    setSnap((index + 1) % snaps.length)
  }

  function onOpen(): void {
    setOpen(true)
  }

  function onScrimPointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (event.target === event.currentTarget) {
      close()
    }
  }

  function renderGrab(): ReactElement {
    const bar = h('span', { className: 'gds-mob-grab-bar' })

    if (snaps.length > 1) {
      return h('button', {
        'aria-label': t('mobile.sheet.resize', 'Resize sheet'),
        className: 'gds-mob-grab',
        'data-handle': true,
        type: 'button',
        onClick: onHandleClick,
        onKeyDown: onHandleKeyDown
      },
        bar
      )
    }

    return h('div', {
      'aria-hidden': true,
      className: 'gds-mob-grab',
      'data-handle': true
    },
      bar
    )
  }

  function renderTitle(): ReactElement {
    if (title) {
      return h('h2', {
        className: 'gds-mob-sheet-title',
        id: `${autoId}t`
      },
        title
      )
    }

    return h('span', { className: 'gds-mob-sheet-title' })
  }

  const height = getBottomSheetHeight(dragHeight, snaps[index])

  return h(React.Fragment, null,
    trigger && React.cloneElement(trigger as ReactElement<BottomSheetTriggerProps>, {
      'aria-haspopup': 'dialog',
      onClick: onOpen
    }),
    isOpen && h('div', {
      ref: overlayRef,
      className: cx('gds-mob-scrim', contained && 'is-contained'),
      onPointerDown: onScrimPointerDown
    },
      h('div', {
        ref: panelRef,
        'aria-label': title ? undefined : label,
        'aria-labelledby': title ? `${autoId}t` : undefined,
        'aria-modal': true,
        className: cx(
          'gds-mob-sheet',
          dragHeight != null && 'is-drag',
          className
        ),
        role: 'dialog',
        style: { height },
        tabIndex: -1,
        onKeyDown
      },
        h('div', {
          className: 'gds-mob-sheet-head',
          onPointerCancel,
          onPointerDown,
          onPointerMove,
          onPointerUp
        },
          renderGrab(),
          (title || !shouldHideClose) && h('div', { className: 'gds-mob-sheet-bar' },
            renderTitle(),
            !shouldHideClose && h(IconButton, {
              'aria-label': t('mobile.sheet.close', 'Close'),
              className: 'gds-mob-act',
              icon: 'close',
              variant: 'ghost',
              onClick: close
            })
          )
        ),
        h('div', { className: cx('gds-mob-sheet-body', padded && 'is-padded') },
          getBottomSheetSlot(children, close)
        ),
        footer && h('footer', { className: 'gds-mob-sheet-foot' },
          getBottomSheetSlot(footer, close)
        )
      )
    )
  )
}

export { BottomSheet }
