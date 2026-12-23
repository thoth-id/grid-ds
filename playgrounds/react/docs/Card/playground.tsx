import { Badge, Button, Card } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatText } from '../../src/snippet'
import type { ReactElement } from 'react'

type CardValues = {
  actions: boolean
  description: boolean
  footer: boolean
  title: string
}

function getCode(values: CardValues): string {
  const names = [values.actions && 'Badge', values.footer && 'Button', 'Card'].filter(Boolean)
  const header = [
    `    <Card.Title>${formatText(values.title)}</Card.Title>`,
    values.description && '    <Card.Description>1 to 31 December</Card.Description>',
    values.actions && '    <Card.Actions>\n      <Badge tone="warning">82% used</Badge>\n    </Card.Actions>'
  ].filter((line) => typeof line === 'string')
  const footer = values.footer
    ? '\n  <Card.Footer>\n    <Button variant="primary">Upgrade</Button>\n  </Card.Footer>'
    : ''

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

<Card>
  <Card.Header>
${header.join('\n')}
  </Card.Header>
  <Card.Content>8.2 GB of 10 GB</Card.Content>${footer}
</Card>`
}

function CardPreview(props: { values: CardValues }): ReactElement {
  const {
    actions,
    description,
    footer,
    title
  } = props.values

  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <Card>
        <Card.Header>
          <Card.Title>{title}</Card.Title>
          {description && (
            <Card.Description>1 to 31 December</Card.Description>
          )}
          {actions && (
            <Card.Actions>
              <Badge tone={'warning'}>82% used</Badge>
            </Card.Actions>
          )}
        </Card.Header>
        <Card.Content>8.2 GB of 10 GB</Card.Content>
        {footer && (
          <Card.Footer>
            <Button variant={'primary'}>Upgrade</Button>
          </Card.Footer>
        )}
      </Card>
    </div>
  )
}

export const playground = definePlayground<CardValues>({
  controls: [
    { name: 'description', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { name: 'footer', type: 'switch' },
    { isContent: true, name: 'title', type: 'text' }
  ],
  initial: {
    actions: true,
    description: true,
    footer: true,
    title: 'Monthly usage'
  },
  preview: CardPreview,
  code: getCode
})
