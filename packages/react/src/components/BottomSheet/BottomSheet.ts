import { focusWithRing } from '../../../../web/src/focus'
import { mobileSnapPx } from '../../../../web/src/layout'
import { cx } from '../../../../web/src/utils'
import { IconButton } from '../IconButton/IconButton'
import { useControlled, useOpen, useOpenHandle } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { warnOnce } from '../../shared/dev'
import { createOverlayTrigger, renderOverlayTrigger } from '../../shared/overlays'
import type { OverlayTriggerProps } from '../../shared/overlays'
import { PartIdsProvider, findPart, splitParts, usePartIds, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface BottomSheetProps {
  /** `BottomSheet.Trigger`, `.Header`, `.Content` and `.Footer`. The header always sits under the grab handle. */
  children?: ReactNode
  className?: string
  contained?: boolean
  defaultOpen?: boolean
  defaultSnap?: number
  /** Accessible name when there is no `BottomSheet.Title`. */
  label?: string
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** Adds padding to the content. */
  padded?: boolean
  /** Shows the close button in the header. Defaults to true. */
  showClose?: boolean
  snap?: number
  snapPoints?: Array<string | number>
  onClose?: () => void
  onOpen?: () => void
  onSnapChange?: (index: number) => void
}

export type BottomSheetTriggerProps = OverlayTriggerProps

export interface BottomSheetPartProps {
  children?: ReactNode
}

export interface BottomSheetSlotProps {
  /** A function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode)
}

export interface BottomSheetComponent
  extends ForwardRefExoticComponent<BottomSheetProps & RefAttributes<OpenHandle>> {
  Content: (props: BottomSheetSlotProps) => ReactElement
  Footer: (props: BottomSheetSlotProps) => ReactElement
  Header: (props: BottomSheetPartProps) => ReactElement
  Title: (props: BottomSheetPartProps) => ReactElement
  Trigger: (props: BottomSheetTriggerProps) => ReactElement
}

interface BottomSheetContextValue {
  close: () => void
  padded: boolean
}

interface BottomSheetDrag {
  lastTime: number
  lastY: number
  snapHeights: number[]
  startHeight: number
  startY: number
  velocity: number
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

const BottomSheetTrigger = createOverlayTrigger('BottomSheetTrigger')

const BottomSheetContext = React.createContext<BottomSheetContextValue>({
  close: () => undefined,
  padded: false
})

function BottomSheetHeader(props: BottomSheetPartProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function BottomSheetTitle(props: BottomSheetPartProps): ReactElement {
  const {
    children
  } = props
  const ids = usePartIds()

  return h('h2', {
    className: 'gds-mob-sheet-title',
    id: ids?.titleId
  },
    children
  )
}

function BottomSheetContent(props: BottomSheetSlotProps): ReactElement {
  const {
    children
  } = props
  const { close, padded } = React.useContext(BottomSheetContext)

  return h('div', { className: cx('gds-mob-sheet-body', padded && 'is-padded') },
    typeof children === 'function' ? children(close) : children
  )
}

function BottomSheetFooter(props: BottomSheetSlotProps): ReactElement {
  const {
    children
  } = props
  const { close } = React.useContext(BottomSheetContext)

  return h('footer', { className: 'gds-mob-sheet-foot' },
    typeof children === 'function' ? children(close) : children
  )
}

function clampBottomSheet(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, value))
}

function getBottomSheetHeight(
  dragHeight: number | null,
  snap: string | number
): string {
  if (dragHeight !== null) {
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

function BottomSheetField(props: BottomSheetProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    children,
    className,
    contained,
    defaultOpen,
    defaultSnap: defaultSnapProp,
    label,
    open,
    padded,
    showClose: showCloseProp,
    snap: snapProp,
    snapPoints,
    onClose,
    onOpen: onOpenProp,
    onSnapChange
  } = props
  const defaultSnap = defaultSnapProp || 0
  const shouldShowClose = showCloseProp !== false
  const t = useT()
  const autoId = useId()
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen: onOpenProp
  })
  const [snap, setSnapRaw] = useControlled(snapProp, defaultSnap)
  const [dragHeight, setDragHeight] = useState<number | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLElement | SVGElement | null>(null)
  const dragRef = useRef<BottomSheetDrag | null>(null)
  const hasMovedRef = useRef(false)
  const dragEndRef = useRef(0)
  let snaps: Array<string | number> = BOTTOM_SHEET_DEFAULT_SNAPS

  useOpenHandle(ref, setOpen)

  if (snapPoints?.length) {
    snaps = snapPoints
  }

  const index = clampBottomSheet(snap, 0, snaps.length - 1)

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

    if (autofocus) {
      focusWithRing(autofocus)
    } else {
      panel.focus({ preventScroll: true })
    }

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

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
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

    const shouldWrapToLast = event.shiftKey && isOnFirst
    const shouldWrapToFirst = !event.shiftKey && isOnLast

    if (shouldWrapToLast) {
      event.preventDefault()
      last.focus()
    } else if (shouldWrapToFirst) {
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

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    const target = event.target instanceof Element ? event.target : null
    const isNotPrimary = event.button > 0
    const closestButton = target?.closest('button')
    const closestHandle = target?.closest('[data-handle]')
    const isOnButton = Boolean(closestButton && !closestHandle)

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

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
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

    drag.velocity = clampBottomSheet((event.clientY - drag.lastY) / elapsed, -3, 3)
    drag.lastY = event.clientY
    drag.lastTime = event.timeStamp
    setDragHeight(clampBottomSheet(drag.startHeight - delta, 0, tallest))
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>): void {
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
    const current = clampBottomSheet(drag.startHeight - delta, 0, tallest)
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
    const next = clampBottomSheet(index + direction, 0, snaps.length - 1)

    if (next !== index) {
      setSnap(next)
    }
  }

  function onHandleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault()
        stepSnap(1)
        break

      case 'ArrowDown':
        event.preventDefault()
        stepSnap(-1)
        break
    }
  }

  function onHandleClick(): void {
    const isRecentDrag = performance.now() - dragEndRef.current < 100

    if (isRecentDrag) {
      return
    }

    setSnap((index + 1) % snaps.length)
  }

  function onOpen(): void {
    setOpen(true)
  }

  function onScrimPointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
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

  const height = getBottomSheetHeight(dragHeight, snaps[index])
  const { rest: untriggered } = splitParts(children, BottomSheetTrigger)
  const { parts: headers, rest: body } = splitParts(untriggered, BottomSheetHeader)
  const header = headers[0]
  const hasTitle = Boolean(findPart(children, BottomSheetTitle, [BottomSheetHeader]))

  warnLooseParts(
    'BottomSheet',
    children,
    [BottomSheetTrigger, BottomSheetHeader, BottomSheetContent, BottomSheetFooter],
    [BottomSheetTrigger, BottomSheetHeader]
  )

  if (!hasTitle && !label) {
    warnOnce('BottomSheet:name', 'BottomSheet has no accessible name. Add a BottomSheet.Title or pass `label`.')
  }

  const ids = {
    descriptionId: `${autoId}d`,
    titleId: `${autoId}t`
  }

  return h(React.Fragment, null,
    renderOverlayTrigger(children, BottomSheetTrigger, onOpen),
    isOpen && h('div', {
      ref: overlayRef,
      className: cx('gds-mob-scrim', contained && 'is-contained'),
      onPointerDown: onScrimPointerDown
    },
      h('div', {
        ref: panelRef,
        'aria-label': hasTitle ? undefined : label,
        'aria-labelledby': hasTitle ? ids.titleId : undefined,
        'aria-modal': true,
        className: cx(
          'gds-mob-sheet',
          dragHeight !== null && 'is-drag',
          className
        ),
        role: 'dialog',
        style: { height },
        tabIndex: -1,
        onKeyDown
      },
        h(BottomSheetContext.Provider, { value: { close, padded: Boolean(padded) } },
          h(PartIdsProvider, { ids },
            h('div', {
              className: 'gds-mob-sheet-head',
              onPointerCancel,
              onPointerDown,
              onPointerMove,
              onPointerUp
            },
              renderGrab(),
              (header || shouldShowClose) && h('div', { className: 'gds-mob-sheet-bar' },
                header ? header.props.children : h('span', { className: 'gds-mob-sheet-title' }),
                shouldShowClose && h(IconButton, {
                  'aria-label': t('mobile.sheet.close', 'Close'),
                  className: 'gds-mob-act',
                  icon: 'close',
                  variant: 'ghost',
                  onClick: close
                })
              )
            ),
            body
          )
        )
      )
    )
  )
}

const BottomSheetBase = React.forwardRef<OpenHandle, BottomSheetProps>(BottomSheetField)

const BottomSheet: BottomSheetComponent = Object.assign(BottomSheetBase, {
  Content: BottomSheetContent,
  Footer: BottomSheetFooter,
  Header: BottomSheetHeader,
  Title: BottomSheetTitle,
  Trigger: BottomSheetTrigger
})

export {
  BottomSheet,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger
}
