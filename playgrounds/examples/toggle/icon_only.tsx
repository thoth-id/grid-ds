import { Toggle } from '@thoth-dev/grid-ds'

export default function IconOnly() {
  return (
    <>
      <Toggle aria-label="Favourite" defaultPressed icon="favorite" />
      <Toggle aria-label="Notifications" icon="notifications" size="sm" />
      <Toggle aria-label="Lock" icon="lock" size="lg" />
    </>
  )
}
