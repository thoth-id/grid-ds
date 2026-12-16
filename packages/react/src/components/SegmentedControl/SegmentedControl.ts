import { cx } from '../../../../core/src/utils'
import { useControlled, useRoving } from '../../shared/hooks'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

interface SegmentedItem {
  disabled?: boolean
  label: string
  value: string
}

export interface SegmentedControlProps {
  className?: string
  defaultValue?: string
  items: SegmentedItem[]
  label?: string
  value?: string
  onValueChange?: (value: string) => void
}

function SegmentedControl(props: SegmentedControlProps): ReactElement {
  const {
    className,
    defaultValue,
    items: itemsProp,
    label,
    value: valueProp,
    onValueChange
  } = props
  const items = itemsProp || []
  const [value, setValue] = useControlled<string | undefined>(
    valueProp,
    defaultValue || items[0]?.value
  )

  function pick(nextValue: string): void {
    setValue(nextValue)
    onValueChange?.(nextValue)
  }

  const onKeyDown = useRoving(items, value, pick)

  function renderItem(item: SegmentedItem): ReactElement {
    const isOn = item.value === value

    function onClick(): void {
      pick(item.value)
    }

    return h('button', {
      key: item.value,
      'aria-checked': isOn,
      className: 'gds-seg-item',
      'data-v': item.value,
      disabled: item.disabled,
      role: 'radio',
      tabIndex: isOn ? 0 : -1,
      type: 'button',
      onClick
    },
      item.label
    )
  }

  return h('div', {
    'aria-label': label,
    className: cx('gds-seg', className),
    role: 'radiogroup',
    onKeyDown
  },
    items.map(renderItem)
  )
}

export { SegmentedControl }
