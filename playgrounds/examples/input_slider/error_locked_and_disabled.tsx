import { InputSlider } from '@thoth-dev/grid-ds'

export default function ErrorLockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 20, maxWidth: 420, width: '100%' }}>
      <InputSlider
        defaultValue={20}
        error="Keep it at 30 or more."
        label="Opacity"
      />
      <InputSlider
        defaultValue={40}
        hint="Set by your plan."
        label="Quota"
        locked
      />
      <InputSlider defaultValue={70} disabled label="Contrast" />
    </div>
  )
}
