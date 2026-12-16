# Input.Photo

Group: Forms

Import: `import { InputPhoto } from '@thoth-dev/grid-ds';`

Takes a photo with the device camera inside the page: no file dialog, no `capture` attribute. Also exported as `InputPhoto`. Works on phones and desktops.

- `value`/`defaultValue` hold a `File` (JPEG named `photo-<timestamp>.jpg`) or `null`. `onValueChange(file)` runs when the person confirms a photo, and with `null` when they remove it.
- Flow: a button starts the camera (the browser asks permission only after that click), a live preview shows in the page, "Capture" freezes a frame, then "Use photo" confirms or "Retake" goes back to the preview. With a value the photo is shown with "Retake" and "Remove".
- `camera` is `'back'` (default), `'front'` or a camera `id`. `back` and `front` ask for the rear or the selfie camera and fall back to the only camera on a desktop.
- `onCamerasChange(cameras)` gets `{ id, label }[]` after the camera is allowed (browsers hide names before). With more than one camera the component shows a select to switch; use the list with your own picker and pass its `id` as `camera`.
- Messages (through `GridProvider` texts) for blocked permission, a camera used by another app, no camera and a page that is not on HTTPS. The camera needs a secure context.
- The camera stops on confirm, cancel, when the component unmounts and when it becomes `locked` or `disabled`.
- `ref` goes to the main button. `name` is set on a hidden file input that follows the value, so a plain HTML form submits the photo.
- `locked` shows the photo, keeps the main button focusable (`aria-disabled`) and ignores starting the camera, retaking and removing; the file is still submitted. `disabled` is not submitted.

Do: say what the photo is for in `hint`; validate the file on the server.
Don't: rely on it alone: it needs HTTPS and a camera, so offer `Input.File` with `accept={['image/*']}` as the fallback.
