import { Group, Pad } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatAttribute, formatTag } from '../../src/snippet'
import type { IconName, PadProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type PadValues = Required<Pick<PadProps, 'active' | 'disabled' | 'selected'>> & {
  icon: IconName | 'unset'
  label: string
  meta: string
  progress: '0' | '100' | '40' | '75'
  shortcut: string
}

const INITIAL: PadValues = {
  active: false,
  disabled: false,
  icon: 'volume_up',
  label: 'Applause',
  meta: '0:06',
  progress: '40',
  selected: false,
  shortcut: 'Q'
}

function getCode(values: PadValues): string {
  const props = [
    values.active && 'active',
    values.disabled && 'disabled',
    values.icon !== 'unset' && `icon="${values.icon}"`,
    formatAttribute('label', values.label),
    values.meta !== '' && formatAttribute('meta', values.meta),
    values.active && values.progress !== '0' && `progress={${values.progress}}`,
    values.selected && 'selected',
    values.shortcut !== '' && formatAttribute('shortcut', values.shortcut)
  ].filter((prop) => typeof prop === 'string')

  return `import { Group, Pad } from '@thoth-dev/grid-ds'

<Group label="Soundboard" layout="grid">
${formatTag('Pad', props, true).replace(/^/gm, '  ')}
</Group>`
}

function PadPreview(props: { values: PadValues }): ReactElement {
  const {
    values
  } = props

  return (
    <div style={{ width: 240 }}>
      <Group
        label={'Soundboard'}
        layout={'grid'}
      >
        <Pad
          active={values.active || undefined}
          disabled={values.disabled}
          icon={values.icon === 'unset' ? undefined : values.icon}
          label={values.label}
          meta={values.meta || undefined}
          progress={Number(values.progress)}
          selected={values.selected}
          shortcut={values.shortcut || undefined}
        />
      </Group>
    </div>
  )
}

export const playground = definePlayground<PadValues>({
  controls: [
    { name: 'icon', options: ['unset', 'volume_up', 'music_note', 'videocam'], type: 'select' },
    { name: 'active', type: 'switch' },
    { name: 'progress', options: ['0', '40', '75', '100'], type: 'segmented', isDisabled: (values) => !values.active },
    { name: 'selected', type: 'switch' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'label', type: 'text' },
    { isContent: true, name: 'meta', type: 'text' },
    { isContent: true, name: 'shortcut', type: 'text' }
  ],
  initial: INITIAL,
  preview: PadPreview,
  code: getCode
})
