import { Breadcrumb } from '@thoth-dev/grid-ds'

const ITEMS = [
  { href: '#Breadcrumb', icon: 'home', label: 'Home' },
  { icon: 'account_balance_wallet', label: 'Accounts' }
]

export default function WithIcons() {
  return <Breadcrumb items={ITEMS} label="Location" />
}
