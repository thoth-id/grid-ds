import { Input } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { InputFileProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type InputFileValues = Required<Pick<InputFileProps, 'disabled' | 'layout' | 'locked' | 'multiple'>> & {
  hint: string
  images: boolean
  label: string
}

const INITIAL: InputFileValues = {
  disabled: false,
  hint: '',
  images: false,
  label: 'Attachment',
  layout: 'dropzone',
  locked: false,
  multiple: false
}

function getCode(values: InputFileValues): string {
  const props = [
    values.label === '' && 'aria-label="Attachment"',
    values.images && "accept={['image/*']}",
    values.disabled && 'disabled',
    values.hint !== '' && formatAttribute('hint', values.hint),
    values.label !== '' && formatAttribute('label', values.label),
    values.layout !== 'dropzone' && `layout="${values.layout}"`,
    values.locked && 'locked',
    values.multiple && 'multiple'
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Input } from '@thoth-dev/grid-ds'",
    '',
    formatTag('Input.File', props, true)
  ].join('\n')
}

function InputFilePreview(props: { values: InputFileValues }): ReactElement {
  const {
    hint,
    images,
    label,
    multiple,
    ...rest
  } = props.values
  const shared = {
    ...rest,
    accept: images ? ['image/*'] : undefined,
    'aria-label': label === '' ? 'Attachment' : undefined,
    hint: hint || undefined,
    label: label || undefined
  }

  return (
    <div style={{ width: 360 }}>
      {multiple ? (
        <Input.File
          key={'multiple'}
          {...shared}
          multiple
        />
      ) : (
        <Input.File
          key={'single'}
          {...shared}
        />
      )}
    </div>
  )
}

export const playground = definePlayground<InputFileValues>({
  controls: [
    { name: 'layout', options: ['dropzone', 'button'], type: 'segmented' },
    { name: 'multiple', type: 'switch' },
    { name: 'images', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'hint', type: 'text' }
  ],
  initial: INITIAL,
  preview: InputFilePreview,
  code: getCode
})
