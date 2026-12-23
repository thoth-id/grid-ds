import { apiPart } from '../../src/page'
import SeveralOn from '../../../examples/toggle_group/several_on'
import severalOnRust from '../../../examples/toggle_group/several_on.rs?raw'
import severalOnTsx from '../../../examples/toggle_group/several_on.tsx?raw'
import OnlyOneOn from '../../../examples/toggle_group/only_one_on'
import onlyOneOnRust from '../../../examples/toggle_group/only_one_on.rs?raw'
import onlyOneOnTsx from '../../../examples/toggle_group/only_one_on.tsx?raw'
import IconItems from '../../../examples/toggle_group/icon_items'
import iconItemsRust from '../../../examples/toggle_group/icon_items.rs?raw'
import iconItemsTsx from '../../../examples/toggle_group/icon_items.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ToggleGroupProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ToggleGroupProps>(
      'ToggleGroup',
      [
        { name: 'items', required: true, text: 'The toggles, in order.', types: ['ToggleItem[]'] },
        { def: "'multiple'", name: 'type', text: 'Whether several can be on.', types: ["'multiple'", "'single'"] },
        {
          name: 'value',
          text: 'Controlled value. A string or null with type single.',
          types: ['string[]', 'string | null']
        },
        { name: 'defaultValue', text: 'The values on at first.', types: ['string[]', 'string | null'] },
        {
          name: 'onValueChange',
          text: 'Gets the new value: an array, or a string or null with type single.',
          types: ['(value) => void']
        },
        { name: 'label', text: 'Accessible name of the group.', types: ['string'] },
        { def: "'md'", name: 'size', text: 'Size of every item.', types: ["'sm'", "'md'", "'lg'"] },
        { name: 'className', text: 'Extra class on the group.', types: ['string'] }
      ],
      'An item is { value, label?, icon?, aria-label?, disabled? }. An item without a label needs aria-label.'
    )
  ],
  donts: [
    'Use a single group when one must always be on; use SegmentedControl.',
    'Put actions that do not stay on in it.'
  ],
  dos: [
    'Use it for filters and formatting options.',
    'Name the group with label.'
  ],
  examples: [
    {
      title: 'Several on',
      code: { rust: severalOnRust, tsx: severalOnTsx },
      component: SeveralOn,
      text: 'Filters that add up. A disabled item cannot be turned on.'
    },
    {
      title: 'Only one on',
      code: { rust: onlyOneOnRust, tsx: onlyOneOnTsx },
      component: OnlyOneOn,
      text: 'At most one is on. Pressing the one that is on turns it off.'
    },
    {
      title: 'Icon items',
      code: { rust: iconItemsRust, tsx: iconItemsTsx },
      component: IconItems,
      text: 'Items with only an icon, each with a name for screen readers.'
    }
  ],
  instead: [
    { name: 'SegmentedControl', text: 'One of the options must always be on.' },
    { name: 'Toggle', text: 'A single on or off button.' },
    { name: 'InputMultiSelect', text: 'Many options to filter by.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next item. Every item is a tab stop.' },
    { keys: ['Enter', 'Space'], text: 'Turns the item on or off.' }
  ],
  playground,
  summary: 'Joined toggles. Several can be on, as in filters, or just one.'
}

export default page
