import { Avatar } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 12 }}>
      <Avatar name="Ana Souza" size="sm" />
      <Avatar name="Ana Souza" />
      <Avatar name="Ana Souza" size="lg" />
    </div>
  )
}
