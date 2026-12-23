import { InputSlider } from '@thoth-dev/grid-ds'

export default function WithoutTheNumber() {
  return (
    <div style={{ maxWidth: 420, width: '100%' }}>
      <InputSlider defaultValue={70} label="Brightness" showValue={false} />
    </div>
  )
}
