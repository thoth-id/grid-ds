import { Dialog } from '../Dialog/Dialog'
import type { DialogProps, DialogSide } from '../Dialog/Dialog'
import { h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface SheetProps extends DialogProps {
  side?: DialogSide
}

function Sheet(props: SheetProps): ReactElement {
  const {
    side: sideProp,
    ...rest
  } = props
  const side = sideProp || 'right'

  return h(Dialog, {
    ...rest,
    side
  })
}

export { Sheet }
