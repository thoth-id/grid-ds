import { Skeleton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type SkeletonValues = {
  height: '16' | '20' | '32' | '96'
  width: '160' | '32' | '80%' | 'full'
}

function getCode(values: SkeletonValues): string {
  const width = values.width === '80%' ? 'width="80%"' : `width={${values.width}}`
  const props = [
    values.height !== '16' && `height={${values.height}}`,
    values.width !== 'full' && width
  ].filter((prop) => typeof prop === 'string')

  return `import { Skeleton } from '@thoth-dev/grid-ds'

${formatTag('Skeleton', props, true)}`
}

function getWidth(width: SkeletonValues['width']): number | string | undefined {
  if (width === 'full') {
    return undefined
  }

  return width === '80%' ? width : Number(width)
}

function SkeletonPreview(props: { values: SkeletonValues }): ReactElement {
  const {
    height,
    width
  } = props.values

  return (
    <div style={{ display: 'grid', maxWidth: 360, width: '100%' }}>
      <Skeleton height={Number(height)} width={getWidth(width)} />
    </div>
  )
}

export const playground = definePlayground<SkeletonValues>({
  controls: [
    { name: 'width', options: ['full', '80%', '160', '32'], type: 'select' },
    { name: 'height', options: ['16', '20', '32', '96'], type: 'segmented' }
  ],
  initial: {
    height: '16',
    width: 'full'
  },
  preview: SkeletonPreview,
  code: getCode
})
