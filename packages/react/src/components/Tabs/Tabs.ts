import { cx } from '../../../../core/src/utils'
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
  onValueChange?: (value: string) => void
}

function Tabs(props: TabsProps): ReactElement {
  const {
    className,
    defaultValue,
    items: itemsProp,
    label,
    value: valueProp,
    onValueChange
  } = props
  const items = itemsProp || []
  const baseId = useId()
  const [value, setValue] = useControlled(
    valueProp,
    defaultValue || items[0]?.value
  )
  const current = items.find((item) => item.value === value)
  const hasPanel = current?.content !== undefined
  const panelId = `${baseId}p`

  function pick(nextValue: string): void {
    setValue(nextValue)
    onValueChange?.(nextValue)
  }

  const onKeyDown = useRoving(items, value, pick)

  function renderTab(item: TabItem): ReactElement {
    const isSelected = item.value === value
    const hasCount = item.count !== undefined && item.count !== null
    const isControlling = isSelected && hasPanel

    function onClick(): void {
      pick(item.value)
    }

    return h('button', {
      key: item.value,
      'aria-controls': isControlling ? panelId : undefined,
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
  }

  return h('div', { className: cx('gds-tabs', className) },
    h('div', {
      'aria-label': label,
      className: 'gds-tablist',
      role: 'tablist',
      onKeyDown
    },
      items.map(renderTab)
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
