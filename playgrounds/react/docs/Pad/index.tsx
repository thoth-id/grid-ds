import { apiPart } from '../../src/page'
import Soundboard from '../../../examples/pad/soundboard'
import soundboardRust from '../../../examples/pad/soundboard.rs?raw'
import soundboardTsx from '../../../examples/pad/soundboard.tsx?raw'
import SceneLauncher from '../../../examples/pad/scene_launcher'
import sceneLauncherRust from '../../../examples/pad/scene_launcher.rs?raw'
import sceneLauncherTsx from '../../../examples/pad/scene_launcher.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { PadGridProps, PadProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<PadProps>(
      'Pad',
      [
        { name: 'label', required: true, text: 'The name of the pad.', types: ['ReactNode'] },
        { name: 'shortcut', text: 'Drawn as a key cap. Grid does not bind the key.', types: ['string'] },
        { name: 'meta', text: 'A mono caption such as a duration.', types: ['ReactNode'] },
        { name: 'icon', text: 'Material Symbols glyph.', types: ['IconName'] },
        { name: 'onTrigger', text: 'Runs on click, Enter and Space.', types: ['() => void'] },
        { name: 'onSelect', text: 'Runs on right-click, Shift with a click or Shift with Enter.', types: ['() => void'] },
        { def: 'false', name: 'selected', text: 'Marks the current pad.', types: ['boolean'] },
        {
          name: 'active',
          text: 'Marks a pad that is playing and shows progress. Leave unset for one that only fires.',
          types: ['boolean']
        },
        { def: '0', name: 'progress', text: '0 to 100, while active.', types: ['number'] },
        { def: 'false', name: 'disabled', text: 'Dims it and takes it out of the arrow order.', types: ['boolean'] }
      ],
      'Also takes the native button props.'
    ),
    apiPart<PadGridProps>(
      'PadGrid',
      [
        { name: 'label', required: true, text: 'Accessible name of the grid.', types: ['string'] },
        { def: '190', name: 'minWidth', text: 'Least width of a cell, in px.', types: ['number'] },
        { name: 'children', text: 'The pads.', types: ['ReactNode'] },
        { name: 'className', text: 'Extra class on the grid.', types: ['string'] }
      ]
    )
  ],
  donts: [
    'Use a pad for a setting that stays on.',
    'Show a key that does nothing.'
  ],
  dos: [
    'Put the key on the pad so people learn it.',
    'Keep labels to one or two words.'
  ],
  examples: [
    {
      title: 'Soundboard',
      code: { rust: soundboardRust, tsx: soundboardTsx },
      component: Soundboard,
      text: 'Each pad has a key cap and a duration. The one playing shows its progress. The keys work while a pad has focus.'
    },
    {
      title: 'Scene launcher',
      code: { rust: sceneLauncherRust, tsx: sceneLauncherTsx },
      component: SceneLauncher,
      text: 'Right-click, Shift with a click or Shift with Enter selects a pad without starting it.'
    }
  ],
  instead: [
    { name: 'Toggle', text: 'A setting that stays on.' },
    { name: 'Button', text: 'A single action.' },
    { name: 'TilePicker', text: 'Picking an option rather than firing an action.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters the grid on one pad and leaves it.' },
    { keys: ['Left', 'Right'], text: 'Move to the previous or next pad, wrapping around.' },
    { keys: ['Up', 'Down'], text: 'Move between rows.' },
    { keys: ['Home'], text: 'Moves to the first pad.' },
    { keys: ['End'], text: 'Moves to the last pad.' },
    { keys: ['Enter', 'Space'], text: 'Triggers the pad.' },
    { keys: ['Shift+Enter'], text: 'Selects the pad.' }
  ],
  mouse: [
    { gesture: ['Right click'], text: 'Selects the pad without triggering it.' },
    { gesture: ['Shift+Click'], text: 'Selects the pad without triggering it.' }
  ],
  playground,
  summary: 'A trigger tile for soundboards, scene launchers and shortcut grids.'
}

export default page
