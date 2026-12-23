import { IconButton, Separator, Toolbar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ToolbarProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ToolbarValues = Required<Pick<ToolbarProps, 'orientation'>> & {
  label: string
}

const INITIAL: ToolbarValues = {
  label: 'View',
  orientation: 'horizontal'
}

function getCode(values: ToolbarValues): string {
  const props = [
    formatAttribute('label', values.label),
    values.orientation === 'vertical' && 'orientation="vertical"'
  ].filter((prop) => typeof prop === 'string')

  return `import { IconButton, Separator, Toolbar } from '@thoth-dev/grid-ds'

${formatTag('Toolbar', props)}
  <IconButton aria-label="List view" icon="list" />
  <IconButton aria-label="Table view" icon="table" />
  <Separator />
  <IconButton aria-label="Settings" icon="tune" />
</Toolbar>`
}

function ToolbarPreview(props: { values: ToolbarValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Toolbar
      label={values.label}
      orientation={values.orientation}
    >
      <IconButton
        aria-label={'List view'}
        icon={'list'}
      />
      <IconButton
        aria-label={'Table view'}
        icon={'table'}
      />
      <Separator />
      <IconButton
        aria-label={'Settings'}
        icon={'tune'}
      />
    </Toolbar>
  )
}

export const playground = definePlayground<ToolbarValues>({
  controls: [
    { name: 'orientation', options: ['horizontal', 'vertical'], type: 'segmented' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: ToolbarPreview,
  code: getCode
})
