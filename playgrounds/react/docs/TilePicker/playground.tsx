import { TilePicker } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { Size, TileItem, TilePickerProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type TilePickerValues = Required<Pick<TilePickerProps, 'locked' | 'multiple'>> & {
  columns: '2' | '3'
  label: string
  size: Size
}

const INITIAL: TilePickerValues = {
  columns: '3',
  label: 'Source',
  locked: false,
  multiple: false,
  size: 'md'
}

const ITEMS: TileItem[] = [
  { value: 'microphone', label: 'Microphone', icon: 'mic' },
  { value: 'camera', label: 'Camera', icon: 'videocam' },
  { value: 'screen', label: 'Screen', icon: 'screen_share' }
]

function getCode(values: TilePickerValues): string {
  const items = ITEMS.map((item) => `    { value: '${item.value}', label: '${item.label}', icon: '${item.icon}' }`)
  const props = [
    `columns={${values.columns}}`,
    values.multiple ? "defaultValue={['microphone']}" : 'defaultValue="microphone"',
    `items={[\n${items.join(',\n')}\n  ]}`,
    formatAttribute('label', values.label),
    values.locked && 'locked',
    values.multiple && 'multiple',
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')

  return `import { TilePicker } from '@thoth-dev/grid-ds'\n\n${formatTag('TilePicker', props, true)}`
}

function TilePickerPreview(props: { values: TilePickerValues }): ReactElement {
  const {
    values
  } = props
  const shared = {
    columns: Number(values.columns),
    items: ITEMS,
    label: values.label,
    locked: values.locked,
    size: values.size
  }

  return (
    <div style={{ width: 360, maxWidth: '100%' }}>
      {values.multiple
        ? (
          <TilePicker
            {...shared}
            key={'multiple'}
            defaultValue={['microphone']}
            multiple
          />
        )
        : (
          <TilePicker
            {...shared}
            key={'single'}
            defaultValue={'microphone'}
          />
        )}
    </div>
  )
}

export const playground = definePlayground<TilePickerValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'columns', options: ['2', '3'], type: 'segmented' },
    { name: 'multiple', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: TilePickerPreview,
  code: getCode
})
