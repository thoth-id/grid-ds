import { Separator } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import type { SeparatorProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type SeparatorValues = Required<Pick<SeparatorProps, 'orientation'>>

function getCode(values: SeparatorValues): string {
  const jsx = values.orientation === 'vertical'
    ? `<div style={{ display: 'flex', gap: 12, height: 28 }}>
  <span>Docs</span>
  <Separator orientation="vertical" />
  <span>Support</span>
</div>`
    : `<div style={{ display: 'grid', gap: 16 }}>
  <span>Docs</span>
  <Separator />
  <span>Support</span>
</div>`

  return `import { Separator } from '@thoth-dev/grid-ds'

${jsx}`
}

function SeparatorPreview(props: { values: SeparatorValues }): ReactElement {
  const {
    orientation
  } = props.values
  const style = orientation === 'vertical'
    ? { display: 'flex', gap: 12, height: 28 }
    : { display: 'grid', gap: 16, width: 240 }

  return (
    <div style={style}>
      <span>Docs</span>
      <Separator orientation={orientation} />
      <span>Support</span>
    </div>
  )
}

export const playground = definePlayground<SeparatorValues>({
  controls: [
    { name: 'orientation', options: ['horizontal', 'vertical'], type: 'select' }
  ],
  initial: { orientation: 'horizontal' },
  preview: SeparatorPreview,
  code: getCode
})
