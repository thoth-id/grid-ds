import { Alert, Button } from '@thoth-dev/grid-ds'

export default function WithATitleAndAnAction() {
  return (
    <div style={{ width: '100%' }}>
      <Alert tone="warning">
        <Alert.Title>Your card expires soon</Alert.Title>
        <Alert.Content>Update it before 31 December to keep your plan.</Alert.Content>
        <Alert.Actions>
          <Button size="sm">Update card</Button>
        </Alert.Actions>
      </Alert>
    </div>
  )
}
