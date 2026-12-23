import { Transport } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}
    >
      <Transport controls={['loop']} label="Small player" size="sm" />
      <Transport controls={['loop']} label="Medium player" />
      <Transport controls={['loop']} label="Large player" size="lg" />
    </div>
  )
}
