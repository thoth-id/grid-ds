import { apiPart } from '../../src/page'
import ControlledSizes from '../../../examples/resizable/controlled_sizes'
import controlledSizesRust from '../../../examples/resizable/controlled_sizes.rs?raw'
import controlledSizesTsx from '../../../examples/resizable/controlled_sizes.tsx?raw'
import Nested from '../../../examples/resizable/nested'
import nestedRust from '../../../examples/resizable/nested.rs?raw'
import nestedTsx from '../../../examples/resizable/nested.tsx?raw'
import SideBySide from '../../../examples/resizable/side_by_side'
import sideBySideRust from '../../../examples/resizable/side_by_side.rs?raw'
import sideBySideTsx from '../../../examples/resizable/side_by_side.tsx?raw'
import Stacked from '../../../examples/resizable/stacked'
import stackedRust from '../../../examples/resizable/stacked.rs?raw'
import stackedTsx from '../../../examples/resizable/stacked.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ResizablePanelProps, ResizableProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ResizableProps>('Resizable', [
      { name: 'children', text: 'ResizablePanel elements, with a handle between each pair.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'defaultSizes', text: 'Starting sizes of all panels, in percent.', types: ['number[]'] },
      {
        def: "'horizontal'",
        name: 'direction',
        text: 'Side by side or stacked.',
        types: ["'horizontal'", "'vertical'"]
      },
      { name: 'sizes', text: 'Controlled sizes in percent. Pair it with onLayout.', types: ['number[]'] },
      { def: '5', name: 'step', text: 'Percent one arrow key press moves a handle.', types: ['number'] },
      { name: 'style', text: 'Inline style of the root.', types: ['CSSProperties'] },
      { name: 'onLayout', text: 'Gets the sizes each time they change.', types: ['(sizes: number[]) => void'] }
    ]),
    apiPart<ResizablePanelProps>('ResizablePanel', [
      { name: 'children', text: 'What the panel holds. It scrolls when it does not fit.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the panel.', types: ['string'] },
      {
        name: 'defaultSize',
        text: 'Starting size in percent. Panels without one share what is left.',
        types: ['number']
      },
      { name: 'label', text: 'Names the handle after this panel for screen readers.', types: ['string'] },
      { def: '100', name: 'maxSize', text: 'Largest size in percent.', types: ['number'] },
      { def: '10', name: 'minSize', text: 'Smallest size in percent.', types: ['number'] }
    ])
  ],
  donts: ['Use it for two columns that never change. Use a plain grid.'],
  dos: [
    'Set a smallest size so a panel stays usable.',
    'Give the container a height.',
    'Name each handle with the label of the panel before it.'
  ],
  examples: [
    {
      title: 'Side by side',
      code: { rust: sideBySideRust, tsx: sideBySideTsx },
      component: SideBySide,
      text: 'The files panel stays between 20% and 50%.'
    },
    {
      title: 'Stacked',
      code: { rust: stackedRust, tsx: stackedTsx },
      component: Stacked,
      text: 'Panels one above the other.'
    },
    {
      title: 'Nested',
      code: { rust: nestedRust, tsx: nestedTsx },
      component: Nested,
      text: 'Put a second group inside a panel for a mixed layout.'
    },
    {
      title: 'Controlled sizes',
      code: { rust: controlledSizesRust, tsx: controlledSizesTsx },
      component: ControlledSizes,
      text: 'The app holds the sizes, so it can show or reset them.'
    }
  ],
  instead: [
    { name: 'Sidebar', text: 'The navigation of an app, at a fixed width.' },
    { name: 'AppShell', text: 'The frame of an app with a side column.' },
    { name: 'Accordion', text: 'Sections that open and close.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the handles.' },
    { keys: ['Left'], text: 'Shrinks the panel before the handle, side by side.' },
    { keys: ['Right'], text: 'Grows the panel before the handle, side by side.' },
    { keys: ['Up'], text: 'Shrinks the panel before the handle, stacked.' },
    { keys: ['Down'], text: 'Grows the panel before the handle, stacked.' },
    { keys: ['Home'], text: 'Takes the panel before the handle to its smallest size.' },
    { keys: ['End'], text: 'Takes the panel before the handle to its largest size.' }
  ],
  mouse: [
    { gesture: ['Drag'], target: 'a divider', text: 'Resizes the panels beside it.' }
  ],
  playground,
  summary: 'Panels split by 1px lines that you drag to change their sizes.'
}

export default page
