import { React, useEffect, useRef, useState } from './react'
import type { OpenHandle } from './types'
import type {
  FocusEvent as ReactFocusEvent,
  ForwardedRef,
  KeyboardEvent as ReactKeyboardEvent,
  RefObject
} from 'react'

export interface RovingItem<V> {
  disabled?: boolean
  value: V
}

const useIsoLayoutEffect = typeof window === 'undefined'
  ? useEffect
  : React.useLayoutEffect

// An empty box is one line: its scroll height would count a wrapped placeholder.
function fitHeight(element: HTMLTextAreaElement, maxRows: number): void {
  element.style.height = 'auto'

  if (!element.value) {
    element.style.overflowY = 'hidden'

    return
  }

  const style = getComputedStyle(element)
  const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
  const paddings = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  const lineHeight = parseFloat(style.lineHeight) || 20
  const maxHeight = lineHeight * maxRows + paddings + borders
  const fullHeight = element.scrollHeight + borders

  element.style.height = Math.min(fullHeight, maxHeight) + 'px'
  element.style.overflowY = fullHeight > maxHeight ? 'auto' : 'hidden'
}

/** Keeps a text area as tall as its text, up to `maxRows`, also when its width changes. */
function useFitHeight(ref: RefObject<HTMLTextAreaElement | null>, value: string, maxRows = Infinity): void {
  useIsoLayoutEffect(() => {
    const element = ref.current

    if (!element) {
      return
    }

    let width = element.offsetWidth
    let frame = 0

    fitHeight(element, maxRows)

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    // The text wraps again when the width changes, such as when the shell switches to phone mode.
    // Only the width counts: the height set here would otherwise call back without end.
    const observer = new ResizeObserver(() => {
      if (element.offsetWidth === width) {
        return
      }

      width = element.offsetWidth
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => fitHeight(element, maxRows))
    })

    observer.observe(element)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [value, maxRows])
}

/** Follows a media query. It is false on the server and on the first render, then set before paint. */
function useMediaQuery(query: string): boolean {
  const [isMatch, setMatch] = useState(false)

  useIsoLayoutEffect(() => {
    if (!window.matchMedia) {
      return
    }

    const list = window.matchMedia(query)

    function onChange(): void {
      setMatch(list.matches)
    }

    onChange()
    list.addEventListener('change', onChange)

    return () => {
      list.removeEventListener('change', onChange)
    }
  }, [query])

  return isMatch
}

// True when the target is in a modal layer that does not hold `ref`: a dialog opened from the layer,
// which has its own dismissal. It is not outside.
function isInOtherModal(target: Node, ref: { current: Node | null }): boolean {
  const selector = '[aria-modal="true"]'
  const modal = target instanceof Element ? target.closest(selector) : target.parentElement?.closest(selector)

  return Boolean(modal && ref.current && !modal.contains(ref.current))
}

function useDismiss(
  ref: { current: Node | null },
  isOpen: boolean,
  dismiss: () => void
): void {
  useEffect(() => {
    if (!isOpen) {
      return
    }

    function onPointerDown(event: PointerEvent): void {
      const { target } = event

      if (!ref.current || !(target instanceof Node)) {
        return
      }

      if (!ref.current.contains(target) && !isInOtherModal(target, ref)) {
        dismiss()
      }
    }

    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])
}

/**
 * Dismisses when the focus lands outside `ref`, without moving it back.
 * Safari does not focus a pressed button: the focus goes to the nearest focusable ancestor, maybe outside `ref`.
 * A press that starts inside is not leaving, or the click would find the layer closed and open it again.
 */
function useDismissOnFocusOut(
  ref: { current: Node | null },
  isOpen: boolean,
  dismiss: () => void
): void {
  useEffect(() => {
    if (!isOpen) {
      return
    }

    let isPressInside = false

    function onPointerDown(event: PointerEvent): void {
      isPressInside = event.target instanceof Node && Boolean(ref.current?.contains(event.target))
    }

    function onPressEnd(): void {
      isPressInside = false
    }

    function onFocusIn(event: FocusEvent): void {
      const { target } = event

      if (isPressInside || !ref.current || !(target instanceof Node)) {
        return
      }

      if (!ref.current.contains(target) && !isInOtherModal(target, ref)) {
        dismiss()
      }
    }

    document.addEventListener('focusin', onFocusIn)
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('click', onPressEnd, true)
    document.addEventListener('keydown', onPressEnd, true)

    return () => {
      document.removeEventListener('focusin', onFocusIn)
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('click', onPressEnd, true)
      document.removeEventListener('keydown', onPressEnd, true)
    }
  }, [isOpen])
}

