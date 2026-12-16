import { OVERLAY_FOCUSABLE, overlayChain } from '../../../../core/src/focus'
import { cx } from '../../../../core/src/utils'
import { useDismiss, useOpen, useOpenHandle } from '../../shared/hooks'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  FocusEvent as ReactFocusEvent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface PopoverProps {
  align?: 'start' | 'end'
  children?: ReactNode
  defaultOpen?: boolean
  label?: string
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  openOn?: 'click' | 'hover'
  trigger: ReactElement
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

interface PopoverTriggerProps {
  'aria-controls'?: string
  'aria-describedby'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: 'dialog'
  onClick?: (event: ReactMouseEvent) => void
}

function isPopoverElement(node: Element | null): node is HTMLElement | SVGElement {
  const isHtml = node instanceof HTMLElement
  const isSvg = node instanceof SVGElement

  return isHtml || isSvg
}

function PopoverField(props: PopoverProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    children,
    defaultOpen,
    label,
    open,
    openOn,
    trigger,
    width,
    onClose,
    onOpen
  } = props
  const autoId = useId()
  const [isOpen, setOpen] = useOpen({
    defaultOpen,
    open,
    onClose,
    onOpen
  })
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef(0)
  const freshRef = useRef(isOpen)
  const enteredRef = useRef(false)
  const isHover = openOn === 'hover'

  useOpenHandle(ref, setOpen)

  useDismiss(wrapRef, isOpen, () => setOpen(false))

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    const wrapper = wrapRef.current
    const panel = panelRef.current

    if (!isOpen) {
      freshRef.current = false
    }

    if (!isOpen || isHover || !wrapper || !panel) {
      return
    }

    const first = wrapper.firstElementChild
    const triggerElement = isPopoverElement(first) ? first : null

    if (!freshRef.current) {
      const focusable = panel.querySelector<HTMLElement>(OVERLAY_FOCUSABLE)
      const target = focusable || panel

      target.focus({ preventScroll: true })
    }

    return () => {
      const active = document.activeElement
      const hasNoFocus = !active || active === document.body
      const isInside = wrapRef.current?.contains(active) ?? false
      const isFocusLost = hasNoFocus || isInside

      if (enteredRef.current && triggerElement?.isConnected && isFocusLost) {
        triggerElement.focus({ preventScroll: true })
      }

      enteredRef.current = false
    }
  }, [isOpen])

  function scheduleOpen(next: boolean, delay: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setOpen(next), delay)
  }

  const source = trigger as ReactElement<PopoverTriggerProps>

  function getTriggerProps(): PopoverTriggerProps {
    if (isHover) {
      return { 'aria-describedby': isOpen ? autoId : undefined }
    }

    const onClick = overlayChain(source, () => setOpen(!isOpen))

    return {
      'aria-controls': autoId,
      'aria-expanded': isOpen,
      'aria-haspopup': 'dialog',
      onClick
    }
  }

  function onHoverEnter(): void {
    scheduleOpen(true, 300)
  }

  function onHoverLeave(): void {
    scheduleOpen(false, 150)
  }

  function onHoverFocus(): void {
    scheduleOpen(true, 0)
  }

  function onBlur(event: ReactFocusEvent<HTMLDivElement>): void {
    if (isHover) {
      scheduleOpen(false, 0)

      return
    }

    const wrapper = wrapRef.current
    const next = event.relatedTarget

    if (!isOpen || !wrapper || !(next instanceof Node)) {
      return
    }

    if (!wrapper.contains(next)) {
      setOpen(false)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const isEscape = event.key === 'Escape'

    if (isEscape && isOpen) {
      event.stopPropagation()
      setOpen(false)
    }
  }

  function onPanelFocus(): void {
    enteredRef.current = true
  }

  const triggerNode = React.cloneElement(source, getTriggerProps())

  return h('div', {
    ref: wrapRef,
    className: 'gds-pop-wrap gds-inline',
    onBlur,
    onFocus: isHover ? onHoverFocus : undefined,
    onKeyDown,
    onMouseEnter: isHover ? onHoverEnter : undefined,
    onMouseLeave: isHover ? onHoverLeave : undefined
  },
    triggerNode,
    isOpen && h('div', {
      ref: panelRef,
      'aria-label': isHover ? undefined : label,
      className: cx('gds-pop gds-popover', align === 'end' && 'is-end'),
      id: autoId,
      role: isHover ? undefined : 'dialog',
      style: width ? { width } : undefined,
      tabIndex: isHover ? undefined : -1,
      onFocus: onPanelFocus
    },
      children
    )
  )
}

const Popover = React.forwardRef<OpenHandle, PopoverProps>(PopoverField)

export { Popover }
