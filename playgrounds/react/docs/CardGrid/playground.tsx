import { Badge, Card, CardGrid } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type CardGridValues = {
  badges: boolean
  minWidth: '130' | '200' | '280'
}

const METRICS = [
  { title: 'Revenue', value: 'R$ 48.2k' },
  { title: 'Customers', value: '1,284' },
  { badge: '+0.4%', title: 'Churn', tone: 'danger', value: '2.1%' },
  { badge: '-12', title: 'Open tickets', tone: 'success', value: '37' }
] as const

function getCode(values: CardGridValues): string {
  const names = [values.badges && 'Badge', 'Card', 'CardGrid'].filter(Boolean)
  const props = values.minWidth === '200' ? [] : [`minWidth={${values.minWidth}}`]
  const cards = METRICS.map((metric) => {
    const actions = values.badges && 'badge' in metric
      ? `\n      <Card.Actions>\n        <Badge tone="${metric.tone}">${metric.badge}</Badge>\n      </Card.Actions>`
      : ''

    return `  <Card>
    <Card.Header>
      <Card.Title>${metric.title}</Card.Title>${actions}
    </Card.Header>
    <Card.Content>${metric.value}</Card.Content>
  </Card>`
  })

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

${formatTag('CardGrid', props)}
${cards.join('\n')}
</CardGrid>`
}

function CardGridPreview(props: { values: CardGridValues }): ReactElement {
  const {
    badges,
    minWidth
  } = props.values

  return (
    <div style={{ width: '100%' }}>
      <CardGrid minWidth={Number(minWidth)}>
        {METRICS.map((metric) => (
          <Card key={metric.title}>
            <Card.Header>
              <Card.Title>{metric.title}</Card.Title>
              {badges && 'badge' in metric && (
                <Card.Actions>
                  <Badge tone={metric.tone}>{metric.badge}</Badge>
                </Card.Actions>
              )}
            </Card.Header>
            <Card.Content>{metric.value}</Card.Content>
          </Card>
        ))}
      </CardGrid>
    </div>
  )
}

export const playground = definePlayground<CardGridValues>({
  controls: [
    { name: 'minWidth', options: ['130', '200', '280'], type: 'segmented' },
    { isContent: true, name: 'badges', type: 'switch' }
  ],
  initial: { badges: true, minWidth: '200' },
  isSingleTheme: true,
  preview: CardGridPreview,
  code: getCode
})
