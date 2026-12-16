import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import type { ButtonProps } from '../Button/Button'
import { useDismiss } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { Menu } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { h, useRef, useState } from '../../shared/react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react'

export interface DropdownMenuProps {
  align?: 'start' | 'end'
  'aria-label'?: string
  defaultOpen?: boolean
  icon?: IconName
  items: MenuItem[]
  label?: string
  size?: ButtonProps['size']
  variant?: ButtonProps['variant']
}

const DROPDOWN_MENU_OPEN_KEYS = ['ArrowDown', 'Enter', ' ']

function DropdownMenu(props: DropdownMenuProps): ReactElement {
  const {
    align,
    'aria-label': ariaLabel,
    defaultOpen: defaultOpenProp,
    icon,
    items,
    label,
    size: sizeProp,
    variant: variantProp
  } = props
  const defaultOpen = Boolean(defaultOpenProp)
  const size = sizeProp || 'md'
  const variant = variantProp || 'secondary'
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const wrapRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const isUserOpenRef = useRef(false)

  function onDismiss(): void {
    setIsOpen(false)
  }

  useDismiss(wrapRef, isOpen, onDismiss)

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

export { DropdownMenu }
