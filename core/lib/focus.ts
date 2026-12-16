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

const OVERLAY_INERT_STATE = new WeakMap<Element, { n: number; was: boolean | undefined }>()

export function overlayChain<E extends { defaultPrevented: boolean }>(
  trigger: { props: { onClick?: (event: E) => void } },
  run: () => void
): (event: E) => void {
  function onClick(event: E): void {
    if (trigger.props.onClick) {
      trigger.props.onClick(event)
    }

    if (!event || !event.defaultPrevented) {
      run()
    }
  }

  return onClick
}

function overlayFocusables(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(OVERLAY_FOCUSABLE)).filter((element) => {
    return !element.closest('[inert], [hidden]') && element.getClientRects().length > 0
  })
}

export function overlayTrap(event: { shiftKey: boolean; preventDefault(): void }, panel: HTMLElement): void {
  const focusables = overlayFocusables(panel)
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

  if (event.shiftKey && (isFirst || isPanel)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && isLast) {
    event.preventDefault()
    first.focus()
  }
}

export function overlayInert(root: Node | null): () => void {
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
      state.n++
    } else {
      OVERLAY_INERT_STATE.set(element, {
        n: 1,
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

      state.n--

      if (state.n === 0) {
        OVERLAY_INERT_STATE.delete(element)
        element.inert = state.was
      }
    }
  }

  for (let node = root; node && node !== document.body; node = node.parentNode) {
    const siblings = node.parentNode ? node.parentNode.children : []

    for (const sibling of siblings) {
      if (sibling !== node) {
        cover(sibling)
      }
    }
  }

  return release
}
