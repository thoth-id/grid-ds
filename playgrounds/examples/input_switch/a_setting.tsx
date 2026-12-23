import { Input } from '@thoth-dev/grid-ds'

export default function ASetting() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Switch defaultValue label="Email notifications" />
      <Input.Switch label="Weekly summary" />
    </div>
  )
}
