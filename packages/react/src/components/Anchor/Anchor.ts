import { overlayChain } from '../../../../web/src/focus'
import type { PlacementSide } from '../../../../web/src/placement'
import { cx } from '../../../../web/src/utils'
import { useAnchor } from '../../shared/anchor'
import { findPart, warnLooseParts } from '../../shared/parts'
import { React, h, useEffect, useId, useRef } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type {
  CSSProperties,
  FocusEvent as ReactFocusEvent,
  ForwardRefExoticComponent,
  ForwardedRef,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode,
  RefAttributes
} from 'react'

export type AnchorSide = PlacementSide

export type AnchorAlign = 'center' | 'end' | 'start'

export interface AnchorProps {
  /** Where the panel lines up along the trigger. Defaults to `start`. */
  align?: AnchorAlign
  /** `Anchor.Trigger` and `Anchor.Content`. */
  children?: ReactNode
  defaultOpen?: boolean
  /** Opens on the opposite side when the panel does not fit in the viewport. Defaults to true. */
  flip?: boolean
  /** `click` toggles on press. `hover` opens after a short delay on hover, at once on focus, and never takes the focus. */
  mode?: 'click' | 'hover'
  /** Gap between the trigger and the panel, in px. Defaults to 4. */
  offset?: number
  /** Controlled state. The anchor asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  /** The side of the trigger the panel opens on. Defaults to `bottom`. */
  side?: AnchorSide
  onClose?: () => void
  onOpen?: () => void
}

export interface AnchorTriggerProps {
  /** The one element that opens the panel. Its own `onClick` still runs; `preventDefault()` keeps it from toggling. */
  children: ReactElement
}

export interface AnchorContentProps {
  children?: ReactNode
  className?: string
  /** Accessible name of the panel (`aria-label`). */
  label?: string
  /** Role of the panel (`dialog`, `menu`, `listbox`...). Left to you; it is `group` when only `label` is given. */
  role?: string
  style?: CSSProperties
}

export interface AnchorComponent extends ForwardRefExoticComponent<AnchorProps & RefAttributes<OpenHandle>> {
  Content: (props: AnchorContentProps) => ReactElement
  Trigger: (props: AnchorTriggerProps) => ReactElement
}

interface AnchorTriggerAttributes {
  'aria-controls'?: string
  'aria-describedby'?: string
  'aria-expanded'?: boolean
  'aria-haspopup'?: string
  onClick?: (event: ReactMouseEvent) => void
}

type AnchorContentStyle = CSSProperties & { '--gds-anchor-offset': string }

const ANCHOR_POPUP_ROLES = ['dialog', 'grid', 'listbox', 'menu', 'tree']

const HOVER_OPEN_DELAY = 300
const HOVER_CLOSE_DELAY = 150

// Parts are read by Anchor, which renders them itself; on their own they only pass their children.
function AnchorTrigger(props: AnchorTriggerProps): ReactElement {
  return props.children
}

function AnchorContent(props: AnchorContentProps): ReactElement {
  return h(React.Fragment, null, props.children)
}

function isAnchorElement(node: Element | null): node is HTMLElement | SVGElement {
  const isHtml = node instanceof HTMLElement
  const isSvg = node instanceof SVGElement

  return isHtml || isSvg
}

function AnchorField(props: AnchorProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align = 'start',
    children,
    defaultOpen,
    flip,
    mode,
    offset = 4,
    open,
    side = 'bottom',
    onClose,
    onOpen
  } = props
  const autoId = useId()
  const isHover = mode === 'hover'
  const panelRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef(0)
  const anchor = useAnchor({
    defaultOpen,
    flip,
    focusOut: !isHover,
    getTrigger: getTriggerElement,
    handle: ref,
    open,
    panel: isHover ? undefined : panelRef,
    restoreFocus: !isHover,
    side,
    onClose,
    onOpen
  })
  const isOpen = anchor.open
  const triggerPart = findPart(children, AnchorTrigger)
  const contentPart = findPart(children, AnchorContent)

  warnLooseParts('Anchor', children, [AnchorTrigger, AnchorContent], [AnchorTrigger, AnchorContent])

  function getTriggerElement(): HTMLElement | null {
    const first = anchor.wrap.current?.firstElementChild ?? null

    return isAnchorElement(first) ? first : null
  }

  useEffect(() => () => clearTimeout(timerRef.current), [])

  function scheduleOpen(next: boolean, delay: number): void {
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => anchor.setOpen(next), delay)
  }

  function onHoverEnter(): void {
    scheduleOpen(true, HOVER_OPEN_DELAY)
  }

  function onHoverLeave(): void {
    scheduleOpen(false, HOVER_CLOSE_DELAY)
  }

  function onBlur(event: ReactFocusEvent<HTMLDivElement>): void {
    if (isHover) {
      scheduleOpen(false, 0)
    } else {
      anchor.props.onBlur(event)
    }
  }

  function onFocus(): void {
    anchor.props.onFocus()

    if (isHover) {
      scheduleOpen(true, 0)
    }
  }

  const child = triggerPart?.props.children
  const source = React.isValidElement<AnchorTriggerAttributes>(child) ? child : undefined
  const contentProps = contentPart?.props
  const role = contentProps?.role ?? (contentProps?.label ? 'group' : undefined)

  function getTriggerAttributes(element: ReactElement<AnchorTriggerAttributes>): AnchorTriggerAttributes {
    if (isHover) {
      return { 'aria-describedby': isOpen ? autoId : undefined }
    }

    return {
      'aria-controls': autoId,
      'aria-expanded': isOpen,
      'aria-haspopup': role && ANCHOR_POPUP_ROLES.includes(role) ? role : undefined,
      onClick: overlayChain(element, anchor.toggle)
    }
  }

  const contentStyle: AnchorContentStyle = {
    ...contentProps?.style,
    '--gds-anchor-offset': offset + 'px'
  }

  return h('div', {
    ref: anchor.wrap,
    className: 'gds-pop-wrap gds-inline',
    onBlur,
    onFocus,
    onKeyDown: anchor.props.onKeyDown,
    onMouseEnter: isHover ? onHoverEnter : undefined,
    onMouseLeave: isHover ? onHoverLeave : undefined
  },
    source && React.cloneElement(source, getTriggerAttributes(source)),
    isOpen && contentPart && h('div', {
      ref: panelRef,
      'aria-label': contentProps?.label,
      className: cx('gds-anchor-content', contentProps?.className),
      'data-align': align,
      'data-place': side,
      id: autoId,
      role,
      style: contentStyle,
      tabIndex: isHover ? undefined : -1
    },
      contentProps?.children
    )
  )
}

const AnchorBase = React.forwardRef<OpenHandle, AnchorProps>(AnchorField)

const Anchor: AnchorComponent = Object.assign(AnchorBase, {
  Content: AnchorContent,
  Trigger: AnchorTrigger
})

export { Anchor, AnchorContent, AnchorTrigger }
