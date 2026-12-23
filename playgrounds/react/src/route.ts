import { useEffect, useState } from 'react'
import { CATALOG, findEntry } from './catalog'

const PHONE = '(max-width: 800px)'

export interface Route {
  entry: GalleryEntry
  /** Grows on every navigation, so a page starts over even when the address is the one it had. */
  visit: number
  query: string
  /** Changes on a navigation on a phone: AppShell keeps its menu open after a link and has no prop to close it. */
  shellKey: number
}

// `#Button?size=lg` is a component and the state of its playground.
function readRoute(visit: number, shellKey: number): Route {
  const [name, query = ''] = location.hash.slice(1).split('?')
  const entry = findEntry(name)

  return {
    entry: entry ?? CATALOG[0],
    query: entry ? query : '',
    shellKey,
    visit
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => readRoute(0, 0))

  useEffect(() => {
    function onHashChange(): void {
      setRoute((current) => {
        const visit = current.visit + 1

        return readRoute(visit, matchMedia(PHONE).matches ? visit : current.shellKey)
      })
    }

    addEventListener('hashchange', onHashChange)

    return () => removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}
