import { cx, norm } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled, useDismiss } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputAttrs, inputBox, inputCall, inputChain, inputField, inputHidden, inputId, inputWrap } from '../../shared/input';
import type { InputAffixProps, InputBaseProps, InputTextNative } from '../../shared/input';
import type { InputOption } from '../InputSelect/InputSelect';
import { h, useEffect, useRef, useState } from '../../shared/react';
import type { FocusEvent, ForwardRefExoticComponent, InputHTMLAttributes, KeyboardEvent, PointerEvent, ReactNode, RefAttributes } from 'react';

export type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputAffixProps & {
  options: InputOption[];
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Search text at first render */
  defaultQuery?: string;
}, InputTextNative>;

const InputCombobox: ForwardRefExoticComponent<InputComboboxProps & RefAttributes<HTMLInputElement>> = inputField<string | null, HTMLInputElement, InputComboboxProps>(function InputCombobox(p, ref) {
  const t = useT();
  const id = inputId(p);
  const opts = p.options || [];
  const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const selected = opts.find(function (o) { return o.value === value; });
  const qs = useState(p.defaultQuery != null ? p.defaultQuery : (selected ? selected.label : '')), query = qs[0], setQuery = qs[1];
  const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  const as = useState(0), active = as[0], setActive = as[1];
  const wrap = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null), prev = useRef(value);
  const frozen = p.locked || p.disabled, show = open && !frozen;
  useDismiss(wrap, show, function () { setOpen(false); });
  useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
  const q = norm(query.trim());
  const shown = !q || (selected && query === selected.label) ? opts : opts.filter(function (o) { return norm(o.label).indexOf(q) >= 0; });

  useEffect(function () {
    if (prev.current === value) return;
    prev.current = value;
    setQuery(selected ? selected.label : '');
  }, [value]);
  useEffect(function () {
    if (selected && !query && value === prev.current) setQuery(selected.label);
  }, [selected ? selected.label : null]);
  useEffect(function () {
    const l = list.current; if (!show || !l) return;
    const el = l.children[active]; if (!(el instanceof HTMLElement)) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, show]);

  function change(v: string | null) { setValue(v); if (p.onValueChange) p.onValueChange(v); }
  function choose(o: InputOption | undefined) {
    if (!o || o.disabled) return;
    prev.current = o.value;
    if (o.value !== value) change(o.value);
    setQuery(o.label);
    setOpen(false);
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    inputCall(p, 'onKeyDown', e);
    if (p.locked || p.disabled) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setOpen(true); setActive(0); } else setActive(Math.min(active + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else setQuery(''); }
  }
  function mark(o: InputOption): ReactNode {
    const i = q ? norm(o.label).indexOf(q) : -1;
    if (i < 0) return o.label;
    return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
  }

  const attrs: InputHTMLAttributes<HTMLInputElement> & RefAttributes<HTMLInputElement> = {
    ...inputAttrs(p, id, { type: 'text', autoComplete: 'off' }),
    ref: ref, name: undefined, className: 'gds-input gds-combo-input', role: 'combobox',
    'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
    'aria-activedescendant': show && shown[active] ? id + '-o' + active : undefined,
    value: query,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      setQuery(e.target.value);
      setOpen(true);
      setActive(0);
      if (!e.target.value && value != null) { prev.current = null; change(null); }
    }),
    onClick: inputChain(p, 'onClick', function () { if (!frozen) setOpen(true); }),
    onBlur: function (e: FocusEvent<HTMLInputElement>) {
      setQuery(selected ? selected.label : '');
      if (!wrap.current || !wrap.current.contains(e.relatedTarget)) setOpen(false);
      inputCall(p, 'onBlur', e);
    },
    onKeyDown: onKey
  };
  const input = h('input', attrs);

  return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
    inputBox(p, h('div', { className: 'gds-combo' }, h(Icon, { name: 'search', className: 'gds-combo-icon' }), input)),
    show && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'gds-pop gds-list' },
      shown.length ? shown.map(function (o, i) {
        return h('li', {
          key: o.value, id: id + '-o' + i, role: 'option',
          'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
          className: cx('gds-option', i === active && 'is-active'),
          onPointerMove: function () { if (!o.disabled) setActive(i); },
          onPointerDown: function (e: PointerEvent<HTMLLIElement>) { e.preventDefault(); },
          onClick: function () { choose(o); }
        }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
      }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('combobox.empty'))),
    inputHidden(p.name, value, p.disabled)));
}, { empty: null, pick: true });
Input.Combobox = InputCombobox;

export { InputCombobox };
