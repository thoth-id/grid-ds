import { Tree } from '@thoth-dev/grid-ds'
import type { TreeNode } from '@thoth-dev/grid-ds'

const ITEMS: TreeNode[] = [
  {
    children: [
      { icon: 'description', id: 'shared/report', label: 'Report' },
      { icon: 'image', id: 'shared/photo', label: 'Photo' },
      { disabled: true, icon: 'lock', id: 'shared/payroll', label: 'Payroll (locked)' }
    ],
    icon: 'group',
    id: 'shared',
    label: 'Shared'
  },
  { children: [], id: 'empty', label: 'Empty folder' }
]

export default function IconsAndDisabledNodes() {
  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: 320, width: '100%' }}>
      <Tree defaultExpanded={['shared']} defaultSelected="shared/report" items={ITEMS} label="Documents" />
    </div>
  )
}
