import { React, h } from './react'
import type { AnchorHTMLAttributes, ComponentType, MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

/** What Grid passes to a link: render an `<a>` with `href` and every other prop on it. */
export interface GridLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
}

export type GridLinkComponent = ComponentType<GridLinkProps>

const LinkCtx = React.createContext<GridLinkComponent | null>(null)

/** A click the browser handles itself, such as Cmd or Ctrl to open a new tab. */
function isModifiedClick(event: ReactMouseEvent): boolean {
  const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey

  return hasModifier || event.button !== 0
}

/** An `<a>`, or the client router's link when the app set one. */
function renderLink(link: GridLinkComponent | null, props: GridLinkProps, ...content: ReactNode[]): ReactElement {
  if (link) {
    return h(link, props, ...content)
  }

  return h('a', props, ...content)
}

export { LinkCtx, isModifiedClick, renderLink }
