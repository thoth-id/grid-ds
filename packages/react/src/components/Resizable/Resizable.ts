import { resizableInit, resizableRange, resizableSplit } from '../../../../web/src/layout'
import { cx } from '../../../../web/src/utils'
import { focusFromPointer } from '../../shared/focus'
import { useControlled } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { React, h, useId, useRef, useState } from '../../shared/react'
import type {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface ResizablePanelProps {
  children?: ReactNode
  className?: string
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number
  /** Names the handle after this panel for screen readers. */
  label?: string
  /** Largest size in percent (default 100). */
  maxSize?: number
  /** Smallest size in percent (default 10). */
  minSize?: number
}

export interface ResizableProps {
  children?: ReactNode
  className?: string
  defaultSizes?: number[]
  direction?: 'horizontal' | 'vertical'
  sizes?: number[]
  /** Percent moved by one arrow key press (default 5). */
  step?: number
  style?: CSSProperties
  onLayout?: (sizes: number[]) => void
}

interface ResizableRange {
  hi: number
  lo: number
}

interface ResizableDrag {
  available: number
  base: number[]
  from: number
  index: number
}

function getResizableTarget(
  key: string,
  decrementKey: string,
  incrementKey: string,
  current: number,
  step: number,
  range: ResizableRange
): number | null {
  if (key === decrementKey) {
    return current - step
  }

  if (key === incrementKey) {
    return current + step
  }

  if (key === 'Home') {
    return range.lo
  }

  if (key === 'End') {
    return range.hi
  }

  return null
}

function ResizablePanel(props: ResizablePanelProps): ReactElement {
  const {
    children
  } = props

  return h(React.Fragment, null, children)
}

function Resizable(props: ResizableProps): ReactElement {
  const {
    children,
    className,
    defaultSizes,
    direction,
    sizes: sizesProp,
    step,
    style,
    onLayout
  } = props
  const t = useT()
  const panels = React.Children.toArray(children)
    .filter(React.isValidElement<ResizablePanelProps>)
  const isVertical = direction === 'vertical'
  const autoId = useId()
  const [storedSizes, setSizes] = useControlled<number[] | null>(sizesProp, null)
  const hasStoredSizes = storedSizes?.length === panels.length
  const sizes = hasStoredSizes ? storedSizes : resizableInit(panels, defaultSizes)
  const [dragging, setDragging] = useState(-1)
  const rootRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<ResizableDrag | null>(null)
  const stepSize = step || 5
  const limits = panels.map((panel) => ({
    max: panel.props.maxSize ?? 100,
    min: panel.props.minSize ?? 10
  }))

  function commit(next: number[]): void {
    setSizes(next)

    onLayout?.(next.map((value) => Math.round(value * 100) / 100))
  }

  function onDown(index: number, event: ReactPointerEvent<HTMLDivElement>): void {
    const isPrimaryButton = event.button === 0
    const root = rootRef.current

    if (!isPrimaryButton || !root) {
      return
    }

    const rect = root.getBoundingClientRect()

    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // synthetic or finished pointer
    }

    const size = isVertical ? rect.height : rect.width
    const available = Math.max(1, size - 2 - (panels.length - 1))

    focusFromPointer(event.currentTarget)
    dragRef.current = {
      available,
      base: sizes.slice(),
      from: isVertical ? event.clientY : event.clientX,
      index
    }
    setDragging(index)
  }

  function onMove(event: ReactPointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const position = isVertical ? event.clientY : event.clientX
    const delta = (position - drag.from) / drag.available * 100

    const next = resizableSplit(
      drag.base,
      limits,
      drag.index,
      drag.base[drag.index] + delta
    )

    commit(next)
  }

  function onUp(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!dragRef.current) {
      return
    }

    dragRef.current = null
    setDragging(-1)

    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      // already released
    }
  }

  function onKey(index: number, event: ReactKeyboardEvent<HTMLDivElement>): void {
    const decrementKey = isVertical ? 'ArrowUp' : 'ArrowLeft'
    const incrementKey = isVertical ? 'ArrowDown' : 'ArrowRight'
    const range = resizableRange(sizes, limits, index)
    const target = getResizableTarget(
      event.key,
      decrementKey,
      incrementKey,
      sizes[index],
      stepSize,
      range
    )

    if (target === null) {
      return
    }

    const next = resizableSplit(sizes, limits, index, target)

    event.preventDefault()
    commit(next)
  }

  function getHandleLabel(label: string | undefined): string {
    if (label) {
      return t('resizable.resize', { name: label })
    }

    return t('resizable.resizePanels')
  }

  function renderHandle(handle: number): ReactElement {
    const range = resizableRange(sizes, limits, handle)

    function onHandleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
      onKey(handle, event)
    }

    function onHandlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
      onDown(handle, event)
    }

    return h('div', {
      key: 'h' + handle,
      'aria-controls': autoId + 'p' + handle,
      'aria-label': getHandleLabel(panels[handle].props.label),
      'aria-orientation': isVertical ? 'horizontal' : 'vertical',
      'aria-valuemax': Math.round(range.hi),
      'aria-valuemin': Math.round(range.lo),
      'aria-valuenow': Math.round(sizes[handle]),
      className: cx('gds-resize-handle', dragging === handle && 'is-drag'),
      role: 'separator',
      tabIndex: 0,
      onKeyDown: onHandleKeyDown,
      onLostPointerCapture: onUp,
      onPointerCancel: onUp,
      onPointerDown: onHandlePointerDown,
      onPointerMove: onMove,
      onPointerUp: onUp
    })
  }

  const nodes: ReactElement[] = []

  for (const [index, panel] of panels.entries()) {
    if (index > 0) {
      nodes.push(renderHandle(index - 1))
    }

    nodes.push(h('div', {
      key: 'p' + index,
      className: cx('gds-resize-panel', panel.props.className),
      id: autoId + 'p' + index,
      style: { flex: sizes[index] + ' 1 0px' }
    },
      panel.props.children
    ))
  }

  return h('div', {
    ref: rootRef,
    className: cx(
      'gds-resize',
      isVertical ? 'gds-resize--v' : 'gds-resize--h',
      dragging >= 0 && 'is-drag',
      className
    ),
    style
  },
    nodes
  )
}

export { Resizable, ResizablePanel }
