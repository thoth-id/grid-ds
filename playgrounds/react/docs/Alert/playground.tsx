import { Alert, Button } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatText } from '../../src/snippet'
import type { AlertProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type AlertValues = Required<Pick<AlertProps, 'tone'>> & {
  actions: boolean
  content: string
  title: boolean
}

const TITLE = 'Your card expires soon'

function getCode(values: AlertValues): string {
  const names = ['Alert', values.actions && 'Button'].filter(Boolean)
  const parts = [
    values.title && `  <Alert.Title>${TITLE}</Alert.Title>`,
    `  <Alert.Content>${formatText(values.content)}</Alert.Content>`,
    values.actions && '  <Alert.Actions>\n    <Button size="sm">Update card</Button>\n  </Alert.Actions>'
  ].filter((part) => typeof part === 'string')
  const props = values.tone === 'neutral' ? [] : [`tone="${values.tone}"`]

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

${formatTag('Alert', props)}
${parts.join('\n')}
</Alert>`
}

function AlertPreview(props: { values: AlertValues }): ReactElement {
  const {
    actions,
    content,
    title,
    tone
  } = props.values

  return (
    <div style={{ width: '100%' }}>
      <Alert tone={tone}>
        {title && (
          <Alert.Title>{TITLE}</Alert.Title>
        )}
        <Alert.Content>{content}</Alert.Content>
        {actions && (
          <Alert.Actions>
            <Button size={'sm'}>Update card</Button>
          </Alert.Actions>
        )}
      </Alert>
    </div>
  )
}

export const playground = definePlayground<AlertValues>({
  controls: [
    { name: 'tone', options: ['neutral', 'info', 'success', 'warning', 'danger'], type: 'select' },
    { name: 'title', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { isContent: true, name: 'content', type: 'text' }
  ],
  initial: {
    actions: true,
    content: 'Update it before 31 December.',
    title: true,
    tone: 'warning'
  },
  preview: AlertPreview,
  code: getCode
})
