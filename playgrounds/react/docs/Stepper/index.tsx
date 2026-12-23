import { apiPart } from '../../src/page'
import AFailedStep from '../../../examples/stepper/a_failed_step'
import aFailedStepRust from '../../../examples/stepper/a_failed_step.rs?raw'
import aFailedStepTsx from '../../../examples/stepper/a_failed_step.tsx?raw'
import AWizard from '../../../examples/stepper/a_wizard'
import aWizardRust from '../../../examples/stepper/a_wizard.rs?raw'
import aWizardTsx from '../../../examples/stepper/a_wizard.tsx?raw'
import { playground } from './playground'
import Vertical from '../../../examples/stepper/vertical'
import verticalRust from '../../../examples/stepper/vertical.rs?raw'
import verticalTsx from '../../../examples/stepper/vertical.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { StepperProps, StepperStep } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<StepperProps>('Stepper', [
      { name: 'steps', required: true, text: 'The steps, in order.', types: ['StepperStep[]'] },
      {
        name: 'current',
        required: true,
        text: 'Index of the current step. Earlier steps are complete.',
        types: ['number']
      },
      {
        name: 'onStepClick',
        text: 'Makes completed steps buttons and gets the index.',
        types: ['(index: number) => void']
      },
      {
        def: "'horizontal'",
        name: 'orientation',
        text: 'Direction of the steps.',
        types: ["'horizontal'", "'vertical'"]
      },
      { name: 'label', text: 'Names the list for screen readers.', types: ['string'] },
      { name: 'className', text: 'Extra class on the list.', types: ['string'] }
    ]),
    apiPart<StepperStep>('StepperStep', [
      { name: 'label', required: true, text: 'Name of the step.', types: ['ReactNode'] },
      { name: 'description', text: 'A short line under the name.', types: ['ReactNode'] },
      { def: 'false', name: 'error', text: 'Marks the step as failed.', types: ['boolean'] }
    ])
  ],
  donts: ['Use it to move between unrelated pages.', 'Let people skip ahead of the current step.'],
  dos: ['Keep the content and the Back and Next buttons next to it.', 'Name the list with label.'],
  examples: [
    {
      title: 'A wizard',
      code: { rust: aWizardRust, tsx: aWizardTsx },
      component: AWizard,
      text: 'With onStepClick a completed step is a button that goes back to it.'
    },
    {
      title: 'Vertical',
      code: { rust: verticalRust, tsx: verticalTsx },
      component: Vertical,
      text: 'One step per row, for a side column or a longer description.'
    },
    {
      title: 'A failed step',
      code: { rust: aFailedStepRust, tsx: aFailedStepTsx },
      component: AFailedStep,
      text: 'The mark and the label of a failed step are in the danger colour.'
    }
  ],
  instead: [
    { name: 'Tabs', text: 'Sections that can be opened in any order.' },
    { name: 'Progress', text: 'How much of one task is done.' },
    { name: 'Timeline', text: 'Events that already happened.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the completed steps, when they are buttons.' },
    { keys: ['Enter', 'Space'], text: 'Goes to the focused step.' }
  ],
  playground,
  summary: 'The steps of a wizard, drawn as joined square cells.'
}

export default page
