import { Banner, Button } from '@thoth-dev/grid-ds'

export default function WithATitleAndAnAction() {
  return (
    <div style={{ width: '100%' }}>
      <Banner tone="warning">
        <Banner.Title>Read-only mode.</Banner.Title>
        <Banner.Content>You cannot change orders.</Banner.Content>
        <Banner.Actions>
          <Button size="sm">Request access</Button>
        </Banner.Actions>
      </Banner>
    </div>
  )
}
