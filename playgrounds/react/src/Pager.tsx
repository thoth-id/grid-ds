import { CATALOG } from './catalog'
import type { ReactElement } from 'react'

export function Pager(props: { name: string }): ReactElement {
  const {
    name
  } = props
  const index = CATALOG.findIndex((entry) => entry.name === name)
  const previous = CATALOG[index - 1]
  const next = CATALOG[index + 1]

  return (
    <nav
      aria-label={'Previous and next component'}
      className={'pager'}
    >
      {previous ? (
        <a href={'#' + previous.name}>
          <span>
            {'Previous'}
          </span>
          {previous.name}
        </a>
      ) : <div />}
      {next && (
        <a href={'#' + next.name}>
          <span>
            {'Next'}
          </span>
          {next.name}
        </a>
      )}
    </nav>
  )
}
