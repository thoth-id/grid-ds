import { cx } from '../../../../web/src/utils'
import { useIsoLayoutEffect, useOpen, useOpenHandle } from '../../shared/hooks'
import { React, ReactDOM, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardedRef, KeyboardEvent as ReactKeyboardEvent, ReactElement, ReactNode } from 'react'

export interface TooltipProps {
  children: ReactElement
  content: ReactNode
  defaultOpen?: boolean
  delay?: number
  /** Controlled state. The tooltip asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** `right` opens on the left when it does not fit */
  side?: 'top' | 'bottom' | 'right'
  onClose?: () => void
  onOpen?: () => void
}

interface TooltipPosition {
  density: string | null
  isBelow: boolean
  left: number
  /** Beside the element, for `side="right"` */
  side: 'right' | 'left' | null
  theme: string | null
  top: number
}

const TOOLTIP_GAP = 6

const WINDOW_MARGIN = 8

function renderTooltipPortal(node: ReactElement): ReactElement {
  return ReactDOM.createPortal(node, document.body)
}

function TooltipField(props: TooltipProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    children,
    content,
    defaultOpen,
    delay,
    open,
    side,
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
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const tipRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef(0)
  const isBottom = side === 'bottom'

  useOpenHandle(ref, setOpen)

  useEffect(() => () => clearTimeout(timerRef.current), [])

  useIsoLayoutEffect(() => {
    if (!isOpen) {
      return
    }

    function place(): void {
      const wrapper = wrapRef.current

      if (!wrapper) {
        return
      }

      const rect = wrapper.getBoundingClientRect()
      const themeRoot = wrapper.closest('[data-gds-theme]')
      const densityRoot = wrapper.closest('[data-gds-density]')
      const root = wrapper.ownerDocument.documentElement
      const width = tipRef.current?.offsetWidth ?? 0
      const height = tipRef.current?.offsetHeight ?? 0
      const fitsAbove = rect.top - TOOLTIP_GAP - height >= WINDOW_MARGIN
      const fitsBelow = rect.bottom + TOOLTIP_GAP + height <= root.clientHeight - WINDOW_MARGIN
      // Like the GPUI tooltip: it opens on the other side when its own does not fit and the other
      // does, and shifts sideways to stay inside the window.
      const isBelow = isBottom ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow
      const center = rect.left + rect.width / 2
      const lowest = WINDOW_MARGIN + width / 2
      const highest = root.clientWidth - WINDOW_MARGIN - width / 2
      const left = lowest > highest ? center : Math.min(Math.max(center, lowest), highest)

      if (side === 'right') {
        const fitsRight = rect.right + TOOLTIP_GAP + width <= root.clientWidth - WINDOW_MARGIN

        setPosition({
          density: densityRoot?.getAttribute('data-gds-density') ?? null,
          isBelow: false,
          left: fitsRight ? rect.right + TOOLTIP_GAP : rect.left - TOOLTIP_GAP,
          side: fitsRight ? 'right' : 'left',
          theme: themeRoot?.getAttribute('data-gds-theme') ?? null,
          top: rect.top + rect.height / 2
        })

        return
      }

      setPosition({
        density: densityRoot?.getAttribute('data-gds-density') ?? null,
        isBelow,
        left,
        side: null,
        theme: themeRoot?.getAttribute('data-gds-theme') ?? null,
        top: isBelow ? rect.bottom + TOOLTIP_GAP : rect.top - TOOLTIP_GAP
      })
    }

    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)

    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [isOpen, side])

  function show(): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setOpen(true), delay ?? 400)
  }

  function hide(): void {
    clearTimeout(timerRef.current)
    setOpen(false)
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLSpanElement>): void {
    if (event.key === 'Escape') {
      hide()
    }
  }

  const anchor = children as ReactElement<{ 'aria-describedby'?: string }>
  const tip = h('span', {
    ref: tipRef,
    'data-gds-density': position?.density || undefined,
    'data-gds-theme': position?.theme || undefined,
    className: cx(
      'gds-tip',
      (position ? position.isBelow : isBottom) && 'is-bottom',
      position?.side && `is-${position.side}`
    ),
    id: autoId,
    role: 'tooltip',
    style: position ? { left: position.left, top: position.top } : { visibility: 'hidden' }
  },
    content
  )

  return h('span', {
    ref: wrapRef,
    className: 'gds-tip-wrap',
    onBlur: hide,
    onFocus: show,
    onKeyDown,
    onMouseEnter: show,
    onMouseLeave: hide
  },
    React.cloneElement(anchor, { 'aria-describedby': isOpen ? autoId : undefined }),
    isOpen && renderTooltipPortal(tip)
  )
}

const Tooltip = React.forwardRef<OpenHandle, TooltipProps>(TooltipField)

export { Tooltip }
