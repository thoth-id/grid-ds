import type { IconName } from '../../core/lib/icons';
import { IconButton } from '../components/IconButton/IconButton';
import { useDismiss } from './hooks';
import { Icon } from './icon';
import { inputAddon, inputAttrs, inputCall, inputChain, inputRef, inputWrap } from './input';
import type { InputAffixProps, InputHost } from './input';
import { React, h, useEffect, useRef, useState } from './react';
import type { ButtonHTMLAttributes, ForwardedRef, InputHTMLAttributes, KeyboardEvent, ReactElement, ReactNode, RefAttributes } from 'react';

export interface PickerStateProps {
  locked?: boolean;
  disabled?: boolean;
  defaultOpen?: boolean;
}

export interface PickerState {
  open: boolean;
  frozen: boolean;
  wrap: { current: HTMLDivElement | null };
  btn: { current: HTMLButtonElement | null };
  setRef: (el: HTMLButtonElement | null) => void;
  user: { current: boolean };
  shut: () => void;
  show: () => void;
  close: () => void;
  toggle: () => void;
}

// State of a picker with a popover. onShow and onShut run when it opens and closes (to set up and reset what the popover keeps).
function pickerState(p: PickerStateProps, ref: ForwardedRef<HTMLButtonElement>, onShow?: () => void, onShut?: () => void): PickerState {
  const frozen = !!(p.locked || p.disabled);
  const os = useState(!!p.defaultOpen && !frozen), raw = os[0], setOpen = os[1];
  const wrap = useRef<HTMLDivElement>(null), btn = useRef<HTMLButtonElement>(null), user = useRef(false), setRef = inputRef(ref, btn);
  const open = raw && !frozen;
  function shut() { setOpen(false); if (onShut) onShut(); }
  useDismiss(wrap, open, shut);
  useEffect(function () { if (frozen && raw) shut(); }, [frozen]);
  const st: PickerState = {
    open: open, frozen: frozen, wrap: wrap, btn: btn, setRef: setRef, user: user, shut: shut,
    show: function () { if (frozen) return; user.current = true; if (onShow) onShow(); setOpen(true); },
    close: function () { shut(); if (btn.current) btn.current.focus(); },
    toggle: function () { if (open) shut(); else st.show(); }
  };
  return st;
}

// Native attributes of a button that stands in for an input (the trigger of a picker, the browse button of a file field).
function pickerAttrs<V>(p: InputHost<V, HTMLButtonElement>, id: string): Omit<InputHTMLAttributes<HTMLButtonElement>, 'type'> {
  return {
    ...inputAttrs(p, id, {}),
    required: undefined, 'aria-required': p.required || undefined, name: undefined, placeholder: undefined, autoComplete: undefined, readOnly: undefined, maxLength: undefined, minLength: undefined
  };
}

// The button that opens the popover. clear, when given, runs on Delete and Backspace.
function pickerTrigger<V>(p: InputHost<V, HTMLButtonElement>, id: string, st: PickerState, body: ReactNode, icon: IconName, clear?: () => void): ReactElement {
  const attrs: ButtonHTMLAttributes<HTMLButtonElement> & RefAttributes<HTMLButtonElement> = {
    ...pickerAttrs(p, id),
    ref: st.setRef, type: 'button', className: 'gds-input gds-trigger',
    role: 'combobox', 'aria-haspopup': 'dialog', 'aria-expanded': st.open, 'aria-controls': st.open ? id + '-pop' : undefined,
    onClick: inputChain(p, 'onClick', st.toggle),
    onKeyDown: function (e: KeyboardEvent<HTMLButtonElement>) {
      inputCall(p, 'onKeyDown', e);
      if (e.defaultPrevented || st.frozen) return;
      if (e.key === 'ArrowDown' && !st.open) { e.preventDefault(); st.show(); }
      else if (clear && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); clear(); }
    }
  };
  return h('button', attrs, body, h(Icon, { name: icon }));
}

// Trigger and popover in one box, with prefix, suffix, a clear button and the hidden inputs around it.
// The affix is always there so the trigger is not remounted when the clear button comes and goes.
function pickerShell(p: Parameters<typeof inputWrap>[0] & InputAffixProps, id: string, st: PickerState, trigger: ReactNode, pop: ReactNode, trail?: ReactNode, hidden?: ReactNode): ReactElement {
  const box = h('div', {
    className: 'gds-pop-wrap', ref: st.wrap,
    onKeyDown: function (e: KeyboardEvent<HTMLDivElement>) { if (e.key === 'Escape' && st.open) { e.preventDefault(); e.stopPropagation(); st.close(); } }
  }, trigger, pop);
  const affix = h('div', { className: 'gds-affix' }, p.prefix ? inputAddon(p.prefix) : null, box, p.suffix ? inputAddon(p.suffix) : null, trail);
  return inputWrap(p, id, h(React.Fragment, null, affix, hidden));
}

// Accessible name of a popover: aria-label, else the field label by id (a ReactNode label cannot go in aria-label), else the fallback text.
function pickerName(p: { 'aria-label'?: string; label?: ReactNode }, id: string, fallback: string): { 'aria-label': string } | { 'aria-labelledby': string } {
  if (p['aria-label']) return { 'aria-label': p['aria-label'] };
  return p.label ? { 'aria-labelledby': id + '-label' } : { 'aria-label': fallback };
}

function pickerClear(label: string, on: () => void): ReactElement {
  return h(IconButton, { icon: 'close', 'aria-label': label, onClick: on });
}

export { pickerAttrs, pickerClear, pickerName, pickerShell, pickerState, pickerTrigger };