function useControlled<T>(
  value: T | undefined,
  initial: T
): [T, (value: T) => void] {
  const [state, setState] = useState(initial)
  const isControlled = value !== undefined

  function setValue(next: T): void {
    if (!isControlled) {
      setState(next)
    }
  }

  return [isControlled ? value : state, setValue]
}

export interface OpenOptions {
  defaultOpen?: boolean
  open?: boolean
  onClose?: () => void
  onOpen?: () => void
}

// Open state that is uncontrolled by default and follows `open` when it is given.
// setOpen is for requests (a click, Esc, a timer, the ref): it calls onOpen or onClose and,
// when uncontrolled, updates the state. It does nothing when the state already is `next`.
// resetOpen changes the uncontrolled state without calling onOpen or onClose, and does nothing
// when controlled: the parent decides.
function useOpen(options: OpenOptions): [boolean, (next: boolean) => void, (next: boolean) => void] {
  const [isOpen, setValue] = useControlled(options.open, Boolean(options.defaultOpen))
  const latestRef = useRef({ ...options, setValue })
  const requestedRef = useRef(isOpen)

  useIsoLayoutEffect(() => {
    latestRef.current = { ...options, setValue }
    requestedRef.current = isOpen
  })

  const setOpen = React.useCallback((next: boolean): void => {
    const latest = latestRef.current

    if (next === requestedRef.current) {
      return
    }

    if (latest.open === undefined) {
      requestedRef.current = next
    }

    latest.setValue(next)

    if (next) {
      latest.onOpen?.()
    } else {
      latest.onClose?.()
    }
  }, [])

  const resetOpen = React.useCallback((next: boolean): void => {
    const latest = latestRef.current

    if (latest.open === undefined) {
      requestedRef.current = next
      latest.setValue(next)
    }
  }, [])

  return [isOpen, setOpen, resetOpen]
}

// Tells whether focus is inside an element, even after the element that held it is removed.
// Spread `props` on the element.
function useFocusWithin(): {
  props: {
    onBlur: (event: ReactFocusEvent<HTMLElement>) => void
    onFocus: () => void
  }
  within: { current: boolean }
} {
  const withinRef = useRef(false)

  function onFocus(): void {
    withinRef.current = true
  }

  function onBlur(event: ReactFocusEvent<HTMLElement>): void {
    const next = event.relatedTarget

    if (next instanceof Node && !event.currentTarget.contains(next)) {
      withinRef.current = false
    }
  }

  return { props: { onBlur, onFocus }, within: withinRef }
}

// Gives the ref of a component `{ open(), close() }`, which act like a user opening or closing it.
function useOpenHandle(ref: ForwardedRef<OpenHandle>, setOpen: (next: boolean) => void): void {
  const setOpenRef = useRef(setOpen)

  useIsoLayoutEffect(() => {
    setOpenRef.current = setOpen
  })

  React.useImperativeHandle(ref, () => ({
    open: () => setOpenRef.current(true),
    close: () => setOpenRef.current(false)
  }), [])
}

function useRoving<V extends string | number>(
  items: RovingItem<V>[],
  value: V | null | undefined,
  pick: (value: V) => void
): (event: ReactKeyboardEvent<HTMLElement>) => void {
  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    const { key } = event
    const enabled = items.filter((item) => !item.disabled)
    const index = enabled.findIndex((item) => item.value === value)
    const count = enabled.length
    let next: RovingItem<V> | undefined

    const isForward = key === 'ArrowRight' || key === 'ArrowDown'
    const isBackward = key === 'ArrowLeft' || key === 'ArrowUp'

    if (isForward) {
      next = enabled[(index + 1) % count]
    } else if (isBackward) {
      next = enabled[(index - 1 + count) % count]
    } else if (key === 'Home') {
      next = enabled[0]
    } else if (key === 'End') {
      next = enabled[count - 1]
    }

    if (!next) {
      return
    }

    event.preventDefault()
    pick(next.value)

    const selector = '[data-v="' + next.value + '"]'
    const button = event.currentTarget.querySelector<HTMLElement>(selector)

    button?.focus()
  }

  return onKeyDown
}

export {
  useControlled,
  useDismiss,
  useDismissOnFocusOut,
  useFitHeight,
  useFocusWithin,
  useIsoLayoutEffect,
  useMediaQuery,
  useOpen,
  useOpenHandle,
  useRoving
}
