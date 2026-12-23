import { TabBar } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import { definePlayground } from '../../src/Playground'
import type { TabBarItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type TabBarValues = {
  badge: boolean
  disabled: boolean
  items: string
}

const ITEMS = [
  { icon: 'home', label: 'Home', value: 'home' },
  { icon: 'inbox', label: 'Orders', value: 'orders' },
  { icon: 'mail', label: 'Messages', value: 'messages' },
  { icon: 'notifications', label: 'Alerts', value: 'alerts' },
  { icon: 'person', label: 'Account', value: 'account' }
] as const

function getItems(values: TabBarValues): TabBarItem[] {
  const shown = ITEMS.slice(0, Number(values.items))

  return shown.map((item, index) => ({
    ...item,
    badge: values.badge && index === 1 ? 3 : undefined,
    disabled: values.disabled && index === shown.length - 1 ? true : undefined
  }))
}

function getCode(values: TabBarValues): string {
  const items = getItems(values).map((item) => {
    const fields = [
      item.badge && `badge: ${item.badge}`,
      item.disabled && 'disabled: true',
      `icon: '${item.icon}'`,
      `label: '${item.label}'`,
      `value: '${item.value}'`
    ].filter((field) => typeof field === 'string')
    const line = `  { ${fields.join(', ')} }`

    return line.length <= 80 ? line : `  {\n    ${fields.join(',\n    ')}\n  }`
  })

  return `import { TabBar } from '@thoth-dev/grid-ds'

const ITEMS = [
${items.join(',\n')}
]

<TabBar fixed={false} items={ITEMS} />`
}

function TabBarPreview(props: { values: TabBarValues }): ReactElement {
  const [selected, setSelected] = useState('home')
  const items = getItems(props.values)
  // A value with no enabled item leaves no tab that Tab can reach.
  const isShown = items.some((item) => item.value === selected && !item.disabled)

  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 420, width: '100%' }}>
      <TabBar
        fixed={false}
        items={items}
        value={isShown ? selected : 'home'}
        onValueChange={setSelected}
      />
    </div>
  )
}

export const playground = definePlayground<TabBarValues>({
  controls: [
    { name: 'items', options: ['3', '4', '5'], type: 'segmented' },
    { name: 'badge', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    badge: true,
    disabled: false,
    items: '4'
  },
  isSingleTheme: true,
  preview: TabBarPreview,
  code: getCode
})
