type Control = HTMLElement & { disabled?: boolean }

function getControlsTarget(
  elements: Control[],
  index: number,
  key: string,
  shouldWrap?: boolean
): HTMLElement | null {
  const last = elements.length - 1

  if (key === 'ArrowRight') {
    return elements[shouldWrap ? (index + 1) % elements.length : Math.min(index + 1, last)]
  }

  if (key === 'ArrowLeft') {
    return elements[shouldWrap ? (index - 1 + elements.length) % elements.length : Math.max(index - 1, 0)]
  }

  if (key === 'Home') {
    return elements[0]
  }

  if (key === 'End') {
    return elements[last]
  }

  if (key !== 'ArrowDown' && key !== 'ArrowUp') {
    return null
  }

  const current = elements[index].getBoundingClientRect()
  const direction = key === 'ArrowDown' ? 1 : -1
  let best: HTMLElement | null = null
  let bestDistance = Infinity

  for (const element of elements) {
    const rect = element.getBoundingClientRect()
    const dy = (rect.top - current.top) * direction

    if (dy >= 2) {
      const distance = dy * 1000 + Math.abs(rect.left - current.left)

      if (distance < bestDistance) {
        bestDistance = distance
        best = element
      }
    }
  }

  return best
}

export function controlsMove(
  root: ParentNode,
  selector: string,
  event: { key: string; preventDefault(): void },
  shouldWrap?: boolean
): HTMLElement | null {
  const elements = Array.from(root.querySelectorAll<Control>(selector)).filter((element) => !element.disabled)
  const index = elements.findIndex((element) => element === document.activeElement)

  if (index < 0 || !elements.length) {
    return null
  }

  const next = getControlsTarget(elements, index, event.key, shouldWrap)

  if (!next) {
    return null
  }

  event.preventDefault()
  next.focus()

  return next
}

export function controlsRove(root: ParentNode, selector: string, active?: Element | null): void {
  const elements = Array.from(root.querySelectorAll<Control>(selector))
  let current: Control | undefined = elements.find((element) => element === active)

  if (!current) {
    const enabled = elements.filter((element) => !element.disabled)
    const checked = enabled.filter((element) => element.getAttribute('aria-checked') === 'true')

    current = checked[0] || enabled[0]
  }

  for (const element of elements) {
    element.tabIndex = element === current ? 0 : -1
  }
}
