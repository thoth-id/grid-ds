import { Input } from '@thoth-dev/grid-ds'

const PLANS = [
  { description: 'One project.', label: 'Free', value: 'free' },
  { description: 'Unlimited projects.', label: 'Pro', value: 'pro' },
  { description: 'Shared workspaces.', label: 'Team', value: 'team' }
]

export default function CellsWithDescriptions() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 640 }}>
      <Input.Radio defaultValue="pro" label="Plan" layout="cells" options={PLANS} />
    </div>
  )
}
