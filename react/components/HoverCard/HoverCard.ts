import { cx } from '../../../core/lib/utils'
import { useControlled } from '../../shared/hooks'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type {
  FocusEvent,
  KeyboardEvent,
  PointerEvent,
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
  const [open, setOpen] = useControlled(openProp, defaultOpen)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef(0)
  const openAfter = openDelay ?? 700
  const closeAfter = closeDelay ?? 300

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function updateOpen(next: boolean): void {
    setOpen(next)
    onOpenChange?.(next)
  }

  function later(next: boolean, ms: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => updateOpen(next), ms)
  }

  function onPointer(event: PointerEvent<HTMLSpanElement>, next: boolean): void {
    if (event.pointerType !== 'touch') {
      later(next, next ? openAfter : closeAfter)
    }
  }

  function onPointerEnter(event: PointerEvent<HTMLSpanElement>): void {
    onPointer(event, true)
  }

  function onPointerLeave(event: PointerEvent<HTMLSpanElement>): void {
    onPointer(event, false)
  }

  function onFocus(): void {
    later(true, openAfter)
  }

  function onBlur(event: FocusEvent<HTMLSpanElement>): void {
    const wrapper = wrapRef.current
    const next = event.relatedTarget instanceof Node ? event.relatedTarget : null

    if (wrapper && !wrapper.contains(next)) {
      later(false, closeAfter)
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLSpanElement>): void {
    const isEscape = event.key === 'Escape'

    if (isEscape && open) {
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
      { 'aria-describedby': open ? autoId : undefined }
    ),
    open && h('div', {
      className: cx('gds-pop gds-hovercard', align === 'end' && 'is-end', className),
      id: autoId,
      style: width ? { width } : undefined
    }, children)
  )
}

export { HoverCard }
