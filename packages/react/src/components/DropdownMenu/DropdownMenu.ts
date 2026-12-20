import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import type { ButtonProps } from '../Button/Button'
import { useAnchor } from '../../shared/anchor'
import { Icon } from '../../shared/icon'
import { Menu, useMenuInput } from '../../shared/menu'
import type { MenuItem } from '../../shared/menu'
import { React, h } from '../../shared/react'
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

  useMenuInput()
  const anchor = useAnchor({
    defaultOpen,
    handle: ref,
    open,
    onClose: onCloseProp,
    onOpen
  })
  const isOpen = anchor.open

  function onKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>): void {
    const isOpenKey = DROPDOWN_MENU_OPEN_KEYS.includes(event.key)

    if (!isOpen && isOpenKey) {
      event.preventDefault()
      anchor.show()
    }
  }

  return h('div', {
    ...anchor.props,
    ref: anchor.wrap,
    className: 'gds-pop-wrap gds-inline'
  },
    h('button', {
      ref: anchor.trigger,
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
      onClick: anchor.toggle,
      onKeyDown
    },
      icon && h(Icon, { name: icon }),
      label,
      label && h(Icon, { name: 'caret' })
    ),
    isOpen && h(Menu, {
      autoFocus: anchor.user.current,
      className: align === 'end' ? 'is-end' : '',
      items,
      label: label || ariaLabel,
      onClose: anchor.close
    })
  )
}

const DropdownMenu = React.forwardRef<OpenHandle, DropdownMenuProps>(DropdownMenuField)

export { DropdownMenu }
