import { EmptyState } from '@thoth-dev/grid-ds'
import { useEffect, useRef, useState } from 'react'
import { slugify } from './catalog'
import { Live } from './Live'
import { getDensityAttribute } from './page'
import type { Density, Theme } from './page'
import type { ReactElement } from 'react'

const COMPONENTS = '../../packages/react/src/components/'
const PAGES = 'pages/'
const BUNDLE = '../../packages/react/dist/design/components/bundle.js'
const STYLES = '../../packages/react/dist/grid.css'
const REACT = 'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js'
const REACT_DOM = 'https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js'
const DEFAULT_HEIGHT = 400
const NO_NAVIGATION = 'document.addEventListener("click",function(e){'
  + 'var a=e.target.closest&&e.target.closest("a[href]:not([download])");if(a)e.preventDefault()})'

function getAbsoluteUrl(path: string): string {
  return new URL(path, location.href).href
}

function setAttributes(element: Element, theme: Theme, density: Density): void {
  element.setAttribute('data-gds-theme', theme)

  const attribute = getDensityAttribute(density)

  if (attribute) {
    element.setAttribute('data-gds-density', attribute)
  } else {
    element.removeAttribute('data-gds-density')
  }
}

// The preview file of a component, with the page head and theme it needs to run in an iframe.
async function readPreview(entry: GalleryEntry, theme: Theme, density: Density): Promise<string> {
  const response = await fetch(`${entry.page ? PAGES : COMPONENTS}${entry.name}/preview.html`)
  const source = await response.text()
  const head = [
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<link rel="icon" href="data:,">',
    `<link rel="stylesheet" href="${getAbsoluteUrl(STYLES)}">`,
    '<style>html{background:var(--gds-bg);color:var(--gds-ink)}</style>',
    `<script>${NO_NAVIGATION}</script>`,
    `<script src="${REACT}"></script>`,
    `<script src="${REACT_DOM}"></script>`,
    `<script src="${getAbsoluteUrl(BUNDLE)}"></script>`
  ].join('')
  const attribute = getDensityAttribute(density)
  const attributes = ` data-gds-theme="${theme}"${attribute ? ` data-gds-density="${attribute}"` : ''}`

  return source
    .replace(/^\s*<!--.*?-->\s*/, '')
    .replace(/<html[^>]*>/i, `<html${attributes}>`)
    .replace(/<meta charset="utf-8">/i, (meta) => meta + head)
}

interface PreviewProps {
  density: Density
  entry: GalleryEntry
  theme: Theme
}

function Preview(props: PreviewProps): ReactElement {
  const {
    density,
    entry,
    theme
  } = props
  const ref = useRef<HTMLIFrameElement>(null)
  const [source, setSource] = useState('')
  const height = entry.height ?? DEFAULT_HEIGHT

  useEffect(() => {
    let isCurrent = true

    readPreview(entry, theme, density).then((next) => {
      if (isCurrent) {
        setSource(next)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [entry])
  useEffect(() => {
    const root = ref.current?.contentDocument?.documentElement

    if (root) {
      setAttributes(root, theme, density)
    }
  }, [theme, density])

  if (!source) {
    return <div style={{ height }} />
  }

  return (
    <iframe
      ref={ref}
      className={'preview'}
      srcDoc={source}
      style={{ height }}
      title={entry.name}
      // The theme or density may have changed while the frame loaded.
      onLoad={() => {
        const root = ref.current?.contentDocument?.documentElement

        if (root) {
          setAttributes(root, theme, density)
        }
      }}
    />
  )
}

export function getSpecimens(entry: GalleryEntry): GallerySpecimen[] {
  return window.gallery.specimens[entry.name] ?? []
}

/** The sections of a component with no full page: its preview, then one per specimen tab. */
export function Overview(props: PreviewProps): ReactElement {
  const {
    density,
    entry,
    theme
  } = props

  if (entry.react === 'missing') {
    return (
      <section id={'overview'}>
        <EmptyState>
          <EmptyState.Title>
            {'Not in React'}
          </EmptyState.Title>
          <EmptyState.Description>
            {entry.note?.react}
          </EmptyState.Description>
        </EmptyState>
      </section>
    )
  }

  return (
    <>
      <section id={'overview'}>
        <h2>
          {'Overview'}
        </h2>
        <div className={'box'}>
          <Preview
            density={density}
            entry={entry}
            theme={theme}
          />
        </div>
      </section>
      {getSpecimens(entry).map((specimen) => (
        <section
          key={specimen.label}
          id={slugify(specimen.label)}
        >
          <h2>
            {specimen.label}
          </h2>
          <Live
            className={'box panel'}
            density={density}
          >
            <specimen.render />
          </Live>
        </section>
      ))}
    </>
  )
}
