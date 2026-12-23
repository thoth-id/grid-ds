import { AppShell, IconButton, TabBar } from '@thoth-dev/grid-ds'
import { definePlayground } from '../../src/Playground'
import { formatTag } from '../../src/snippet'
import type { ReactElement } from 'react'

type AppShellValues = {
  actions: boolean
  aside: boolean
  breadcrumb: boolean
  phone: boolean
  tabBar: boolean
}

const ITEMS = [
  { active: true, icon: 'home', label: 'Dashboard' },
  { icon: 'inbox', label: 'Orders' }
]

const TABS = [
  { icon: 'home', label: 'Dashboard', value: 'dashboard' },
  { icon: 'inbox', label: 'Orders', value: 'orders' }
]

function getCode(values: AppShellValues): string {
  const hasTabBar = values.phone && values.tabBar
  const names = ['AppShell', values.actions && 'IconButton', hasTabBar && 'TabBar'].filter(Boolean)
  const tabs = hasTabBar
    ? `
const TABS = [
  { icon: 'home', label: 'Dashboard', value: 'dashboard' },
  { icon: 'inbox', label: 'Orders', value: 'orders' }
]
`
    : ''
  const crumbs = values.breadcrumb && !values.phone ? "\nconst PATH = [{ label: 'Acme' }, { label: 'Dashboard' }]\n" : ''
  const props = [
    values.breadcrumb && !values.phone && 'breadcrumb={PATH}',
    values.phone && 'breakpoint={100000}',
    'height={320}',
    'sections={[{ items: ITEMS }]}'
  ].filter((prop) => typeof prop === 'string')
  const parts = [
    values.actions && [
      '  <AppShell.Actions>',
      '    <IconButton aria-label="New order" icon="plus" variant="primary" />',
      '  </AppShell.Actions>'
    ].join('\n'),
    '  <AppShell.Content>Dashboard</AppShell.Content>',
    values.aside && '  <AppShell.Aside label="Activity">Activity</AppShell.Aside>',
    hasTabBar && '  <AppShell.TabBar>\n    <TabBar items={TABS} />\n  </AppShell.TabBar>'
  ].filter((part) => typeof part === 'string')

  return `import { ${names.join(', ')} } from '@thoth-dev/grid-ds'

const ITEMS = [
  { active: true, icon: 'home', label: 'Dashboard' },
  { icon: 'inbox', label: 'Orders' }
]
${tabs}${crumbs}
${formatTag('AppShell', props)}
${parts.join('\n')}
</AppShell>`
}

function AppShellPreview(props: { values: AppShellValues }): ReactElement {
  const {
    actions,
    aside,
    breadcrumb,
    phone,
    tabBar
  } = props.values

  return (
    <div style={{ border: '1px solid var(--gds-line)', maxWidth: phone ? 390 : undefined, width: '100%' }}>
      <AppShell
        breadcrumb={breadcrumb ? [{ label: 'Acme' }, { label: 'Dashboard' }] : undefined}
        breakpoint={phone ? 100000 : undefined}
        height={320}
        sections={[{ items: ITEMS }]}
      >
        {actions && (
          <AppShell.Actions>
            <IconButton
              aria-label={'New order'}
              icon={'plus'}
              variant={'primary'}
            />
          </AppShell.Actions>
        )}
        <AppShell.Content>
          <div style={{ padding: 16 }}>
            {'Dashboard'}
          </div>
        </AppShell.Content>
        {aside && (
          <AppShell.Aside label={'Activity'}>
            <div style={{ padding: 16 }}>
              {'Activity'}
            </div>
          </AppShell.Aside>
        )}
        {phone && tabBar && (
          <AppShell.TabBar>
            <TabBar items={TABS} />
          </AppShell.TabBar>
        )}
      </AppShell>
    </div>
  )
}

export const playground = definePlayground<AppShellValues>({
  controls: [
    { name: 'phone', type: 'switch' },
    { isDisabled: (values) => !values.phone, name: 'tabBar', type: 'switch' },
    { isDisabled: (values) => values.phone, name: 'breadcrumb', type: 'switch' },
    { name: 'actions', type: 'switch' },
    { name: 'aside', type: 'switch' }
  ],
  initial: {
    actions: true,
    aside: false,
    breadcrumb: true,
    phone: false,
    tabBar: true
  },
  isSingleTheme: true,
  preview: AppShellPreview,
  code: getCode
})
