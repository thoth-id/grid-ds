import { apiPart } from '../../src/page'
import ACommand from '../../../examples/code_block/a_command'
import aCommandRust from '../../../examples/code_block/a_command.rs?raw'
import aCommandTsx from '../../../examples/code_block/a_command.tsx?raw'
import AFileWithLineNumbers from '../../../examples/code_block/a_file_with_line_numbers'
import aFileWithLineNumbersRust from '../../../examples/code_block/a_file_with_line_numbers.rs?raw'
import aFileWithLineNumbersTsx from '../../../examples/code_block/a_file_with_line_numbers.tsx?raw'
import AHeightLimit from '../../../examples/code_block/a_height_limit'
import aHeightLimitRust from '../../../examples/code_block/a_height_limit.rs?raw'
import aHeightLimitTsx from '../../../examples/code_block/a_height_limit.tsx?raw'
import WrappedLongLines from '../../../examples/code_block/wrapped_long_lines'
import wrappedLongLinesRust from '../../../examples/code_block/wrapped_long_lines.rs?raw'
import wrappedLongLinesTsx from '../../../examples/code_block/wrapped_long_lines.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { CodeBlockProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CodeBlockProps>('CodeBlock', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'code', required: true, text: 'The text.', types: ['string'] },
      { def: "true", name: 'copy', text: 'Shows the Copy button.', types: ['boolean'] },
      { name: 'language', text: 'Adds a language- class. There is no colouring.', types: ['string'] },
      { def: "false", name: 'lineNumbers', text: 'Numbers the lines.', types: ['boolean'] },
      { name: 'maxHeight', text: 'Height past which the code scrolls. A number is in px.', types: ['number', 'string'] },
      { name: 'title', text: 'The file name. It also names the code for screen readers.', types: ['string'] },
      { def: "false", name: 'wrap', text: 'Wraps long lines instead of scrolling sideways.', types: ['boolean'] }
    ])
  ],
  donts: ['Use it to edit code. Use CodeEditor.'],
  dos: ['Use the gds-code class for code inside a sentence.'],
  examples: [
    {
      title: 'A command',
      code: { rust: aCommandRust, tsx: aCommandTsx },
      component: ACommand,
      text: 'Without a title the head holds only the Copy button.'
    },
    {
      title: 'A file with line numbers',
      code: { rust: aFileWithLineNumbersRust, tsx: aFileWithLineNumbersTsx },
      component: AFileWithLineNumbers,
      text: 'Line numbers are not copied.'
    },
    {
      title: 'Wrapped long lines',
      code: { rust: wrappedLongLinesRust, tsx: wrappedLongLinesTsx },
      component: WrappedLongLines,
      text: 'wrap breaks long lines, and a wrapped line keeps one number.'
    },
    {
      title: 'A height limit',
      code: { rust: aHeightLimitRust, tsx: aHeightLimitTsx },
      component: AHeightLimit,
      text: 'Past the height, the code scrolls.'
    }
  ],
  instead: [
    { name: 'CodeEditor', text: 'The user edits the code.' },
    { name: 'LogView', text: 'A streaming log.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the Copy button and to the code.' },
    { keys: ['Enter', 'Space'], text: 'On the button, copies the code.' },
    { keys: ['Arrow keys'], text: 'Scroll the focused code.' },
    { keys: ['PageUp', 'PageDown'], text: 'Scroll the focused code by a screen.' },
    { keys: ['Home', 'End'], text: 'Scroll to the start or the end.' }
  ],
  playground,
  summary: 'Code to read, with an optional file name, line numbers and a copy button. It has no syntax colouring.'
}

export default page
