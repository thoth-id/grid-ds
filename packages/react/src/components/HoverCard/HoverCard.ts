import { cx } from '../../../../core/src/utils'
import { useControlled } from '../../shared/hooks'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type {
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface HoverCardProps {
  align?: 'start' | 'end'
  children: ReactNode
  className?: string
  closeDelay?: number
  defaultOpen?: boolean
  open?: boolean
  openDelay?: number
  trigger: ReactElement
  width?: number | string
  onOpenChange?: (open: boolean) => void
}

function HoverCard(props: HoverCardProps): ReactElement {
  const {
    align,
    children,
    className,
    closeDelay,
    defaultOpen: defaultOpenProp,
    open: openProp,
    openDelay,
    trigger,
    width,
    onOpenChange
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const autoId = useId()
  const [isOpen, setOpen] = useControlled(openProp, defaultOpen)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef(0)
  const openAfter = openDelay ?? 700
  const closeAfter = closeDelay ?? 300

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
    }
  }, [])

  function updateOpen(next: boolean): void {
    setOpen(next)
    onOpenChange?.(next)
  }

  function scheduleOpen(next: boolean, delay: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => updateOpen(next), delay)
  }

  function onPointer(event: ReactPointerEvent<HTMLSpanElement>, next: boolean): void {
    if (event.pointerType !== 'touch') {
      scheduleOpen(next, next ? openAfter : closeAfter)
    }
  }

  function onPointerEnter(event: ReactPointerEvent<HTMLSpanElement>): void {
    onPointer(event, true)
  }

  function onPointerLeave(event: ReactPointerEvent<HTMLSpanElement>): void {
    onPointer(event, false)
  }

  function onFocus(): void {
    scheduleOpen(true, openAfter)
  }

  function onBlur(event: ReactFocusEvent<HTMLSpanElement>): void {
    const wrapper = wrapRef.current
    const next = event.relatedTarget instanceof Node ? event.relatedTarget : null

    if (wrapper && !wrapper.contains(next)) {
      scheduleOpen(false, closeAfter)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLSpanElement>): void {
    const isEscape = event.key === 'Escape'

    if (isEscape && isOpen) {
      event.stopPropagation()
      clearTimeout(timerRef.current)
      updateOpen(false)
    }
  }

  return h('span', {
    ref: wrapRef,
    className: 'gds-pop-wrap gds-inline',
    onBlur,
    onFocus,
    onKeyDown,
    onPointerEnter,
    onPointerLeave
  },
    React.cloneElement(
      trigger as ReactElement<{ 'aria-describedby'?: string }>,
      { 'aria-describedby': isOpen ? autoId : undefined }
    ),
    isOpen && h('div', {
      className: cx('gds-pop gds-hovercard', align === 'end' && 'is-end', className),
      id: autoId,
      style: width ? { width } : undefined
    },
      children
    )
  )
}

export { HoverCard }
