import { apiPart } from '../../src/page'
import AFieldAndAButton from '../../../examples/group/a_field_and_a_button'
import aFieldAndAButtonRust from '../../../examples/group/a_field_and_a_button.rs?raw'
import aFieldAndAButtonTsx from '../../../examples/group/a_field_and_a_button.tsx?raw'
import ActionsSideBySide from '../../../examples/group/actions_side_by_side'
import actionsSideBySideRust from '../../../examples/group/actions_side_by_side.rs?raw'
import actionsSideBySideTsx from '../../../examples/group/actions_side_by_side.tsx?raw'
import MetricTiles from '../../../examples/group/metric_tiles'
import metricTilesRust from '../../../examples/group/metric_tiles.rs?raw'
import metricTilesTsx from '../../../examples/group/metric_tiles.tsx?raw'
import SettingsSections from '../../../examples/group/settings_sections'
import settingsSectionsRust from '../../../examples/group/settings_sections.rs?raw'
import settingsSectionsTsx from '../../../examples/group/settings_sections.tsx?raw'
import Stacked from '../../../examples/group/stacked'
import stackedRust from '../../../examples/group/stacked.rs?raw'
import stackedTsx from '../../../examples/group/stacked.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { GroupProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<GroupProps>(
      'Group',
      [
        {
          name: 'children',
          text: 'Controls with a 1px border, such as Button and Input. In a grid: Card, Stat, Pad or your own cells.',
          types: ['ReactNode']
        },
        { name: 'label', text: 'Becomes the aria-label of the group.', types: ['string'] },
        {
          def: "'horizontal'",
          name: 'layout',
          text: 'Controls side by side or stacked, or a grid of cells in equal columns.',
          types: ["'horizontal'", "'vertical'", "'grid'"]
        },
        { def: '200', name: 'minWidth', text: 'In a grid: narrowest column in px before the cells wrap.', types: ['number'] },
        { name: 'className', text: 'Extra class on the group.', types: ['string'] }
      ]
    )
  ],
  donts: [
    'Put labelled fields in a horizontal group; labels break the shared edge.',
    'Join controls that are not related.',
    'Mix cells of very different heights in one row of a grid. Split them into two groups.'
  ],
  dos: [
    'Use it for segmented choices and search plus button.',
    'Use layout="grid" for metric tiles, settings sections, soundboards and galleries.',
    'Name the group with label.'
  ],
  examples: [
    {
      title: 'A field and a button',
      code: { rust: aFieldAndAButtonRust, tsx: aFieldAndAButtonTsx },
      component: AFieldAndAButton,
      text: 'A search box and its action read as one control.'
    },
    {
      title: 'Actions side by side',
      code: { rust: actionsSideBySideRust, tsx: actionsSideBySideTsx },
      component: ActionsSideBySide,
      text: 'Related actions that move through the same thing.'
    },
    {
      title: 'Stacked',
      code: { rust: stackedRust, tsx: stackedTsx },
      component: Stacked,
      text: 'A vertical group for related actions.'
    },
    {
      title: 'Metric tiles',
      code: { rust: metricTilesRust, tsx: metricTilesTsx },
      component: MetricTiles,
      text: 'A grid of cards, one number each, with a badge for the change.'
    },
    {
      title: 'Settings sections',
      code: { rust: settingsSectionsRust, tsx: settingsSectionsTsx },
      component: SettingsSections,
      text: 'A grid of sections of the same height, each with its own action.'
    }
  ],
  instead: [
    { name: 'ToggleGroup', text: 'Buttons that stay pressed.' },
    { name: 'SegmentedControl', text: 'Exactly one choice is on.' },
    { name: 'DataList', text: 'The fields of one record.' },
    { name: 'Toolbar', text: 'Many controls as one tab stop.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next control. Each one is a tab stop, but all the pads are one.' },
    { keys: ['Enter', 'Space'], text: 'Presses a button.' },
    { keys: ['Left', 'Right', 'Up', 'Down', 'Home', 'End'], text: 'Move between the pads of the group.' }
  ],
  playground,
  summary: 'Joins neighbouring controls or cells so they share one border line, in a row, a column or a grid.'
}

export default page
