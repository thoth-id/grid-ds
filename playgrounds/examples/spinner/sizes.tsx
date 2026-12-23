import { Spinner } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" />
    </div>
  )
}
