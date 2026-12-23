import { Input } from '@thoth-dev/grid-ds'

export default function LocaleAndWeekStart() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Date defaultValue="2026-12-18" label="Start date" locale="pt-BR" weekStart={1} />
    </div>
  )
}
