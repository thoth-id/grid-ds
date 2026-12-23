import { NavigationMenu } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import type { NavigationItem, NavigationLink } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type NavigationValues = {
  columns: string
  descriptions: boolean
  icons: boolean
}

const LINKS = [
  { description: 'Track every sale', icon: 'inbox', label: 'Orders' },
  { description: 'Know who buys', icon: 'person', label: 'Customers' }
] as const

function getItems(values: NavigationValues): NavigationItem[] {
  const links: NavigationLink[] = LINKS.map((link) => ({
    description: values.descriptions ? link.description : undefined,
    href: `/${link.label.toLowerCase()}`,
    icon: values.icons ? link.icon : undefined,
    label: link.label,
    onClick: (event) => event.preventDefault()
  }))

  return [
    { columns: values.columns === '2' ? 2 : 1, label: 'Product', links },
    { href: '/pricing', label: 'Pricing', onClick: (event) => event.preventDefault() }
  ]
}

function getCode(values: NavigationValues): string {
  const links = LINKS.map((link) => {
    const fields = [
      values.descriptions && `        description: '${link.description}'`,
      `        href: '/${link.label.toLowerCase()}'`,
      values.icons && `        icon: '${link.icon}'`,
      `        label: '${link.label}'`
    ].filter((field) => typeof field === 'string')

    return `      {\n${fields.join(',\n')}\n      }`
  })
  return `import { NavigationMenu } from '@thoth-dev/grid-ds'
import type { NavigationItem } from '@thoth-dev/grid-ds'

const ITEMS: NavigationItem[] = [
  {
    columns: ${values.columns},
    label: 'Product',
    links: [
${links.join(',\n')}
    ]
  },
  { href: '/pricing', label: 'Pricing' }
]

<NavigationMenu items={ITEMS} label="Site" />`
}

function NavigationPreview(props: { values: NavigationValues }): ReactElement {
  return (
    <div style={{ alignItems: 'flex-start', display: 'flex', height: 240, justifyContent: 'center', width: '100%' }}>
      <NavigationMenu
        items={getItems(props.values)}
        label={'Site'}
      />
    </div>
  )
}

export const playground = definePlayground<NavigationValues>({
  controls: [
    { name: 'columns', options: ['1', '2'], type: 'segmented' },
    { name: 'icons', type: 'switch' },
    { name: 'descriptions', type: 'switch' }
  ],
  initial: {
    columns: '1',
    descriptions: true,
    icons: true
  },
  isSingleTheme: true,
  preview: NavigationPreview,
  code: getCode
})
