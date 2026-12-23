import { InputPhoto } from '@thoth-dev/grid-ds'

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

export default function LockedAfterReview() {
  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputPhoto
        defaultValue={PHOTO}
        hint="Locked after review."
        label="Inspection photo"
        locked
      />
    </div>
  )
}
