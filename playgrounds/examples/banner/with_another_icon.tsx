import { Banner } from '@thoth-dev/grid-ds'

export default function WithAnotherIcon() {
  return (
    <div style={{ width: '100%' }}>
      <Banner icon="schedule">
        <Banner.Content>Your trial ends in 3 days.</Banner.Content>
      </Banner>
    </div>
  )
}
