import { apiPart } from '../../src/page'
import AskedFromCode from '../../../examples/confirm/asked_from_code'
import askedFromCodeRust from '../../../examples/confirm/asked_from_code.rs?raw'
import askedFromCodeTsx from '../../../examples/confirm/asked_from_code.tsx?raw'
import DestructiveAction from '../../../examples/confirm/destructive_action'
import destructiveActionRust from '../../../examples/confirm/destructive_action.rs?raw'
import destructiveActionTsx from '../../../examples/confirm/destructive_action.tsx?raw'
import FailedAction from '../../../examples/confirm/failed_action'
import failedActionRust from '../../../examples/confirm/failed_action.rs?raw'
import failedActionTsx from '../../../examples/confirm/failed_action.tsx?raw'
import OpenedFromCode from '../../../examples/confirm/opened_from_code'
import openedFromCodeRust from '../../../examples/confirm/opened_from_code.rs?raw'
import openedFromCodeTsx from '../../../examples/confirm/opened_from_code.tsx?raw'
import PlainQuestion from '../../../examples/confirm/plain_question'
import plainQuestionRust from '../../../examples/confirm/plain_question.rs?raw'
import plainQuestionTsx from '../../../examples/confirm/plain_question.tsx?raw'
import { playground } from './playground'
import SlowAction from '../../../examples/confirm/slow_action'
import slowActionRust from '../../../examples/confirm/slow_action.rs?raw'
import slowActionTsx from '../../../examples/confirm/slow_action.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ConfirmAlertOptions, ConfirmProps, ConfirmTriggerProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Confirm title={title} description={description}>
  <Confirm.Trigger />
</Confirm>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<ConfirmProps>(
      'Confirm',
      [
        { name: 'title', required: true, text: 'What is being asked.', types: ['ReactNode'] },
        { name: 'description', required: true, text: 'What will happen and what will be lost.', types: ['ReactNode'] },
        {
          def: "'Confirm'",
          name: 'actionLabel',
          text: 'Text of the action button. Name it with the verb.',
          types: ['string']
        },
        { def: "'Cancel'", name: 'cancelLabel', text: 'Text of the other button.', types: ['string'] },
        { def: 'false', name: 'destructive', text: 'Makes the action a danger button.', types: ['boolean'] },
        { def: '440px', name: 'width', text: 'Width of the dialog.', types: ['number', 'string'] },
        { name: 'children', text: 'Confirm.Trigger, plus anything to show under the description.', types: ['ReactNode'] },
        {
          name: 'onAction',
          text: 'Runs on the action. A promise keeps it open and busy until it ends, and a rejection shows its message.',
          types: ['() => void | Promise<unknown>']
        },
        { def: 'false', name: 'defaultOpen', text: 'Starts it open.', types: ['boolean'] },
        { name: 'open', text: 'Controlled state. It asks to change through onOpen and onClose.', types: ['boolean'] },
        { name: 'onClose', text: 'Runs when the user or the ref asks to close it.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user or the ref asks to open it.', types: ['() => void'] }
      ],
      'A click on the scrim does not close it. The ref gives open() and close().'
    ),
    apiPart<ConfirmTriggerProps>('Confirm.Trigger', [
      { name: 'children', required: true, text: 'The one element that opens it.', types: ['ReactElement'] }
    ]),
    apiPart<ConfirmAlertOptions>(
      'Confirm.alert',
      [
        { name: 'title', required: true, text: 'Headline of the message.', types: ['ReactNode'] },
        { name: 'description', text: 'More about it.', types: ['ReactNode'] },
        { def: "'OK'", name: 'actionLabel', text: 'Text of the only button.', types: ['string'] },
        { def: '440px', name: 'width', text: 'Width of the dialog.', types: ['number', 'string'] }
      ],
      'Confirm.ask(options) resolves to true or false and Confirm.alert(options) when it closes. Both need a GridProvider. ask takes the props above except children and the open ones.'
    )
  ],
  donts: ['Use it for information the person can ignore.', 'Ask "Are you sure?" and nothing else.'],
  dos: ['Name the action with the verb: "Delete project".', 'Say what will be lost.'],
  examples: [
    {
      title: 'Destructive action',
      code: { rust: destructiveActionRust, tsx: destructiveActionTsx },
      component: DestructiveAction,
      text: 'Name the action with the verb and say what will be lost.'
    },
    {
      title: 'Plain question',
      code: { rust: plainQuestionRust, tsx: plainQuestionTsx },
      component: PlainQuestion,
      text: 'Without labels the buttons say Cancel and Confirm.'
    },
    {
      title: 'Slow action',
      code: { rust: slowActionRust, tsx: slowActionTsx },
      component: SlowAction,
      text: 'The action button shows a spinner and the dialog stays open until the work ends.'
    },
    {
      title: 'Failed action',
      code: { rust: failedActionRust, tsx: failedActionTsx },
      component: FailedAction,
      text: 'The message of the error shows in the dialog and focus returns to Cancel.'
    },
    {
      title: 'Opened from code',
      code: { rust: openedFromCodeRust, tsx: openedFromCodeTsx },
      component: OpenedFromCode,
      text: 'Leave the trigger out and call open on the ref.'
    },
    {
      title: 'Asked from code',
      code: { rust: askedFromCodeRust, tsx: askedFromCodeTsx },
      component: AskedFromCode,
      text: 'Confirm.ask waits for the answer. Confirm.alert has one button, for a message.'
    }
  ],
  instead: [
    { name: 'Dialog', text: 'A form or a task with its own buttons.' },
    { name: 'Alert', text: 'Information the person can ignore.' },
    { name: 'ActionSheet', text: 'A short list of actions on a phone.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next button and stays inside.' },
    { keys: ['Shift+Tab'], text: 'Moves to the previous button and stays inside.' },
    { keys: ['Enter'], text: 'Presses the focused button. Focus starts on Cancel.' },
    { keys: ['Esc'], text: 'Cancels, unless the action is running.' }
  ],
  playground,
  summary: 'Modal that interrupts for a decision that matters, with its two buttons built in.'
}

export default page
