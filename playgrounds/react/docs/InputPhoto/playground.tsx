import { InputPhoto } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { InputPhotoProps } from '@thoth-dev/grid-ds'
import type { ReactElement } from 'react'

type PhotoValues = Required<Pick<InputPhotoProps, 'disabled' | 'locked'>> & {
  error: boolean
  photo: boolean
}

const PHOTO = new File(
  [
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'>",
    "<path fill='#b8c7d6' d='M0 0h640v480H0z'/>",
    "<circle cx='470' cy='130' r='50' fill='#e9d9a6'/>",
    "<path fill='#6f8a74' d='M0 330h640v150H0z'/>",
    "<path fill='#4d6652' d='M0 330l180-140 180 140z'/>",
    '</svg>'
  ],
  'photo.svg',
  { type: 'image/svg+xml' }
)
const ERROR = 'The photo is too dark.'

function getCode(values: PhotoValues): string {
  const props = [
    values.photo && 'defaultValue={photo}',
    values.disabled && 'disabled',
    values.error && `error="${ERROR}"`,
    'label="Profile photo"',
    values.locked && 'locked'
  ].filter((prop) => typeof prop === 'string')
  const element = formatTag('InputPhoto', props, true)

  if (!values.photo) {
    return `import { InputPhoto } from '@thoth-dev/grid-ds'

${element}`
  }

  return `import { InputPhoto } from '@thoth-dev/grid-ds'

export default function ProfilePhoto({ photo }: { photo: File }) {
  return (
${element.replace(/^/gm, '    ')}
  )
}`
}

function PhotoPreview(props: { values: PhotoValues }): ReactElement {
  const {
    disabled,
    error,
    locked,
    photo
  } = props.values

  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputPhoto
        // Removing the photo changes the value, so another start needs a new element.
        key={String(photo)}
        defaultValue={photo ? PHOTO : null}
        disabled={disabled}
        error={error ? ERROR : undefined}
        label={'Profile photo'}
        locked={locked}
      />
    </div>
  )
}

export const playground = definePlayground<PhotoValues>({
  controls: [
    { name: 'photo', type: 'switch' },
    { name: 'error', type: 'switch' },
    { name: 'locked', type: 'switch' },
    { name: 'disabled', type: 'switch' }
  ],
  initial: {
    disabled: false,
    error: false,
    locked: false,
    photo: false
  },
  isSingleTheme: true,
  preview: PhotoPreview,
  code: getCode
})
