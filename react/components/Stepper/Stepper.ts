import { cx } from '../../../core/lib/utils'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { h } from '../../shared/react'
import type { ReactElement, ReactNode } from 'react'

export interface StepperStep {
  description?: ReactNode
  /** Marks the step as failed. */
  error?: boolean
  label: ReactNode
}

export interface StepperProps {
  className?: string
  /** Index of the current step. Earlier steps are complete. */
  current: number
  label?: string
  orientation?: 'horizontal' | 'vertical'
  steps: StepperStep[]
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void
}

type StepperState =
  | 'complete'
  | 'current'
  | 'error'
  | 'upcoming'

function getStepperState(
  step: StepperStep,
  index: number,
  current: number
): StepperState {
  if (step.error) {
    return 'error'
  }

  if (index < current) {
    return 'complete'
  }

  if (index === current) {
    return 'current'
  }

  return 'upcoming'
}

function renderStepperMark(state: StepperState, index: number): ReactNode {
  if (state === 'complete') {
    return h(Icon, { name: 'check' })
  }

  if (state === 'error') {
    return h(Icon, { name: 'danger' })
  }

  return index + 1
}

function Stepper(props: StepperProps): ReactElement {
  const {
    className,
    current: currentProp,
    label,
    orientation,
    steps: stepsProp,
    onStepClick
  } = props
  const steps = stepsProp || []
  const t = useT()
  const current = currentProp || 0
  const isVertical = orientation === 'vertical'

  return h('ol', {
    'aria-label': label,
    className: cx('gds-stepper', isVertical && 'gds-stepper--v', className)
  },
    steps.map((step, index) => {
      const state = getStepperState(step, index, current)
      const isCurrent = index === current
      const isComplete = state === 'complete'
      const isError = state === 'error'
      const body = [
        h('span', {
          key: 'i',
          className: 'gds-step-mark gds-tnum'
        },
          renderStepperMark(state, index)
        ),
        h('span', {
          key: 't',
          className: 'gds-step-text'
        },
          h('span', { className: 'gds-step-label' },
            step.label
          ),
          step.description && h('span', { className: 'gds-step-desc' },
            step.description
          ),
          (isComplete || isError) && h('span', { className: 'gds-sr' },
            t(isError ? 'stepper.error' : 'stepper.complete')
          )
        )
      ]

      function onClick(): void {
        onStepClick?.(index)
      }

      function renderContent(): ReactElement {
        if (onStepClick && index < current) {
          return h('button', {
            className: 'gds-step-in',
            type: 'button',
            onClick
          },
            body
          )
        }

        return h('div', { className: 'gds-step-in' },
          body
        )
      }

      return h('li', {
        key: index,
        'aria-current': isCurrent ? 'step' : undefined,
        className: cx(
          'gds-step',
          `is-${state}`,
          isError && isCurrent && 'is-current'
        )
      },
        renderContent()
      )
    })
  )
}

export { Stepper }
