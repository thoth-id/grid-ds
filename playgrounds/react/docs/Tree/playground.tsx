import { Tree } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type TreeValues = {
  disabledNode: boolean
  fileIcon: 'description' | 'code'
  folderIcon: 'folder' | 'inventory_2'
}

function getItems(isDisabled: boolean) {
  return [
    {
      children: [
        { id: 'src/app.ts', label: 'app.ts' },
        { disabled: isDisabled, id: 'src/env.ts', label: 'env.ts' }
      ],
      id: 'src',
      label: 'src'
    },
    { id: 'README.md', label: 'README.md' }
  ]
}

function getCode(values: TreeValues): string {
  const props = [
    "defaultExpanded={['src']}",
    values.fileIcon !== 'description' && `fileIcon="${values.fileIcon}"`,
    values.folderIcon !== 'folder' && `folderIcon="${values.folderIcon}"`,
    'items={ITEMS}',
    'label="Project files"'
  ].filter((prop) => typeof prop === 'string')
  const disabled = values.disabledNode ? 'disabled: true, ' : ''

  return `import { Tree } from '@thoth-dev/grid-ds'

const ITEMS = [
  {
    children: [
      { id: 'src/app.ts', label: 'app.ts' },
      { ${disabled}id: 'src/env.ts', label: 'env.ts' }
    ],
    id: 'src',
    label: 'src'
  },
  { id: 'README.md', label: 'README.md' }
]

<div style={{ border: '1px solid var(--gds-line)' }}>
  ${formatTag('Tree', props, true).replaceAll('\n', '\n  ')}
</div>`
}

function TreePreview(props: { values: TreeValues }): ReactElement {
  const {
    disabledNode,
    fileIcon,
    folderIcon
  } = props.values

  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 320, width: '100%' }}>
      <Tree
        defaultExpanded={['src']}
        fileIcon={fileIcon}
        folderIcon={folderIcon === 'folder' ? undefined : folderIcon}
        items={getItems(disabledNode)}
        label={'Project files'}
      />
    </div>
  )
}

export const playground = definePlayground<TreeValues>({
  controls: [
    { name: 'folderIcon', options: ['folder', 'inventory_2'], type: 'segmented' },
    { name: 'fileIcon', options: ['description', 'code'], type: 'segmented' },
    { isContent: true, name: 'disabledNode', type: 'switch' }
  ],
  initial: {
    disabledNode: false,
    fileIcon: 'description',
    folderIcon: 'folder'
  },
  preview: TreePreview,
  code: getCode
})
