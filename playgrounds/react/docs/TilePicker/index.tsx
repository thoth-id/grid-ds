import { apiPart } from '../../src/page'
import OneChoice from '../../../examples/tile_picker/one_choice'
import oneChoiceRust from '../../../examples/tile_picker/one_choice.rs?raw'
import oneChoiceTsx from '../../../examples/tile_picker/one_choice.tsx?raw'
import SeveralChoices from '../../../examples/tile_picker/several_choices'
import severalChoicesRust from '../../../examples/tile_picker/several_choices.rs?raw'
import severalChoicesTsx from '../../../examples/tile_picker/several_choices.tsx?raw'
import IconPicker from '../../../examples/tile_picker/icon_picker'
import iconPickerRust from '../../../examples/tile_picker/icon_picker.rs?raw'
import iconPickerTsx from '../../../examples/tile_picker/icon_picker.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { TilePickerProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<TilePickerProps>(
      'TilePicker',
      [
        { name: 'items', required: true, text: 'The tiles, in order.', types: ['TileItem[]'] },
        { name: 'label', required: true, text: 'Accessible name of the group.', types: ['string'] },
        { def: 'false', name: 'multiple', text: 'Whether several can be picked.', types: ['boolean'] },
        { name: 'value', text: 'Controlled value. An array with multiple.', types: ['string', 'string[]'] },
        { name: 'defaultValue', text: 'The value at first.', types: ['string', 'string[]'] },
        { name: 'onValueChange', text: 'Gets the new value.', types: ['(value) => void'] },
        { name: 'columns', text: 'A fixed number of tiles per row.', types: ['number'] },
        {
          def: '160',
          name: 'minWidth',
          text: 'Least width of a tile without columns: 52 with sm, 80 with lg.',
          types: ['number']
        },
        { def: "'16/10'", name: 'aspect', text: 'Ratio of the picture area.', types: ['string'] },
        { def: "'md'", name: 'size', text: 'sm and lg show only the icon.', types: ["'sm'", "'md'", "'lg'"] },
        { def: 'false', name: 'locked', text: 'Keeps focus and ignores clicks and keys.', types: ['boolean'] },
        { name: 'name', text: 'Binds the value inside a Form, or submits it in a plain form.', types: ['string'] },
        { def: 'false', name: 'required', text: 'Inside a Form, an empty value is an error.', types: ['boolean'] },
        { name: 'className', text: 'Extra class on the group.', types: ['string'] }
      ],
      'An item is { value, label, description?, icon?, image?, preview?, disabled? }. preview wins over image, which wins over icon.'
    )
  ],
  donts: [
    'Use it for more than about 30 tiles.',
    'Use it for options that need only text.'
  ],
  dos: [
    'Show a real preview of what each tile picks.',
    'Keep captions to a few words.'
  ],
  examples: [
    {
      title: 'One choice',
      code: { rust: oneChoiceRust, tsx: oneChoiceTsx },
      component: OneChoice,
      text: 'One tile is picked. A disabled one cannot be.'
    },
    {
      title: 'Several choices',
      code: { rust: severalChoicesRust, tsx: severalChoicesTsx },
      component: SeveralChoices,
      text: 'With multiple, any number can be picked.'
    },
    {
      title: 'Icon picker',
      code: { rust: iconPickerRust, tsx: iconPickerTsx },
      component: IconPicker,
      text: 'Size sm draws square cells with only the icon. The label names each one.'
    }
  ],
  instead: [
    { name: 'InputRadio', text: 'One option that needs only text.' },
    { name: 'InputCheckbox', text: 'Several options that need only text.' },
    { name: 'InputCombobox', text: 'More than about 30 options.' },
    { name: 'Pad', text: 'Firing an action rather than picking.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters on the picked tile and leaves the group.' },
    { keys: ['Left', 'Right'], text: 'Move between tiles, wrapping around. With one choice they also pick.' },
    { keys: ['Up', 'Down'], text: 'Move between rows. With one choice they also pick.' },
    { keys: ['Home'], text: 'Moves to the first tile. With one choice it also picks.' },
    { keys: ['End'], text: 'Moves to the last tile. With one choice it also picks.' },
    { keys: ['Enter', 'Space'], text: 'Picks the tile.' }
  ],
  playground,
  summary: 'Selectable tiles with a picture, a title and a caption, for a window, a source, a theme or an icon.'
}

export default page
