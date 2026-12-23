import { Menubar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import type { MenubarMenu, MenuItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type MenubarValues = {
  disabled: boolean
  icons: boolean
  shortcuts: boolean
}

const MENUS = [
  { icons: ['plus', 'download'], items: ['New file', 'Download'], keys: ['⌘N', '⌘D'], label: 'File' },
  { icons: ['edit', 'content_copy'], items: ['Rename', 'Copy'], keys: ['F2', '⌘C'], label: 'Edit' }
]

function getMenus(values: MenubarValues): MenubarMenu[] {
  return MENUS.map((menu) => ({
    items: menu.items.map((label, index): MenuItem => ({
      disabled: values.disabled && index === 1 ? true : undefined,
      icon: values.icons ? menu.icons[index] : undefined,
      label,
      shortcut: values.shortcuts ? menu.keys[index] : undefined
    })),
    label: menu.label
  }))
}

function formatItem(item: MenuItem): string {
  if ('type' in item) {
    return ''
  }

  const fields = [
    item.disabled && 'disabled: true',
    item.icon && `icon: '${item.icon}'`,
    `label: '${item.label}'`,
    item.shortcut && `shortcut: '${item.shortcut}'`
  ].filter((field) => typeof field === 'string')

  return `      { ${fields.join(', ')} }`
}

function getCode(values: MenubarValues): string {
  const menus = getMenus(values).map(
    (menu) => `  {\n    items: [\n${menu.items.map(formatItem).join(',\n')}\n    ],\n    label: '${menu.label}'\n  }`
  )

  return `import { Menubar } from '@thoth-dev/grid-ds'

const MENUS = [
${menus.join(',\n')}
]

<Menubar label="Editor" menus={MENUS} />`
}

function MenubarPreview(props: { values: MenubarValues }): ReactElement {
  return (
    <Menubar
      label={'Editor'}
      menus={getMenus(props.values)}
    />
  )
}

export const playground = definePlayground<MenubarValues>({
  controls: [
    { name: 'icons', type: 'switch' },
    { name: 'shortcuts', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    icons: false,
    shortcuts: true
  },
  preview: MenubarPreview,
  code: getCode
})
