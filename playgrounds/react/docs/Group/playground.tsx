import { Button, Group } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { GroupProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type GroupValues = Required<Pick<GroupProps, 'orientation'>> & {
  label: string
}

const INITIAL: GroupValues = {
  label: 'Period',
  orientation: 'horizontal'
}

function getCode(values: GroupValues): string {
  const props = [
    formatAttribute('label', values.label),
    values.orientation === 'vertical' && 'orientation="vertical"'
  ].filter((prop) => typeof prop === 'string')

  return `import { Button, Group } from '@thoth-dev/grid-ds'

${formatTag('Group', props)}
  <Button>Day</Button>
  <Button>Week</Button>
  <Button>Month</Button>
</Group>`
}

function GroupPreview(props: { values: GroupValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Group
      label={values.label}
      orientation={values.orientation}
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
    { name: 'orientation', options: ['horizontal', 'vertical'], type: 'segmented' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: GroupPreview,
  code: getCode
})
