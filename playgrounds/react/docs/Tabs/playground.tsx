import { Tabs } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { TabItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type TabsValues = {
  counts: boolean
  disabled: boolean
  panels: boolean
}

function getItems(values: TabsValues): TabItem[] {
  const { counts, disabled, panels } = values

  return [
    { content: panels ? 'Three tasks are due this week.' : undefined, label: 'Overview', value: 'overview' },
    {
      content: panels ? 'Twelve open tasks.' : undefined,
      count: counts ? 12 : undefined,
      label: 'Tasks',
      value: 'tasks'
    },
    {
      content: panels ? 'Four files.' : undefined,
      count: counts ? 4 : undefined,
      label: 'Files',
      value: 'files'
    },
    { disabled, label: 'Billing', value: 'billing' }
  ]
}

function formatItem(item: TabItem): string {
  const fields = [
    typeof item.content === 'string' && `content: '${item.content}'`,
    item.count !== undefined && `count: ${item.count}`,
    item.disabled && 'disabled: true',
    `label: '${item.label}'`,
    `value: '${item.value}'`
  ].filter((field) => typeof field === 'string')

  return `  { ${fields.join(', ')} }`
}

function getCode(values: TabsValues): string {
  return `import { Tabs } from '@thoth-dev/grid-ds'

const ITEMS = [
${getItems(values).map(formatItem).join(',\n')}
]

${formatTag('Tabs', ['items={ITEMS}', 'label="Project"'], true)}`
}

function TabsPreview(props: { values: TabsValues }): ReactElement {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <Tabs
        items={getItems(props.values)}
        label={'Project'}
      />
    </div>
  )
}

export const playground = definePlayground<TabsValues>({
  controls: [
    { name: 'counts', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { name: 'panels', type: 'switch' }
  ],
  initial: {
    counts: true,
    disabled: true,
    panels: true
  },
  preview: TabsPreview,
  code: getCode
})
