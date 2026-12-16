import { cx } from '../../../core/lib/utils'
import { useControlled, useRoving } from '../../shared/hooks'
import { h, useId } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface TabItem {
  content?: ReactNode
  count?: number
  disabled?: boolean
  label: ReactNode
  value: string
}

export interface TabsProps {
  className?: string
  defaultValue?: string
  items: TabItem[]
  label?: string
  value?: string
  onChange?: (value: string) => void
}

function Tabs(props: TabsProps): ReactElement {
  const {
    className,
    defaultValue,
    items: itemsProp,
    label,
    value: valueProp,
    onChange
  } = props
  const items = itemsProp || []
  const baseId = useId()
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue || items[0]?.value
  )
  const current = items.find((item) => item.value === value)
  const hasPanel = current !== undefined && current.content !== undefined
  const panelId = `${baseId}p`

  function pick(nextValue: string): void {
    setValue(nextValue)
    onChange?.(nextValue)
  }

  const onKeyDown = useRoving(items, value, pick)

  return h('div', { className: cx('gds-tabs', className) },
    h('div', {
      'aria-label': label,
      className: 'gds-tablist',
      role: 'tablist',
      onKeyDown
    },
      items.map((item) => {
        const isSelected = item.value === value
        const hasCount = item.count !== undefined && item.count !== null

        function onClick(): void {
          pick(item.value)
        }

        return h('button', {
          key: item.value,
          'aria-controls': isSelected && hasPanel ? panelId : undefined,
          'aria-selected': isSelected,
          className: 'gds-tab',
          'data-v': item.value,
          disabled: item.disabled,
          id: `${baseId}t${item.value}`,
          role: 'tab',
          tabIndex: isSelected ? 0 : -1,
          type: 'button',
          onClick
        },
          item.label,
          hasCount && h('span', { className: 'gds-tab-count' },
            item.count
          )
        )
      })
    ),
    hasPanel && h('div', {
      'aria-labelledby': `${baseId}t${value}`,
      className: 'gds-tabpanel',
      id: panelId,
      role: 'tabpanel',
      tabIndex: 0
    },
      current.content
    )
  )
}

export { Tabs }
