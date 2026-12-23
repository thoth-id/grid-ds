import { Badge } from '@thoth-dev/grid-ds'

export default function Tones() {
  return (
    <>
      <Badge>Draft</Badge>
      <Badge tone="info">New</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Pending</Badge>
      <Badge tone="danger">Overdue</Badge>
    </>
  )
}
