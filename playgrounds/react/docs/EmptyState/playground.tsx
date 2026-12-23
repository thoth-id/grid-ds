import { Button, EmptyState } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatText } from '../../src/snippet'
import type { IconName } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type EmptyStateValues = {
  actions: boolean
  description: boolean
  icon: IconName
  title: string
}

const DESCRIPTION = 'Projects you create appear here.'

function getCode(values: EmptyStateValues): string {
  const names = [values.actions && 'Button', 'EmptyState'].filter(Boolean)
  const parts = [
    `  <EmptyState.Title>${formatText(values.title)}</EmptyState.Title>`,
    values.description && `  <EmptyState.Description>${DESCRIPTION}</EmptyState.Description>`,
    values.actions &&
    '  <EmptyState.Actions>\n    <Button variant="primary">New project</Button>\n  </EmptyState.Actions>'
  ].filter((part) => typeof part === 'string')
  const props = values.icon === 'inbox' ? [] : [`icon="${values.icon}"`]

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

${formatTag('EmptyState', props)}
${parts.join('\n')}
</EmptyState>`
}

function EmptyStatePreview(props: { values: EmptyStateValues }): ReactElement {
  const {
    actions,
    description,
    icon,
    title
  } = props.values

  return (
    <div style={{ width: '100%' }}>
      <EmptyState icon={icon}>
        <EmptyState.Title>{title}</EmptyState.Title>
        {description && (
          <EmptyState.Description>{DESCRIPTION}</EmptyState.Description>
        )}
        {actions && (
          <EmptyState.Actions>
            <Button variant={'primary'}>New project</Button>
          </EmptyState.Actions>
        )}
      </EmptyState>
    </div>
  )
}

export const playground = definePlayground<EmptyStateValues>({
  controls: [
    { name: 'icon', options: ['inbox', 'folder', 'notifications', 'search'], type: 'select' },
    { name: 'description', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' }
  ],
  initial: {
    actions: true,
    description: true,
    icon: 'folder',
    title: 'No projects yet'
  },
  preview: EmptyStatePreview,
  code: getCode
})
