import { NotificationPrompt } from '@thoth-dev/grid-ds'

export default function OnIphoneBeforeInstall() {
  return (
    <div style={{ maxWidth: 390, width: '100%' }}>
      <NotificationPrompt state="needs-install" platform="ios" />
    </div>
  )
}
