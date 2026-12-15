import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { React, h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface AlertDialogProps {
  title: ReactNode;
  description: ReactNode;
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onAction?: () => void | Promise<unknown>;
  width?: number | string;
  children?: ReactNode;
}

function AlertDialog(p: AlertDialogProps): ReactElement {
  const t = useT();
  const [open, setOpen] = useControlled(p.open, !!p.defaultOpen);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const busyRef = useRef(false), auto = useId();

  function change(v: boolean) {
    if (busyRef.current && !v) return;
    setOpen(v);
    if (!v) setErr(null);
    if (p.onOpenChange) p.onOpenChange(v);
  }
  function fail(e: unknown) {
    busyRef.current = false; setBusy(false);
    setErr((e instanceof Error && e.message) || t('extras.alertDialog.error', 'Something went wrong. Try again.'));
  }
  function run() {
    let r: void | Promise<unknown>;
    setErr(null);
    try { r = p.onAction ? p.onAction() : undefined; } catch (e) { fail(e); return; }
    if (r && typeof r.then === 'function') {
      busyRef.current = true; setBusy(true);
      r.then(function () { busyRef.current = false; setBusy(false); change(false); }, fail);
    } else change(false);
  }
  useEffect(function () {
    const c = err && document.getElementById(auto + 'c');
    if (c) c.focus();
  }, [err]);

  const cancelProps: ButtonProps & { 'data-autofocus': boolean } = { id: auto + 'c', 'data-autofocus': true, disabled: busy, onClick: function () { change(false); } };

  return h(Dialog, {
    alert: true, open: open, onOpenChange: change, trigger: p.trigger, title: p.title, description: p.description, width: p.width,
    footer: h(React.Fragment, null,
      h(Button, cancelProps, p.cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
      h(Button, { variant: p.destructive ? 'danger' : 'primary', loading: busy, onClick: run }, p.actionLabel || t('extras.alertDialog.confirm', 'Confirm')))
  }, p.children, err && h(Alert, { tone: 'danger', className: 'gds-ad-error' }, err));
}

export { AlertDialog };
