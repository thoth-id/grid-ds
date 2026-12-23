import { apiPart } from '../../src/page'
import SaveAFile from '../../../examples/download_button/save_a_file'
import saveAFileRust from '../../../examples/download_button/save_a_file.rs?raw'
import saveAFileTsx from '../../../examples/download_button/save_a_file.tsx?raw'
import WithProgress from '../../../examples/download_button/with_progress'
import withProgressRust from '../../../examples/download_button/with_progress.rs?raw'
import withProgressTsx from '../../../examples/download_button/with_progress.tsx?raw'
import FailedAndRetried from '../../../examples/download_button/failed_and_retried'
import failedAndRetriedRust from '../../../examples/download_button/failed_and_retried.rs?raw'
import failedAndRetriedTsx from '../../../examples/download_button/failed_and_retried.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { DownloadButtonProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<DownloadButtonProps>(
      'DownloadButton',
      [
        { def: "'Download'", name: 'children', text: 'The idle label.', types: ['ReactNode'] },
        {
          name: 'onDownload',
          text: 'Resolve with what to save, or nothing if you saved it. Reject to show the error.',
          types: ['() => Promise<Blob | string | void>']
        },
        { name: 'href', text: 'URL to save, without onDownload.', types: ['string'] },
        { name: 'filename', text: 'Name of the saved file.', types: ['string'] },
        { name: 'progress', text: '0 to 100 while working.', types: ['number'] },
        { name: 'sizeLabel', text: 'Shown beside the label while idle.', types: ['string'] },
        { def: "'Download failed'", name: 'errorText', text: 'Message shown after a failure.', types: ['string'] },
        { def: "'secondary'", name: 'variant', text: 'As on Button.', types: ["'primary'", "'secondary'", "'ghost'"] },
        { def: "'neutral'", name: 'tone', text: 'As on Button.', types: ["'neutral'", "'danger'"] },
        { def: "'md'", name: 'size', text: 'As on Button.', types: ["'sm'", "'md'", "'lg'"] },
        { def: 'false', name: 'disabled', text: 'Dims it and ignores clicks.', types: ['boolean'] },
        { name: 'className', text: 'Extra class on the wrapper.', types: ['string'] }
      ]
    )
  ],
  donts: [
    'Put technical details in the error message; log them.',
    'Use it for actions that save no file.'
  ],
  dos: [
    'Put the file type and size in the size label for large files.',
    'Keep the error message short.'
  ],
  examples: [
    {
      title: 'Save a file',
      code: { rust: saveAFileRust, tsx: saveAFileTsx },
      component: SaveAFile,
      text: 'Returns the content, which the button saves. The size label says what will arrive.'
    },
    {
      title: 'With progress',
      code: { rust: withProgressRust, tsx: withProgressTsx },
      component: WithProgress,
      text: 'Pass 0 to 100 while it works to draw a bar and a percentage.'
    },
    {
      title: 'Failed and retried',
      code: { rust: failedAndRetriedRust, tsx: failedAndRetriedTsx },
      component: FailedAndRetried,
      text: 'A failure shows a message and Retry. Here every other attempt fails.'
    }
  ],
  instead: [
    { name: 'Button', text: 'An action that saves no file.' },
    { name: 'IconButton', text: 'A small action with only an icon.' },
    { name: 'Progress', text: 'A long task that no button starts.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the button.' },
    { keys: ['Enter', 'Space'], text: 'Starts the download, or tries again.' }
  ],
  playground,
  summary: 'A button that saves a file and shows what happened: working, done or failed with a retry.'
}

export default page
