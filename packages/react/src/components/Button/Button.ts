import type { IconName } from '../../../../web/src/icons'
import { cx } from '../../../../web/src/utils'
import { Spinner } from '../Spinner/Spinner'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ActionTone, Size } from '../../shared/types'
import type { ButtonHTMLAttributes, MouseEvent as ReactMouseEvent, ReactElement } from 'react'

export type ButtonSize = Size

export type ButtonVariant =
  | 'ghost'
  | 'primary'
  | 'secondary'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Fills the width of the container, for stacked actions on phones */
  block?: boolean
  icon?: IconName
  /** Shows the spinner and ignores presses. The button keeps the focus. */
  loading?: boolean
  size?: ButtonSize
  /** `danger` only for actions that cannot be undone */
  tone?: ActionTone
  variant?: ButtonVariant
}

function getButtonLeading(
  isLoading: boolean | undefined,
  icon: IconName | undefined
): ReactElement | null {
  if (isLoading) {
    return h(Spinner, {
      label: null,
      size: 'sm'
    })
  }

  if (icon) {
    return h(Icon, { name: icon })
  }

  return null
}

function Button(props: ButtonProps): ReactElement {
  const {
    block,
    children,
    className,
    disabled,
    icon,
    loading,
    size: sizeProp,
    tone,
    variant: variantProp,
    onClick,
    ...rest
  } = props
  const size = sizeProp || 'md'
  const variant = variantProp || 'secondary'
  const leading = getButtonLeading(loading, icon)

  // `disabled` would drop the focus, so a loading button stays enabled and ignores the press, also as a submit button.
  function onButtonClick(event: ReactMouseEvent<HTMLButtonElement>): void {
    if (loading) {
      event.preventDefault()
      event.stopPropagation()

      return
    }

    onClick?.(event)
  }

  return h('button', {
    type: 'button',
    ...rest,
    'aria-busy': loading || undefined,
    'aria-disabled': loading || rest['aria-disabled'],
    className: cx(
      'gds-btn',
      `gds-btn--${variant}`,
      `gds-btn--${size}`,
      tone === 'danger' && 'gds-btn--danger',
      block && 'gds-btn--block',
      loading && 'is-loading',
      className
    ),
    disabled,
    onClick: onButtonClick
  },
    leading,
    children
  )
}

export { Button }
