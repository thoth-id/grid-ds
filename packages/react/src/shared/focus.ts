const POINTER_FOCUS_ATTRIBUTE = 'data-pointer-focus'

type PointerFocusOptions = FocusOptions & { focusVisible?: boolean }

/**
 * Focuses an element from a pointer handler without the focus ring. WebKit matches `:focus-visible`
 * after a script focus even when the mouse caused it. Where `focusVisible` is unsupported the
 * element gets `data-pointer-focus` until it blurs or gets a key press, and the CSS of each
 * caller turns its ring off for `[data-pointer-focus]:focus-visible`.
 */
function focusFromPointer(element: HTMLElement): void {
  if (!element.hasAttribute(POINTER_FOCUS_ATTRIBUTE)) {
    const clear = (): void => {
      element.removeAttribute(POINTER_FOCUS_ATTRIBUTE)
      element.removeEventListener('blur', clear)
      element.removeEventListener('keydown', clear)
    }

    element.setAttribute(POINTER_FOCUS_ATTRIBUTE, '')
    element.addEventListener('blur', clear)
    element.addEventListener('keydown', clear)
  }

  const options: PointerFocusOptions = { focusVisible: false }

  element.focus(options)
}

export { focusFromPointer }
