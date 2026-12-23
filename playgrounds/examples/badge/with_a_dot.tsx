import { Badge } from '@thoth-dev/grid-ds'

export default function WithADot() {
  return (
    <>
      <Badge dot tone="success">Online</Badge>
      <Badge dot tone="warning">Degraded</Badge>
      <Badge dot tone="danger">Offline</Badge>
    </>
  )
}
