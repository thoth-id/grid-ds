import { Input } from '@thoth-dev/grid-ds'

const ACCOUNTS = [
  {
    description: 'Ana Souza, ends in 4821',
    group: 'Banks',
    icon: 'account_balance_wallet',
    label: 'Itaú checking',
    value: 'itau'
  },
  {
    description: 'Ana Souza, ends in 0137',
    group: 'Banks',
    icon: 'account_balance_wallet',
    label: 'Nubank savings',
    value: 'nubank'
  },
  { group: 'Other', icon: 'paid', label: 'Cash drawer', value: 'cash' }
]

export default function GroupsAndIcons() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.MultiSelect defaultValue={['itau']} label="Accounts" options={ACCOUNTS} placeholder="Add accounts" />
    </div>
  )
}
