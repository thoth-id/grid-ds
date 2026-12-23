import { Card } from '@thoth-dev/grid-ds'

export default function OnlyContent() {
  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <Card>
        <Card.Content>Your export is ready. It stays available for 7 days.</Card.Content>
      </Card>
    </div>
  )
}
