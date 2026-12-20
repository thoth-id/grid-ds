import { isMac, isTypingContext } from './keyboard'

type Letter =
  | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l' | 'm'
  | 'n' | 'o' | 'p' | 'q' | 'r' | 's' | 't' | 'u' | 'v' | 'w' | 'x' | 'y' | 'z'

type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'

type FunctionKey = 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8' | 'f9' | 'f10' | 'f11' | 'f12'

type NamedKey =
  | 'arrowdown' | 'arrowleft' | 'arrowright' | 'arrowup' | 'backspace' | 'delete' | 'end' | 'enter' | 'esc'
  | 'home' | 'insert' | 'pagedown' | 'pageup' | 'plus' | 'space' | 'tab'

type SymbolKey =
  | '!' | '"' | '#' | '$' | '%' | '&' | "'" | '(' | ')' | '*' | ',' | '-' | '.' | '/' | ':' | ';' | '<' | '='
  | '>' | '?' | '@' | '[' | '\\' | ']' | '^' | '_' | '`' | '{' | '|' | '}' | '~'

type ShortcutKey = Letter | Digit | FunctionKey | NamedKey | SymbolKey

type ShortcutModifier = 'alt' | 'ctrl' | 'mod' | 'shift'

type ShortcutModifierPair = {
  [M in ShortcutModifier]: `${M}+${Exclude<ShortcutModifier, M>}+${ShortcutKey}`
}[ShortcutModifier]

type ShortcutChord = ShortcutKey | `${ShortcutModifier}+${ShortcutKey}` | ShortcutModifierPair

/** What the editor completes: one chord, or one chord followed by more steps. */
export type ShortcutKeys = ShortcutChord | `${ShortcutChord} ${string}`

type ChordIsValid<S extends string> = S extends `${infer M}+${infer Rest}`
  ? M extends ShortcutModifier ? ChordIsValid<Rest> : false
  : S extends ShortcutKey ? true : false

type KeysAreValid<S extends string> = string extends S
  ? true
  : S extends `${infer First} ${infer Rest}`
    ? ChordIsValid<First> extends true ? KeysAreValid<Rest> : false
    : ChordIsValid<S>

type CheckedKeys<S extends string> = KeysAreValid<S> extends true ? S : `Invalid shortcut keys "${S}"`

/** One entry of a catalog. */
export interface ShortcutDefinition {
  /** The title of the group it is listed under in `KeyboardShortcuts`. */
  group?: string
  /**
   * The keys, as in VS Code: `+` joins keys held together and a space separates the steps of a sequence
   * (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`). `mod` is Cmd on macOS and Ctrl elsewhere.
   */
  keys: string
  label: string
}

export type ShortcutCatalog = Record<string, ShortcutDefinition>

interface ShortcutDefinitionInput {
  group?: string
  keys: ShortcutKeys | (string & Record<never, never>)
  label: string
}

/**
 * Declares the shortcuts of an app once. The ids give autocomplete and type errors in `useShortcuts`; the keys
 * are checked while you type.
 */
export function defineShortcuts<const C extends Record<string, ShortcutDefinitionInput>>(
  catalog: C & { [K in keyof C]: { keys: CheckedKeys<C[K]['keys']> } }
): C {
  return catalog
}

/** Anything with a `current` element, such as the result of `useRef`. */
export interface ShortcutArea {
  readonly current: Element | null
}

export interface ShortcutRegistration {
  /** Read on every key press, so a change needs no new registration. Default true. */
  enabled?: () => boolean
  group?: string
  id: string
  keys: string
  label: string
  /** Read on every key press. The binding runs only while focus is inside one of these. */
  within?: () => readonly ShortcutArea[] | undefined
  run: (event: KeyboardEvent) => void
}

export interface ShortcutInfo {
  group?: string
  id: string
  /** The normalized keys, e.g. `mod+k` or `g d`. Pass them to `formatShortcut` to show them. */
  keys: string
  label: string
}

export type ShortcutIssue = 'conflict' | 'duplicate' | 'invalid'

export type ShortcutReport = (issue: ShortcutIssue, message: string) => void

interface Entry extends ShortcutRegistration {
  keys: string
  modified: boolean
  order: number
}

interface Chord {
  alt: boolean
  ctrl: boolean
  key: string
  mod: boolean
  shift: boolean
}

const SEQUENCE_TIMEOUT = 1000

