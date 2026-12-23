import { Button, Menu } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { ActionTone, MenuItem, MenuProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type MenuValues = Required<Pick<MenuProps, 'align'>> & {
  disabled: boolean
  icon: boolean
  label: string
  shortcut: boolean
  tone: ActionTone
}

const INITIAL: MenuValues = {
  align: 'start',
  disabled: false,
  icon: true,
  label: 'Actions',
  shortcut: true,
  tone: 'danger'
}

function getItems(values: MenuValues): MenuItem[] {
  return [
    { icon: values.icon ? 'edit' : undefined, label: 'Rename', shortcut: values.shortcut ? 'F2' : undefined },
    {
      disabled: values.disabled,
      icon: values.icon ? 'content_copy' : undefined,
      label: 'Duplicate',
      shortcut: values.shortcut ? 'Ctrl+D' : undefined
    },
    { type: 'separator' },
    { icon: values.icon ? 'delete' : undefined, label: 'Delete', tone: values.tone }
  ]
}

function formatItem(fields: (false | string)[]): string {
  return `  { ${fields.filter((field) => typeof field === 'string').join(', ')} }`
}

function getCode(values: MenuValues): string {
  const items = [
    formatItem([values.icon && "icon: 'edit'", "label: 'Rename'", values.shortcut && "shortcut: 'F2'"]),
    formatItem([
      values.disabled && 'disabled: true',
      values.icon && "icon: 'content_copy'",
      "label: 'Duplicate'",
      values.shortcut && "shortcut: 'Ctrl+D'"
    ]),
    formatItem(["type: 'separator'"]),
    formatItem([values.icon && "icon: 'delete'", "label: 'Delete'", values.tone === 'danger' && "tone: 'danger'"])
  ]

  return `import { Button, Menu } from '@thoth-dev/grid-ds'
import type { MenuItem } from '@thoth-dev/grid-ds'

const items: MenuItem[] = [
${items.join(',\n')}
]

${formatTag('Menu', values.align === 'end' ? ['align="end"'] : [])}
  <Menu.Trigger>
${formatTextElement('Button', [], values.label, '    ')}
  </Menu.Trigger>
  <Menu.Content items={items} />
</Menu>`
}

function MenuPreview(props: { values: MenuValues }): ReactElement {
  const {
    values
  } = props

  // Starts open, and the key opens it again after a press on a control closed it. The height holds the open menu.
  return (
    <div style={{ height: 200 }}>
      <Menu
        key={JSON.stringify(values)}
        align={values.align}
        defaultOpen={true}
      >
        <Menu.Trigger>
          <Button>
            {values.label}
          </Button>
        </Menu.Trigger>
        <Menu.Content items={getItems(values)} />
      </Menu>
    </div>
  )
}

export const playground = definePlayground<MenuValues>({
  controls: [
    { name: 'align', options: ['start', 'end'], type: 'segmented' },
    { name: 'icon', type: 'switch' },
    { name: 'shortcut', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { name: 'tone', options: ['neutral', 'danger'], type: 'segmented' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: MenuPreview,
  code: getCode
})
