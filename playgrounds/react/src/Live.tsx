import { getDensityAttribute } from './page'
import type { Density } from './page'
import type { MouseEvent, ReactElement, ReactNode } from 'react'

export interface LiveProps {
  children?: ReactNode
  className?: string
  density: Density
}

// A link in a preview runs its own handlers but must not change the address, which starts the page over.
function holdLink(event: MouseEvent<HTMLDivElement>): void {
  const isLink = event.target instanceof Element && event.target.closest('a[href]:not([download], [target])')

  if (isLink) {
    event.preventDefault()
  }
}

/** A surface where a component runs. The density control applies here only, never to the shell. */
export function Live(props: LiveProps): ReactElement {
  const {
    children,
    className = 'stage',
    density
  } = props

  return (
    <div
      className={className}
      data-gds-density={getDensityAttribute(density)}
      onClick={holdLink}
    >
      {children}
    </div>
  )
}