const IGNORED_KEYS = new Set(['alt', 'altgraph', 'capslock', 'control', 'fn', 'hyper', 'meta', 'os', 'shift', 'super'])

const KEY_ALIASES = new Map([
  [' ', 'space'],
  ['escape', 'esc'],
  ['del', 'delete'],
  ['return', 'enter']
])

const MAC_KEY_TEXT = new Map([
  ['backspace', '⌫'],
  ['enter', '↵']
])

const KEY_TEXT = new Map([
  ['arrowdown', '↓'],
  ['arrowleft', '←'],
  ['arrowright', '→'],
  ['arrowup', '↑'],
  ['backspace', 'Backspace'],
  ['delete', 'Del'],
  ['enter', 'Enter'],
  ['esc', 'Esc'],
  ['insert', 'Ins'],
  ['pagedown', 'PgDn'],
  ['pageup', 'PgUp'],
  ['plus', '+'],
  ['space', 'Space'],
  ['tab', 'Tab']
])

let entries: Entry[] = []
let subscribers: Array<() => void> = []
let order = 0
let version = 0
let buffer: string[] = []
let bufferAt = 0
let focusOutsideModal: Element | null = null
let installed = false

function isCharacterKey(key: string): boolean {
  return key === 'plus' || (key.length === 1 && !/[\p{L}\p{N}]/u.test(key))
}

function normalizeKey(key: string): string {
  // `+` is the separator of a key string, so the key itself is named.
  const lower = key === '+' ? 'plus' : key.toLowerCase()

  return KEY_ALIASES.get(lower) || lower
}

function chordText(chord: Chord): string {
  const parts: string[] = []

  if (chord.mod) {
    parts.push('mod')
  }

  if (chord.ctrl) {
    parts.push('ctrl')
  }

  if (chord.alt) {
    parts.push('alt')
  }

  if (chord.shift) {
    parts.push('shift')
  }

  parts.push(chord.key)

  return parts.join('+')
}

function parseChord(text: string): Chord | null {
  const parts = text.split('+')
  const rawKey = parts.pop()

  if (!rawKey && parts.length === 0) {
    return null
  }

  const chord: Chord = { alt: false, ctrl: false, key: normalizeKey(rawKey || ''), mod: false, shift: false }
  const mac = isMac()

  for (const part of parts) {
    const name = part.toLowerCase()

    if (name === 'mod' || (name === 'ctrl' && !mac)) {
      chord.mod = true
    } else if (name === 'ctrl' || name === 'alt' || name === 'shift') {
      chord[name] = true
    } else {
      return null
    }
  }

  if (!chord.key) {
    return null
  }

  // The character already says that Shift is held: `shift+?` and `?` are the same key.
  if (isCharacterKey(chord.key)) {
    chord.shift = false
  }

  return chord
}

/** The normalized steps of a key string, or null when it is malformed. */
export function parseShortcut(keys: string): string[] | null {
  const steps = keys.trim().split(/\s+/)
  const parsed: string[] = []

  for (const step of steps) {
    const chord = parseChord(step)

    if (!chord) {
      return null
    }

    parsed.push(chordText(chord))
  }

  return parsed
}

function eventKey(event: KeyboardEvent, altGraph: boolean): string {
  const { code, key } = event

  // On macOS Option types a symbol, so the letter comes from the physical key.
  if (event.altKey && !altGraph && key.length === 1 && key.charCodeAt(0) > 127) {
    const match = /^(?:Key([A-Z])|Digit(\d)|(Space))$/.exec(code)

    if (match) {
      return (match[1] || match[2] || match[3]).toLowerCase()
    }
  }

  return normalizeKey(key)
}

function chordOfEvent(event: KeyboardEvent): string | null {
  const key = event.key

  if (!key || IGNORED_KEYS.has(key.toLowerCase())) {
    return null
  }

  // Windows and Linux report AltGr as Ctrl+Alt, and several layouts type `?`, `/` or `@` with it.
  const altGraph = event.getModifierState('AltGraph')
  const mac = isMac()
  const name = eventKey(event, altGraph)

  if (!mac && event.metaKey) {
    return `meta+${name}`
  }

  const chord: Chord = {
    alt: event.altKey && !altGraph,
    ctrl: mac && event.ctrlKey && !altGraph,
    key: name,
    mod: mac ? event.metaKey : event.ctrlKey && !altGraph,
    shift: event.shiftKey && !isCharacterKey(name)
  }

  return chordText(chord)
}

