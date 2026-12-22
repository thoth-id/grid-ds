import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '../Dialog/Dialog'
import type { DialogComponent, DialogProps, DialogSide, DialogTriggerProps } from '../Dialog/Dialog'
import { React, h } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardedRef, ReactElement } from 'react'

export interface SheetProps extends DialogProps {
  side?: DialogSide
}

export type SheetComponent = DialogComponent

export type SheetTriggerProps = DialogTriggerProps

function SheetField(props: SheetProps, ref: ForwardedRef<OpenHandle>): ReactElement {
  const {
    side: sideProp,
    ...rest
  } = props
  const side = sideProp || 'right'

  return h(Dialog, {
    ...rest,
    ref,
    side
  })
}

const SheetBase = React.forwardRef<OpenHandle, SheetProps>(SheetField)

const Sheet: SheetComponent = Object.assign(SheetBase, {
  Content: DialogContent,
  Description: DialogDescription,
  Footer: DialogFooter,
  Header: DialogHeader,
  Title: DialogTitle,
  Trigger: DialogTrigger
})

export {
  Sheet,
  DialogContent as SheetContent,
  DialogDescription as SheetDescription,
  DialogFooter as SheetFooter,
  DialogHeader as SheetHeader,
  DialogTitle as SheetTitle,
  DialogTrigger as SheetTrigger
}
