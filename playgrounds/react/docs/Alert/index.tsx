import { apiPart } from '../../src/page'
import { playground } from './playground'
import Tones from '../../../examples/alert/tones'
import tonesRust from '../../../examples/alert/tones.rs?raw'
import tonesTsx from '../../../examples/alert/tones.tsx?raw'
import WarningOnPageLoad from '../../../examples/alert/warning_on_page_load'
import warningOnPageLoadRust from '../../../examples/alert/warning_on_page_load.rs?raw'
import warningOnPageLoadTsx from '../../../examples/alert/warning_on_page_load.tsx?raw'
import WithATitleAndAnAction from '../../../examples/alert/with_a_title_and_an_action'
import withATitleAndAnActionRust from '../../../examples/alert/with_a_title_and_an_action.rs?raw'
import withATitleAndAnActionTsx from '../../../examples/alert/with_a_title_and_an_action.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { AlertPartProps, AlertProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<Alert>
  <Alert.Title />
  <Alert.Content />
  <Alert.Actions />
</Alert>`

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<AlertProps>('Alert', [
      { name: 'children', text: 'Alert.Title, Alert.Content and Alert.Actions.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      {
        name: 'role',
        text: "Defaults to 'alert' for warning and danger and 'status' for the rest. Pass null to announce nothing.",
        types: ["'alert'", "'note'", "'status'", 'null']
      },
      {
        def: "'neutral'",
        name: 'tone',
        text: 'The meaning of the message. Each tone has its own icon.',
        types: ["'neutral'", "'info'", "'success'", "'warning'", "'danger'"]
      }
    ]),
    apiPart<AlertPartProps>(
      'Alert.Title, Alert.Content and Alert.Actions',
      [{ name: 'children', text: 'What the part shows. The actions sit at the end.', types: ['ReactNode'] }],
      'Every part also has a flat export, such as AlertTitle, for React Server Components.'
    )
  ],
  donts: ['Stack more than two.', 'Use it to confirm every save. Use a toast.'],
  dos: ['Say what happened and what to do next.'],
  examples: [
    {
      title: 'Tones',
      code: { rust: tonesRust, tsx: tonesTsx },
      component: Tones,
      text: 'Each tone has its own icon, so colour is never the only cue.'
    },
    {
      title: 'With a title and an action',
      code: { rust: withATitleAndAnActionRust, tsx: withATitleAndAnActionTsx },
      component: WithATitleAndAnAction,
      text: 'A title says what happened. A small button fixes it.'
    },
    {
      title: 'Warning on page load',
      code: { rust: warningOnPageLoadRust, tsx: warningOnPageLoadTsx },
      component: WarningOnPageLoad,
      text: 'Set the status role so a warning that was already there is not announced as urgent.'
    }
  ],
  instead: [
    { name: 'Banner', text: 'A notice across the whole page.' },
    { name: 'Toast', text: 'The result of an action.' },
    { name: 'Badge', text: 'A state in a list or a table.' },
    { name: 'Confirm', text: 'A decision before a destructive action.' }
  ],
  playground,
  summary: 'Inline message about the current page, with a status icon.'
}

export default page