function isModified(steps: string[]): boolean {
  return steps.some((step) => /^(?:mod|ctrl|alt)\+/.test(step))
}

function modalOpen(): Element | null {
  const modals = document.querySelectorAll('[aria-modal="true"]')

  return modals[modals.length - 1] || null
}

function depthOf(element: Element): number {
  let depth = 0

  for (let node: Element | null = element; node; node = node.parentElement) {
    depth += 1
  }

  return depth
}

function containingArea(entry: Entry, focus: Element | null): Element | null | undefined {
  const areas = entry.within?.()

  if (!areas) {
    return undefined
  }

  let deepest: Element | null = null

  for (const area of areas) {
    const element = area.current

    if (element && focus && element.contains(focus) && (!deepest || depthOf(element) > depthOf(deepest))) {
      deepest = element
    }
  }

  return deepest
}

function isActive(entry: Entry, focus: Element | null, modal: Element | null): boolean {
  if (entry.enabled && !entry.enabled()) {
    return false
  }

  const area = containingArea(entry, focus)

  if (area === undefined) {
    return !modal
  }

  return Boolean(area) && (!modal || modal.contains(area))
}

function rank(entry: Entry, focus: Element | null): number {
  const area = containingArea(entry, focus)

  return area ? depthOf(area) : 0
}

function pick(candidates: Entry[], focus: Element | null): Entry {
  return candidates.reduce((best, entry) => {
    const diff = rank(entry, focus) - rank(best, focus)

    return diff > 0 || (diff === 0 && entry.order > best.order) ? entry : best
  })
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) {
    return
  }

  const chord = chordOfEvent(event)

  if (!chord) {
    return
  }

  const now = Date.now()

  if (now - bufferAt > SEQUENCE_TIMEOUT) {
    buffer = []
  }

  bufferAt = now
  buffer.push(chord)

  const focus = document.activeElement
  const modal = modalOpen()
  const typing = isTypingContext(event)
  // Typing in a field only leaves the shortcuts that hold Ctrl, Cmd or Alt.
  const pool = entries.filter((entry) => (!typing || entry.modified) && isActive(entry, focus, modal))

  while (buffer.length) {
    const typed = buffer.join(' ')
    const exact = pool.filter((entry) => entry.keys === typed)

    if (exact.length) {
      const winner = pick(exact, focus)

      buffer = []
      event.preventDefault()
      winner.run(event)

      return
    }

    if (pool.some((entry) => entry.keys.startsWith(typed + ' '))) {
      return
    }

    buffer.shift()
  }
}

function bump(): void {
  version += 1

  for (const subscriber of subscribers) {
    subscriber()
  }
}

function onFocusIn(event: FocusEvent): void {
  const target = event.target

  if (target instanceof Element && !target.closest('[aria-modal="true"]')) {
    focusOutsideModal = target
  }

  bump()
}

function onFocusOut(event: FocusEvent): void {
  const next = event.relatedTarget

  if (!(next instanceof Element && next.closest('[aria-modal="true"]'))) {
    focusOutsideModal = null
  }

  bump()
}

function install(): void {
  if (installed) {
    return
  }

  installed = true
  document.addEventListener('keydown', onKeyDown)
  document.addEventListener('focusin', onFocusIn)
  document.addEventListener('focusout', onFocusOut)
}

function uninstall(): void {
  installed = false
  buffer = []
  focusOutsideModal = null
  document.removeEventListener('keydown', onKeyDown)
  document.removeEventListener('focusin', onFocusIn)
  document.removeEventListener('focusout', onFocusOut)
}

function sameOrPrefix(first: string, second: string): boolean {
  return first === second || first.startsWith(second + ' ') || second.startsWith(first + ' ')
}

function conflictsOf(entry: Entry, report: ShortcutReport): void {
  if (entry.within?.() || (entry.enabled && !entry.enabled()) || modalOpen()) {
    return
  }

  for (const other of entries) {
    const isEnabled = !other.enabled || other.enabled()

    if (other !== entry && isEnabled && !other.within?.() && sameOrPrefix(entry.keys, other.keys)) {
      const same = entry.keys === other.keys
      const text = same
        ? `"${entry.id}" and "${other.id}" both use "${entry.keys}" and are active together; `
          + 'the last one registered wins.'
        : `"${entry.id}" ("${entry.keys}") and "${other.id}" ("${other.keys}") are active together; `
          + 'the shorter one runs first, so the longer one never does.'

      report('conflict', text)
    }
  }
}

