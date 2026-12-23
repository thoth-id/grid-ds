import { SegmentedControl } from '@thoth-dev/grid-ds'

const BILLING = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' },
  { disabled: true, label: 'Lifetime', value: 'lifetime' }
]

export default function DisabledOption() {
  return <SegmentedControl items={BILLING} label="Billing" />
}
