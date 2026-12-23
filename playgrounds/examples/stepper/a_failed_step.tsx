import { Stepper } from '@thoth-dev/grid-ds'

const STEPS = [
  { description: 'customers.csv, 1,204 rows', label: 'Upload file' },
  { description: '2 columns not matched', error: true, label: 'Map columns' },
  { label: 'Import' }
]

export default function AFailedStep() {
  return (
    <div style={{ maxWidth: 640, width: '100%' }}>
      <Stepper current={1} label="Import" steps={STEPS} />
    </div>
  )
}
