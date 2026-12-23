import { CodeBlock } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type CodeBlockValues = {
  copy: boolean
  lineNumbers: boolean
  maxHeight: '96' | 'unset'
  title: boolean
  wrap: boolean
}

const CODE = `async function createOrder(customer, items) {
  const response = await fetch('/v1/orders', {
    method: 'POST',
    body: JSON.stringify({ customer, items })
  })

  return response.json()
}`

function getCode(values: CodeBlockValues): string {
  const props = [
    'code={CODE}',
    !values.copy && 'copy={false}',
    values.lineNumbers && 'lineNumbers',
    values.maxHeight !== 'unset' && `maxHeight={${values.maxHeight}}`,
    values.title && 'title="orders.js"',
    values.wrap && 'wrap'
  ].filter((prop) => typeof prop === 'string')

  return `import { CodeBlock } from '@thoth-dev/grid-ds'

const CODE = \`${CODE}\`

${formatTag('CodeBlock', props, true)}`
}

function CodeBlockPreview(props: { values: CodeBlockValues }): ReactElement {
  const {
    copy,
    lineNumbers,
    maxHeight,
    title,
    wrap
  } = props.values

  return (
    <div style={{ maxWidth: 480, minWidth: 0, width: '100%' }}>
      <CodeBlock
        code={CODE}
        copy={copy}
        lineNumbers={lineNumbers}
        maxHeight={maxHeight === 'unset' ? undefined : Number(maxHeight)}
        title={title ? 'orders.js' : undefined}
        wrap={wrap}
      />
    </div>
  )
}

export const playground = definePlayground<CodeBlockValues>({
  controls: [
    { name: 'title', type: 'switch' },
    { name: 'copy', type: 'switch' },
    { name: 'lineNumbers', type: 'switch' },
    { name: 'wrap', type: 'switch' },
    { name: 'maxHeight', options: ['unset', '96'], type: 'segmented' }
  ],
  initial: {
    copy: true,
    lineNumbers: false,
    maxHeight: 'unset',
    title: true,
    wrap: false
  },
  preview: CodeBlockPreview,
  code: getCode
})
