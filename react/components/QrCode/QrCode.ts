import { qrMatrix, qrPath } from '../../../core/lib/qr';
import { cx } from '../../../core/lib/utils';
import { useT } from '../../shared/i18n';
import { React, h } from '../../shared/react';
import type { ReactElement } from 'react';

export interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  className?: string;
}

function QrCode(p: QrCodeProps): ReactElement {
  const t = useT();
  const m = React.useMemo(() => {
    try { return p.value ? qrMatrix(String(p.value)) : null; } catch (e) { return null; }
  }, [p.value]);
  const size = p.size || 192;
  if (!m) return h('div', { className: cx('gds-qr gds-qr--error', p.className), role: 'alert', style: { width: size, height: size } }, t('pix.qr.error', 'Could not draw the QR code'));
  const n = m.length + 8;
  // Fixed colours on purpose: scanners expect dark modules on a light square, and --gds-ink on --gds-bg would invert in the dark theme.
  return h('svg', {
    className: cx('gds-qr', p.className), role: 'img', 'aria-label': p.label || t('pix.qr.label', 'QR code'),
    width: size, height: size, viewBox: '0 0 ' + n + ' ' + n, shapeRendering: 'crispEdges'
  }, h('rect', { width: n, height: n, fill: '#fff' }), h('path', { d: qrPath(m, 4), fill: '#111' }));
}

export { QrCode };
