import { SegmentedControl } from '@thoth-dev/grid-ds'

const PERIODS = [
  { label: '7 days', value: '7' },
  { label: '30 days', value: '30' },
  { label: '90 days', value: '90' },
  { label: 'All', value: 'all' }
]

export default function FilterByPeriod() {
  return <SegmentedControl defaultValue="30" items={PERIODS} label="Period" />
}
