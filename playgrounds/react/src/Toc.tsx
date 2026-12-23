import { useEffect, useState } from 'react'
import type { MouseEvent, ReactElement } from 'react'

export interface TocEntry {
  id: string
  isSub?: boolean
  label: string
}

export function Toc(props: { entries: TocEntry[] }): ReactElement {
  const {
    entries
  } = props
  const [active, setActive] = useState(entries[0].id)

  useEffect(() => {
    const scroller = document.querySelector('.gds-shell-content')

    if (!scroller) {
      return
    }

    function update(): void {
      if (!scroller) {
        return
      }

      const top = scroller.getBoundingClientRect().top + 96
      const bottom = scroller.scrollTop + scroller.clientHeight
      const isAtEnd = scroller.scrollTop > 0 && bottom >= scroller.scrollHeight - 2
      const passed = entries.filter((entry) => {
        const section = document.getElementById(entry.id)

        return section !== null && section.getBoundingClientRect().top <= top
      })
      const current = isAtEnd ? entries[entries.length - 1] : passed[passed.length - 1] ?? entries[0]

      setActive(current.id)
    }

    update()
    scroller.addEventListener('scroll', update, { passive: true })

    return () => scroller.removeEventListener('scroll', update)
  }, [entries])

  // The hash of the page is its route, so a section link only scrolls.
  function onClick(event: MouseEvent, id: string): void {
    event.preventDefault()
    document.getElementById(id)?.scrollIntoView()
  }

  return (
    <nav
      aria-label={'On this page'}
      className={'toc'}
    >
      <strong>
        {'On this page'}
      </strong>
      {entries.map((entry) => (
        <a
          key={entry.id}
          aria-current={entry.id === active ? 'location' : undefined}
          className={entry.isSub ? 'sub' : undefined}
          href={'#' + entry.id}
          onClick={(event) => onClick(event, entry.id)}
        >
          {entry.label}
        </a>
      ))}
    </nav>
  )
}
