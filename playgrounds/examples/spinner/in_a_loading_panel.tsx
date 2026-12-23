import { Card, Spinner } from '@thoth-dev/grid-ds'

export default function InALoadingPanel() {
  return (
    <div style={{ maxWidth: 360, width: '100%' }}>
      <Card>
        <Card.Content>
          <div style={{ display: 'grid', justifyItems: 'center', padding: 32 }}>
            <Spinner label="Loading the report" size="lg" />
          </div>
        </Card.Content>
      </Card>
    </div>
  )
}
