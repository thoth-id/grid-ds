import { apiPart } from '../../src/page'
import InALoadingPanel from '../../../examples/spinner/in_a_loading_panel'
import inALoadingPanelRust from '../../../examples/spinner/in_a_loading_panel.rs?raw'
import inALoadingPanelTsx from '../../../examples/spinner/in_a_loading_panel.tsx?raw'
import Sizes from '../../../examples/spinner/sizes'
import sizesRust from '../../../examples/spinner/sizes.rs?raw'
import sizesTsx from '../../../examples/spinner/sizes.tsx?raw'
import WithVisibleText from '../../../examples/spinner/with_visible_text'
import withVisibleTextRust from '../../../examples/spinner/with_visible_text.rs?raw'
import withVisibleTextTsx from '../../../examples/spinner/with_visible_text.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { SpinnerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SpinnerProps>('Spinner', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "'Loading'", name: 'label', text: 'What screen readers announce. null hides the spinner from them.', types: ['string', 'null'] },
      { def: "'md'", name: 'size', text: '12, 16 or 24px.', types: ["'sm'", "'md'", "'lg'"] }
    ], 'It takes the current text colour.')
  ],
  donts: ['Use it for content with a known shape. Show Skeleton blocks instead.'],
  dos: ['Show it after about 300ms.', 'Say what is loading.'],
  examples: [
    {
      title: 'Sizes',
      code: { rust: sizesRust, tsx: sizesTsx },
      component: Sizes,
      text: 'sm fits in controls and lg fills a page or a panel.'
    },
    {
      title: 'With visible text',
      code: { rust: withVisibleTextRust, tsx: withVisibleTextTsx },
      component: WithVisibleText,
      text: 'When text says what is loading, the spinner is hidden from screen readers.'
    },
    {
      title: 'In a loading panel',
      code: { rust: inALoadingPanelRust, tsx: inALoadingPanelTsx },
      component: InALoadingPanel,
      text: 'On its own, label says what is loading.'
    }
  ],
  instead: [
    { name: 'Skeleton', text: 'Content with a known shape.' },
    { name: 'Progress', text: 'A task with a known length.' },
    { name: 'Button', text: 'A button that is working: set loading.' }
  ],
  playground,
  summary: 'Four squares that light up in turn, to show that something is in progress.'
}

export default page
