import { OVERLAY_FOCUSABLE, overlayChain } from '../../../core/lib/focus'
import { cx } from '../../../core/lib/utils'
import { useDismiss } from '../../shared/hooks'
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type {
  FocusEvent,
  KeyboardEvent,
  MouseEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface PopoverProps {
  align?: 'start' | 'end'
  children?: ReactNode
  defaultOpen?: boolean
  label?: string
  openOn?: 'click' | 'hover'
  trigger: ReactElement
  width?: number | string
}

interface PopoverTriggerProps {
  'aria-controls'?: string
  'aria-describedby'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: 'dialog'
  onClick?: (event: MouseEvent) => void
}

function isPopoverElement(node: Element | null): node is HTMLElement | SVGElement {
  const isHtml = node instanceof HTMLElement
  const isSvg = node instanceof SVGElement

  return isHtml || isSvg
}

function Popover(props: PopoverProps): ReactElement {
  const {
    align,
    children,
    defaultOpen: defaultOpenProp,
    label,
    openOn,
    trigger,
    width
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const autoId = useId()
  const [open, setOpen] = useState(defaultOpen)
  const wrapRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef(0)
  const freshRef = useRef(defaultOpen)
  const enteredRef = useRef(false)
  const isHover = openOn === 'hover'

  useDismiss(wrapRef, open, () => setOpen(false))

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useEffect(() => {
    const wrapper = wrapRef.current
    const panel = panelRef.current

    if (!open) {
      freshRef.current = false
    }

    if (!open || isHover || !wrapper || !panel) {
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
      const isInside = Boolean(wrapRef.current && wrapRef.current.contains(active))
      const isFocusLost = hasNoFocus || isInside

      if (enteredRef.current && triggerElement?.isConnected && isFocusLost) {
        triggerElement.focus({ preventScroll: true })
      }

      enteredRef.current = false
    }
  }, [open])

  function later(next: boolean, ms: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setOpen(next), ms)
  }

  const source = trigger as ReactElement<PopoverTriggerProps>

  function getTriggerProps(): PopoverTriggerProps {
    if (isHover) {
      return { 'aria-describedby': open ? autoId : undefined }
    }

    const onClick = overlayChain(source, () => setOpen(!open))

    return {
      'aria-controls': autoId,
      'aria-expanded': open,
      'aria-haspopup': 'dialog',
      onClick
    }
  }

  function onHoverEnter(): void {
    later(true, 300)
  }

  function onHoverLeave(): void {
    later(false, 150)
  }

  function onHoverFocus(): void {
    later(true, 0)
  }

  function onBlur(event: FocusEvent<HTMLDivElement>): void {
    if (isHover) {
      later(false, 0)

      return
    }

    const wrapper = wrapRef.current
    const next = event.relatedTarget

    if (!open || !wrapper || !(next instanceof Node)) {
      return
    }

    if (!wrapper.contains(next)) {
      setOpen(false)
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const isEscape = event.key === 'Escape'

    if (isEscape && open) {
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
    open && h('div', {
      ref: panelRef,
      'aria-label': isHover ? undefined : label,
      className: cx('gds-pop gds-popover', align === 'end' && 'is-end'),
      id: autoId,
      role: isHover ? undefined : 'dialog',
      style: width ? { width } : undefined,
      tabIndex: isHover ? undefined : -1,
      onFocus: onPanelFocus
    }, children)
  )
}

export { Popover }
