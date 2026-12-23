import { InputColor } from '@thoth-dev/grid-ds'

export default function PickAColour() {
  return (
    <div style={{ maxWidth: 300, width: '100%' }}>
      <InputColor
        defaultValue="#1f5fbf"
        hint="Used on the tags of this project."
        label="Label colour"
      />
    </div>
  )
}
