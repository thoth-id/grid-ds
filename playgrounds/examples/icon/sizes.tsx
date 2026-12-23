import { Icon } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Icon name="star" />
      <Icon name="star" size={20} />
      <Icon name="star" size={24} />
      <Icon name="star" size={40} />
    </div>
  )
}
