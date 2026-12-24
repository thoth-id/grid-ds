import { useEffect, useState } from 'react'
import { CATALOG, findEntry } from './catalog'

export interface Route {
  entry: GalleryEntry
  /** Grows on every navigation, so a page starts over even when the address is the one it had. */
  visit: number
  query: string
}

// `#Button?size=lg` is a component and the state of its playground.
function readRoute(visit: number): Route {
  const [name, query = ''] = location.hash.slice(1).split('?')
  const entry = findEntry(name)

  return {
    entry: entry ?? CATALOG[0],
    query: entry ? query : '',
    visit
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => readRoute(0))

  useEffect(() => {
    function onHashChange(): void {
      setRoute((current) => readRoute(current.visit + 1))
    }

    addEventListener('hashchange', onHashChange)

    return () => removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}
