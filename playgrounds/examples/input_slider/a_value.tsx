import { InputSlider } from '@thoth-dev/grid-ds'

export default function AValue() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <InputSlider defaultValue={64} label="Volume" />
    </div>
  )
}
