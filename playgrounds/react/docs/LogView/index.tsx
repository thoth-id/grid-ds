import { apiPart } from '../../src/page'
import ALiveStream from '../../../examples/log_view/a_live_stream'
import aLiveStreamRust from '../../../examples/log_view/a_live_stream.rs?raw'
import aLiveStreamTsx from '../../../examples/log_view/a_live_stream.tsx?raw'
import LevelsAndFilter from '../../../examples/log_view/levels_and_filter'
import levelsAndFilterRust from '../../../examples/log_view/levels_and_filter.rs?raw'
import levelsAndFilterTsx from '../../../examples/log_view/levels_and_filter.tsx?raw'
import { playground } from './playground'
import YourOwnLevelNames from '../../../examples/log_view/your_own_level_names'
import yourOwnLevelNamesRust from '../../../examples/log_view/your_own_level_names.rs?raw'
import yourOwnLevelNamesTsx from '../../../examples/log_view/your_own_level_names.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { LogEntry, LogViewProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<LogViewProps>('LogView', [
      { name: 'entries', required: true, text: 'The lines, oldest first.', types: ['LogEntry[]'] },
      { def: '320', name: 'height', text: 'Height of the whole view.', types: ['number', 'string'] },
      { def: 'true', name: 'follow', text: 'Stays on the newest line unless the reader scrolled up.', types: ['boolean'] },
      { def: 'false', name: 'showFilter', text: 'Shows the level filter.', types: ['boolean'] },
      { def: 'any time set', name: 'showTime', text: 'Shows the time column.', types: ['boolean'] },
      { name: 'filter', text: 'Controlled filter.', types: ["'all'", "'warning'", "'danger'"] },
      { def: "'all'", name: 'defaultFilter', text: 'Filter at the start.', types: ["'all'", "'warning'", "'danger'"] },
      { name: 'onFilterChange', text: 'The filter was changed.', types: ['(filter) => void'] },
      { def: "'Log'", name: 'label', text: 'Accessible name.', types: ['string'] },
      { def: 'GridProvider', name: 'locale', text: 'Digits of number and Date times.', types: ['string'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<LogEntry>('LogEntry', [
      { name: 'id', required: true, text: 'Key of the line, and how new lines are counted.', types: ['RowId'] },
      { name: 'text', required: true, text: 'Monospace text that wraps.', types: ['string'] },
      { name: 'time', text: 'A string as written. A number or Date as HH:MM:SS.', types: ['string', 'number', 'Date'] },
      { def: "'neutral'", name: 'tone', text: 'warning and danger also tint the row.', types: ['Tone'] },
      { def: 'from tone', name: 'level', text: 'Label of the level column.', types: ['string'] }
    ])
  ],
  donts: ['Use it for records people sort or compare. Use Table.'],
  dos: ['Keep the last few thousand lines and drop the oldest.', 'Pass times as strings when the page is rendered on a server.'],
  examples: [
    {
      title: 'Levels and filter',
      code: { rust: levelsAndFilterRust, tsx: levelsAndFilterTsx },
      component: LevelsAndFilter,
      text: 'Warnings and errors tint the row. The filter shows all, warnings or errors.'
    },
    {
      title: 'A live stream',
      code: { rust: aLiveStreamRust, tsx: aLiveStreamTsx },
      component: ALiveStream,
      text: 'Press Start, then scroll up: the view stays put and offers to go to the end.'
    },
    {
      title: 'Your own level names',
      code: { rust: yourOwnLevelNamesRust, tsx: yourOwnLevelNamesTsx },
      component: YourOwnLevelNames,
      text: 'level replaces the word of the tone. follow off never scrolls by itself.'
    }
  ],
  instead: [
    { name: 'Table', text: 'Records to sort, select and compare.' },
    { name: 'Timeline', text: 'A few dated events with titles.' },
    { name: 'CodeBlock', text: 'Text that does not grow.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Focuses the filter, the log and the go to end button.' },
    { keys: ['Up', 'Down'], text: 'Scrolls the focused log.' },
    { keys: ['PageUp', 'PageDown'], text: 'Scrolls one page.' },
    { keys: ['Home', 'End'], text: 'Goes to the first or the last line, or filter.' },
    { keys: ['Left', 'Right', 'Up', 'Down'], text: 'On the filter, chooses the previous or next one.' },
    { keys: ['Enter', 'Space'], text: 'Presses the go to end button.' }
  ],
  playground,
  summary: 'A read-only stream of log lines with times, levels and follow to the end.'
}

export default page
