import { warnOnce } from './dev'
import { React, h } from './react'
import type { ReactElement, ReactNode } from 'react'

export type PartComponent<P> = (props: P) => ReactElement | null

export interface PartIds {
  descriptionId: string
  titleId: string
}

export interface PartElementProps {
  children?: ReactNode
}

const PartIdsContext = React.createContext<PartIds | null>(null)

function usePartIds(): PartIds | null {
  return React.useContext(PartIdsContext)
}

function isPart<P>(child: ReactNode, type: PartComponent<P>): child is ReactElement<P> {
  return React.isValidElement(child) && child.type === type
}

/** The children as a flat list: Fragments are opened, and their children get keys that stay unique. */
function flattenChildren(children: ReactNode, prefix = ''): ReactNode[] {
  const list: ReactNode[] = []

  for (const child of React.Children.toArray(children)) {
    if (!React.isValidElement<PartElementProps>(child)) {
      list.push(child)

      continue
    }

    const key = prefix + String(child.key)

    if (child.type === React.Fragment) {
      list.push(...flattenChildren(child.props.children, key + '/'))
    } else {
      list.push(prefix ? React.cloneElement(child, { key }) : child)
    }
  }

  return list
}

/** Splits the children, Fragments opened, into the elements of one part type and the rest, in written order. */
function splitParts<P>(
  children: ReactNode,
  type: PartComponent<P>
): { parts: Array<ReactElement<P>>, rest: ReactNode[] } {
  const parts: Array<ReactElement<P>> = []
  const rest: ReactNode[] = []

  for (const child of flattenChildren(children)) {
    if (isPart(child, type)) {
      parts.push(child)
    } else {
      rest.push(child)
    }
  }

  return { parts, rest }
}

/**
 * Warns once in development about children a container drops or misplaces:
 * anything that is not one of its parts, and repeats of a part it reads only once.
 */
function warnLooseParts(
  name: string,
  children: ReactNode,
  known: Array<PartComponent<never>>,
  single: Array<PartComponent<never>> = []
): void {
  const items = flattenChildren(children)
  const isLoose = items.some((child) => {
    const isText = typeof child === 'string' && child.trim() !== ''
    const isElement = React.isValidElement(child) && !known.some((type) => type === child.type)

    return isText || typeof child === 'number' || isElement
  })

  if (isLoose) {
    const hasContent = known.some((type) => /Content$/.test(type.name))
    const hint = hasContent ? ` Wrap content in ${name}.Content.` : ''

    warnOnce(name + ':loose', `${name} only renders its parts; loose children are ignored or misplaced.${hint}`)
  }

  for (const type of single) {
    const count = items.filter((child) => React.isValidElement(child) && child.type === type).length

    if (count > 1) {
      warnOnce(name + ':duplicate', `${name} uses only the first of each part; the other copies are ignored.`)
    }
  }
}

/** Finds a part among the children, also inside the container parts listed in `through`. */
function findPart<P>(
  children: ReactNode,
  type: PartComponent<P>,
  through: Array<PartComponent<never>> = []
): ReactElement<P> | undefined {
  for (const child of React.Children.toArray(children)) {
    if (isPart(child, type)) {
      return child
    }

    if (!React.isValidElement<PartElementProps>(child)) {
      continue
    }

    const isFragment = child.type === React.Fragment
    const isContainer = through.some((container) => container === child.type)

    if (isFragment || isContainer) {
      const found = findPart(child.props.children, type, through)

      if (found) {
        return found
      }
    }
  }

  return undefined
}

/** A part the container reads from its children and renders itself, so it only passes its children through. */
function createPart(name: string): (props: PartElementProps) => ReactElement {
  function Part(props: PartElementProps): ReactElement {
    const {
      children
    } = props

    return h(React.Fragment, null, children)
  }

  Part.displayName = name

  return Part
}

function PartIdsProvider(props: { children?: ReactNode, ids: PartIds }): ReactElement {
  const {
    children,
    ids
  } = props

  return h(PartIdsContext.Provider, { value: ids }, children)
}

export { PartIdsProvider, createPart, findPart, isPart, splitParts, usePartIds, warnLooseParts }
