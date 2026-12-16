import { qrMatrix, qrPath } from '../../../../core/src/qr'
import { cx } from '../../../../core/src/utils'
import { useT } from '../../shared/i18n'
import { React, h } from '../../shared/react'
import type { ReactElement } from 'react'

export interface QrCodeProps {
  className?: string
  /** Accessible name. Defaults to the built-in text. */
  label?: string
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number
  value: string
}

function QrCode(props: QrCodeProps): ReactElement {
  const {
    className,
    label,
    size: sizeProp,
    value
  } = props
  const t = useT()
  const matrix = React.useMemo(() => {
    try {
      return value ? qrMatrix(String(value)) : null
    } catch {
      return null
    }
  }, [value])
  const size = sizeProp || 192

  if (!matrix) {
    return h('div', {
      className: cx('gds-qr gds-qr--error', className),
      role: 'alert',
      style: {
        height: size,
        width: size
      }
    },
      t('pix.qr.error', 'Could not draw the QR code')
    )
  }

  const side = matrix.length + 8
  const path = qrPath(matrix, 4)

  // Fixed colours on purpose: scanners expect dark modules on a light square,
  // and --gds-ink on --gds-bg would invert in the dark theme.
  return h('svg', {
    'aria-label': label || t('pix.qr.label', 'QR code'),
    className: cx('gds-qr', className),
    height: size,
    role: 'img',
    shapeRendering: 'crispEdges',
    viewBox: `0 0 ${side} ${side}`,
    width: size
  },
    h('rect', {
      fill: '#fff',
      height: side,
      width: side
    }),
    h('path', {
      d: path,
      fill: '#111'
    })
  )
}

export { QrCode }
