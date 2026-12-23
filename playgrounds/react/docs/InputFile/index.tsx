import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import DropZone from '../../../examples/input_file/drop_zone'
import dropZoneRust from '../../../examples/input_file/drop_zone.rs?raw'
import dropZoneTsx from '../../../examples/input_file/drop_zone.tsx?raw'
import AButton from '../../../examples/input_file/a_button'
import aButtonRust from '../../../examples/input_file/a_button.rs?raw'
import aButtonTsx from '../../../examples/input_file/a_button.tsx?raw'
import SeveralFilesWithLimits from '../../../examples/input_file/several_files_with_limits'
import severalFilesWithLimitsRust from '../../../examples/input_file/several_files_with_limits.rs?raw'
import severalFilesWithLimitsTsx from '../../../examples/input_file/several_files_with_limits.tsx?raw'
import UploadProgress from '../../../examples/input_file/upload_progress'
import uploadProgressRust from '../../../examples/input_file/upload_progress.rs?raw'
import uploadProgressTsx from '../../../examples/input_file/upload_progress.tsx?raw'
import ErrorLockedAndDisabled from '../../../examples/input_file/error_locked_and_disabled'
import errorLockedAndDisabledRust from '../../../examples/input_file/error_locked_and_disabled.rs?raw'
import errorLockedAndDisabledTsx from '../../../examples/input_file/error_locked_and_disabled.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { FileProgress, InputFileProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputFileProps>(
      'Input.File',
      withFieldRows([
        { name: 'accept', text: 'Extensions, MIME types or * for any file. Filters the dialog and dropped files. Check again on the server.', types: ['string[]', "'*'"] },
        { name: 'defaultValue', text: 'First files. A list with multiple.', types: ['File | null', 'File[]'] },
        { def: "'dropzone'", name: 'layout', text: 'A drop zone, or a compact button with the file name.', types: ["'dropzone'", "'button'"] },
        { name: 'maxFiles', text: 'Most files with multiple.', types: ['number'] },
        { name: 'maxSize', text: 'Largest file, in bytes.', types: ['number'] },
        { def: 'false', name: 'multiple', text: 'Holds several files.', types: ['boolean'] },
        { name: 'onValueChange', text: 'Runs with the File or null, or the File[] with multiple.', types: ['(value) => void'] },
        { name: 'progress', text: 'State of each upload, keyed by file name.', types: ['Record<string, FileProgress>'] },
        {
          def: "'md'",
          name: 'size',
          text: 'Height and padding of the button and the file rows; sm also shrinks the text. GPUI has no size.',
          types: ["'sm'", "'md'", "'lg'"]
        },
        { name: 'value', text: 'Controls the files.', types: ['File | null', 'File[]'] }
      ], ['autoComplete', 'placeholder', 'size']),
      'Also exported as InputFile. ref points to the browse button. name is set on a hidden file input.'
    ),
    apiPart<FileProgress>(
      'FileProgress',
      [
        { name: 'message', text: 'Replaces the Uploaded or Failed text.', types: ['string'] },
        { name: 'status', text: 'Where the upload is.', types: ["'uploading'", "'done'", "'error'"] },
        { name: 'value', text: 'From 0 to 100. Left out, the bar has no length.', types: ['number'] }
      ],
      'A value of progress.'
    )
  ],
  donts: ['Use it to upload on its own; start the upload when the value changes.'],
  dos: ['Say the limits in the hint before people pick a file.'],
  examples: [
    {
      title: 'Drop zone',
      code: { rust: dropZoneRust, tsx: dropZoneTsx },
      component: DropZone,
      text: 'The default: drop a file or browse for it.'
    },
    {
      title: 'A button',
      code: { rust: aButtonRust, tsx: aButtonTsx },
      component: AButton,
      text: 'A compact button with the chosen file beside it.'
    },
    {
      title: 'Several files with limits',
      code: { rust: severalFilesWithLimitsRust, tsx: severalFilesWithLimitsTsx },
      component: SeveralFilesWithLimits,
      text: 'Files that break a limit are named and not added.'
    },
    {
      title: 'Upload progress',
      code: { rust: uploadProgressRust, tsx: uploadProgressTsx },
      component: UploadProgress,
      text: 'The app uploads and reports the state of each file.'
    },
    {
      title: 'Error, locked and disabled',
      code: { rust: errorLockedAndDisabledRust, tsx: errorLockedAndDisabledTsx },
      component: ErrorLockedAndDisabled,
      text: 'A locked field keeps its files and focus.'
    }
  ],
  instead: [
    { name: 'InputPhoto', text: 'A photo taken with the camera.' },
    { name: 'DownloadButton', text: 'To save a file.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to browse and to each remove button.' },
    { keys: ['Enter', 'Space'], text: 'Opens the file dialog, or removes a file.' }
  ],
  mouse: [
    { gesture: ['Drop'], target: 'files', text: 'Adds the files dropped on the area.' }
  ],
  playground,
  summary: 'A field to pick or drop one or several files, with limits and upload progress.'
}

export default page
