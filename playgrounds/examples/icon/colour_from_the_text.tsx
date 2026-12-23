import { Icon } from '@thoth-dev/grid-ds'

const LINE = { alignItems: 'center', display: 'flex', gap: 4 }

export default function ColourFromTheText() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      <span style={{ ...LINE, color: 'var(--gds-ink)' }}>
        <Icon name="mail" />
        Ink
      </span>
      <span style={{ ...LINE, color: 'var(--gds-ink-muted)' }}>
        <Icon name="mail" />
        Muted
      </span>
    </div>
  )
}
