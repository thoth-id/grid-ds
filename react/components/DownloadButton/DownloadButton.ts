import { saveFile } from '../../../core/lib/files';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';
import { useT } from '../../shared/i18n';
import { h, useEffect, useId, useRef, useState } from '../../shared/react';
import type { ReactElement, ReactNode } from 'react';

export interface DownloadButtonProps {
  /** URL to save. Use with `filename` */
  href?: string;
  filename?: string;
  /** Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself. Reject to show the error and a retry */
  onDownload?: () => Promise<Blob | string | void>;
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  /** 0 to 100 while working */
  progress?: number;
  errorText?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  className?: string;
  /** Idle label, default "Download" */
  children?: ReactNode;
}

function DownloadButton(p: DownloadButtonProps): ReactElement {
  const t = useT();
  const auto = useId();
  const [status, setStatus] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const alive = useRef(true), timer = useRef(0);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, []);

  function finish() {
    setStatus('done');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { if (alive.current) setStatus('idle'); }, 2000);
  }
  function run() {
    if (status === 'working') return;
    if (p.onDownload) {
      setStatus('working');
      Promise.resolve().then(p.onDownload).then((data) => {
        if (data != null) saveFile(data, p.filename);
        if (alive.current) finish();
      }, () => { if (alive.current) setStatus('error'); });
    } else if (p.href) {
      saveFile(p.href, p.filename);
      finish();
    }
  }

  const working = status === 'working', pr = p.progress;
  const label = status === 'done' ? t('download.done') : status === 'error' ? t('download.retry') : working && pr != null ? t('download.progress', { n: Math.round(pr) }) : (p.children || t('download.label'));
  return h('span', { className: cx('gds-dl', p.className) },
    h(Button, {
      variant: p.variant, size: p.size, disabled: p.disabled, loading: working, onClick: run,
      icon: status === 'done' ? 'check' : status === 'error' ? 'refresh' : 'download',
      className: 'gds-dl-btn', 'aria-describedby': status === 'error' ? auto + '-e' : undefined
    },
      h('span', null, label),
      status === 'idle' && p.sizeLabel && h('span', { className: 'gds-dl-size gds-mono' }, p.sizeLabel),
      working && pr != null && h('span', { className: 'gds-dl-bar', 'aria-hidden': true, style: { width: Math.max(0, Math.min(100, pr)) + '%' } })),
    status === 'error' && h('span', { id: auto + '-e', className: 'gds-error', role: 'alert' }, p.errorText || t('download.failed')),
    h('span', { className: 'gds-sr', 'aria-live': 'polite' }, status === 'done' ? t('download.done') : ''));
}

export { DownloadButton };
