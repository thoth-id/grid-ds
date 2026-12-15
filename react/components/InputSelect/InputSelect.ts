import { cx } from '../../../core/lib/utils';
import { Input } from '../Input/Input';
import { useControlled, useDismiss } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { Icon } from '../../shared/icon';
import { inputAttrs, inputBox, inputCall, inputChain, inputField, inputHidden, inputId, inputLockKeys, inputRef, inputWrap } from '../../shared/input';
import type { InputAffixProps, InputBaseProps } from '../../shared/input';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { ButtonHTMLAttributes, ForwardRefExoticComponent, InputHTMLAttributes, KeyboardEvent, MouseEvent, Ref, RefAttributes, SelectHTMLAttributes } from 'react';

export interface InputOption { value: string; label: string; disabled?: boolean }
/** The custom list: `ref` points to the trigger button */
export type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  options: InputOption[];
  native?: false;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}>;
/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
export type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputAffixProps & {
  options: InputOption[];
  native: true;
}>;
export type InputSelectProps = InputSelectListProps | InputSelectNativeProps;

const InputSelectNative = React.forwardRef<HTMLSelectElement, InputSelectNativeProps>(function InputSelectNative(p, ref) {
  const id = inputId(p);
  const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const attrs: SelectHTMLAttributes<HTMLSelectElement> & RefAttributes<HTMLSelectElement> & Pick<InputHTMLAttributes<HTMLSelectElement>, 'placeholder'> = {
    ...inputAttrs(p, id),
    ref: ref, className: 'gds-input gds-native-select', value: value == null ? '' : value, placeholder: undefined,
    onChange: inputChain(p, 'onChange', function (e) {
      if (p.locked) return;
      const v = e.target.value === '' ? null : e.target.value;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }),
    onMouseDown: function (e: MouseEvent<HTMLSelectElement>) {
      const n = p.nativeProps && p.nativeProps.onMouseDown;
      if (n) n(e);
      if (!e.defaultPrevented && p.locked) { e.preventDefault(); e.currentTarget.focus(); }
    },
    onKeyDown: function (e: KeyboardEvent<HTMLSelectElement>) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e, true);
    }
  };
  const el = h('select', attrs,
    (p.placeholder || value == null) && h('option', { value: '', disabled: !!p.placeholder }, p.placeholder),
    (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); }));
  return inputWrap(p, id, inputBox(p, h('div', { className: 'gds-native' }, el, h(Icon, { name: 'caret', className: 'gds-native-icon' }))));
});

const InputSelectList = React.forwardRef<HTMLButtonElement, InputSelectListProps>(function InputSelectList(p, ref) {
  const t = useT();
  const id = inputId(p);
  const opts = p.options || [];
  const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
  const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
  const as = useState(0), active = as[0], setActive = as[1];
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), list = useRef<HTMLUListElement>(null), userOpen = useRef(false);
  const setRef = inputRef(ref, btn);
  const frozen = p.locked || p.disabled, show = open && !frozen;
  useDismiss(wrap, show, function () { setOpen(false); });
  useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
  const selected = opts.find(function (o) { return o.value === value; });

  useEffect(function () { if (show && userOpen.current && list.current) list.current.focus({ preventScroll: true }); }, [show]);
  useEffect(function () {
    const l = list.current; if (!show || !l) return;
    const el = l.children[active]; if (!(el instanceof HTMLElement)) return;
    if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
    else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
  }, [active, show]);

  function openList() {
    const i = opts.findIndex(function (o) { return o.value === value; });
    setActive(i < 0 ? 0 : i);
    userOpen.current = true;
    setOpen(true);
  }
  function close() { setOpen(false); if (btn.current) btn.current.focus(); }
  function choose(o: InputOption | undefined) {
    if (!o || o.disabled) return;
    if (o.value !== value) {
      setValue(o.value);
      if (p.onValueChange) p.onValueChange(o.value);
    }
    close();
  }
  function move(dir: number) {
    let i = active;
    for (let k = 0; k < opts.length; k++) { i = (i + dir + opts.length) % opts.length; if (!opts[i].disabled) break; }
    setActive(i);
  }
  function edge(dir: number) {
    let i = dir > 0 ? 0 : opts.length - 1;
    while (i >= 0 && i < opts.length && opts[i].disabled) i += dir;
    return i >= 0 && i < opts.length ? i : active;
  }
  function onTrigKey(e: KeyboardEvent<HTMLButtonElement>) {
    inputCall(p, 'onKeyDown', e);
    if (!frozen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); openList(); }
  }
  function onListKey(e: KeyboardEvent<HTMLUListElement>) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(edge(1)); }
    else if (e.key === 'End') { e.preventDefault(); setActive(edge(-1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') setOpen(false);
  }

  const attrs: ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement> & Pick<InputHTMLAttributes<HTMLButtonElement>, 'placeholder' | 'autoComplete' | 'readOnly' | 'required'> = {
    ...inputAttrs(p, id, { type: 'button' }),
    ref: setRef, name: undefined, placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
    className: 'gds-input gds-trigger', role: 'combobox', 'aria-required': p.required || undefined,
    'aria-haspopup': 'listbox', 'aria-expanded': show, 'aria-controls': show ? id + '-l' : undefined,
    onClick: inputChain(p, 'onClick', function () { if (frozen) return; if (open) setOpen(false); else openList(); }),
    onKeyDown: onTrigKey
  };
  const trigger = h('button', attrs,
    h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
    h(Icon, { name: 'caret' }));

  return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
    inputBox(p, trigger),
    show && h('ul', {
      className: 'gds-pop gds-list', id: id + '-l', role: 'listbox', ref: list, tabIndex: -1,
      'aria-labelledby': id, 'aria-activedescendant': id + '-o' + active,
      onKeyDown: onListKey
    }, opts.map(function (o, i) {
      return h('li', {
        key: o.value, id: id + '-o' + i, role: 'option',
        'aria-selected': o.value === value,
        'aria-disabled': o.disabled || undefined,
        className: cx('gds-option', i === active && 'is-active'),
        onPointerMove: function () { if (!o.disabled) setActive(i); },
        onClick: function () { choose(o); }
      }, h('span', null, o.label), o.value === value && h(Icon, { name: 'check' }));
    })),
    inputHidden(p.name, value, p.disabled)));
});

// One field for both elements: the helpers see the events of either, and `native` picks the body and the ref.
type InputSelectHost = InputBaseProps<string | null, HTMLButtonElement | HTMLSelectElement, InputAffixProps & {
  options: InputOption[];
  native?: boolean;
  defaultOpen?: boolean;
}>;

const InputSelect = inputField<string | null, HTMLButtonElement | HTMLSelectElement, InputSelectHost>(function InputSelect(p, ref) {
  return p.native
    ? h(InputSelectNative, { ...p, native: true, ref: ref as Ref<HTMLSelectElement> })
    : h(InputSelectList, { ...p, native: false, ref: ref as Ref<HTMLButtonElement> });
}, { empty: null, pick: true }) as ForwardRefExoticComponent<(InputSelectListProps & RefAttributes<HTMLButtonElement>) | (InputSelectNativeProps & RefAttributes<HTMLSelectElement>)>;
Input.Select = InputSelect;

export { InputSelect };
