import { overlayChain } from '../../../../web/src/focus'
import { cx } from '../../../../web/src/utils'
import { useAnchor } from '../../shared/anchor'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  FocusEvent as ReactFocusEvent,
  ForwardedRef,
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
  const isHover = openOn === 'hover'
  const panelRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef(0)
  const anchor = useAnchor({
    defaultOpen,
    focusOut: !isHover,
    getTrigger: getTriggerElement,
    handle: ref,
    open,
    panel: isHover ? undefined : panelRef,
    restoreFocus: !isHover,
    onClose,
    onOpen
  })
  const isOpen = anchor.open

  function getTriggerElement(): HTMLElement | null {
    const first = anchor.wrap.current?.firstElementChild ?? null

    return isPopoverElement(first) ? first : null
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function scheduleOpen(next: boolean, delay: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => anchor.setOpen(next), delay)
  }

  const source = trigger as ReactElement<PopoverTriggerProps>

  function getTriggerProps(): PopoverTriggerProps {
    if (isHover) {
      return { 'aria-describedby': isOpen ? autoId : undefined }
    }

    const onClick = overlayChain(source, anchor.toggle)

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
    } else {
      anchor.props.onBlur(event)
    }
  }

  function onFocus(): void {
    anchor.props.onFocus()

    if (isHover) {
      onHoverFocus()
    }
  }

  const triggerNode = React.cloneElement(source, getTriggerProps())

  return h('div', {
    ref: anchor.wrap,
    className: 'gds-pop-wrap gds-inline',
    onBlur,
    onFocus,
    onKeyDown: anchor.props.onKeyDown,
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
      tabIndex: isHover ? undefined : -1
    },
      children
    )
  )
}

const Popover = React.forwardRef<OpenHandle, PopoverProps>(PopoverField)

export { Popover }
