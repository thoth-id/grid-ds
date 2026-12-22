import { isMac } from './keyboard'
import { lastInputWasPointer } from './focus'

export interface MenuPoint {
  x: number
  y: number
}

/** Where a menu opens, in viewport coordinates, and the element that gets the focus back on close. */
export interface MenuOpenAt extends MenuPoint {
  returnTo?: HTMLElement | null
}

export interface MenuKeyInput {
  altKey: boolean
  ctrlKey: boolean
  key: string
  metaKey: boolean
  shiftKey: boolean
}

export interface MenuPointerInput {
  clientX: number
  clientY: number
}

const NON_TEXT_INPUT = ['button', 'checkbox', 'color', 'file', 'image', 'radio', 'range', 'reset', 'submit']

/** Whether the element takes text, where the browser keeps its own context menu (copy, paste, spelling). */
export function isEditableText(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false
  }

  const field = target.closest('input, textarea')

  if (field instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT.includes(field.type)
  }

  if (field) {
    return true
  }

  return target instanceof HTMLElement && target.isContentEditable
}

/** Whether the keys ask for a context menu: Shift+F10, the ContextMenu key, or Ctrl+Return on macOS. */
export function isContextMenuKey(input: MenuKeyInput): boolean {
  if (input.altKey || input.metaKey) {
    return false
  }

  if (input.key === 'ContextMenu') {
    return true
  }

  if (input.key === 'F10') {
    return input.shiftKey && !input.ctrlKey
  }

  return input.key === 'Enter' && input.ctrlKey && !input.shiftKey && isMac()
}

// The bottom left corner of the focused element inside `area`, or of `area` itself.
function getFocusedCorner(area: Element): MenuOpenAt {
  const active = area.ownerDocument.activeElement
  const isInside = active instanceof HTMLElement && area.contains(active)
  const source = isInside ? active : area
  const rect = source.getBoundingClientRect()

  return {
    returnTo: isInside ? active : null,
    x: rect.left,
    y: rect.bottom
  }
}

function getReturnTo(doc: Document): HTMLElement | null {
  const active = doc.activeElement

  return active instanceof HTMLElement && active !== doc.body ? active : null
}

/**
 * Where a key press opens the menu of `area`, or null when the key is not one, the press comes from
 * the open menu, or it is in editable text.
 */
export function getMenuKeyTarget(input: MenuKeyInput, target: EventTarget | null, area: Element): MenuOpenAt | null {
  const isMenu = target instanceof Element && target.closest('.gds-menu')

  if (!isContextMenuKey(input) || isMenu || isEditableText(target)) {
    return null
  }

  return getFocusedCorner(area)
}

/**
 * Where a `contextmenu` event opens the menu of `area`, or null for events from the open menu and from
 * editable text. An event that follows a key (Ctrl+Return on macOS, the Menu key on Windows) opens at the
 * focused element like the keys do; a pointer opens at the pointer.
 */
export function getMenuPointerTarget(input: MenuPointerInput, target: EventTarget | null, area: Element): MenuOpenAt | null {
  const isMenu = target instanceof Element && target.closest('.gds-menu')

  if (isMenu || isEditableText(target)) {
    return null
  }

  const doc = area.ownerDocument

  if (!lastInputWasPointer(doc)) {
    return getFocusedCorner(area)
  }

  return {
    returnTo: getReturnTo(doc),
    x: input.clientX,
    y: input.clientY
  }
}
