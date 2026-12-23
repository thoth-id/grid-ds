import { Button, PageHeader } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { ReactElement } from 'react'

type PageHeaderValues = {
  actions: boolean
  breadcrumb: boolean
  description: boolean
  tabs: boolean
  title: string
}

const DESCRIPTION = 'Name, members and billing for Acme Ltda.'

function getCode(values: PageHeaderValues): string {
  const names = [values.actions && 'Button', 'PageHeader'].filter(Boolean)
  const crumbs = values.breadcrumb
    ? `
const PATH = [{ href: '/settings', label: 'Settings' }, { label: 'Workspace' }]
`
    : ''
  const tabs = values.tabs
    ? `
const TABS = [
  { label: 'General', value: 'general' },
  { label: 'Members', value: 'members' }
]
`
    : ''
  const props = [
    values.breadcrumb && 'breadcrumb={PATH}',
    values.tabs && "tabs={{ items: TABS, label: 'Workspace sections' }}"
  ].filter((prop) => typeof prop === 'string')
  const parts = [
    formatTextElement('PageHeader.Title', [], values.title, '  '),
    values.description && formatTextElement('PageHeader.Description', [], DESCRIPTION, '  '),
    values.actions &&
      '  <PageHeader.Actions>\n    <Button variant="primary">Save changes</Button>\n  </PageHeader.Actions>'
  ].filter((part) => typeof part === 'string')

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'
${crumbs}${tabs}
${formatTag('PageHeader', props)}
${parts.join('\n')}
</PageHeader>`
}

function PageHeaderPreview(props: { values: PageHeaderValues }): ReactElement {
  const {
    actions,
    breadcrumb,
    description,
    tabs,
    title
  } = props.values

  return (
    <div style={{ width: '100%' }}>
      <PageHeader
        breadcrumb={breadcrumb ? [{ href: '#PageHeader', label: 'Settings' }, { label: 'Workspace' }] : undefined}
        tabs={tabs
          ? {
            items: [{ label: 'General', value: 'general' }, { label: 'Members', value: 'members' }],
            label: 'Workspace sections'
          }
          : undefined}
      >
        <PageHeader.Title>
          {title}
        </PageHeader.Title>
        {description && (
          <PageHeader.Description>
            {DESCRIPTION}
          </PageHeader.Description>
        )}
        {actions && (
          <PageHeader.Actions>
            <Button variant={'primary'}>
              {'Save changes'}
            </Button>
          </PageHeader.Actions>
        )}
      </PageHeader>
    </div>
  )
}

export const playground = definePlayground<PageHeaderValues>({
  controls: [
    { name: 'breadcrumb', type: 'switch' },
    { name: 'description', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { name: 'tabs', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' }
  ],
  initial: {
    actions: true,
    breadcrumb: true,
    description: true,
    tabs: false,
    title: 'Workspace'
  },
  preview: PageHeaderPreview,
  code: getCode
})
