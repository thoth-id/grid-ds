import { Dialog } from '../Dialog/Dialog'
import type { DialogProps, DialogSide } from '../Dialog/Dialog'
import { React, h } from '../../shared/react'
import type { OpenHandle } from '../../shared/types'
import type { ForwardedRef, ReactElement } from 'react'

export interface SheetProps extends DialogProps {
  side?: DialogSide
}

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

const Sheet = React.forwardRef<OpenHandle, SheetProps>(SheetField)

export { Sheet }
