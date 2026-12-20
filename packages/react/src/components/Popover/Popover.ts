import { cx } from '../../../../web/src/utils'
import { React, h } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import { Anchor } from '../Anchor/Anchor'
import type { ForwardedRef, ReactElement, ReactNode } from 'react'

export interface PopoverProps {
  align?: 'start' | 'end'
  children?: ReactNode
  defaultOpen?: boolean
  label?: string
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean
  openOn?: 'click' | 'hover'
  trigger: ReactElement
  width?: number | string
  onClose?: () => void
  onOpen?: () => void
}

function PopoverField(props: PopoverProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    align,
    children,
    defaultOpen,
    label,
    open,
    openOn,
    trigger,
    width,
    onClose,
    onOpen
  } = props
  const isHover = openOn === 'hover'

  return h(Anchor, {
    ref,
    align,
    defaultOpen,
    mode: openOn,
    open,
    onClose,
    onOpen
  },
    h(Anchor.Trigger, null, trigger),
    h(Anchor.Content, {
      className: cx('gds-pop gds-popover', align === 'end' && 'is-end'),
      label: isHover ? undefined : label,
      role: isHover ? undefined : 'dialog',
      style: width ? { width } : undefined
    },
      children
    )
  )
}

const Popover = React.forwardRef<OpenHandle, PopoverProps>(PopoverField)

export { Popover }
