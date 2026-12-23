import { AppShell, SegmentedControl } from '@thoth-dev/grid-ds'
import { useEffect, useLayoutEffect, useState } from 'react'
import { ComponentPage } from './ComponentPage'
import { useMatches } from './hooks'
import { getSections, Search } from './Nav'
import { useRoute } from './route'
import { DENSITIES, THEMES, toDensity, toTheme } from './settings'
import type { ReactElement } from 'react'

export function App(): ReactElement {
  const {
    entry,
    query,
    shellKey,
    visit
  } = useRoute()
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() => new Set([entry.group]))
  const [theme, setTheme] = useState(() => toTheme(new URLSearchParams(location.search).get('theme')))
  const [density, setDensity] = useState(() => toDensity(new URLSearchParams(location.search).get('density')))
  const isNarrow = useMatches('(max-width: 760px)')
  const densityControl = (
    <SegmentedControl
      items={DENSITIES}
      label={'Density of the examples'}
      value={density}
      onValueChange={(value) => setDensity(toDensity(value))}
    />
  )

  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-gds-theme', theme)
  }, [theme])
  useEffect(() => {
    document.title = `${entry.name} - Grid`
    setOpenGroups((open) => new Set([...open, entry.group]))

    const scroller = document.querySelector('.gds-shell-content')

    if (scroller) {
      scroller.scrollTop = 0
    }
  }, [entry, visit])

  function onToggleGroup(group: string): void {
    setOpenGroups((open) => {
      const next = new Set(open)

      if (!next.delete(group)) {
        next.add(group)
      }

      return next
    })
  }

  return (
    <AppShell
      key={shellKey}
      breadcrumb={[{ label: 'Components' }, { label: entry.group }, { label: entry.name }]}
      label={'Components'}
      sections={getSections(entry.name, openGroups, onToggleGroup)}
    >
      <AppShell.Header>
        <strong>
          {'Grid'}
        </strong>
      </AppShell.Header>
      <AppShell.Search>
        <Search />
      </AppShell.Search>
      <AppShell.Actions>
        {!isNarrow && densityControl}
        <SegmentedControl
          items={THEMES}
          label={'Theme'}
          value={theme}
          onValueChange={(value) => setTheme(toTheme(value))}
        />
      </AppShell.Actions>
      <AppShell.Content>
        <ComponentPage
          key={visit}
          density={density}
          densityControl={isNarrow ? densityControl : undefined}
          entry={entry}
          query={query}
          theme={theme}
        />
      </AppShell.Content>
    </AppShell>
  )
}
