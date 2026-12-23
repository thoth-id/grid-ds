import { Alert } from '@thoth-dev/grid-ds'

export default function WarningOnPageLoad() {
  return (
    <div style={{ width: '100%' }}>
      <Alert role="status" tone="warning">
        <Alert.Title>Read-only mode</Alert.Title>
        <Alert.Content>Maintenance ends at 18:00.</Alert.Content>
      </Alert>
    </div>
  )
}
