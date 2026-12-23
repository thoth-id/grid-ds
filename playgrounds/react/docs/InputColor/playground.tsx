import { InputColor } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { InputColorProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ColorValues = Required<Pick<InputColorProps, 'disabled' | 'locked' | 'size'>> & {
  error: boolean
  presets: boolean
}

const PRESETS = ['#c62828', '#9a4a00', '#157030', '#1f5fbf']
const ERROR = 'Too close to the background.'

function getCode(values: ColorValues): string {
  const props = [
    'defaultValue="#1f5fbf"',
    values.disabled && 'disabled',
    values.error && `error="${ERROR}"`,
    'label="Label colour"',
    values.locked && 'locked',
    values.presets && `presets={PRESETS}`,
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')
  const presets = values.presets ? `\n\nconst PRESETS = ['${PRESETS.join("', '")}']` : ''

  return `import { InputColor } from '@thoth-dev/grid-ds'${presets}

${formatTag('InputColor', props, true)}`
}

function ColorPreview(props: { values: ColorValues }): ReactElement {
  const {
    disabled,
    error,
    locked,
    presets,
    size
  } = props.values

  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputColor
        defaultValue={'#1f5fbf'}
        disabled={disabled}
        error={error ? ERROR : undefined}
        label={'Label colour'}
        locked={locked}
        presets={presets ? PRESETS : undefined}
        size={size}
      />
    </div>
  )
}

export const playground = definePlayground<ColorValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'presets', type: 'switch' },
    { name: 'error', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    error: false,
    locked: false,
    presets: false,
    size: 'md'
  },
  preview: ColorPreview,
  code: getCode
})
