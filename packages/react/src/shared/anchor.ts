import { OVERLAY_FOCUSABLE } from '../../../web/src/focus'
import { placePanel, placePanelAtPoint } from '../../../web/src/placement'
import type { PlacementSide } from '../../../web/src/placement'
import { useDismiss, useDismissOnFocusOut, useFocusWithin, useIsoLayoutEffect, useOpen, useOpenHandle } from './hooks'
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
  /** Opens on the opposite side when the panel does not fit in the viewport. Defaults to true. */
  flip?: boolean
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
  /** The panel is `position: fixed` and opens at this point of the viewport instead of at the trigger. */
  point?: PlacementPoint | null
  /** The side CSS puts the panel on. Defaults to `bottom`. */
  side?: PlacementSide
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

const PANEL_SELECTOR = '.gds-pop, .gds-anchor-content'

const ESCAPE_PROPERTIES = ['position', 'top', 'right', 'bottom', 'left', 'margin', 'width', 'min-width'] as const

// The inline values a panel had before it was lifted out of a clipping box.
const escapedPanels = new WeakMap<HTMLElement, string[]>()

function restorePanel(panel: HTMLElement): void {
  const previous = escapedPanels.get(panel)

  if (!previous) {
    return
  }

  ESCAPE_PROPERTIES.forEach((property, index) => {
    panel.style.setProperty(property, previous[index] ?? '')
  })
  escapedPanels.delete(panel)
}

// Whether a scrolling or hidden-overflow ancestor cuts a part of `box` off.
function isClipped(panel: HTMLElement, box: { bottom: number; left: number; right: number; top: number }): boolean {
  const doc = panel.ownerDocument
  const view = doc.defaultView

  if (!view || view.getComputedStyle(panel).position !== 'absolute') {
    return false
  }

  let element = panel.parentElement

  while (element && element !== doc.body && element !== doc.documentElement) {
    const style = view.getComputedStyle(element)

    if (style.overflowX !== 'visible' || style.overflowY !== 'visible') {
      const clip = element.getBoundingClientRect()

      if (
        box.top < clip.top - 1 || box.left < clip.left - 1 ||
        box.bottom > clip.bottom + 1 || box.right > clip.right + 1
      ) {
        return true
      }
    }

    element = element.parentElement
  }

  return false
}

// Whether `element` is scrolled fully out of a box that cuts it off.
function isOutOfView(element: Element): boolean {
  const doc = element.ownerDocument
  const rect = element.getBoundingClientRect()
  let parent = element.parentElement

  while (parent && parent !== doc.body && parent !== doc.documentElement) {
    const style = doc.defaultView?.getComputedStyle(parent)

    if (style && (style.overflowX !== 'visible' || style.overflowY !== 'visible')) {
      const clip = parent.getBoundingClientRect()

      if (
        rect.bottom <= clip.top || rect.top >= clip.bottom ||
        rect.right <= clip.left || rect.left >= clip.right
      ) {
        return true
      }
    }

    parent = parent.parentElement
  }

  return false
}

// The opening animation starts a few px off; this is where the panel ends up.
function measurePanel(panel: HTMLElement): DOMRect {
  const animations = typeof panel.getAnimations === 'function' ? panel.getAnimations() : []
  const times = animations.map((animation) => animation.currentTime)

  for (const animation of animations) {
    animation.currentTime = animation.effect?.getComputedTiming().endTime ?? 0
  }

  const rect = panel.getBoundingClientRect()

  animations.forEach((animation, index) => {
    animation.currentTime = times[index] ?? null
  })

  return rect
}

export interface PlacementPoint {
  x: number
  y: number
}

export interface PlacementOptions {
  /** Defaults to true. */
  flip?: boolean
  /** A `position: fixed` panel that opens at this viewport point: the point is its anchor. */
  point?: PlacementPoint | null
  /** The side CSS puts the panel on. Defaults to `bottom`. */
  side?: PlacementSide
}

