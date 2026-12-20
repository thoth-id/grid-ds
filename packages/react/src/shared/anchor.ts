import { OVERLAY_FOCUSABLE } from '../../../web/src/focus'
import { useDismiss, useDismissOnFocusOut, useFocusWithin, useOpen, useOpenHandle } from './hooks'
import type { OpenOptions } from './hooks'
import { useEffect, useRef } from './react'
import type { OpenHandle } from './types'
import type { FocusEvent as ReactFocusEvent, ForwardedRef, KeyboardEvent as ReactKeyboardEvent } from 'react'

export interface AnchorOptions extends OpenOptions {
  /** Pointer down outside, focus moving outside and Escape. False turns them off (a layer that is a sheet). */
  active?: boolean
  /** A blur to nothing closes it too (a field whose input holds the focus). */
  closeOnBlur?: boolean
  /** The focus leaving the wrapper closes it. False for a layer that opens on hover. */
  focusOut?: boolean
  /** A field that cannot be used: it is never open and `show` does nothing. */
  frozen?: boolean
  /** Ref of the component, given `{ open(), close() }`. */
  handle?: ForwardedRef<OpenHandle>
  /** Where the focus goes on close. Defaults to `trigger`. */
  getTrigger?: () => HTMLElement | null
  /** Focus moves into this element when it opens (not when it starts open). */
  panel?: { current: HTMLElement | null }
  /** The focus goes back to the trigger on close when it was inside. False for a layer that opens on hover. */
  restoreFocus?: boolean
}

export interface Anchor {
  /** Closes. The focus goes to the trigger unless `restore` is false. */
  close: (restore?: boolean) => void
  hide: () => void
  open: boolean
  /** Spread on the element that holds the trigger and the layer. */
  props: {
    onBlur: (event: ReactFocusEvent<HTMLElement>) => void
    onFocus: () => void
    onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
  }
  resetOpen: (next: boolean) => void
  /** A request to open or close that runs `onOpen` or `onClose`, without moving the focus. */
  setOpen: (next: boolean) => void
  /** Opens like the user does: `user` is true until it closes. */
  show: () => void
  toggle: () => void
  trigger: { current: HTMLButtonElement | null }
  user: { current: boolean }
  wrap: { current: HTMLDivElement | null }
}

// Closes when the pointer goes down or the focus lands outside `ref`, without moving the focus.
function useDismissal(
  ref: { current: Node | null },
  isActive: boolean,
  dismiss: () => void,
  hasFocusOut: boolean = true
): void {
  useDismiss(ref, isActive, dismiss)
  useDismissOnFocusOut(ref, isActive && hasFocusOut, dismiss)
}

// What every layer that floats over the page shares: open state (props and ref), dismissal,
// focus in and out. Position stays in CSS (`gds-pop`, `is-end`).
function useAnchor(options: AnchorOptions): Anchor {
  const {
    active = true,
    closeOnBlur = false,
    focusOut = true,
    frozen = false,
    handle,
    getTrigger: getTriggerProp,
    panel,
    restoreFocus = true
  } = options
  const [isOpenRaw, setOpen, resetOpen] = useOpen({
    defaultOpen: Boolean(options.defaultOpen) && !frozen,
    open: options.open,
    onClose: options.onClose,
    onOpen: options.onOpen
  })
  const isOpen = isOpenRaw && !frozen
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const userRef = useRef(false)
  const startedOpenRef = useRef(isOpen)
  const focus = useFocusWithin()

  function getTrigger(): HTMLElement | null {
    return getTriggerProp ? getTriggerProp() : triggerRef.current
  }

  function hide(): void {
    setOpen(false)
  }

  function show(): void {
    if (frozen) {
      return
    }

    userRef.current = true

    setOpen(true)
  }

  function toggle(): void {
    if (isOpen) {
      hide()
    } else {
      show()
    }
  }

  function close(restore: boolean = true): void {
    hide()

    if (restore && restoreFocus) {
      getTrigger()?.focus({ preventScroll: true })
    }
  }

  function dismiss(): void {
    focus.within.current = false
    hide()
  }

  useOpenHandle(handle ?? null, (next) => {
    if (next) {
      show()
    } else {
      hide()
    }
  })

  useDismissal(wrapRef, isOpen && active, dismiss, focusOut)

  useEffect(() => {
    if (frozen && isOpenRaw) {
      resetOpen(false)
    }
  }, [frozen])

  useEffect(() => {
    if (isOpen) {
      const target = panel?.current

      if (!startedOpenRef.current && target) {
        const focusable = target.querySelector<HTMLElement>(OVERLAY_FOCUSABLE)
        const element = focusable || target

        element.focus({ preventScroll: true })
      }

      return
    }

    startedOpenRef.current = false
    userRef.current = false

    const current = document.activeElement
    const isFocusLost = !current || current === document.body || Boolean(wrapRef.current?.contains(current))

    if (restoreFocus && focus.within.current && isFocusLost) {
      getTrigger()?.focus({ preventScroll: true })
    }
  }, [isOpen])

  // A blur to nothing (a click on the page, another window) leaves the layer, unless the element
  // that held the focus was removed.
  function onBlur(event: ReactFocusEvent<HTMLElement>): void {
    focus.props.onBlur(event)

    const next = event.relatedTarget
    const isInside = next instanceof Node && event.currentTarget.contains(next)

    if (next !== null || isInside) {
      return
    }

    const { target } = event

    if (target instanceof Node && target.isConnected) {
      focus.within.current = false

      if (closeOnBlur) {
        hide()
      }
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isPropagationStopped() || !isOpen || !active) {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    close()
  }

  return {
    close,
    hide,
    open: isOpen,
    props: {
      onBlur,
      onFocus: focus.props.onFocus,
      onKeyDown
    },
    resetOpen,
    setOpen,
    show,
    toggle,
    trigger: triggerRef,
    user: userRef,
    wrap: wrapRef
  }
}

export { useAnchor, useDismissal }
