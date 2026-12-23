import { InputPhoto } from '@thoth-dev/grid-ds'

export default function TakeAPhoto() {
  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputPhoto hint="Your face, in good light." label="Profile photo" />
    </div>
  )
}
