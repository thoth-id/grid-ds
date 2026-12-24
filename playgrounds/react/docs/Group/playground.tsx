import { Button, Group, Stat } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { GroupProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type GroupValues = Required<Pick<GroupProps, 'layout'>> & {
  label: string
  minWidth: '130' | '200' | '280'
}

const INITIAL: GroupValues = {
  label: 'Period',
  layout: 'horizontal',
  minWidth: '200'
}

const METRICS = [
  { label: 'Revenue', value: 'R$ 48.2k' },
  { label: 'Customers', value: '1,284' },
  { label: 'Churn', value: '2.1%' }
]

function getCode(values: GroupValues): string {
  const isGrid = values.layout === 'grid'
  const props = [
    formatAttribute('label', values.label),
    values.layout !== INITIAL.layout && `layout="${values.layout}"`,
    isGrid && values.minWidth !== INITIAL.minWidth && `minWidth={${values.minWidth}}`
  ].filter((prop) => typeof prop === 'string')

  if (isGrid) {
    const cells = METRICS.map((metric) => `  <Stat label="${metric.label}" value="${metric.value}" />`)

    return `import { Group, Stat } from '@thoth-dev/grid-ds'

${formatTag('Group', props)}
${cells.join('\n')}
</Group>`
  }

  return `import { Button, Group } from '@thoth-dev/grid-ds'

${formatTag('Group', props)}
  <Button>Day</Button>
  <Button>Week</Button>
  <Button>Month</Button>
</Group>`
}

function GroupPreview(props: { values: GroupValues }): ReactElement {
  const {
    label,
    layout,
    minWidth
  } = props.values

  if (layout === 'grid') {
    return (
      <div style={{ width: '100%' }}>
        <Group
          label={label}
          layout={'grid'}
          minWidth={Number(minWidth)}
        >
          {METRICS.map((metric) => (
            <Stat
              key={metric.label}
              label={metric.label}
              value={metric.value}
            />
          ))}
        </Group>
      </div>
    )
  }

  return (
    <Group
      label={label}
      layout={layout}
    >
      <Button>
        {'Day'}
      </Button>
      <Button>
        {'Week'}
      </Button>
      <Button>
        {'Month'}
      </Button>
    </Group>
  )
}

export const playground = definePlayground<GroupValues>({
  controls: [
    { name: 'layout', options: ['horizontal', 'vertical', 'grid'], type: 'segmented' },
    {
      name: 'minWidth',
      options: ['130', '200', '280'],
      type: 'segmented',
      isDisabled: (values) => values.layout !== 'grid'
    },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: GroupPreview,
  code: getCode
})
