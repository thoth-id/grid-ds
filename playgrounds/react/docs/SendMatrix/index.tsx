import { apiPart } from '../../src/page'
import KnobsInDecibels from '../../../examples/send_matrix/knobs_in_decibels'
import knobsInDecibelsRust from '../../../examples/send_matrix/knobs_in_decibels.rs?raw'
import knobsInDecibelsTsx from '../../../examples/send_matrix/knobs_in_decibels.tsx?raw'
import MuteASourceFromItsRow from '../../../examples/send_matrix/mute_a_source_from_its_row'
import muteASourceFromItsRowRust from '../../../examples/send_matrix/mute_a_source_from_its_row.rs?raw'
import muteASourceFromItsRowTsx from '../../../examples/send_matrix/mute_a_source_from_its_row.tsx?raw'
import { playground } from './playground'
import SourcesToMixes from '../../../examples/send_matrix/sources_to_mixes'
import sourcesToMixesRust from '../../../examples/send_matrix/sources_to_mixes.rs?raw'
import sourcesToMixesTsx from '../../../examples/send_matrix/sources_to_mixes.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { SendMatrixCell, SendMatrixColumn, SendMatrixProps, SendMatrixRow } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SendMatrixProps>('SendMatrix', [
      { name: 'rows', required: true, text: 'The sources.', types: ['SendMatrixRow[]'] },
      { name: 'columns', required: true, text: 'The mixes.', types: ['SendMatrixColumn[]'] },
      { name: 'label', required: true, text: 'Names the table.', types: ['string'] },
      { name: 'value', text: 'Sends by row id and column id, controlled.', types: ['SendMatrixValue'] },
      { def: '{}', name: 'defaultValue', text: 'First sends, uncontrolled.', types: ['SendMatrixValue'] },
      {
        name: 'onValueChange',
        text: 'Gets all the sends after a change.',
        types: ['(next: SendMatrixValue) => void']
      },
      { def: '\'fader\'', name: 'control', text: 'Control of each send.', types: ['\'fader\'', '\'knob\''] },
      {
        def: '\'percent\'',
        name: 'unit',
        text: '0 to 100, or -60 to 6 dB.',
        types: ['\'percent\'', '\'db\'']
      },
      {
        name: 'master',
        text: 'One level per column, in a last row. Controlled only.',
        types: ['Record<string, number>']
      },
      {
        name: 'onMasterChange',
        text: 'Gets the master levels.',
        types: ['(next: Record<string, number>) => void']
      },
      { def: '\'Master\'', name: 'masterLabel', text: 'Name of that row.', types: ['string'] },
      {
        name: 'rowActions',
        text: 'Content at the end of a row header.',
        types: ['(row: SendMatrixRow) => ReactNode']
      },
      {
        name: 'onHiddenChange',
        text: 'Runs when the eye of a column is pressed.',
        types: ['(columnId: string, hidden: boolean) => void']
      },
      { name: 'className', text: 'Extra class on the box.', types: ['string'] }
    ]),
    apiPart<SendMatrixRow>('SendMatrixRow', [
      { name: 'id', required: true, text: 'Key in the sends.', types: ['string'] },
      { name: 'label', required: true, text: 'Name of the source.', types: ['string'] },
      { name: 'description', text: 'A line under the name.', types: ['string'] },
      { name: 'icon', text: 'Icon before the name.', types: ['IconName'] },
      {
        name: 'level',
        text: 'Level of the source in dB. Adds the meters.',
        types: ['number', '[number, number]']
      },
      { def: 'false', name: 'muted', text: 'Turns off the sends of the row.', types: ['boolean'] }
    ]),
    apiPart<SendMatrixColumn>('SendMatrixColumn', [
      { name: 'id', required: true, text: 'Key in the sends.', types: ['string'] },
      { name: 'label', required: true, text: 'Name of the mix.', types: ['string'] },
      { name: 'description', text: 'A line under the name.', types: ['string'] },
      { name: 'icon', text: 'Icon before the name.', types: ['IconName'] },
      { def: 'false', name: 'hidden', text: 'Collapses the column. The app owns it.', types: ['boolean'] }
    ]),
    apiPart<SendMatrixCell>('SendMatrixCell', [
      { name: 'level', required: true, text: 'Level in the unit of the matrix.', types: ['number'] },
      { name: 'on', required: true, text: 'Whether the send is on.', types: ['boolean'] }
    ])
  ],
  donts: ['Use it for more than about eight columns.', 'Show an eye button that does nothing: handle the hidden change.'],
  dos: ['Keep the switch even at level 0, so a send can be muted without losing its level.', 'Name the table with label.'],
  examples: [
    {
      title: 'Sources to mixes',
      code: { rust: sourcesToMixesRust, tsx: sourcesToMixesTsx },
      component: SourcesToMixes,
      text: 'Source levels add meters, master adds a last row, and the app owns which columns are hidden.'
    },
    {
      title: 'Knobs in decibels',
      code: { rust: knobsInDecibelsRust, tsx: knobsInDecibelsTsx },
      component: KnobsInDecibels,
      text: 'control knob is more compact. unit db runs from -60 to 6.'
    },
    {
      title: 'Mute a source from its row',
      code: { rust: muteASourceFromItsRowRust, tsx: muteASourceFromItsRowTsx },
      component: MuteASourceFromItsRow,
      text: 'rowActions adds a control to each row. A muted row turns its sends off.'
    }
  ],
  instead: [
    { name: 'ChannelStrip', text: 'One mix, with a strip for each source.' },
    { name: 'Table', text: 'Rows of data to read or sort.' },
    { name: 'Fader', text: 'A single send.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the eye buttons, then row by row: the row\'s actions, then each level and switch. The level of an off or muted send is skipped.' },
    { keys: ['Up', 'Right'], text: 'Raises the focused level by one step.' },
    { keys: ['Down', 'Left'], text: 'Lowers the focused level by one step.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves ten steps.' },
    { keys: ['Home', 'End'], text: 'Goes to the lowest or highest level.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused switch or eye button.' }
  ],
  mouse: [
    { gesture: ['Drag'], text: 'Moves a level: along a fader, or up and down on a knob.' },
    { gesture: ['Shift+Drag'], text: 'Moves ten times slower, for fine control.' },
    { gesture: ['Double click'], text: 'Puts a fader at 0, and a knob at its lowest level.' },
    { gesture: ['Scroll up', 'Scroll down'], text: 'Raises or lowers a focused knob by five steps.' },
    { gesture: ['Shift+Scroll'], text: 'Moves by one step instead of five.' }
  ],
  playground,
  summary: 'A routing grid: sources in rows, mixes in columns, and one send with a level and a switch in each cell.'
}

export default page
