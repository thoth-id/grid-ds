import { cx, norm } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled, useDismiss } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputAttrs, inputCall, inputChain, inputField, inputHidden, inputId, inputRef, inputWrap } from '../../shared/input';
import type { InputBaseProps, InputTextNative } from '../../shared/input';
import type { InputOption } from '../InputSelect/InputSelect';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { FocusEvent, ForwardRefExoticComponent, InputHTMLAttributes, KeyboardEvent, MouseEvent, PointerEvent, ReactNode, RefAttributes } from 'react';

export type InputMultiSelectProps = InputBaseProps<string[], HTMLInputElement, {
  options: InputOption[];
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}, InputTextNative>;

// An option, or the "create" row for the text typed.
interface InputMultiSelectItem extends InputOption { create?: boolean }

const InputMultiSelect: ForwardRefExoticComponent<InputMultiSelectProps & RefAttributes<HTMLInputElement>> = inputField<string[], HTMLInputElement, InputMultiSelectProps>(function InputMultiSelect(p, ref) {
  const t = useT();
  const id = inputId(p);
  const opts = p.options || [];
  const vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
  const qs = useState(''), query = qs[0], setQuery = qs[1];
  const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  const as = useState(0), active = as[0], setActive = as[1];
  const ms = useState(''), msg = ms[0], setMsg = ms[1];
  const wrap = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), input = useRef<HTMLInputElement | null>(null), setRef = inputRef(ref, input);
  const frozen = p.locked || p.disabled;
  useDismiss(wrap, open, function () { setOpen(false); });

  function labelOf(v: string): string {
    const o = opts.find(function (x) { return x.value === v; });
    return o ? o.label : v;
  }
  const raw = query.trim(), q = norm(raw);
  const full = p.max != null && value.length >= p.max;
  let items: InputMultiSelectItem[] = opts.filter(function (o) {
    return value.indexOf(o.value) < 0 && (!q || norm(o.label).indexOf(q) >= 0);
  });
  if (p.creatable && raw) {
    const exists = opts.some(function (o) { return norm(o.label) === q || norm(o.value) === q; })
      || value.some(function (v) { return norm(labelOf(v)) === q; });
    if (!exists) items = items.concat([{ value: raw, label: raw, create: true }]);
  }
  const act = Math.min(active, items.length - 1);
  const show = open && !full && !frozen;

  useEffect(function () {
    const l = list.current; if (!show || !l) return;
    const el = l.children[act]; if (!(el instanceof HTMLElement)) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [act, show]);

  function change(next: string[]) { setValue(next); if (p.onValueChange) p.onValueChange(next); }
  function add(it: InputMultiSelectItem | undefined) {
    if (!it || it.disabled || full || frozen) return;
    change(value.concat([it.value]));
    setMsg(t('multiSelect.added', { name: it.label }));
    setQuery('');
    setActive(0);
  }
  function remove(v: string) {
    if (frozen) return;
    change(value.filter(function (x) { return x !== v; }));
    setMsg(t('multiSelect.removed', { name: labelOf(v) }));
    if (input.current) input.current.focus();
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    inputCall(p, 'onKeyDown', e);
    if (frozen) return;
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); if (!show) { setOpen(true); setActive(0); } else setActive(Math.min(act + 1, items.length - 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); setActive(Math.max(act - 1, 0)); }
    else if (k === 'Enter') {
      if (show && items[act]) { e.preventDefault(); add(items[act]); }
      else if (raw) e.preventDefault();
    }
    else if (k === ',' && p.creatable && raw) {
      e.preventDefault();
      add(items.filter(function (i) { return i.create; })[0]);
    }
    else if (k === 'Backspace' && !query && value.length) remove(value[value.length - 1]);
    else if (k === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else if (query) setQuery(''); }
  }
  function mark(o: InputOption): ReactNode {
    const i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(p, id, { type: 'text', autoComplete: 'off' }),
    ref: setRef, name: undefined, required: undefined, className: 'gds-ms-input', role: 'combobox', 'aria-required': p.required || undefined,
    'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
    'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
    placeholder: value.length ? undefined : p.placeholder, value: query,
    onChange: inputChain(p, 'onChange', function (e) { if (frozen) return; setQuery(e.target.value); setOpen(true); setActive(0); }),
    onKeyDown: onKey
  };

  return inputWrap(p, id, h('div', {
    className: 'gds-pop-wrap', ref: wrap,
    onBlur: function (e: FocusEvent<HTMLDivElement>) { if (wrap.current && !wrap.current.contains(e.relatedTarget)) setOpen(false); }
  },
    h('div', {
      className: cx('gds-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
      onClick: function (e: MouseEvent<HTMLDivElement>) { if (frozen) return; if (!(e.target as HTMLElement).closest('button') && input.current) { input.current.focus(); setOpen(true); } }
    },
      value.map(function (v) {
        const label = labelOf(v);
        return h('span', { key: v, className: 'gds-tag' },
          h('span', { className: 'gds-tag-label', title: label }, label),
          !p.locked && h('button', { type: 'button', className: 'gds-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
      }),
      h('input', attrs)),
    show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p['aria-label'], 'aria-labelledby': !p['aria-label'] && p.label ? id + '-label' : undefined, ref: list, className: 'gds-pop gds-list' },
      items.length ? items.map(function (o, i) {
        return h('li', {
          key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
          className: cx('gds-option', i === act && 'is-active'),
          onPointerMove: function () { if (!o.disabled) setActive(i); },
          onPointerDown: function (e: PointerEvent<HTMLLIElement>) { e.preventDefault(); },
          onClick: function () { add(o); }
        }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
      }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
    h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg),
    inputHidden(p.name, value, p.disabled)));
}, { empty: [], pick: true });
Input.MultiSelect = InputMultiSelect;

export { InputMultiSelect };
