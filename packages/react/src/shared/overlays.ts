import { overlayChain } from '../../../web/src/focus'
import { findPart } from './parts'
import type { PartComponent } from './parts'
import { React } from './react'
import type { MouseEvent as ReactMouseEvent, ReactElement, ReactNode } from 'react'

export interface OverlayTriggerProps {
  /** The one element that opens the layer. Its own `onClick` still runs; `preventDefault()` keeps it from opening. */
  children: ReactElement
}

interface OverlayTriggerAttributes {
  'aria-haspopup'?: 'dialog'
  onClick?: (event: ReactMouseEvent) => void
}

/** A trigger part for one overlay. Each overlay needs its own type, because parts are matched by type. */
function createOverlayTrigger(name: string): (props: OverlayTriggerProps) => ReactElement {
  function OverlayTrigger(props: OverlayTriggerProps): ReactElement {
    return props.children
  }

  OverlayTrigger.displayName = name

  return OverlayTrigger
}

/** The trigger element of a dialog-like layer: it gets `aria-haspopup` and opens the layer on click. */
function renderOverlayTrigger(
  children: ReactNode,
  part: PartComponent<OverlayTriggerProps>,
  onOpen: () => void
): ReactElement | undefined {
  const child = findPart(children, part)?.props.children

  if (!React.isValidElement<OverlayTriggerAttributes>(child)) {
    return undefined
  }

  return React.cloneElement(child, {
    'aria-haspopup': 'dialog',
    onClick: overlayChain(child, onOpen)
  })
}

export { createOverlayTrigger, renderOverlayTrigger }
