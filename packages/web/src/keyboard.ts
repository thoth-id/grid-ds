type Control = HTMLElement & { disabled?: boolean }

function getControlsTarget(
  elements: Control[],
  index: number,
  key: string,
  shouldWrap?: boolean
): HTMLElement | null {
  const last = elements.length - 1

  if (key === 'ArrowRight') {
    let nextIndex = Math.min(index + 1, last)

    if (shouldWrap) {
      nextIndex = (index + 1) % elements.length
    }

    return elements[nextIndex]
  }

  if (key === 'ArrowLeft') {
    let previousIndex = Math.max(index - 1, 0)

    if (shouldWrap) {
      previousIndex = (index - 1 + elements.length) % elements.length
    }

    return elements[previousIndex]
  }

  if (key === 'Home') {
    return elements[0]
  }

  if (key === 'End') {
    return elements[last]
  }

  const isVertical = key === 'ArrowDown' || key === 'ArrowUp'

  if (!isVertical) {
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
  const candidates = Array.from(root.querySelectorAll<Control>(selector))
  const elements = candidates.filter((element) => !element.disabled)
  const index = elements.findIndex((element) => element === document.activeElement)

  const hasNoFocus = index < 0
  const hasNoElements = !elements.length

  if (hasNoFocus || hasNoElements) {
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

const MAC_MODIFIERS = '⌃⌥⇧⌘'

export function shortcutKeys(text: string): string[] {
  return text.trim().split(/\s+/).flatMap(chordKeys)
}

function chordKeys(chord: string): string[] {
  if (chord.length > 1 && chord.includes('+')) {
    return chord.split('+').filter(Boolean)
  }

  const keys: string[] = []
  let rest = chord

  while (rest && MAC_MODIFIERS.includes(rest[0]) && rest.length > 1) {
    keys.push(rest[0])
    rest = rest.slice(1)
  }

  keys.push(rest)

  return keys
}
