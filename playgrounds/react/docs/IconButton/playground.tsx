import { IconButton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ButtonSize, ButtonVariant, IconButtonProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

const LABELS = {
  add: 'Add',
  delete: 'Delete',
  edit: 'Edit',
  more_vert: 'More actions',
  settings: 'Settings'
} as const

type IconButtonValues = Required<Pick<IconButtonProps, 'disabled' | 'tone'>> & {
  icon: keyof typeof LABELS
  size: ButtonSize
  variant: ButtonVariant
}

const INITIAL: IconButtonValues = {
  disabled: false,
  icon: 'add',
  size: 'md',
  tone: 'neutral',
  variant: 'secondary'
}

function getCode(values: IconButtonValues): string {
  const props = [
    `aria-label="${LABELS[values.icon]}"`,
    values.disabled && 'disabled',
    `icon="${values.icon}"`,
    values.size !== 'md' && `size="${values.size}"`,
    values.tone !== 'neutral' && `tone="${values.tone}"`,
    values.variant !== 'secondary' && `variant="${values.variant}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { IconButton } from '@thoth-dev/grid-ds'",
    '',
    formatTag('IconButton', props, true)
  ].join('\n')
}

function IconButtonPreview(props: { values: IconButtonValues }): ReactElement {
  const {
    values
  } = props

  return (
    <IconButton
      {...values}
      aria-label={LABELS[values.icon]}
    />
  )
}

export const playground = definePlayground<IconButtonValues>({
  controls: [
    { name: 'variant', options: ['primary', 'secondary', 'ghost'], type: 'select' },
    { name: 'tone', options: ['neutral', 'danger'], type: 'segmented' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'icon', options: ['add', 'delete', 'edit', 'more_vert', 'settings'], type: 'select' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: INITIAL,
  preview: IconButtonPreview,
  code: getCode
})
