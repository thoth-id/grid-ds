import { fileAccept, fileList, fileSame, fileSize } from '../../../core/lib/files';
import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { Input } from '../Input/Input';
import { Progress } from '../Progress/Progress';
import { useControlled } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputChain, inputField, inputId, inputWrap } from '../../shared/input';
import type { InputBaseProps } from '../../shared/input';
import { pickerAttrs } from '../../shared/pickers';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { ButtonHTMLAttributes, ChangeEvent, DragEvent, ForwardRefExoticComponent, ReactElement, RefAttributes } from 'react';

export interface FileProgress {
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
  status?: 'uploading' | 'done' | 'error';
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
}
export interface InputFileOwnProps {
  /** Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the dialog and dropped files. */
  accept?: readonly string[] | '*';
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
}
/** Native attributes of the browse button */
export type InputFileNative = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** One file: the value is a `File` or `null` */
export type InputFileSingleProps = InputBaseProps<File | null, HTMLButtonElement, InputFileOwnProps & { multiple?: false }, InputFileNative>;
/** Several files: the value is a `File[]` */
export type InputFileMultipleProps = InputBaseProps<File[], HTMLButtonElement, InputFileOwnProps & { multiple: true }, InputFileNative>;
export type InputFileProps = InputFileSingleProps | InputFileMultipleProps;

// One body for both shapes: the value is a File or null, or an array when `multiple`.
type InputFileHost = InputBaseProps<File | File[] | null, HTMLButtonElement, InputFileOwnProps & { multiple?: boolean }, InputFileNative>;

const InputFile = inputField<File | File[] | null, HTMLButtonElement, InputFileHost>(function InputFile(p, ref) {
  const t = useT();
  const id = inputId(p), multi = !!p.multiple;
  const vs = useControlled(p.value, p.defaultValue === undefined ? (multi ? [] : null) : p.defaultValue), setValue = vs[1];
  const files = fileList(vs[0]);
  const rs = useState<string[]>([]), rejected = rs[0], setRejected = rs[1];
  const os = useState(false), over = os[0], setOver = os[1];
  const input = useRef<HTMLInputElement>(null);
  const compact = p.variant === 'button';
  const prog = p.progress || {};
  const accept = fileAccept(Array.isArray(p.accept) ? p.accept.slice() : undefined);
  const frozen = p.locked || p.disabled;

  function mirror(list: File[]) {
    const el = input.current;
    if (!el || typeof DataTransfer === 'undefined') return;
    const cur = Array.from(el.files || []);
    if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
    const dt = new DataTransfer();
    list.forEach(function (f) { dt.items.add(f); });
    el.files = dt.files;
  }
  useEffect(function () { mirror(files); });

  function commit(next: File[]) {
    const v = multi ? next : (next[0] || null);
    setValue(v);
    if (p.onValueChange) p.onValueChange(v);
  }
  function add(list: ArrayLike<File>) {
    if (frozen) return;
    const base = multi ? files.slice() : [];
    const limit = multi ? p.maxFiles : 1;
    const bad: string[] = [];
    let added = 0;
    Array.from(list).forEach(function (f) {
      if (!accept.allows(f)) bad.push(t('fileInput.rejectType', { name: f.name }));
      else if (p.maxSize != null && f.size > p.maxSize) bad.push(t('fileInput.rejectSize', { name: f.name, size: fileSize(p.maxSize) }));
      else if (base.some(function (x) { return fileSame(x, f); })) return;
      else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t('fileInput.rejectOne', { name: f.name }) : t('fileInput.rejectLimit', { name: f.name, n: limit }));
      else { base.push(f); added++; }
    });
    setRejected(bad);
    if (added) commit(base);
  }
  function removeAt(i: number) {
    if (p.locked) return;
    setRejected([]);
    commit(files.filter(function (f, k) { return k !== i; }));
  }
  function browse() { if (!frozen && input.current) input.current.click(); }
  function hasFiles(e: DragEvent<HTMLElement>): boolean { return Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }

  const native = h('input', {
    type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true,
    name: p.name, accept: accept.attr, multiple: multi, required: p.required || undefined, disabled: p.disabled || undefined,
    onChange: function (e: ChangeEvent<HTMLInputElement>) {
      const l = Array.from(e.target.files || []);
      e.target.value = '';
      add(l);
      mirror(files);
    }
  });
  const trigger: ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement> = { ...pickerAttrs(p, id), ref: ref, 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined, onClick: inputChain(p, 'onClick', browse) };

  let top: ReactElement;
  if (compact) {
    const label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
    top = h('div', { className: 'gds-file-btn' },
      native,
      h('button', { ...trigger, type: 'button', className: 'gds-btn gds-btn--secondary gds-btn--md' }, h(Icon, { name: 'upload' }), t(multi ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
      h('span', { className: cx('gds-file-btn-name', !files.length && 'is-empty'), title: label }, label),
      files.length > 0 && !p.locked && h(IconButton, {
        icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
        'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
        onClick: function () { setRejected([]); commit([]); }
      }));
  } else {
    top = h('div', {
      className: cx('gds-drop', over && 'is-over', p.disabled && 'is-disabled'),
      onDragEnter: function (e: DragEvent<HTMLDivElement>) { if (!hasFiles(e)) return; e.preventDefault(); if (!frozen) setOver(true); },
      onDragOver: function (e: DragEvent<HTMLDivElement>) {
        if (!hasFiles(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = frozen ? 'none' : 'copy';
        if (!frozen) setOver(true);
      },
      onDragLeave: function (e: DragEvent<HTMLDivElement>) { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setOver(false); },
      onDrop: function (e: DragEvent<HTMLDivElement>) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
    },
      native,
      h(Icon, { name: 'upload', className: 'gds-drop-icon' }),
      h('div', { className: 'gds-drop-text' }, t('fileInput.drop') + ' ',
        h('button', { ...trigger, type: 'button', className: 'gds-drop-browse' }, t('fileInput.browse'))));
  }

  return inputWrap(p, id, h(React.Fragment, null,
    top,
    rejected.length > 0 && h('div', { className: 'gds-file-rejected gds-error', role: 'alert' },
      rejected.map(function (m, i) { return h('p', { key: i }, m); })),
    !compact && files.length > 0 && h('ul', { className: 'gds-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
      const s = prog[f.name], busy = s && (s.status === 'uploading' || (!s.status && s.value != null));
      return h('li', { key: f.name + i, className: 'gds-file' },
        h(Icon, { name: 'description', className: 'gds-file-icon' }),
        h('span', { className: 'gds-file-name', title: f.name }, f.name),
        h('span', { className: 'gds-file-size gds-mono' }, fileSize(f.size)),
        s && h('span', { className: cx('gds-file-status', s.status === 'done' && 'is-done', s.status === 'error' && 'is-error') },
          busy && s.value != null && h('span', { className: 'gds-mono gds-tnum' }, Math.round(s.value) + '%'),
          s.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), s.message || t('fileInput.uploaded')],
          s.status === 'error' && (s.message || t('fileInput.failed'))),
        !p.locked && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
        busy && h(Progress, { className: 'gds-file-bar', value: s.value, label: t('fileInput.uploading', { name: f.name }) }));
    }))));
}, { empty: function (p) { return p.multiple ? [] : null; }, pick: true }) as ForwardRefExoticComponent<InputFileProps & RefAttributes<HTMLButtonElement>>;
Input.File = InputFile;

export { InputFile };
