import { Sidebar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { SidebarItem, SidebarSection } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type SidebarValues = {
  badges: boolean
  collapsed: boolean
  footer: boolean
  header: boolean
  icons: boolean
  labels: boolean
  shortcuts: boolean
}

const ROWS = [
  { badge: undefined, icon: 'home', label: 'Dashboard', shortcut: 'G D' },
  { badge: 12, icon: 'inbox', label: 'Orders', shortcut: 'G O' },
  { badge: undefined, icon: 'person', label: 'Members', shortcut: 'G M' },
  { badge: undefined, icon: 'folder', label: 'Files', shortcut: 'G F' }
]

function getItems(values: SidebarValues): SidebarItem[] {
  return ROWS.map((row, index) => ({
    active: index === 0,
    badge: values.badges ? row.badge : undefined,
    icon: values.icons ? row.icon : undefined,
    label: row.label,
    shortcut: values.shortcuts ? row.shortcut : undefined
  }))
}

function getSections(values: SidebarValues): SidebarSection[] {
  const items = getItems(values)

  return [
    { items: items.slice(0, 2), label: values.labels ? 'Work' : undefined },
    { items: items.slice(2), label: values.labels ? 'Workspace' : undefined }
  ]
}

function formatItem(item: SidebarItem): string {
  const fields = [
    item.active && 'active: true',
    item.badge && `badge: ${String(item.badge)}`,
    item.icon && `icon: '${item.icon}'`,
    `label: '${String(item.label)}'`,
    item.shortcut && `shortcut: '${item.shortcut}'`
  ].filter((field) => typeof field === 'string')
  const line = `      { ${fields.join(', ')} }`

  return line.length <= 80 ? line : `      {\n        ${fields.join(',\n        ')}\n      }`
}

function formatSection(section: SidebarSection): string {
  const label = section.label ? `,\n    label: '${section.label}'` : ''

  return `  {\n    items: [\n${section.items.map(formatItem).join(',\n')}\n    ]${label}\n  }`
}

function getCode(values: SidebarValues): string {
  const parts = [
    values.header && '  <Sidebar.Header>\n    <strong>Acme Ltda.</strong>\n  </Sidebar.Header>',
    values.footer && '  <Sidebar.Footer>Maria Souza</Sidebar.Footer>'
  ].filter((part) => typeof part === 'string')
  const props = [
    values.collapsed && 'collapsed',
    'sections={SECTIONS}'
  ].filter((prop) => typeof prop === 'string')
  const element = parts.length
    ? `${formatTag('Sidebar', props)}\n${parts.join('\n')}\n</Sidebar>`
    : formatTag('Sidebar', props, true)

  return `import { Sidebar } from '@thoth-dev/grid-ds'

const SECTIONS = [
${getSections(values).map(formatSection).join(',\n')}
]

${element}`
}

function SidebarPreview(props: { values: SidebarValues }): ReactElement {
  const {
    values
  } = props

  return (
    <div style={{ height: 320 }}>
      <Sidebar
        collapsed={values.collapsed}
        sections={getSections(values)}
      >
        {values.header && (
          <Sidebar.Header>
            <strong>
              {'Acme Ltda.'}
            </strong>
          </Sidebar.Header>
        )}
        {values.footer && (
          <Sidebar.Footer>
            {'Maria Souza'}
          </Sidebar.Footer>
        )}
      </Sidebar>
    </div>
  )
}

export const playground = definePlayground<SidebarValues>({
  controls: [
    { name: 'collapsed', type: 'switch' },
    { name: 'icons', type: 'switch' },
    { name: 'badges', type: 'switch' },
    { name: 'shortcuts', type: 'switch' },
    { name: 'labels', type: 'switch' },
    { name: 'header', type: 'switch' },
    { name: 'footer', type: 'switch' }
  ],
  initial: {
    badges: true,
    collapsed: false,
    footer: true,
    header: true,
    icons: true,
    labels: true,
    shortcuts: false
  },
  preview: SidebarPreview,
  code: getCode
})
