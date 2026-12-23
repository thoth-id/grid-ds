import { LogView } from '@thoth-dev/grid-ds'

const ENTRIES = [
  { id: 1, text: 'Deploy started', time: '09:12:01', tone: 'info' as const },
  { id: 2, text: 'Installed 214 packages in 8.2s', time: '09:12:14' },
  { id: 3, text: 'Peer dependency react@18 is older than expected', time: '09:12:15', tone: 'warning' as const },
  { id: 4, text: 'Build finished', time: '09:13:02', tone: 'success' as const },
  { id: 5, text: 'Health check failed: GET /health returned 503', time: '09:13:20', tone: 'danger' as const }
]

export default function LevelsAndFilter() {
  return (
    <div style={{ minWidth: 0, width: '100%' }}>
      <LogView entries={ENTRIES} height={260} label="Deploy log" showFilter />
    </div>
  )
}
