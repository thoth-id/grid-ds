import { Dialog } from '../Dialog/Dialog';
import type { DialogProps, DialogSide } from '../Dialog/Dialog';
import { h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface SheetProps extends DialogProps { side?: DialogSide }

function Sheet(p: SheetProps): ReactElement {
  return h(Dialog, { ...p, side: p.side || 'right' });
}

export { Sheet };
