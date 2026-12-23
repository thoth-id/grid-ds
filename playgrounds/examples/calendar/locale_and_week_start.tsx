import { Calendar } from '@thoth-dev/grid-ds'

export default function LocaleAndWeekStart() {
  return <Calendar locale="pt-BR" weekStart={1} defaultValue="2026-12-18" />
}
