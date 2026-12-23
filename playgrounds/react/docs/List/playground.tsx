import { List } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ListItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ListValues = {
  chevron: boolean
  danger: boolean
  description: boolean
  icon: boolean
  wrap: boolean
}

const ROWS = [
  { description: 'Your name, photo and contact details.', icon: 'person', title: 'Profile' },
  {
    description: 'Choose which emails you get about orders, refunds and tickets.',
    icon: 'notifications',
    title: 'Notifications'
  },
  { description: 'Removes every order and customer.', icon: 'delete', title: 'Delete all data' }
]

function getItems(values: ListValues): ListItem[] {
  return ROWS.map((row, index) => ({
    chevron: values.chevron,
    description: values.description ? row.description : undefined,
    icon: values.icon ? row.icon : undefined,
    title: row.title,
    tone: values.danger && index === ROWS.length - 1 ? 'danger' : undefined,
    onClick: values.chevron ? () => {} : undefined
  }))
}

function formatItem(item: ListItem): string {
  const fields = [
    item.chevron && 'chevron: true',
    item.description && `description: '${String(item.description)}'`,
    item.icon && `icon: '${item.icon}'`,
    `title: '${String(item.title)}'`,
    item.tone && `tone: '${item.tone}' as const`,
    item.onClick && 'onClick: () => {}'
  ].filter((field) => typeof field === 'string')

  return `  {\n    ${fields.join(',\n    ')}\n  }`
}

function getCode(values: ListValues): string {
  const props = ['items={ITEMS}', 'label="Settings"', values.description && values.wrap && 'wrap'].filter((prop) => typeof prop === 'string')

  return `import { List } from '@thoth-dev/grid-ds'

const ITEMS = [
${getItems(values).map(formatItem).join(',\n')}
]

${formatTag('List', props, true)}`
}

function ListPreview(props: { values: ListValues }): ReactElement {
  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <List
        items={getItems(props.values)}
        label={'Settings'}
        wrap={props.values.wrap}
      />
    </div>
  )
}

export const playground = definePlayground<ListValues>({
  controls: [
    { name: 'icon', type: 'switch' },
    { name: 'description', type: 'switch' },
    { isDisabled: (values) => !values.description, name: 'wrap', type: 'switch' },
    { name: 'chevron', type: 'switch' },
    { name: 'danger', type: 'switch' }
  ],
  initial: {
    chevron: true,
    danger: true,
    description: true,
    icon: true,
    wrap: false
  },
  preview: ListPreview,
  code: getCode
})
