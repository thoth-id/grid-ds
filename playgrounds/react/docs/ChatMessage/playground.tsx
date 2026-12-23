import { ChatMessage, IconButton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag, formatText } from '../../src/snippet'
import type { ReactElement } from 'react'

type ChatMessageValues = {
  actions: boolean
  attachment: boolean
  grouped: boolean
  own: boolean
  status: 'sent' | 'delivered' | 'read'
  text: string
}

const TIME = '2026-03-12T09:12'

function getCode(values: ChatMessageValues): string {
  const props = [
    values.attachment && "attachments={[{ name: 'budget.pdf', size: '184 KB' }]}",
    !values.own && formatAttribute('author', 'Camila Rocha'),
    values.grouped && 'grouped',
    values.own && 'own',
    values.own && formatAttribute('status', values.status),
    formatAttribute('time', TIME)
  ].filter((prop) => typeof prop === 'string')
  const actions = values.actions
    ? `
  <ChatMessage.Actions>
    <IconButton
      aria-label="Copy message"
      icon="content_copy"
      size="sm"
      variant="ghost"
    />
  </ChatMessage.Actions>`
    : ''
  const imports = values.actions ? 'ChatMessage, IconButton' : 'ChatMessage'

  return `import { ${imports} } from '@thoth-dev/grid-ds'

${formatTag('ChatMessage', props)}
  ${formatText(values.text)}${actions}
</ChatMessage>`
}

function ChatMessagePreview(props: { values: ChatMessageValues }): ReactElement {
  const {
    actions,
    attachment,
    grouped,
    own,
    status,
    text
  } = props.values

  return (
    <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 480, width: '100%' }}>
      <ChatMessage
        attachments={attachment ? [{ name: 'budget.pdf', size: '184 KB' }] : undefined}
        author={'Camila Rocha'}
        grouped={grouped}
        own={own}
        status={own ? status : undefined}
        time={TIME}
      >
        {text}
        {actions && (
          <ChatMessage.Actions>
            <IconButton
              aria-label={'Copy message'}
              icon={'content_copy'}
              size={'sm'}
              variant={'ghost'}
            />
          </ChatMessage.Actions>
        )}
      </ChatMessage>
    </div>
  )
}

export const playground = definePlayground<ChatMessageValues>({
  controls: [
    { name: 'own', type: 'switch' },
    { isDisabled: (values) => !values.own, name: 'status', options: ['sent', 'delivered', 'read'], type: 'segmented' },
    { name: 'grouped', type: 'switch' },
    { isContent: true, name: 'text', type: 'text' },
    { isContent: true, name: 'attachment', type: 'switch' },
    { isContent: true, name: 'actions', type: 'switch' }
  ],
  initial: {
    actions: false,
    attachment: false,
    grouped: false,
    own: false,
    status: 'read',
    text: 'Is Thursday still good?'
  },
  preview: ChatMessagePreview,
  code: getCode
})
