import { ToggleGroup } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { ToggleItem } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ToggleGroupValues = {
  disabledItem: boolean
  icons: boolean
  label: string
  size: 'lg' | 'md' | 'sm'
  type: 'multiple' | 'single'
}

const INITIAL: ToggleGroupValues = {
  disabledItem: false,
  icons: false,
  label: 'Sources',
  size: 'md',
  type: 'multiple'
}

const SOURCES = [
  { value: 'mic', label: 'Microphone', icon: 'mic' },
  { value: 'camera', label: 'Camera', icon: 'videocam' },
  { value: 'screen', label: 'Screen', icon: 'screen_share' }
] as const

function getItems(values: ToggleGroupValues): ToggleItem[] {
  return SOURCES.map((source) => ({
    value: source.value,
    label: source.label,
    icon: values.icons ? source.icon : undefined,
    disabled: values.disabledItem && source.value === 'screen' ? true : undefined
  }))
}

function getCode(values: ToggleGroupValues): string {
  const items = getItems(values).map((item) => {
    const fields = [
      `value: '${item.value}'`,
      `label: '${String(item.label)}'`,
      item.icon && `icon: '${item.icon}'`,
      item.disabled && 'disabled: true'
    ].filter((field) => typeof field === 'string')
    const line = `    { ${fields.join(', ')} }`

    return line.length <= 80 ? line : `    {\n      ${fields.join(',\n      ')}\n    }`
  })
  const props = [
    values.type === 'single' ? 'defaultValue="mic"' : "defaultValue={['mic']}",
    `items={[\n${items.join(',\n')}\n  ]}`,
    formatAttribute('label', values.label),
    values.size !== 'md' && `size="${values.size}"`,
    values.type === 'single' && 'type="single"'
  ].filter((prop) => typeof prop === 'string')

  return `import { ToggleGroup } from '@thoth-dev/grid-ds'\n\n${formatTag('ToggleGroup', props, true)}`
}

function ToggleGroupPreview(props: { values: ToggleGroupValues }): ReactElement {
  const {
    values
  } = props
  const items = getItems(values)

  if (values.type === 'single') {
    return (
      <ToggleGroup
        key={'single'}
        defaultValue={'mic'}
        items={items}
        label={values.label}
        size={values.size}
        type={'single'}
      />
    )
  }

  return (
    <ToggleGroup
      key={'multiple'}
      defaultValue={['mic']}
      items={items}
      label={values.label}
      size={values.size}
    />
  )
}

export const playground = definePlayground<ToggleGroupValues>({
  controls: [
    { name: 'type', options: ['multiple', 'single'], type: 'segmented' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'icons', type: 'switch' },
    { name: 'disabledItem', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' }
  ],
  initial: INITIAL,
  preview: ToggleGroupPreview,
  code: getCode
})
