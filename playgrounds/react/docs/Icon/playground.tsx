import { Icon } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type IconValues = {
  name: 'delete' | 'download' | 'mail' | 'mic' | 'search' | 'star'
  size: '16' | '20' | '24' | '40'
}

function getCode(values: IconValues): string {
  const props = [
    `name="${values.name}"`,
    values.size !== '16' && `size={${values.size}}`
  ].filter((prop) => typeof prop === 'string')

  return `import { Icon } from '@thoth-dev/grid-ds'

${formatTag('Icon', props, true)}`
}

function IconPreview(props: { values: IconValues }): ReactElement {
  const {
    name,
    size
  } = props.values

  return <Icon name={name} size={Number(size)} />
}

export const playground = definePlayground<IconValues>({
  controls: [
    { name: 'name', options: ['star', 'search', 'mail', 'mic', 'download', 'delete'], type: 'select' },
    { name: 'size', options: ['16', '20', '24', '40'], type: 'segmented' }
  ],
  initial: {
    name: 'star',
    size: '16'
  },
  preview: IconPreview,
  code: getCode
})
