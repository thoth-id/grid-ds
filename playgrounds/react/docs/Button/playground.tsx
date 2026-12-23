import { Button } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTextElement } from '../../src/snippet'
import type { ButtonProps, ButtonSize, ButtonVariant, IconName } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ButtonValues = Required<Pick<ButtonProps, 'block' | 'disabled' | 'loading' | 'tone'>> & {
  children: string
  icon: IconName | 'unset'
  size: ButtonSize
  variant: ButtonVariant
}

const INITIAL: ButtonValues = {
  block: false,
  children: 'Export CSV',
  disabled: false,
  icon: 'download',
  loading: false,
  size: 'md',
  tone: 'neutral',
  variant: 'primary'
}

function getCode(values: ButtonValues): string {
  const props = [
    values.block && 'block',
    values.disabled && 'disabled',
    values.icon !== 'unset' && `icon="${values.icon}"`,
    values.loading && 'loading',
    values.size !== 'md' && `size="${values.size}"`,
    values.tone !== 'neutral' && `tone="${values.tone}"`,
    values.variant !== 'secondary' && `variant="${values.variant}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { Button } from '@thoth-dev/grid-ds'",
    '',
    formatTextElement('Button', props, values.children)
  ].join('\n')
}

function ButtonPreview(props: { values: ButtonValues }): ReactElement {
  const {
    children,
    icon,
    ...rest
  } = props.values

  return (
    <Button
      {...rest}
      icon={icon === 'unset' ? undefined : icon}
    >
      {children}
    </Button>
  )
}

export const playground = definePlayground<ButtonValues>({
  controls: [
    { name: 'variant', options: ['primary', 'secondary', 'ghost'], type: 'select' },
    { name: 'tone', options: ['neutral', 'danger'], type: 'segmented' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'icon', options: ['unset', 'add', 'check', 'delete', 'download', 'edit'], type: 'select' },
    { name: 'loading', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { name: 'block', type: 'switch' },
    { isContent: true, name: 'children', type: 'text' }
  ],
  initial: INITIAL,
  preview: ButtonPreview,
  code: getCode
})
