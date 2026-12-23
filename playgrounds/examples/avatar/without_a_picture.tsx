import { Avatar } from '@thoth-dev/grid-ds'

export default function WithoutAPicture() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 12 }}>
      <Avatar name="Carla Dias" />
      <Avatar name="Acme" />
      <Avatar />
    </div>
  )
}
