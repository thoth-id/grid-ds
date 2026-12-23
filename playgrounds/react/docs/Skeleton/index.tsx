import { apiPart } from '../../src/page'
import LinesOfText from '../../../examples/skeleton/lines_of_text'
import linesOfTextRust from '../../../examples/skeleton/lines_of_text.rs?raw'
import linesOfTextTsx from '../../../examples/skeleton/lines_of_text.tsx?raw'
import SwappedForTheContent from '../../../examples/skeleton/swapped_for_the_content'
import swappedForTheContentRust from '../../../examples/skeleton/swapped_for_the_content.rs?raw'
import swappedForTheContentTsx from '../../../examples/skeleton/swapped_for_the_content.tsx?raw'
import TheShapeOfARow from '../../../examples/skeleton/the_shape_of_a_row'
import theShapeOfARowRust from '../../../examples/skeleton/the_shape_of_a_row.rs?raw'
import theShapeOfARowTsx from '../../../examples/skeleton/the_shape_of_a_row.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { SkeletonProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SkeletonProps>('Skeleton', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: "16", name: 'height', text: 'Any CSS length. A number is in px.', types: ['number', 'string'] },
      { def: "'100%'", name: 'width', text: 'Any CSS length. A number is in px.', types: ['number', 'string'] }
    ], 'It is hidden from screen readers. Mark the area that loads with aria-busy.')
  ],
  donts: ['Use it for actions.', 'Use it for waits under 300ms.'],
  dos: ['Match the real layout.'],
  examples: [
    {
      title: 'Lines of text',
      code: { rust: linesOfTextRust, tsx: linesOfTextTsx },
      component: LinesOfText,
      text: 'Vary the widths, as real text does.'
    },
    {
      title: 'The shape of a row',
      code: { rust: theShapeOfARowRust, tsx: theShapeOfARowTsx },
      component: TheShapeOfARow,
      text: 'Match the real layout, so nothing jumps when the content arrives.'
    },
    {
      title: 'Swapped for the content',
      code: { rust: swappedForTheContentRust, tsx: swappedForTheContentTsx },
      component: SwappedForTheContent,
      text: 'The blocks have the place of the values until they arrive.'
    }
  ],
  instead: [
    { name: 'Spinner', text: 'A short wait without a known shape.' },
    { name: 'Progress', text: 'A task with a known length.' },
    { name: 'EmptyState', text: 'Nothing to show yet.' }
  ],
  playground,
  summary: 'A flat block that holds the place of content while it loads.'
}

export default page
