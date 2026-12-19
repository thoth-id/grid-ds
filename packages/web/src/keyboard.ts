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
  return shortcutChords(text).flat()
}

/** The keys of each chord of a shortcut: `G D` is two chords, `⇧⌘Z` is one. */
export function shortcutChords(text: string): string[][] {
  return text.trim().split(/\s+/).map(chordKeys)
}

export type KeyName = 'alt' | 'cmd' | 'ctrl' | 'down' | 'enter' | 'left' | 'right' | 'shift' | 'up'

const KEY_NAMES = new Map<string, KeyName>([
  ['⌘', 'cmd'],
  ['⌃', 'ctrl'],
  ['⌥', 'alt'],
  ['⇧', 'shift'],
  ['↵', 'enter'],
  ['↑', 'up'],
  ['↓', 'down'],
  ['←', 'left'],
  ['→', 'right']
])

/** The name of a symbol key such as `⌘`, which a screen reader cannot be trusted to say. */
export function keyName(key: string): KeyName | undefined {
  return KEY_NAMES.get(key)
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

const TYPING_ROLES = ['textbox', 'combobox', 'searchbox', 'spinbutton', 'listbox', 'slider']

const TYPING_SELECTOR = [
  'input',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  ...TYPING_ROLES.map((role) => `[role="${role}"]`)
].join(', ')

function isElement(node: unknown): node is Element {
  return typeof node === 'object' && node !== null && 'nodeType' in node && node.nodeType === 1
}

function isTypingTarget(element: Element | null): boolean {
  if (!element) {
    return false
  }

  if ('isContentEditable' in element && element.isContentEditable === true) {
    return true
  }

  return Boolean(element.closest(TYPING_SELECTOR)) || Boolean(element.closest('form'))
}

function isMac(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform)
}

/**
 * Whether the modifiers make this a command and not a typed character. Windows and Linux report AltGr as
 * Ctrl+Alt, and several layouts type `?`, `/` or `@` with it; on macOS Option types symbols. So AltGraph is
 * allowed, and so is Option alone with a single character, but Ctrl+K and Meta+K are always commands.
 */
function hasCommandModifier(event: KeyboardEvent): boolean {
  if (event.metaKey) {
    return true
  }

  if (event.getModifierState('AltGraph')) {
    return false
  }

  if (event.ctrlKey) {
    return true
  }

  return event.altKey && !(isMac() && event.key.length === 1)
}

/**
 * Whether a key press must not run a single-key shortcut, so nobody loses work. It is true while the user is
 * typing or working in a form (a field, or anything inside a `<form>`), while an IME composes, on a held key,
 * when the event was handled already, with Ctrl, Meta or Alt held (Shift and AltGr are allowed, `?` needs
 * them), or while a modal is open.
 */
export function ignoresShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) {
    return true
  }

  if (hasCommandModifier(event)) {
    return true
  }

  const target = isElement(event.target) ? event.target : null
  // In a shadow tree the event target is retargeted to the host, so the real element is the first of the path.
  const origin = event.composedPath()[0]
  const source = isElement(origin) ? origin : null

  if (isTypingTarget(target) || isTypingTarget(source) || isTypingTarget(document.activeElement)) {
    return true
  }

  return Boolean(document.querySelector('[aria-modal="true"]'))
}
