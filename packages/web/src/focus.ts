export const OVERLAY_FOCUSABLE = [
  'a[href]',
  'button:not(:disabled)',
  'input:not(:disabled):not([type=hidden])',
  'select:not(:disabled)',
  'textarea:not(:disabled)',
  'summary',
  'iframe',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex^="-"])'
].join(', ')

type Inertable = Element & { inert?: boolean }

interface OverlayInertState {
  count: number
  was: boolean | undefined
}

const OVERLAY_INERT_STATE = new WeakMap<Element, OverlayInertState>()

const FOCUS_RING_ATTRIBUTE = 'data-focus-ring'

/**
 * Focuses the initial element of an overlay and keeps its focus ring on, however the overlay was
 * opened. Browsers decide `:focus-visible` from the last input, so a click on the trigger would hide
 * it. The element gets `data-focus-ring` until it blurs or a pointer goes down, and the CSS shows the
 * ring for `[data-focus-ring]`.
 */
export function focusWithRing(element: HTMLElement): void {
  const doc = element.ownerDocument

  function clear(): void {
    element.removeAttribute(FOCUS_RING_ATTRIBUTE)
    element.removeEventListener('blur', clear)
    doc.removeEventListener('pointerdown', clear, true)
  }

  element.setAttribute(FOCUS_RING_ATTRIBUTE, '')
  element.addEventListener('blur', clear)
  doc.addEventListener('pointerdown', clear, true)
  element.focus({ preventScroll: true })
}

const POINTER_INPUT = new WeakMap<Document, boolean>()

/**
 * Starts remembering whether the last input in `doc` was a pointer press or a key, once per
 * document. Call it when a component mounts, before the user opens anything.
 */
export function trackInputKind(doc: Document): void {
  if (POINTER_INPUT.has(doc)) {
    return
  }

  POINTER_INPUT.set(doc, false)
  doc.addEventListener('pointerdown', () => POINTER_INPUT.set(doc, true), true)
  doc.addEventListener('keydown', () => POINTER_INPUT.set(doc, false), true)
}

/** Whether the last input seen by `trackInputKind` was a pointer press. */
export function lastInputWasPointer(doc: Document): boolean {
  return POINTER_INPUT.get(doc) ?? false
}

export function overlayChain<E extends { defaultPrevented: boolean }>(
  trigger: { props: { onClick?: (event: E) => void } },
  run: () => void
): (event: E) => void {
  function onClick(event: E): void {
    trigger.props.onClick?.(event)

    if (!event?.defaultPrevented) {
      run()
    }
  }

  return onClick
}

function getOverlayFocusables(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(OVERLAY_FOCUSABLE)).filter((element) => {
    return !element.closest('[inert], [hidden]') && element.getClientRects().length > 0
  })
}

export function overlayTrap(event: { shiftKey: boolean; preventDefault(): void }, panel: HTMLElement): void {
  const focusables = getOverlayFocusables(panel)
  const active = document.activeElement

  if (!focusables.length) {
    event.preventDefault()
    panel.focus()

    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const isFirst = active === first
  const isPanel = active === panel
  const isLast = active === last

  const isBackwardWrap = event.shiftKey && (isFirst || isPanel)
  const isForwardWrap = !event.shiftKey && isLast

  if (isBackwardWrap) {
    event.preventDefault()
    last.focus()
  } else if (isForwardWrap) {
    event.preventDefault()
    first.focus()
  }
}

/**
 * Makes everything around `root` inert and returns the function that restores it. `stopAt` is the
 * outer limit: its own siblings and everything above it stay live, for a layer contained in a host.
 */
export function overlayInert(root: Node | null, stopAt?: Node | null): () => void {
  const held: Inertable[] = []

  // The toaster stays live, so a sibling that holds it is covered child by child.
  function cover(element: Inertable): void {
    const isScript = element.tagName === 'SCRIPT'
    const isStyle = element.tagName === 'STYLE'
    const isIgnored = isScript || isStyle || element.classList.contains('gds-toaster')

    if (isIgnored) {
      return
    }

    if (element.querySelector('.gds-toaster')) {
      for (const child of Array.from(element.children)) {
        cover(child)
      }

      return
    }

    const state = OVERLAY_INERT_STATE.get(element)

    if (state) {
      state.count++
    } else {
      OVERLAY_INERT_STATE.set(element, {
        count: 1,
        was: element.inert
      })
      element.inert = true
    }

    held.push(element)
  }

  function release(): void {
    for (const element of held) {
      const state = OVERLAY_INERT_STATE.get(element)

      if (!state) {
        continue
      }

      state.count--

      if (state.count === 0) {
        OVERLAY_INERT_STATE.delete(element)
        element.inert = state.was
      }
    }
  }

  for (let node = root; node && node !== document.body && node !== stopAt; node = node.parentNode) {
    const siblings = node.parentNode ? node.parentNode.children : []

    for (const sibling of siblings) {
      if (sibling !== node) {
        cover(sibling)
      }
    }
  }

  return release
}
