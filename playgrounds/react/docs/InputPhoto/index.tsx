import { apiPart } from '../../src/page'
import { withFieldRows } from '../fieldRows'
import TakeAPhoto from '../../../examples/input_photo/take_a_photo'
import takeAPhotoRust from '../../../examples/input_photo/take_a_photo.rs?raw'
import takeAPhotoTsx from '../../../examples/input_photo/take_a_photo.tsx?raw'
import APhotoAlreadyTaken from '../../../examples/input_photo/a_photo_already_taken'
import aPhotoAlreadyTakenRust from '../../../examples/input_photo/a_photo_already_taken.rs?raw'
import aPhotoAlreadyTakenTsx from '../../../examples/input_photo/a_photo_already_taken.tsx?raw'
import LockedAfterReview from '../../../examples/input_photo/locked_after_review'
import lockedAfterReviewRust from '../../../examples/input_photo/locked_after_review.rs?raw'
import lockedAfterReviewTsx from '../../../examples/input_photo/locked_after_review.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { InputPhotoCamera, InputPhotoProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<InputPhotoProps>(
      'Input.Photo',
      withFieldRows([
        {
          def: "'back'",
          name: 'camera',
          text: 'Which camera to ask for, or the id of one. Desktops use the camera they have.',
          types: ["'back'", "'front'", 'string']
        },
        { def: 'null', name: 'defaultValue', text: 'First photo, when the field keeps its own state.', types: ['File | null'] },
        {
          name: 'onCamerasChange',
          text: 'Runs with the cameras after the camera is allowed.',
          types: ['(cameras: InputPhotoCamera[]) => void']
        },
        { name: 'onValueChange', text: 'Gets the confirmed photo, or null when it is removed.', types: ['(file: File | null) => void'] },
        { name: 'value', text: 'Controls the photo. A JPEG File when taken here.', types: ['File | null'] }
      ], ['autoComplete', 'placeholder', 'size']),
      'Also exported as InputPhoto. ref points to the main button and name submits the photo.'
    ),
    apiPart<InputPhotoCamera>('InputPhotoCamera', [
      { name: 'id', required: true, text: 'Pass it as camera.', types: ['string'] },
      { name: 'label', required: true, text: 'Name the browser reports.', types: ['string'] }
    ])
  ],
  donts: ['Rely on it alone: it needs HTTPS and a camera. Offer Input.File as the fallback.'],
  dos: ['Say what the photo is for in hint.', 'Check the file on the server.'],
  examples: [
    {
      title: 'Take a photo',
      code: { rust: takeAPhotoRust, tsx: takeAPhotoTsx },
      component: TakeAPhoto,
      text: 'The browser asks for the camera only after the button is pressed.'
    },
    {
      title: 'A photo already taken',
      code: { rust: aPhotoAlreadyTakenRust, tsx: aPhotoAlreadyTakenTsx },
      component: APhotoAlreadyTaken,
      text: 'With a value the photo can be retaken or removed. This one is a sample picture.'
    },
    {
      title: 'Locked after review',
      code: { rust: lockedAfterReviewRust, tsx: lockedAfterReviewTsx },
      component: LockedAfterReview,
      text: 'A locked field shows the photo and submits it, but cannot change it.'
    }
  ],
  instead: [
    { name: 'InputFile', text: 'A file or picture the person already has.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the buttons and the camera list.' },
    { keys: ['Enter', 'Space'], text: 'Presses the focused button: take, capture, use, retake or remove.' }
  ],
  playground,
  summary: 'Takes a photo with the camera of the device, inside the page.'
}

export default page
