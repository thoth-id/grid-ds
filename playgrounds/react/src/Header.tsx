import { Badge } from '@thoth-dev/grid-ds'
import { CopyButton } from './Code'
import type { PageDoc } from './page'
import type { ReactElement } from 'react'

const SIDES = [
  {
    key: 'react',
    label: 'React'
  },
  {
    key: 'gpui',
    label: 'GPUI'
  }
] as const

const COMPONENTS = '../../packages/react/src/components/'
const SOURCE = 'https://github.com/thoth-id/grid-ds/tree/main/packages/react/src/components/'

async function readReadme(name: string): Promise<string> {
  const response = await fetch(`${COMPONENTS}${name}/README.md`)

  if (!response.ok) {
    throw new Error(`playground: no README for ${name}`)
  }

  return response.text()
}

export interface HeaderProps {
  entry: GalleryEntry
  page?: PageDoc
}

export function Header(props: HeaderProps): ReactElement {
  const {
    entry,
    page
  } = props
  const limits = SIDES.filter((side) => entry[side.key] !== 'full')
  // Gallery pages and components missing in React have no folder of their own.
  const hasFolder = !entry.page && entry.react !== 'missing'

  return (
    <header className={'header'}>
      <div className={'title-row'}>
        <h1 className={'gds-h1'}>
          {entry.name}
        </h1>
        {hasFolder && (
          <div className={'page-actions'}>
            <CopyButton
              key={entry.name}
              label={'Copy page'}
              text={() => readReadme(entry.name)}
              variant={'secondary'}
            />
            <a
              className={'gds-link'}
              href={SOURCE + entry.name}
            >
              {'Source'}
            </a>
          </div>
        )}
      </div>
      {limits.map((side) => (
        <div
          key={side.key}
          className={'meta'}
        >
          <Badge tone={entry[side.key] === 'partial' ? 'warning' : 'neutral'}>
            {`${side.label}: ${entry[side.key]}`}
          </Badge>
          <span className={'muted'}>
            {entry.note?.[side.key]}
          </span>
        </div>
      ))}
      {page && (
        <>
          <p className={'lead'}>
            {page.summary}
          </p>
          <nav
            aria-label={'Consider instead'}
            className={'instead'}
          >
            <span>
              {'Consider instead'}
            </span>
            <ul>
              {page.instead.map((other) => (
                <li key={other.name}>
                  <a
                    className={'gds-link'}
                    href={'#' + other.name}
                  >
                    {other.name}
                  </a>
                  {' '}
                  {other.text}
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  )
}
