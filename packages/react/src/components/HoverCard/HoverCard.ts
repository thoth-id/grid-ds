import { cx } from '../../../../web/src/utils'
import { usePlacement } from '../../shared/anchor'
import { useOpen, useOpenHandle } from '../../shared/hooks'
import { warnOnce } from '../../shared/dev'
import { createOverlayTrigger } from '../../shared/overlays'
import { findPart, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  FocusEvent as ReactFocusEvent,
  ForwardRefExoticComponent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface HoverCardProps {
  align?: 'start' | 'end'
  /** `HoverCard.Trigger` and `HoverCard.Content`. */
  children?: ReactNode
  className?: string
  closeDelay?: number
  defaultOpen?: boolean
  /** Controlled state. The card asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  openDelay?: number
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

export interface HoverCardTriggerProps {
  /** The one element the card describes. The card opens on hover and focus, not on click. */
  children: ReactElement
}

export interface HoverCardContentProps {
  children?: ReactNode
}

export interface HoverCardComponent extends ForwardRefExoticComponent<HoverCardProps & RefAttributes<OpenHandle>> {
  Content: (props: HoverCardContentProps) => ReactElement
  Trigger: (props: HoverCardTriggerProps) => ReactElement
}

interface Shown {
  id: string
  close: () => void
}

const HoverCardTrigger = createOverlayTrigger('HoverCardTrigger')

// Read by HoverCard, which renders it inside the card; on its own it only passes its children.
function HoverCardContent(props: HoverCardContentProps): ReactElement {
  return h(React.Fragment, null, props.children)
}

// The open card. Opening another one closes it at once.
let shown: Shown | null = null

function claim(next: Shown): void {
  const previous = shown

  shown = next

  if (previous && previous.id !== next.id) {
    previous.close()
  }
}

function release(id: string): void {
  if (shown?.id === id) {
    shown = null
  }
}

function HoverCardField(props: HoverCardProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    children,
    className,
    closeDelay,
    defaultOpen,
    open,
    openDelay,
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
  const triggerChild = findPart(children, HoverCardTrigger)?.props.children
  const content = findPart(children, HoverCardContent)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef(0)
  const openAfter = openDelay ?? 700
  const closeAfter = closeDelay ?? 300

  warnLooseParts('HoverCard', children, [HoverCardTrigger, HoverCardContent], [HoverCardTrigger, HoverCardContent])

  if (!React.isValidElement(triggerChild)) {
    warnOnce('HoverCard:trigger', 'HoverCard has no trigger. Put one element in HoverCard.Trigger.')
  }

  useOpenHandle(ref, setOpen)
  usePlacement(() => wrapRef.current?.querySelector<HTMLElement>('.gds-hovercard') ?? null, isOpen)

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current)
      release(autoId)
    }
  }, [autoId])

  useEffect(() => {
    if (isOpen) {
      claim({ id: autoId, close })
    } else {
      release(autoId)
    }
    // `close` only reads refs and the stable setOpen.
  }, [autoId, isOpen])

  function close(): void {
    clearTimeout(timerRef.current)
    setOpen(false)
  }

  function scheduleOpen(next: boolean, delay: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setOpen(next), delay)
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
      close()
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
    React.isValidElement<{ 'aria-describedby'?: string }>(triggerChild) && React.cloneElement(
      triggerChild,
      { 'aria-describedby': isOpen ? autoId : undefined }
    ),
    isOpen && h('div', {
      className: cx('gds-pop gds-hovercard', align === 'end' && 'is-end', className),
      id: autoId,
      style: width ? { width } : undefined
    },
      content?.props.children
    )
  )
}

const HoverCardBase = React.forwardRef<OpenHandle, HoverCardProps>(HoverCardField)

const HoverCard: HoverCardComponent = Object.assign(HoverCardBase, {
  Content: HoverCardContent,
  Trigger: HoverCardTrigger
})

export { HoverCard, HoverCardContent, HoverCardTrigger }