/**
 * Adds bindings to the registry and returns the function that removes them. The first registration installs the
 * document listener and the last removal takes it away.
 */
export function registerShortcuts(registrations: ShortcutRegistration[], report?: ShortcutReport): () => void {
  const added: Entry[] = []

  for (const registration of registrations) {
    const steps = parseShortcut(registration.keys)

    if (!steps) {
      report?.('invalid', `"${registration.id}" has the invalid keys "${registration.keys}".`)
      continue
    }

    const keys = steps.join(' ')
    const twin = added.find((entry) => entry.keys === keys)

    if (twin) {
      report?.('duplicate', `"${twin.id}" and "${registration.id}" use "${keys}" in the same call.`)
      continue
    }

    order += 1
    added.push({ ...registration, keys, modified: isModified(steps), order })
  }

  if (!added.length) {
    return () => { }
  }

  for (const entry of added) {
    if (report) {
      conflictsOf(entry, report)
    }

    entries = entries.concat(entry)
  }

  install()
  bump()

  return () => {
    entries = entries.filter((entry) => !added.includes(entry))

    if (!entries.length) {
      uninstall()
    }

    bump()
  }
}

/**
 * The bindings that a key press would run now, one per key, for the `?` list. A modal that holds the focus
 * (the list itself) is ignored, and the focus that was outside it counts.
 */
export function activeShortcuts(): ShortcutInfo[] {
  if (typeof document === 'undefined') {
    return []
  }

  const held = document.activeElement?.closest('[aria-modal="true"]') || null
  const modals = Array.from(document.querySelectorAll('[aria-modal="true"]')).filter((modal) => modal !== held)
  const modal = modals[modals.length - 1] || null
  const outside = focusOutsideModal && focusOutsideModal.isConnected ? focusOutsideModal : null
  const focus = held ? outside : document.activeElement
  const winners = new Map<string, Entry>()

  for (const entry of entries) {
    if (!isActive(entry, focus, modal)) {
      continue
    }

    const current = winners.get(entry.keys)

    winners.set(entry.keys, current ? pick([current, entry], focus) : entry)
  }

  return Array.from(winners.values())
    .sort((first, second) => first.order - second.order)
    .map(({ group, id, keys, label }) => ({ group, id, keys, label }))
}

/** Calls `listener` when bindings are added or removed or the focus moves. Returns the function that stops it. */
export function subscribeShortcuts(listener: () => void): () => void {
  subscribers = subscribers.concat(listener)

  return () => {
    subscribers = subscribers.filter((subscriber) => subscriber !== listener)
  }
}

/** Tells the subscribers that a binding may have been enabled or disabled. */
export function refreshShortcuts(): void {
  bump()
}

/** Changes whenever `activeShortcuts` may return something else. */
export function shortcutsVersion(): number {
  return version
}

function capText(key: string, mac: boolean): string {
  if (mac && MAC_KEY_TEXT.has(key)) {
    return MAC_KEY_TEXT.get(key) || key
  }

  const named = KEY_TEXT.get(key)

  if (named) {
    return named
  }

  return key.length === 1 || /^f\d+$/.test(key) ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1)
}

/**
 * The text of a key string for this platform, as a menu `shortcut` takes it: `mod+shift+z` is `⇧⌘Z` on macOS
 * and `Ctrl+Shift+Z` elsewhere, `g d` is `G D`.
 */
export function formatShortcut(keys: string): string {
  const steps = parseShortcut(keys)

  if (!steps) {
    return keys
  }

  const mac = isMac()

  return steps.map((step) => {
    const chord = parseChord(step)

    if (!chord) {
      return step
    }

    const key = capText(chord.key, mac)

    if (mac) {
      const modifiers = (chord.ctrl ? '⌃' : '') + (chord.alt ? '⌥' : '') + (chord.shift ? '⇧' : '')

      return modifiers + (chord.mod ? '⌘' : '') + key
    }

    const parts: string[] = []

    if (chord.mod) {
      parts.push('Ctrl')
    }

    if (chord.alt) {
      parts.push('Alt')
    }

    if (chord.shift) {
      parts.push('Shift')
    }

    parts.push(key)

    return parts.join('+')
  }).join(' ')
}
