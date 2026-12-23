import { NotificationPrompt } from '@thoth-dev/grid-ds'

export default function OnAndUnavailable() {
  return (
    <div style={{ display: 'grid', gap: 16, maxWidth: 390, width: '100%' }}>
      <NotificationPrompt state="granted" />
      <NotificationPrompt state="unsupported" />
    </div>
  )
}
