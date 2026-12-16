import { cx } from '../../../../core/src/utils'
import { useIsoLayoutEffect } from '../../shared/hooks'
import { React, ReactDOM, h, useEffect, useId, useRef, useState } from '../../shared/react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement, ReactNode } from 'react'

export interface TooltipProps {
  children: ReactElement
  content: ReactNode
  defaultOpen?: boolean
  delay?: number
  side?: 'top' | 'bottom'
}

interface TooltipPosition {
  density: string | null
  left: number
  theme: string | null
  top: number
}

function renderTooltipPortal(node: ReactElement): ReactElement {
  return ReactDOM.createPortal(node, document.body)
}

function Tooltip(props: TooltipProps): ReactElement {
  const {
    children,
    content,
    defaultOpen: defaultOpenProp,
    delay,
    side
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const autoId = useId()
  const [isOpen, setOpen] = useState(defaultOpen)
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const timerRef = useRef(0)
  const isBottom = side === 'bottom'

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

      setPosition({
        density: densityRoot?.getAttribute('data-gds-density') ?? null,
        left: rect.left + rect.width / 2,
        theme: themeRoot?.getAttribute('data-gds-theme') ?? null,
        top: isBottom ? rect.bottom + 6 : rect.top - 6
      })
    }

    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)

    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [isOpen, isBottom])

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
    'data-gds-density': position?.density || undefined,
    'data-gds-theme': position?.theme || undefined,
    className: cx('gds-tip', isBottom && 'is-bottom'),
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

export { Tooltip }
