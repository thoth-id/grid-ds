import { moveBetween, roveBetween } from '../../../../web/src/keyboard'
import { cx } from '../../../../web/src/utils'
import { h, useEffect, useRef } from '../../shared/react'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  KeyboardEvent as ReactKeyboardEvent,
  ReactElement,
  ReactNode
} from 'react'

export type GroupLayout =
  | 'grid'
  | 'horizontal'
  | 'vertical'

export interface GroupProps {
  children?: ReactNode
  className?: string
  label?: string
  /** `horizontal` and `vertical` join controls in one row or column. `grid` puts cells in as many equal columns as fit. Defaults to `horizontal`. */
  layout?: GroupLayout
  /** Narrowest column of `layout="grid"` in px, before the cells wrap. Defaults to 200. */
  minWidth?: number
}

// The pads of a group inside this one belong to that group.
function getGroupPads(root: HTMLElement): HTMLButtonElement[] {
  const pads = Array.from(root.querySelectorAll<HTMLButtonElement>('.gds-pad'))

  return pads.filter((pad) => pad.closest('.gds-group') === root)
}

function Group(props: GroupProps): ReactElement {
  const {
    children,
    className,
    label,
    layout,
    minWidth
  } = props
  const rootRef = useRef<HTMLDivElement>(null)
  const isGrid = layout === 'grid'
  const isVertical = layout === 'vertical'
  const style: (CSSProperties & { '--gds-min': string }) | undefined = isGrid && minWidth
    ? { '--gds-min': `${minWidth}px` }
    : undefined

  useEffect(() => {
    if (rootRef.current) {
      roveBetween(getGroupPads(rootRef.current), document.activeElement)
    }
  })

  function onFocus(event: ReactFocusEvent<HTMLDivElement>): void {
    const pads = getGroupPads(event.currentTarget)
    const target: Element = event.target

    if (pads.some((pad) => pad === target)) {
      roveBetween(pads, target)
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
    const pads = getGroupPads(event.currentTarget)

    if (pads.some((pad) => pad === event.target)) {
      moveBetween(pads, event, true)
    }
  }

  return h('div', {
    ref: rootRef,
    'aria-label': label,
    className: cx(
      'gds-group',
      isGrid && 'gds-group--grid',
      isVertical && 'gds-group--v',
      className
    ),
    role: 'group',
    style,
    onFocus,
    onKeyDown
  },
    children
  )
}

export { Group }
