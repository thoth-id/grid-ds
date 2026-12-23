import { Sortable } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { SortableProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type Step = {
  id: string
  label: string
}

type SortableValues = Required<Pick<SortableProps<Step>, 'disabled' | 'handle' | 'layout'>> & {
  locked: boolean
}

const STEPS: Step[] = [
  { id: 'build', label: 'Build' },
  { id: 'test', label: 'Test' },
  { id: 'review', label: 'Review' },
  { id: 'deploy', label: 'Deploy' }
]

function getCode(values: SortableValues): string {
  const props = [
    'defaultItems={STEPS}',
    values.disabled && 'disabled',
    values.handle && 'handle',
    'label="Pipeline"',
    values.layout !== 'vertical' && `layout="${values.layout}"`,
    values.locked && "locked={(step) => step.id === 'deploy'}"
  ].filter((prop) => typeof prop === 'string')

  return `import { Sortable } from '@thoth-dev/grid-ds'

const STEPS = [
${STEPS.map(({ id, label }) => `  { id: '${id}', label: '${label}' }`).join(',\n')}
]

${formatTag('Sortable', props, true)}`
}

function SortablePreview(props: { values: SortableValues }): ReactElement {
  const {
    disabled,
    handle,
    layout,
    locked
  } = props.values

  return (
    <div style={{ maxWidth: layout === 'vertical' ? 360 : 560, width: '100%' }}>
      <Sortable
        // The locked step must be last, so a dragged order starts over.
        key={String(locked)}
        defaultItems={STEPS}
        disabled={disabled}
        handle={handle}
        label={'Pipeline'}
        layout={layout}
        locked={locked ? (step) => step.id === 'deploy' : undefined}
      />
    </div>
  )
}

export const playground = definePlayground<SortableValues>({
  controls: [
    { name: 'layout', options: ['vertical', 'horizontal', 'grid'], type: 'select' },
    { name: 'handle', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    handle: false,
    layout: 'vertical',
    locked: false
  },
  preview: SortablePreview,
  code: getCode
})
