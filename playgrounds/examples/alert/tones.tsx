import { Alert } from '@thoth-dev/grid-ds'

export default function Tones() {
  return (
    <div style={{ display: 'grid', gap: 12, width: '100%' }}>
      <Alert>
        <Alert.Content>Prices include taxes.</Alert.Content>
      </Alert>
      <Alert tone="info">
        <Alert.Content>Exports cover the last 12 months.</Alert.Content>
      </Alert>
      <Alert tone="success">
        <Alert.Content>Your domain is verified.</Alert.Content>
      </Alert>
      <Alert tone="warning">
        <Alert.Content>Your card expires this month.</Alert.Content>
      </Alert>
      <Alert tone="danger">
        <Alert.Content>The payment failed. Try another card.</Alert.Content>
      </Alert>
    </div>
  )
}
