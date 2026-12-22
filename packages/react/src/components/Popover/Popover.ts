import { cx } from '../../../../web/src/utils'
import { warnOnce } from '../../shared/dev'
import { findPart, warnLooseParts } from '../../shared/parts'
import { React, h } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import { Anchor, AnchorTrigger } from '../Anchor/Anchor'
import type { AnchorTriggerProps } from '../Anchor/Anchor'
import type { ForwardRefExoticComponent, ForwardedRef, ReactElement, ReactNode, RefAttributes } from 'react'

export interface PopoverProps {
  align?: 'start' | 'end'
  /** `Popover.Trigger` and `Popover.Content`. */
  children?: ReactNode
  defaultOpen?: boolean
  label?: string
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  openOn?: 'click' | 'hover'
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

export type PopoverTriggerProps = AnchorTriggerProps

export interface PopoverContentProps {
  children?: ReactNode
}

export interface PopoverComponent extends ForwardRefExoticComponent<PopoverProps & RefAttributes<OpenHandle>> {
  Content: (props: PopoverContentProps) => ReactElement
  Trigger: (props: PopoverTriggerProps) => ReactElement
}

// Read by Popover, which renders it inside `Anchor.Content`; on its own it only passes its children.
function PopoverContent(props: PopoverContentProps): ReactElement {
  return h(React.Fragment, null, props.children)
}

function PopoverField(props: PopoverProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    children,
    defaultOpen,
    label,
    open,
    openOn,
    width,
    onClose,
    onOpen
  } = props
  const isHover = openOn === 'hover'
  const trigger = findPart(children, AnchorTrigger)
  const content = findPart(children, PopoverContent)

  warnLooseParts('Popover', children, [AnchorTrigger, PopoverContent], [AnchorTrigger, PopoverContent])

  if (!React.isValidElement(trigger?.props.children)) {
    warnOnce('Popover:trigger', 'Popover has no trigger. Put one element in Popover.Trigger.')
  }

  return h(Anchor, {
    ref,
    align,
    defaultOpen,
    mode: openOn,
    open,
    onClose,
    onOpen
  },
    trigger && h(Anchor.Trigger, null, trigger.props.children),
    h(Anchor.Content, {
      className: cx('gds-pop gds-popover', align === 'end' && 'is-end'),
      label: isHover ? undefined : label,
      role: isHover ? undefined : 'dialog',
      style: width ? { width } : undefined
    },
      content?.props.children
    )
  )
}

const PopoverBase = React.forwardRef<OpenHandle, PopoverProps>(PopoverField)

const Popover: PopoverComponent = Object.assign(PopoverBase, {
  Content: PopoverContent,
  Trigger: AnchorTrigger
})

export { Popover, PopoverContent, AnchorTrigger as PopoverTrigger }
