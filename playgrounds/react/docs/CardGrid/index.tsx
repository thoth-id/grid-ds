import { apiPart } from '../../src/page'
import MetricTiles from '../../../examples/card_grid/metric_tiles'
import metricTilesRust from '../../../examples/card_grid/metric_tiles.rs?raw'
import metricTilesTsx from '../../../examples/card_grid/metric_tiles.tsx?raw'
import SettingsSections from '../../../examples/card_grid/settings_sections'
import settingsSectionsRust from '../../../examples/card_grid/settings_sections.rs?raw'
import settingsSectionsTsx from '../../../examples/card_grid/settings_sections.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { CardGridProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CardGridProps>('CardGrid', [
      { name: 'children', text: 'Card elements.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the grid.', types: ['string'] },
      { def: '200', name: 'minWidth', text: 'Narrowest column in px before the cards wrap.', types: ['number'] }
    ])
  ],
  donts: ['Mix cards of very different heights in one row. Split them into two grids.'],
  dos: ['Use it for metric tiles, settings sections and galleries.'],
  examples: [
    {
      title: 'Metric tiles',
      code: { rust: metricTilesRust, tsx: metricTilesTsx },
      component: MetricTiles,
      text: 'One number per card, with a badge for the change.'
    },
    {
      title: 'Settings sections',
      code: { rust: settingsSectionsRust, tsx: settingsSectionsTsx },
      component: SettingsSections,
      text: 'Sections of the same height, each with its own action.'
    }
  ],
  instead: [
    { name: 'Card', text: 'One container on its own.' },
    { name: 'Stat', text: 'One metric and its change.' },
    { name: 'DataList', text: 'The fields of one record.' },
    { name: 'Table', text: 'Records to compare and sort.' }
  ],
  playground,
  summary: 'Cards in a responsive grid where neighbours share one border line instead of gaps.'
}

export default page
