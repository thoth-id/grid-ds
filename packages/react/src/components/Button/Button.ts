import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import { Spinner } from '../Spinner/Spinner'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ActionTone, Size } from '../../shared/types'
import type { ButtonHTMLAttributes, ReactElement } from 'react'

export type ButtonSize = Size

export type ButtonVariant =
  | 'ghost'
  | 'primary'
  | 'secondary'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Fills the width of the container, for stacked actions on phones */
  block?: boolean
  icon?: IconName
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
      tone === 'danger' && 'gds-btn--danger',
      block && 'gds-btn--block',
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
