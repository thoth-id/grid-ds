import { Resizable, ResizablePanel } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ResizableProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ResizableValues = Required<Pick<ResizableProps, 'direction'>> & {
  minSize: '10' | '25'
  step: '1' | '5' | '20'
}

function getCode(values: ResizableValues): string {
  const props = [
    values.direction === 'vertical' && 'direction="vertical"',
    values.step !== '5' && `step={${values.step}}`
  ].filter((prop) => typeof prop === 'string')
  const minSize = values.minSize === '10' ? '' : ` minSize={${values.minSize}}`

  return `import { Resizable, ResizablePanel } from '@thoth-dev/grid-ds'

<div style={{ height: 200 }}>
  ${formatTag('Resizable', props)}
    <ResizablePanel label="files"${minSize}>Files</ResizablePanel>
    <ResizablePanel label="editor"${minSize}>Editor</ResizablePanel>
  </Resizable>
</div>`
}

function ResizablePreview(props: { values: ResizableValues }): ReactElement {
  const {
    direction,
    minSize,
    step
  } = props.values

  return (
    <div style={{ height: 200, width: '100%' }}>
      <Resizable direction={direction} step={Number(step)}>
        <ResizablePanel label={'files'} minSize={Number(minSize)}>
          <div style={{ padding: 12 }}>Files</div>
        </ResizablePanel>
        <ResizablePanel label={'editor'} minSize={Number(minSize)}>
          <div style={{ padding: 12 }}>Editor</div>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}

export const playground = definePlayground<ResizableValues>({
  controls: [
    { name: 'direction', options: ['horizontal', 'vertical'], type: 'select' },
    { name: 'step', options: ['1', '5', '20'], type: 'segmented' },
    { name: 'minSize', options: ['10', '25'], type: 'segmented' }
  ],
  initial: { direction: 'horizontal', minSize: '10', step: '5' },
  preview: ResizablePreview,
  code: getCode
})
