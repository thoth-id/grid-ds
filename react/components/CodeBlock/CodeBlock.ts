import { copyText } from '../../../core/lib/clipboard';
import { cx } from '../../../core/lib/utils';
import { Button } from '../Button/Button';
import { useT } from '../../shared/i18n';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { CSSProperties, ReactElement } from 'react';

export interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  lineNumbers?: boolean;
  copy?: boolean;
  className?: string;
}

function CodeBlock(p: CodeBlockProps): ReactElement {
  const t = useT();
  const cs = useState(false), copied = cs[0], setCopied = cs[1];
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
  const code = p.code || '';
  const lines = code.replace(/\n$/, '').split('\n');
  function copy() {
    copyText(code).then(function (ok) {
      if (!ok) return;
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { setCopied(false); }, 1500);
    });
  }
  const copyOn = p.copy !== false;
  return h('figure', { className: cx('gds-cb', p.lineNumbers && 'has-lines', p.className) },
    (p.title || copyOn) && h('figcaption', { className: 'gds-cb-head' },
      h('span', { className: 'gds-cb-title' }, p.title),
      copyOn && h(Button, { size: 'sm', variant: 'ghost', icon: copied ? 'check' : 'content_copy', onClick: copy }, copied ? t('extras.code.copied', 'Copied') : t('extras.code.copy', 'Copy')),
      h('span', { className: 'gds-sr', role: 'status' }, copied ? t('extras.code.copied', 'Copied') : '')),
    h('div', { className: 'gds-cb-scroll gds-scroll', tabIndex: 0, role: 'region', 'aria-label': p.title || t('extras.code.label', 'Code') },
      h('pre', { className: 'gds-cb-pre', style: { '--gds-ln': String(lines.length).length } as CSSProperties },
        h('code', { className: p.language ? 'language-' + p.language : undefined }, lines.map(function (l, i) {
          return h('span', { key: i, className: 'gds-cb-line' }, l || ' ');
        })))));
}

export { CodeBlock };
