import { useMemo } from 'react'
import { slugify } from './catalog'
import { FullPage, getPageEntries } from './FullPage'
import { Header } from './Header'
import { getSpecimens, Overview } from './Overview'
import type { Density, Theme } from './page'
import { Pager } from './Pager'
import { PAGES } from './pages'
import { Toc } from './Toc'
import type { ReactElement, ReactNode } from 'react'

export interface ComponentPageProps {
  density: Density
  /** Shown under the header when the top bar has no room for it. */
  densityControl?: ReactNode
  entry: GalleryEntry
  /** Without the list of sections and the links to other components, for `?only=`. */
  isAlone?: boolean
  query: string
  theme: Theme
}

export function ComponentPage(props: ComponentPageProps): ReactElement {
  const {
    density,
    densityControl,
    entry,
    isAlone,
    query,
    theme
  } = props
  const page = PAGES[entry.name]
  const entries = useMemo(() => {
    if (page) {
      return getPageEntries(entry.name, page)
    }

    return [
      { id: 'overview', label: 'Overview' },
      ...getSpecimens(entry).map((specimen) => ({ id: slugify(specimen.label), label: specimen.label }))
    ]
  }, [entry, page])

  return (
    <div className={isAlone ? 'page page--alone' : 'page'}>
      <article>
        <Header
          entry={entry}
          page={page}
        />
        {densityControl && (
          <div className={'density-row'}>
            {densityControl}
          </div>
        )}
        {page ? (
          <FullPage
            density={density}
            name={entry.name}
            page={page}
            query={query}
            theme={theme}
          />
        ) : (
          <Overview
            density={density}
            entry={entry}
            theme={theme}
          />
        )}
        {!isAlone && <Pager name={entry.name} />}
      </article>
      {!isAlone && <Toc entries={entries} />}
    </div>
  )
}
