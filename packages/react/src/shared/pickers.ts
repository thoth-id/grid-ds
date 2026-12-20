import type { IconName } from '../../../web/src/icons'
import { IconButton } from '../components/IconButton/IconButton'
import { useAnchor } from './anchor'
import type { Anchor } from './anchor'
import { useIsoLayoutEffect } from './hooks'
import { Icon } from './icon'
import { inputAddon, inputAttrs, inputCall, inputChain, inputRef, inputWrap } from './input'
import type { InputAffixProps, InputHost } from './input'
import { React, h, useRef } from './react'
import type {
  ButtonHTMLAttributes,
  ForwardedRef,
  InputHTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export interface PickerStateProps {
  defaultOpen?: boolean
  disabled?: boolean
  locked?: boolean
  open?: boolean
  onClose?: () => void
  onOpen?: () => void
}

export interface PickerState {
  btn: { current: HTMLButtonElement | null }
  close: () => void
  frozen: boolean
  open: boolean
  /** Spread on the box that holds the trigger and the popover. */
  props: Anchor['props']
  setRef: (element: HTMLButtonElement | null) => void
  show: () => void
  shut: () => void
  toggle: () => void
  user: { current: boolean }
  wrap: { current: HTMLDivElement | null }
}

export interface PickerNameProps {
  'aria-label'?: string
  label?: ReactNode
}

// State of a picker with a popover.
// onShow and onShut run when it actually opens and closes (to set up and reset what the popover keeps),
// also when the open prop changes from outside. A controlled parent that keeps `open` true never gets onShut.
function pickerState(
  props: PickerStateProps,
  ref: ForwardedRef<HTMLButtonElement>,
  onShow?: () => void,
  onShut?: () => void
): PickerState {
  const isFrozen = Boolean(props.locked || props.disabled)
  const anchor = useAnchor({
    defaultOpen: props.defaultOpen,
    frozen: isFrozen,
    open: props.open,
    onClose: props.onClose,
    onOpen: props.onOpen
  })
  const setRef = inputRef(ref, anchor.trigger)
  const isOpen = anchor.open
  const seenRef = useRef(isOpen)

  function toggle(): void {
    anchor.toggle()
  }

  function close(): void {
    anchor.close()
  }

  useIsoLayoutEffect(() => {
    if (isOpen === seenRef.current) {
      return
    }

    seenRef.current = isOpen

    if (isOpen) {
      onShow?.()
    } else {
      anchor.user.current = false
      onShut?.()
    }
  }, [isOpen])

  return {
    btn: anchor.trigger,
    close,
    frozen: isFrozen,
    open: isOpen,
    props: anchor.props,
    setRef,
    show: anchor.show,
    shut: anchor.hide,
    toggle,
    user: anchor.user,
    wrap: anchor.wrap
  }
}

// Native attributes of a button that stands in for an input
// (the trigger of a picker, the browse button of a file field).
function pickerAttrs<V>(
  props: InputHost<V, HTMLButtonElement>,
  id: string
): Omit<InputHTMLAttributes<HTMLButtonElement>, 'type'> {
  return {
    ...inputAttrs(props, id, {}),
    'aria-required': props.required || undefined,
    autoComplete: undefined,
    maxLength: undefined,
    minLength: undefined,
    name: undefined,
    placeholder: undefined,
    readOnly: undefined,
    required: undefined
  }
}

// The button that opens the popover. clear, when given, runs on Delete and Backspace.
function pickerTrigger<V>(
  props: InputHost<V, HTMLButtonElement>,
  id: string,
  state: PickerState,
  body: ReactNode,
  icon: IconName,
  clear?: () => void
): ReactElement {
  const attrs = pickerAttrs(props, id)
  const onClick = inputChain(props, 'onClick', state.toggle)

  function onKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    inputCall(props, 'onKeyDown', event)

    if (event.defaultPrevented || state.frozen) {
      return
    }

    const { key } = event

    const isOpenKey = key === 'ArrowDown' && !state.open
    const isClearKey = key === 'Delete' || key === 'Backspace'
    const canClear = Boolean(clear) && isClearKey

    if (isOpenKey) {
      event.preventDefault()
      state.show()
    } else if (clear && canClear) {
      event.preventDefault()
      clear()
    }
  }

  const triggerAttrs: ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement> = {
    ...attrs,
    ref: state.setRef,
    'aria-controls': state.open ? id + '-pop' : undefined,
    'aria-expanded': state.open,
    'aria-haspopup': 'dialog',
    className: 'gds-input gds-trigger',
    role: 'combobox',
    type: 'button',
    onClick,
    onKeyDown
  }

  return h('button', triggerAttrs,
    body,
    h(Icon, { name: icon })
  )
}

// Trigger and popover in one box, with prefix, suffix, a clear button and the hidden inputs around it.
// The affix is always there so the trigger is not remounted when the clear button comes and goes.
function pickerShell(
  props: Parameters<typeof inputWrap>[0] & InputAffixProps,
  id: string,
  state: PickerState,
  trigger: ReactNode,
  pop: ReactNode,
  trail?: ReactNode,
  hidden?: ReactNode
): ReactElement {
  const prefix = props.prefix ? inputAddon(props.prefix) : null
  const suffix = props.suffix ? inputAddon(props.suffix) : null

  const box = h('div', {
    ...state.props,
    ref: state.wrap,
    className: 'gds-pop-wrap'
  },
    trigger,
    pop
  )
  const affix = h('div', { className: 'gds-affix' },
    prefix,
    box,
    suffix,
    trail
  )

  const body = h(React.Fragment, null,
    affix,
    hidden
  )

  return inputWrap(props, id, body)
}

// Accessible name of a popover: aria-label, else the field label by id
// (a ReactNode label cannot go in aria-label), else the fallback text.
function pickerName(
  props: PickerNameProps,
  id: string,
  fallback: string
): { 'aria-label': string } | { 'aria-labelledby': string } {
  if (props['aria-label']) {
    return { 'aria-label': props['aria-label'] }
  }

  if (props.label) {
    return { 'aria-labelledby': id + '-label' }
  }

  return { 'aria-label': fallback }
}

function pickerClear(label: string, onClick: () => void): ReactElement {
  return h(IconButton, {
    'aria-label': label,
    icon: 'close',
    onClick
  })
}

export { pickerAttrs, pickerClear, pickerName, pickerShell, pickerState, pickerTrigger }
