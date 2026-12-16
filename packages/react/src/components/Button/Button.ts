import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Spinner } from '../Spinner/Spinner'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ButtonHTMLAttributes, ReactElement } from 'react'

export type ButtonSize =
  | 'sm'
  | 'md'
  | 'lg'

export type ButtonVariant =
  | 'danger'
  | 'ghost'
  | 'primary'
  | 'secondary'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: IconName
  loading?: boolean
  size?: ButtonSize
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
    children,
    className,
    disabled,
    icon,
    loading,
    size: sizeProp,
    variant: variantProp,
    ...rest
  } = props
  const size = sizeProp || 'md'
  const variant = variantProp || 'secondary'
  const leading = getButtonLeading(loading, icon)

  return h('button', {
    type: 'button',
    ...rest,
    'aria-busy': loading || undefined,
    className: cx(
      'gds-btn',
      `gds-btn--${variant}`,
      `gds-btn--${size}`,
      loading && 'is-loading',
      className
    ),
    disabled: disabled || loading
  },
    leading,
    children
  )
}

export { Button }
