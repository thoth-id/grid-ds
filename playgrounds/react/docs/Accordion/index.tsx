import { apiPart } from '../../src/page'
import OneOpenAtATime from '../../../examples/accordion/one_open_at_a_time'
import oneOpenAtATimeRust from '../../../examples/accordion/one_open_at_a_time.rs?raw'
import oneOpenAtATimeTsx from '../../../examples/accordion/one_open_at_a_time.tsx?raw'
import { playground } from './playground'
import SeveralOpen from '../../../examples/accordion/several_open'
import severalOpenRust from '../../../examples/accordion/several_open.rs?raw'
import severalOpenTsx from '../../../examples/accordion/several_open.tsx?raw'
import WithADisabledSection from '../../../examples/accordion/with_a_disabled_section'
import withADisabledSectionRust from '../../../examples/accordion/with_a_disabled_section.rs?raw'
import withADisabledSectionTsx from '../../../examples/accordion/with_a_disabled_section.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { AccordionItem, AccordionProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<AccordionProps>('Accordion', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      {
        name: 'defaultValue',
        text: 'The sections open at first. A list when type is multiple.',
        types: ['string | null', 'string[]']
      },
      { name: 'items', required: true, text: 'The sections, in order.', types: ['AccordionItem[]'] },
      { def: "'single'", name: 'type', text: 'Whether one or several sections stay open.', types: ["'single'", "'multiple'"] },
      { name: 'value', text: 'Controlled open sections.', types: ['string | null', 'string[]'] },
      {
        name: 'onValueChange',
        text: 'Gets the open section, null when none is, or the list when type is multiple.',
        types: ['(value: string | null) => void', '(value: string[]) => void']
      }
    ]),
    apiPart<AccordionItem>('AccordionItem', [
      { name: 'content', required: true, text: 'What the section shows when open.', types: ['ReactNode'] },
      { def: 'false', name: 'disabled', text: 'Dims the section and stops it from opening or closing.', types: ['boolean'] },
      { name: 'title', required: true, text: 'The text of the row.', types: ['ReactNode'] },
      { name: 'value', required: true, text: 'Identifies the section.', types: ['string'] }
    ])
  ],
  donts: ['Hide information most people need. Show it.', 'Nest an accordion inside another.'],
  dos: ['Use it for questions and optional settings.', 'Write titles that say what is inside.'],
  examples: [
    {
      title: 'One open at a time',
      code: { rust: oneOpenAtATimeRust, tsx: oneOpenAtATimeTsx },
      component: OneOpenAtATime,
      text: 'By default, opening a section closes the one that was open.'
    },
    {
      title: 'Several open',
      code: { rust: severalOpenRust, tsx: severalOpenTsx },
      component: SeveralOpen,
      text: 'Use the multiple type when people compare the content of sections.'
    },
    {
      title: 'With a disabled section',
      code: { rust: withADisabledSectionRust, tsx: withADisabledSectionTsx },
      component: WithADisabledSection,
      text: 'A disabled section stays in place but does not open.'
    }
  ],
  instead: [
    { name: 'Tabs', text: 'A few views of equal weight, one at a time.' },
    { name: 'Card', text: 'Content that everyone needs to see.' },
    { name: 'Tree', text: 'Nested files or data.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next section title or to the controls inside an open section.' },
    { keys: ['Enter', 'Space'], text: 'Opens or closes the section.' }
  ],
  playground,
  summary: 'A stack of sections that open and close, split by lines. One section can also stand alone.'
}

export default page
