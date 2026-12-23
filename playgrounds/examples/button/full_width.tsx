import { Button } from '@thoth-dev/grid-ds'

export default function FullWidth() {
  return (
    <div style={{ display: 'grid', gap: 8, width: 280 }}>
      <Button block variant="primary">Allow</Button>
      <Button block>Deny</Button>
    </div>
  )
}
