import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import type { ButtonProps } from '../Button/Button'
import { useDismiss, useDismissOnFocusOut, useFocusWithin, useOpen, useOpenHandle } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { Menu } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { React, h, useEffect, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardedRef, KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export interface DropdownMenuProps {
  align?: 'start' | 'end'
  'aria-label'?: string
  defaultOpen?: boolean
  icon?: IconName
  items: MenuItem[]
  label?: string
  /** Controlled state. The menu asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  size?: ButtonProps['size']
  tone?: ButtonProps['tone']
  variant?: ButtonProps['variant']
  onClose?: () => void
  onOpen?: () => void
}

const DROPDOWN_MENU_OPEN_KEYS = ['ArrowDown', 'Enter', ' ']

function DropdownMenuField(props: DropdownMenuProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    'aria-label': ariaLabel,
    defaultOpen,
    icon,
    items,
    label,
    open,
    size: sizeProp,
    tone,
    variant: variantProp,
    onClose: onCloseProp,
    onOpen
  } = props
  const size = sizeProp || 'md'
  const variant = variantProp || 'secondary'
  const [isOpen, setIsOpen] = useOpen({
    defaultOpen,
    open,
    onClose: onCloseProp,
    onOpen
  })
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isUserOpenRef = useRef(false)
  const focus = useFocusWithin()

  function setOpen(next: boolean): void {
    if (next) {
      show()
    } else {
      setIsOpen(false)
    }
  }

  useOpenHandle(ref, setOpen)

  function onDismiss(): void {
    setIsOpen(false)
  }

  useEffect(() => {
    if (isOpen) {
      return
    }

    isUserOpenRef.current = false

    if (focus.within.current) {
      buttonRef.current?.focus()
    }
  }, [isOpen])

  useDismiss(wrapRef, isOpen, onDismiss)
  useDismissOnFocusOut(wrapRef, isOpen, onDismiss)

  function close(shouldRefocus: boolean): void {
    setIsOpen(false)

    if (shouldRefocus && buttonRef.current) {
      buttonRef.current.focus()
    }
  }

  function show(): void {
    isUserOpenRef.current = true
    setIsOpen(true)
  }

  function onClick(): void {
    if (isOpen) {
      setIsOpen(false)
    } else {
      show()
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    const isOpenKey = DROPDOWN_MENU_OPEN_KEYS.includes(event.key)

    if (!isOpen && isOpenKey) {
      event.preventDefault()
      show()
    }
  }

  return h('div', {
    ...focus.props,
    ref: wrapRef,
    className: 'gds-pop-wrap gds-inline'
  },
    h('button', {
      ref: buttonRef,
      'aria-expanded': isOpen,
      'aria-haspopup': 'menu',
      'aria-label': label ? undefined : ariaLabel,
      className: cx(
        'gds-btn',
        `gds-btn--${variant}`,
        `gds-btn--${size}`,
        tone === 'danger' && 'gds-btn--danger',
        !label && 'gds-btn--icon'
      ),
      type: 'button',
      onClick,
      onKeyDown
    },
      icon && h(Icon, { name: icon }),
      label,
      label && h(Icon, { name: 'caret' })
    ),
    isOpen && h(Menu, {
      autoFocus: isUserOpenRef.current,
      className: align === 'end' ? 'is-end' : '',
      items,
      label: label || ariaLabel,
      onClose: close
    })
  )
}

const DropdownMenu = React.forwardRef<OpenHandle, DropdownMenuProps>(DropdownMenuField)

export { DropdownMenu }
