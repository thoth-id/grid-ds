import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import PickAColour from '../../../examples/input_color/pick_a_colour'
import pickAColourRust from '../../../examples/input_color/pick_a_colour.rs?raw'
import pickAColourTsx from '../../../examples/input_color/pick_a_colour.tsx?raw'
import YourOwnSwatches from '../../../examples/input_color/your_own_swatches'
import yourOwnSwatchesRust from '../../../examples/input_color/your_own_swatches.rs?raw'
import yourOwnSwatchesTsx from '../../../examples/input_color/your_own_swatches.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_color/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_color/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_color/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputColorProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputColorProps>(
      'Input.Color',
      withFieldRows([
        { def: 'false', name: 'defaultOpen', text: 'Starts the popover open.', types: ['boolean'] },
        { def: "'#111111'", name: 'defaultValue', text: 'First colour, when the field keeps its own state.', types: ['string'] },
        { name: 'onClose', text: 'Runs when the user asks to close the popover.', types: ['() => void'] },
        { name: 'onOpen', text: 'Runs when the user asks to open the popover.', types: ['() => void'] },
        { name: 'onValueChange', text: 'Gets the lower case hex while dragging, typing or picking a swatch.', types: ['(hex: string) => void'] },
        { name: 'open', text: 'Controls the popover, with onOpen and onClose.', types: ['boolean'] },
        { name: 'prefix', text: 'Text or a node joined before the field.', types: ['ReactNode'] },
        { name: 'presets', text: 'Swatches in the popover, as #rrggbb. Eight fit one row.', types: ['string[]'] },
        { name: 'suffix', text: 'Text or a node joined after the field.', types: ['ReactNode'] },
        { name: 'value', text: 'Controls the colour, as #rrggbb.', types: ['string'] }
      ], ['autoComplete', 'placeholder']),
      'Also exported as InputColor. ref points to the field button and name submits the hex.'
    )
  ],
  donts: ['Let people recolour the interface itself; Grid stays neutral.'],
  dos: ['Use it for colours of user content, such as labels, tags and charts.', 'Name it with label or aria-label.'],
  examples: [
    {
      title: 'Pick a colour',
      code: { rust: pickAColourRust, tsx: pickAColourTsx },
      component: PickAColour,
      text: 'The popover has a colour area, a hue bar, swatches and a hex field.'
    },
    {
      title: 'Your own swatches',
      code: { rust: yourOwnSwatchesRust, tsx: yourOwnSwatchesTsx },
      component: YourOwnSwatches,
      text: 'presets replaces the swatches, and the value is yours to keep.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked field keeps focus and is submitted, but does not open.'
    }
  ],
  instead: [
    { name: 'InputSelect', text: 'A few named colours.' },
    { name: 'InputRadio', text: 'A short list of choices that are all visible.' }
  ],
  keyboard: [
    { keys: ['Enter', 'Space', 'Down'], text: 'Opens the popover from the field.' },
    { keys: ['Left', 'Right'], text: 'Changes the saturation in the area, or the hue on the bar.' },
    { keys: ['Up', 'Down'], text: 'Changes the brightness in the area, or the hue on the bar.' },
    { keys: ['Shift+Left', 'Shift+Right', 'Shift+Up', 'Shift+Down'], text: 'Moves ten steps at a time.' },
    { keys: ['Tab'], text: 'Moves between the area, the hue bar, the swatches and the hex field.' },
    { keys: ['Enter', 'Space'], text: 'Picks the focused swatch.' },
    { keys: ['Esc'], text: 'Closes the popover.' }
  ],
  mouse: [
    { gesture: ['Click', 'Drag'], text: 'Picks the colour in the area, or the hue on the bar.' }
  ],
  playground,
  summary: 'A colour field with a saturation and brightness area, a hue bar, swatches and a hex input.'
}

export default page
