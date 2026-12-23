import { Sparkline } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type SparklineValues = {
  height: '24' | '32' | '48'
  showLast: boolean
}

const ORDERS = [18, 22, 21, 27, 31, 29, 36, 41]

function getCode(values: SparklineValues): string {
  const props = [
    'data={ORDERS}',
    values.height !== '32' && `height={${values.height}}`,
    'label="Orders"',
    values.showLast && 'showLast'
  ].filter((prop) => typeof prop === 'string')

  return `import { Sparkline } from '@thoth-dev/grid-ds'

const ORDERS = [${ORDERS.join(', ')}]

${formatTag('Sparkline', props, true)}`
}

function SparklinePreview(props: { values: SparklineValues }): ReactElement {
  const {
    height,
    showLast
  } = props.values

  return (
    <div style={{ maxWidth: 280, width: '100%' }}>
      <Sparkline
        data={ORDERS}
        height={Number(height)}
        label={'Orders'}
        showLast={showLast}
      />
    </div>
  )
}

export const playground = definePlayground<SparklineValues>({
  controls: [
    { name: 'height', options: ['24', '32', '48'], type: 'segmented' },
    { name: 'showLast', type: 'switch' }
  ],
  initial: {
    height: '32',
    showLast: false
  },
  preview: SparklinePreview,
  code: getCode
})
