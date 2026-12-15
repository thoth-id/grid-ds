import { copyText } from '../../../core/lib/clipboard';
import { PIX_BRL, pixClock, pixPayload, pixRound, pixTime } from '../../../core/lib/pix';
import { cx } from '../../../core/lib/utils';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import { InputTextArea } from '../InputTextArea/InputTextArea';
import { QrCode } from '../QrCode/QrCode';
import { Spinner } from '../Spinner/Spinner';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { ReactElement } from 'react';

export interface PixPaymentProps {
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  name?: string;
  city?: string;
  amount?: number | string;
  txid?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: Date | number | string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: Date | number | string;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: 'waiting' | 'paid' | 'expired';
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
  /** QR size in px. Defaults to 192. */
  size?: number;
  className?: string;
}

type BuiltCode = { code: string; error?: undefined } | { code?: undefined; error: string };

function PixPayment(p: PixPaymentProps): ReactElement {
  const t = useT();
  const built = React.useMemo((): BuiltCode => {
    if (p.payload) return { code: p.payload };
    try {
      return { code: pixPayload({ key: p.pixKey ?? '', name: p.name ?? '', city: p.city ?? '', amount: p.amount, txid: p.txid, description: p.description }) };
    } catch (e) { return { error: e instanceof Error ? e.message : String(e) }; }
  }, [p.payload, p.pixKey, p.name, p.city, p.amount, p.txid, p.description]);
  const exp = pixTime(p.expiresAt), fixedNow = pixTime(p.now);
  const [tick, setTick] = useState(Date.now);
  const now = fixedNow != null ? fixedNow : tick;
  const left = exp == null ? null : Math.max(0, Math.ceil((exp - now) / 1000));
  const status = p.status === 'paid' ? 'paid' : p.status === 'expired' || left === 0 ? 'expired' : 'waiting';
  const live = fixedNow == null && exp != null && status === 'waiting';
  useEffect(() => {
    if (!live) return;
    setTick(Date.now());
    const id = setInterval(() => { setTick(Date.now()); }, 1000);
    return () => { clearInterval(id); };
  }, [live, exp]);
  const fired = useRef<number | null>(null);
  const timedOut = left === 0 && p.status !== 'paid';
  useEffect(() => {
    if (!timedOut) { fired.current = null; return; }
    if (fired.current === exp) return;
    fired.current = exp;
    if (p.onExpire) p.onExpire();
  }, [timedOut, exp]);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => { return () => { clearTimeout(timer.current); }; }, []);
  function copy() {
    const code = built.code;
    if (code === undefined) return;
    copyText(code).then((ok) => {
      if (!ok) return;
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => { setCopied(false); }, 1500);
      if (p.onCopy) p.onCopy(code);
    });
  }
  const size = p.size || 192;
  const amount = p.amount != null && p.amount !== '' ? PIX_BRL.format(pixRound(p.amount)) : null;
  let media: ReactElement | null;
  if (built.error) media = null;
  else if (status === 'paid') media = h('div', { className: 'gds-pix-state is-paid', style: { width: size, height: size } }, h(Icon, { name: 'check_circle', size: 48 }));
  else if (status === 'expired') media = h('div', { className: 'gds-pix-state is-expired', style: { width: size, height: size } }, h(Icon, { name: 'warning', size: 48 }));
  else media = h(QrCode, { value: built.code ?? '', size: size, label: t('pix.qr.label', 'QR code') });
  const copyLabel = copied ? t('pix.copied', 'Copied') : t('pix.copy', 'Copy');
  return h('div', { className: cx('gds-pix', p.className) },
    h('div', { className: 'gds-pix-box is-' + status, role: 'group', 'aria-label': t('pix.title', 'Pay with Pix') },
      media && h('div', { className: 'gds-pix-media' }, media),
      h('div', { className: 'gds-pix-main' },
        built.error && h(Alert, { tone: 'danger', title: t('pix.error', 'Could not build the Pix code') }, built.error),
        !built.error && h('div', { className: 'gds-pix-head' },
          amount && h('div', { className: 'gds-pix-amountbox' },
            h('span', { className: 'gds-pix-label' }, t('pix.amount', 'Amount to pay')),
            h('span', { className: 'gds-pix-amount' }, amount)),
          status === 'waiting' && left != null && h('div', { className: 'gds-pix-countdown' },
            h('span', { className: 'gds-pix-label' }, t('pix.expiresIn', 'Expires in')),
            h('span', { className: 'gds-pix-time', role: 'timer' }, pixClock(left)))),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-status', role: 'status' },
          h(Spinner, { size: 'sm', label: '' }), t('pix.waiting', 'Waiting for payment')),
        !built.error && status === 'paid' && h(Alert, { tone: 'success', title: t('pix.paid', 'Payment received') }, t('pix.paidHint', 'Your Pix payment was confirmed.')),
        !built.error && status === 'expired' && h(Alert, {
          tone: 'warning', title: t('pix.expired', 'This code expired'),
          action: h(Button, { size: 'sm', onClick: p.onRegenerate }, t('pix.regenerate', 'Generate new code'))
        }, t('pix.expiredHint', 'Generate a new code to pay with Pix.')),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-copy' },
          h(InputTextArea, {
            label: t('pix.code.label', 'Pix copy and paste code'), value: built.code, locked: true, nativeProps: { rows: 4 }, className: 'gds-pix-code',
            onFocus: (e) => { e.target.select(); }
          }),
          h(Button, { icon: copied ? 'check' : 'content_copy', onClick: copy }, copyLabel),
          h('span', { className: 'gds-sr', role: 'status' }, copied ? t('pix.copied', 'Copied') : '')),
        !built.error && status === 'waiting' && h('div', { className: 'gds-pix-steps' },
          h('strong', { className: 'gds-pix-label' }, t('pix.steps.title', 'How to pay')),
          h('ol', null,
            h('li', null, t('pix.step1', 'Open your bank app and choose Pix.')),
            h('li', null, t('pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.')),
            h('li', null, t('pix.step3', 'Check the amount and confirm the payment.')))))));
}

export { PixPayment };
