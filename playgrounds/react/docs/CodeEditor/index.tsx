import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import AConfigFile from '../../../examples/code_editor/a_config_file'
import aConfigFileRust from '../../../examples/code_editor/a_config_file.rs?raw'
import aConfigFileTsx from '../../../examples/code_editor/a_config_file.tsx?raw'
import AWrongLine from '../../../examples/code_editor/a_wrong_line'
import aWrongLineRust from '../../../examples/code_editor/a_wrong_line.rs?raw'
import aWrongLineTsx from '../../../examples/code_editor/a_wrong_line.tsx?raw'
import HighlightedComments from '../../../examples/code_editor/highlighted_comments'
import highlightedCommentsRust from '../../../examples/code_editor/highlighted_comments.rs?raw'
import highlightedCommentsTsx from '../../../examples/code_editor/highlighted_comments.tsx?raw'
import ReadOnly from '../../../examples/code_editor/read_only'
import readOnlyRust from '../../../examples/code_editor/read_only.rs?raw'
import readOnlyTsx from '../../../examples/code_editor/read_only.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { CodeEditorProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<CodeEditorProps>(
      'CodeEditor',
      withFieldRows([
        { def: 'true', name: 'copy', text: 'Shows the Copy button in the head.', types: ['boolean'] },
        { name: 'defaultValue', text: 'First text, when the field keeps its own state.', types: ['string'] },
        { name: 'errorLine', text: 'Line, from 1, marked as wrong and read out with the error.', types: ['number'] },
        {
          name: 'highlight',
          text: 'Colours the text. Return the same characters, only wrapped in spans.',
          types: ['(code: string) => ReactNode']
        },
        { name: 'language', text: 'Adds the class language-<name> for the highlighter of your app.', types: ['string'] },
        { def: 'true', name: 'lineNumbers', text: 'Numbers the lines in a gutter.', types: ['boolean'] },
        { name: 'maxLength', text: 'Most characters. Also a Form rule.', types: ['number'] },
        { name: 'maxRows', text: 'The field grows up to this many lines, then scrolls.', types: ['number'] },
        { name: 'minLength', text: 'Fewest characters. Also a Form rule.', types: ['number'] },
        { def: '4', name: 'minRows', text: 'Lines shown while the text is short.', types: ['number'] },
        { name: 'onChange', text: 'The native change event of the textarea.', types: ['(event) => void'] },
        { name: 'onValueChange', text: 'Runs with the text on every change.', types: ['(value: string) => void'] },
        { def: '2', name: 'tabSize', text: 'Spaces a Tab inserts and the width of a tab character.', types: ['number'] },
        {
          def: "'md'",
          name: 'size',
          text: 'sm makes the text smaller. lg changes nothing.',
          types: ["'sm'", "'md'", "'lg'"]
        },
        { name: 'title', text: 'File name in the head. Names the field when it has no label.', types: ['string'] },
        { name: 'value', text: 'Controls the text.', types: ['string'] }
      ], ['size']),
      'ref points to the textarea. name submits the text.'
    )
  ],
  donts: ['Use it for prose; use Input.TextArea.', 'Use it to show code that nobody edits; use CodeBlock.'],
  dos: [
    'Put the file name in title.',
    'Give errorLine together with an error that says what is wrong.',
    'Say in the hint how to leave the field when the editor is the main thing on the page.'
  ],
  examples: [
    {
      title: 'A config file',
      code: { rust: aConfigFileRust, tsx: aConfigFileTsx },
      component: AConfigFile,
      text: 'Tab indents, so the hint says how to leave: Esc, then Tab.'
    },
    {
      title: 'A wrong line',
      code: { rust: aWrongLineRust, tsx: aWrongLineTsx },
      component: AWrongLine,
      text: 'The line is marked in the gutter and behind the text.'
    },
    {
      title: 'Highlighted comments',
      code: { rust: highlightedCommentsRust, tsx: highlightedCommentsTsx },
      component: HighlightedComments,
      text: 'highlight colours the text in neutral tones. The library has no highlighter.'
    },
    {
      title: 'Read only',
      code: { rust: readOnlyRust, tsx: readOnlyTsx },
      component: ReadOnly,
      text: 'A locked editor keeps focus and can be copied.'
    }
  ],
  instead: [
    { name: 'Input', text: 'Prose on several lines, with Input.TextArea.' },
    { name: 'CodeBlock', text: 'Code that is only shown.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Inserts spaces, or indents the selected lines.' },
    { keys: ['Shift+Tab'], text: 'Outdents the current or selected lines.' },
    { keys: ['Enter'], text: 'Starts a line with the indentation of the current one.' },
    { keys: ['Esc'], text: 'Then Tab or Shift+Tab leaves the field. Inside a Dialog it also closes it.' }
  ],
  playground,
  summary: 'An editable field for code and config text, with line numbers and a Copy button.'
}

export default page
