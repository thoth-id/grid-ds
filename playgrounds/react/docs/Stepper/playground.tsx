import { Stepper } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { StepperProps, StepperStep } from '@thoth-dev/grid-ds'
import { useState } from 'react'
import type { ReactElement } from 'react'

type StepperValues = {
  clickable: boolean
  current: '0' | '1' | '2' | '3'
  descriptions: boolean
  error: boolean
  orientation: NonNullable<StepperProps['orientation']>
}

const STEPS = [
  { description: 'Name and email', label: 'Account' },
  { description: 'Pick a tier', label: 'Plan' },
  { description: 'Card or Pix', label: 'Payment' }
]

function getSteps(values: StepperValues): StepperStep[] {
  return STEPS.map((step, index) => ({
    description: values.descriptions ? step.description : undefined,
    error: values.error && index === 1,
    label: step.label
  }))
}

function formatStep(step: StepperStep): string {
  const fields = [
    step.description && `description: '${String(step.description)}'`,
    step.error && 'error: true',
    `label: '${String(step.label)}'`
  ].filter((field) => typeof field === 'string')

  return `  { ${fields.join(', ')} }`
}

function getCode(values: StepperValues): string {
  const props = [
    values.clickable ? 'current={current}' : `current={${values.current}}`,
    'label="Checkout"',
    values.orientation === 'vertical' && 'orientation="vertical"',
    'steps={STEPS}',
    values.clickable && 'onStepClick={setCurrent}'
  ].filter((prop) => typeof prop === 'string')
  const element = formatTag('Stepper', props, true)
  const react = values.clickable ? "\nimport { useState } from 'react'" : ''
  const usage = values.clickable
    ? `export default function Checkout() {
  const [current, setCurrent] = useState(${values.current})

  return (
${element.replace(/^/gm, '    ')}
  )
}`
    : element

  return `import { Stepper } from '@thoth-dev/grid-ds'${react}

const STEPS = [
${getSteps(values).map(formatStep).join(',\n')}
]

${usage}`
}

function StepperDemo(props: { values: StepperValues }): ReactElement {
  const {
    values
  } = props
  const [current, setCurrent] = useState(Number(values.current))

  return (
    <div style={{ maxWidth: values.orientation === 'vertical' ? 280 : 560, width: '100%' }}>
      <Stepper
        current={current}
        label={'Checkout'}
        orientation={values.orientation}
        steps={getSteps(values)}
        onStepClick={values.clickable ? setCurrent : undefined}
      />
    </div>
  )
}

function StepperPreview(props: { values: StepperValues }): ReactElement {
  const {
    values
  } = props

  return (
    // A click moves the step, so a new start needs a new element.
    <StepperDemo
      key={`${values.current}-${values.clickable}`}
      values={values}
    />
  )
}

export const playground = definePlayground<StepperValues>({
  controls: [
    { name: 'orientation', options: ['horizontal', 'vertical'], type: 'segmented' },
    { name: 'current', options: ['0', '1', '2', '3'], type: 'segmented' },
    { name: 'descriptions', type: 'switch' },
    { name: 'error', type: 'switch' },
    { name: 'clickable', type: 'switch' }
  ],
  initial: {
    clickable: false,
    current: '1',
    descriptions: true,
    error: false,
    orientation: 'horizontal'
  },
  preview: StepperPreview,
  code: getCode
})
