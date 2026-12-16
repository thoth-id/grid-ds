import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import type { ButtonProps } from '../Button/Button'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ButtonHTMLAttributes, ReactElement } from 'react'

type ToggleButtonAttributes = ButtonHTMLAttributes<HTMLButtonElement>

export interface ToggleProps
  extends Omit<ToggleButtonAttributes, 'onChange'> {
  defaultPressed?: boolean
  icon?: IconName
  pressed?: boolean
  size?: ButtonProps['size']
  onChange?: (pressed: boolean) => void
}

function Toggle(props: ToggleProps): ReactElement {
  const {
    children,
    className,
    defaultPressed: defaultPressedProp,
    icon,
    pressed,
    size: sizeProp,
    onChange,
    ...rest
  } = props
  const defaultPressed = Boolean(defaultPressedProp)
  const size = sizeProp || 'md'
  const [isOn, setIsOn] = useControlled(pressed, defaultPressed)

  function onClick(): void {
    setIsOn(!isOn)
    onChange?.(!isOn)
  }

  return h('button', {
    type: 'button',
    ...rest,
    'aria-pressed': isOn,
    className: cx(
      'gds-btn gds-toggle',
      `gds-btn--${size}`,
      !children && 'gds-btn--icon',
      className
    ),
    onClick
  },
    icon && h(Icon, { name: icon }),
    children
  )
}

export { Toggle }
