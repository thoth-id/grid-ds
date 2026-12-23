import { GridProvider } from '@thoth-dev/grid-ds'
import { useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { CATALOG, findEntry, GROUPS } from './catalog'
import { ComponentPage } from './ComponentPage'
import { Embed, holdFocusWhileUnused } from './Frame'
import { PAGES } from './pages'
import { toDensity, toTheme } from './settings'
import type { ReactElement, ReactNode } from 'react'

const params = new URLSearchParams(location.search)

// ?only=<Name>&theme=dark&density=compact renders one page alone, for screenshots. A section anchor scrolls to it.
function Alone(props: { entry: GalleryEntry }): ReactElement {
  const {
    entry
  } = props
  const theme = toTheme(params.get('theme') ?? 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-gds-theme', theme)
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <ComponentPage
      density={toDensity(params.get('density'))}
      entry={entry}
      isAlone
      query={''}
      theme={theme}
    />
  )
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')

    script.src = src
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('playground: could not load ' + src))
    document.body.appendChild(script)
  })
}

function getRoot(): ReactElement {
  const only = findEntry(params.get('only'))

  return only ? <Alone entry={only} /> : <App />
}

// GridProvider draws what Toast.show and Confirm.ask open.
function render(container: HTMLElement, content: ReactNode): void {
  createRoot(container).render((
    <GridProvider>
      {content}
    </GridProvider>
  ))
}

async function start(): Promise<void> {
  const container = document.getElementById('root')

  if (!container || !CATALOG.length) {
    return
  }

  const embed = params.get('embed')

  if (embed && PAGES[embed]) {
    holdFocusWhileUnused()
    render(container, <Embed page={PAGES[embed]} />)

    return
  }

  // One at a time: python's http.server drops connections under a burst of parallel requests.
  for (const group of GROUPS) {
    await loadScript(`specimens/${group.toLowerCase()}.js`)
  }

  render(container, getRoot())
}

start()
