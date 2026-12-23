import { Toggle } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag, formatTextElement } from '../../src/snippet'
import type { IconName, ToggleProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type ToggleValues = Required<Pick<ToggleProps, 'defaultPressed' | 'disabled' | 'size'>> & {
  children: string
  icon: IconName | 'unset'
  iconOnly: boolean
}

const INITIAL: ToggleValues = {
  children: 'Camera',
  defaultPressed: true,
  disabled: false,
  icon: 'videocam',
  iconOnly: false,
  size: 'md'
}

// Without an icon there is nothing left to show, so the label stays.
function isIconOnly(values: ToggleValues): boolean {
  return values.iconOnly && values.icon !== 'unset'
}

function getCode(values: ToggleValues): string {
  const props = [
    isIconOnly(values) && `aria-label="${values.children.replace(/"/g, '&quot;')}"`,
    values.defaultPressed && 'defaultPressed',
    values.disabled && 'disabled',
    values.icon !== 'unset' && `icon="${values.icon}"`,
    values.size !== 'md' && `size="${values.size}"`
  ].filter((prop) => typeof prop === 'string')
  const element = isIconOnly(values)
    ? formatTag('Toggle', props, true)
    : formatTextElement('Toggle', props, values.children)

  return `import { Toggle } from '@thoth-dev/grid-ds'\n\n${element}`
}

function TogglePreview(props: { values: ToggleValues }): ReactElement {
  const {
    values
  } = props

  return (
    <Toggle
      key={String(values.defaultPressed)}
      aria-label={isIconOnly(values) ? values.children : undefined}
      defaultPressed={values.defaultPressed}
      disabled={values.disabled}
      icon={values.icon === 'unset' ? undefined : values.icon}
      size={values.size}
    >
      {isIconOnly(values) ? undefined : values.children}
    </Toggle>
  )
}

export const playground = definePlayground<ToggleValues>({
  controls: [
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'icon', options: ['unset', 'videocam', 'mic', 'favorite', 'lock'], type: 'select' },
    { name: 'iconOnly', type: 'switch', isDisabled: (values) => values.icon === 'unset' },
    { name: 'defaultPressed', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'children', type: 'text' }
  ],
  initial: INITIAL,
  preview: TogglePreview,
  code: getCode
})