// Keeps a panel that CSS positioned (absolute, inside its offset parent) in the viewport: it flips
// to the opposite side and shifts along the other axis. It measures before paint, on every render
// while open (the content may have changed) and on resize and scroll, and leaves a panel that fits
// where CSS put it. A panel that an ancestor would cut off (a table's scroll box) becomes fixed at
// that same place and follows the trigger while that is in view. `data-side` tells the side it ended on. A `point` is for a
// fixed panel: it is moved onto the point first (an ancestor with a transform changes what `fixed` means), then kept inside.
function usePlacement(getPanel: () => HTMLElement | null, isOpen: boolean, options: PlacementOptions = {}): void {
  const { flip = true, point, side = 'bottom' } = options

  function place(event?: Event): void {
    const panel = getPanel()

    if (!panel) {
      return
    }

    const doc = panel.ownerDocument
    const target = event?.target
    const isInside = Boolean(doc.defaultView && target instanceof doc.defaultView.Node && panel.contains(target))

    if (isInside) {
      return
    }

    const root = doc.documentElement

    panel.style.translate = ''
    restorePanel(panel)

    // Read once the panel is back where CSS puts it: a fixed one has no offset parent.
    const anchor = panel.offsetParent

    if (!anchor && !point) {
      return
    }

    const rect = measurePanel(panel)

    const viewport = { bottom: root.clientHeight, left: 0, right: root.clientWidth, top: 0 }
    const startX = point ? point.x - rect.left : 0
    const startY = point ? point.y - rect.top : 0
    const box = {
      bottom: rect.bottom + startY,
      left: rect.left + startX,
      right: rect.right + startX,
      top: rect.top + startY
    }
    const anchorBox = anchor?.getBoundingClientRect()

    const placement = point
      ? placePanelAtPoint({ panel: box, point, viewport })
      : anchorBox && placePanel({ anchor: anchorBox, flip, panel: box, side, viewport })

    if (!placement) {
      return
    }

    const x = startX + placement.x
    const y = startY + placement.y

    panel.dataset.side = placement.side

    const left = rect.left + x
    const top = rect.top + y

    const isCut = !point && isClipped(panel, { bottom: top + rect.height, left, right: left + rect.width, top })

    // A trigger scrolled out of its box takes the panel along, not lifted over the rest of the page.
    if (isCut && !(anchor && isOutOfView(anchor))) {
      escape(panel, rect.width, left, top)

      return
    }

    if (x !== 0 || y !== 0) {
      panel.style.translate = x + 'px ' + y + 'px'
    }
  }

  // Fixed, then moved by the difference: an ancestor with a transform changes what `fixed` means.
  function escape(panel: HTMLElement, width: number, left: number, top: number): void {
    escapedPanels.set(panel, ESCAPE_PROPERTIES.map((property) => panel.style.getPropertyValue(property)))

    const values = ['fixed', '0', 'auto', 'auto', '0', '0', width + 'px', width + 'px']

    ESCAPE_PROPERTIES.forEach((property, index) => {
      panel.style.setProperty(property, values[index] ?? '')
    })

    const moved = measurePanel(panel)

    panel.style.translate = (left - moved.left) + 'px ' + (top - moved.top) + 'px'
  }

  const placeRef = useRef(place)

  useIsoLayoutEffect(() => {
    placeRef.current = place

    if (isOpen) {
      place()
    }
  })

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const panel = getPanel()
    const view = panel?.ownerDocument.defaultView ?? window
    const observer = panel && typeof ResizeObserver !== 'undefined'
      ? new view.ResizeObserver(() => placeRef.current())
      : null

    function onChange(event: Event): void {
      placeRef.current(event)
    }

    if (panel) {
      observer?.observe(panel)
    }

    // An ancestor that animates a transform (a dialog opening) is the containing block of a fixed panel
    // until the animation ends, so the panel is placed again then.
    const doc = panel?.ownerDocument
    const running = panel && typeof doc?.getAnimations === 'function' ? doc.getAnimations() : []

    for (const animation of running) {
      const target = animation.effect && 'target' in animation.effect ? animation.effect.target : null

      if (target instanceof Element && target !== panel && target.contains(panel)) {
        animation.finished.then(() => placeRef.current(), () => undefined)
      }
    }

    view.addEventListener('resize', onChange, { passive: true })
    view.addEventListener('scroll', onChange, { capture: true, passive: true })

    return () => {
      observer?.disconnect()
      view.removeEventListener('resize', onChange)
      view.removeEventListener('scroll', onChange, { capture: true })
    }
  }, [isOpen, point?.x, point?.y])
}

// What every layer that floats over the page shares: open state (props and ref), dismissal,
// focus in and out, and a position that stays in the viewport. The layer sits where CSS puts it
// (`gds-pop`, `is-end`); `usePlacement` only corrects it.
function useAnchor(options: AnchorOptions): Anchor {
  const {
    active = true,
    closeOnBlur = false,
    flip = true,
    focusOut = true,
    frozen = false,
    handle,
    getTrigger: getTriggerProp,
    panel,
    point,
    restoreFocus = true,
    side = 'bottom'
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

  usePlacement(
    () => panel?.current ?? wrapRef.current?.querySelector<HTMLElement>(PANEL_SELECTOR) ?? null,
    isOpen,
    { flip, point, side }
  )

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

export { useAnchor, useDismissal, usePlacement }
