import { HoldButton } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTextElement } from '../../src/snippet'
import type { HoldButtonProps, HoldButtonSize, HoldButtonVariant, IconName } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type HoldButtonValues = Required<Pick<HoldButtonProps, 'disabled' | 'tone'>> & {
  children: string
  holdThreshold: '1000' | '300' | '600'
  icon: IconName | 'unset'
  pressedIcon: IconName | 'unset'
  releaseDelay: '0' | '400' | '1000'
  size: HoldButtonSize
  variant: HoldButtonVariant
}

const INITIAL: HoldButtonValues = {
  children: 'Talk',
  disabled: false,
  holdThreshold: '300',
  icon: 'mic',
  pressedIcon: 'graphic_eq',
  releaseDelay: '0',
  size: 'md',
  tone: 'neutral',
  variant: 'secondary'
}

function getCode(values: HoldButtonValues): string {
  const props = [
    values.disabled && 'disabled',
    values.holdThreshold !== '300' && `holdThreshold={${values.holdThreshold}}`,
    values.icon !== 'unset' && `icon="${values.icon}"`,
    values.pressedIcon !== 'unset' && `pressedIcon="${values.pressedIcon}"`,
    values.releaseDelay !== '0' && `releaseDelay={${values.releaseDelay}}`,
    values.size !== 'md' && `size="${values.size}"`,
    values.tone !== 'neutral' && `tone="${values.tone}"`,
    values.variant !== 'secondary' && `variant="${values.variant}"`
  ].filter((prop) => typeof prop === 'string')

  return [
    "import { HoldButton } from '@thoth-dev/grid-ds'",
    '',
    formatTextElement('HoldButton', props, values.children)
  ].join('\n')
}

function HoldButtonPreview(props: { values: HoldButtonValues }): ReactElement {
  const {
    values
  } = props

  return (
    <HoldButton
      disabled={values.disabled}
      holdThreshold={Number(values.holdThreshold)}
      icon={values.icon === 'unset' ? undefined : values.icon}
      pressedIcon={values.pressedIcon === 'unset' ? undefined : values.pressedIcon}
      releaseDelay={Number(values.releaseDelay)}
      size={values.size}
      tone={values.tone}
      variant={values.variant}
    >
      {values.children}
    </HoldButton>
  )
}

export const playground = definePlayground<HoldButtonValues>({
  controls: [
    { name: 'variant', options: ['secondary', 'ghost'], type: 'segmented' },
    { name: 'tone', options: ['neutral', 'danger'], type: 'segmented' },
    { name: 'size', options: ['sm', 'md', 'lg'], type: 'segmented' },
    { name: 'icon', options: ['unset', 'mic', 'fiber_manual_record'], type: 'select' },
    { name: 'pressedIcon', options: ['unset', 'graphic_eq'], type: 'select' },
    { name: 'holdThreshold', options: ['300', '600', '1000'], type: 'segmented' },
    { name: 'releaseDelay', options: ['0', '400', '1000'], type: 'segmented' },
    { name: 'disabled', type: 'switch' },
    { isContent: true, name: 'children', type: 'text' }
  ],
  initial: INITIAL,
  preview: HoldButtonPreview,
  code: getCode
})
