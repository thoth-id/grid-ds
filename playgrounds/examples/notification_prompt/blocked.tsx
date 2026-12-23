import { NotificationPrompt } from '@thoth-dev/grid-ds'

export default function Blocked() {
  return (
    <div style={{ maxWidth: 390, width: '100%' }}>
      <NotificationPrompt state="denied" platform="desktop" />
    </div>
  )
}
