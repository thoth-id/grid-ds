import type { IconName } from '../../../../core/src/icons'
import { cx } from '../../../../core/src/utils'
import type { ButtonProps } from '../Button/Button'
import { useControlled } from '../../shared/hooks'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface ToggleItem {
  'aria-label'?: string
  disabled?: boolean
  icon?: IconName
  label?: ReactNode
  value: string
}

interface ToggleGroupBaseProps {
  className?: string
  items: ToggleItem[]
  label?: string
  size?: ButtonProps['size']
}

export interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  defaultValue?: string[]
  type?: 'multiple'
  value?: string[]
  onValueChange?: (value: string[]) => void
}

export interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  defaultValue?: string | null
  type: 'single'
  value?: string | null
  onValueChange?: (value: string | null) => void
}

export type ToggleGroupProps = ToggleGroupMultipleProps | ToggleGroupSingleProps

type ToggleGroupValue = string[] | string | null

function getToggleGroupValues(value: ToggleGroupValue): string[] {
  if (Array.isArray(value)) {
    return value
  }

  return []
}

function ToggleGroup(props: ToggleGroupProps): ReactElement {
  const {
    className,
    items: itemsProp,
    label,
    size: sizeProp
  } = props
  const items = itemsProp || []
  const size = sizeProp || 'md'
  const isMultiple = props.type !== 'single'
  const fallback = isMultiple ? [] : null
  const [value, setValue] = useControlled<ToggleGroupValue>(
    props.value,
    props.defaultValue ?? fallback
  )

  function isOn(itemValue: string): boolean {
    if (isMultiple) {
      return getToggleGroupValues(value).includes(itemValue)
    }

    return value === itemValue
  }

  function toggle(itemValue: string): void {
    if (props.type === 'single') {
      const nextValue = isOn(itemValue) ? null : itemValue

      setValue(nextValue)
      props.onValueChange?.(nextValue)

      return
    }

    const current = getToggleGroupValues(value)
    let nextValue = current.concat(itemValue)

    if (isOn(itemValue)) {
      nextValue = current.filter((currentValue) => currentValue !== itemValue)
    }

    setValue(nextValue)
    props.onValueChange?.(nextValue)
  }

  function renderItem(item: ToggleItem): ReactElement {
    function onClick(): void {
      toggle(item.value)
    }

    return h('button', {
      key: item.value,
      'aria-label': item.label ? undefined : item['aria-label'],
      'aria-pressed': isOn(item.value),
      className: cx(
        'gds-btn gds-toggle',
        `gds-btn--${size}`,
        !item.label && 'gds-btn--icon'
      ),
      disabled: item.disabled,
      type: 'button',
      onClick
    },
      item.icon && h(Icon, { name: item.icon }),
      item.label
    )
  }

  return h('div', {
    'aria-label': label,
    className: cx('gds-group', className),
    role: 'group'
  },
    items.map(renderItem)
  )
}

export { ToggleGroup }
