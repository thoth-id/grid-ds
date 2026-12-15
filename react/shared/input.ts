import { cx } from '../../core/lib/utils';
import { Field } from './field';
import type { FieldTexts } from './field';
import { FormCtx, useFormField } from './forms';
import type { FormEntry, FormRules, FormValidateResult, FormValues } from './forms';
import { useControlled } from './hooks';
import { useT } from './i18n';
import { React, h, useId, useRef, useState } from './react';
import type { ChangeEvent, ChangeEventHandler, CSSProperties, FocusEvent, FocusEventHandler, ForwardedRef, HTMLAttributes, InputHTMLAttributes, KeyboardEvent, KeyboardEventHandler, MouseEvent, ReactElement, ReactNode } from 'react';

export type InputSize = 'sm' | 'md' | 'lg';

/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
export interface InputCommonProps<V, E extends HTMLElement> extends FieldTexts {
  id?: string;
  /** Binds the field to Form and to a plain HTML form */
  name?: string;
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  onBlur?: FocusEventHandler<E>;
  onFocus?: FocusEventHandler<E>;
  onKeyDown?: KeyboardEventHandler<E>;
  placeholder?: string;
  required?: boolean;
  /** Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form. */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
  disabled?: boolean;
  /** Value locked: no edit border, neutral background. Still focusable, selectable and submitted; ignores every change. */
  locked?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize;
  /** Goes to the outer wrapper */
  className?: string;
  /** Goes to the outer wrapper */
  style?: CSSProperties;
  'aria-label'?: string;
  'data-testid'?: string;
}

/** Adornments of the variations that draw a text box */
export interface InputAffixProps {
  prefix?: ReactNode;
  suffix?: ReactNode;
}

/**
 * `X` holds the props of one variation (they may replace common ones). `N` is the native attributes of the element:
 * `nativeProps` omits every top-level key, so repeating a top-level prop inside it is a type error.
 */
export type InputBaseProps<V, E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> =
  Omit<InputCommonProps<V, E>, keyof X> & X & {
    /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
    nativeProps?: Omit<N, keyof InputCommonProps<V, E> | keyof X | 'value' | 'defaultValue' | 'onChange' | 'prefix' | 'suffix' | 'readOnly' | 'checked' | 'defaultChecked' | 'children' | 'dangerouslySetInnerHTML'>;
  };

/** Text variations also take the native change event */
export type InputTextProps<E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> =
  InputBaseProps<string, E, X & { onChange?: ChangeEventHandler<E> }, N>;

/** Native attributes of the text input variations (the element type is fixed by each variation) */
export type InputTextNative = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

interface InputEvents<E extends HTMLElement> {
  onBlur: FocusEvent<E>;
  onFocus: FocusEvent<E>;
  onKeyDown: KeyboardEvent<E>;
  onChange: ChangeEvent<E>;
  onClick: MouseEvent<E>;
}

type InputHandlerName = keyof InputEvents<HTMLElement>;

type InputHandlers<E extends HTMLElement> = { [K in InputHandlerName]?: (e: InputEvents<E>[K]) => void };

/** The props the helpers of this file read, on top of InputCommonProps. A variation passes its own props. */
export type InputHost<V, E extends HTMLElement> = InputCommonProps<V, E> & InputAffixProps & InputHandlers<E> & {
  nativeProps?: InputHandlers<E> & { 'aria-describedby'?: string };
  maxLength?: number;
  minLength?: number;
  min?: number | string;
  max?: number | string;
  formEntry?: FormEntry;
};

type InputWrapProps = Pick<InputCommonProps<unknown, HTMLElement>, 'label' | 'hint' | 'error' | 'style' | 'size' | 'locked' | 'className'>;

type InputAttrs = Record<string, unknown>;

/** Where a text variation hands its state to the lead, trail and keydown hooks of inputText. */
export interface InputTextCtx {
  value: string;
  set: (value: string) => void;
  focus: () => void;
}

export interface InputTextConfig<E extends HTMLInputElement | HTMLTextAreaElement> {
  tag?: 'input' | 'textarea';
  /** Default attributes of the element */
  attrs?: InputAttrs;
  cls?: string;
  wrap?: string;
  /** Format check: false shows `message` once the field is blurred */
  check?: (value: string) => boolean;
  message?: string;
  lead?: (ctx: InputTextCtx) => ReactNode;
  trail?: (ctx: InputTextCtx) => ReactNode;
  keydown?: (e: KeyboardEvent<E>, ctx: InputTextCtx) => void;
}

export interface InputFieldConfig<V, P> {
  /** The empty value (or a function of the props) a Form starts the field with */
  empty?: V | ((p: P) => V);
  /** A control without typing, whose error shows on change */
  pick?: boolean;
}

function inputId(p: { id?: string }): string {
  const auto = useId();
  return p.id || auto;
}

function inputDefined(o: InputAttrs): InputAttrs {
  const r: InputAttrs = {};
  for (const k in o) { if (o[k] !== undefined) r[k] = o[k]; }
  return r;
}

// Calls the nativeProps handler, then the top-level one, for components that own the event.
function inputCall<V, E extends HTMLElement, K extends InputHandlerName>(p: InputHost<V, E>, name: K, e: InputEvents<E>[K]): void {
  const top: InputHandlers<E> = p, native: InputHandlers<E> = p.nativeProps || {};
  const n = native[name], own = top[name];
  if (n) n(e);
  if (own) own(e);
}

function inputBoth<V, E extends HTMLElement, K extends InputHandlerName>(p: InputHost<V, E>, name: K): ((e: InputEvents<E>[K]) => void) | undefined {
  const top: InputHandlers<E> = p, native: InputHandlers<E> = p.nativeProps || {};
  if (!top[name] && !native[name]) return undefined;
  return function (e) { inputCall(p, name, e); };
}

// Handler that runs the nativeProps one first and skips fn when it called preventDefault.
function inputChain<V, E extends HTMLElement, K extends InputHandlerName>(p: InputHost<V, E>, name: K, fn: (e: InputEvents<E>[K]) => void): (e: InputEvents<E>[K]) => void {
  const native: InputHandlers<E> = p.nativeProps || {};
  return function (e) {
    const n = native[name];
    if (n) n(e);
    if (!e.defaultPrevented) fn(e);
  };
}

const INPUT_KEYS_MOVE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' '];

// Blocks the keys that change the value of a locked control, and nothing else (copy, find, reload, Tab, Escape and Enter go through).
function inputLockKeys(e: KeyboardEvent<HTMLElement>, typeahead?: boolean): void {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (INPUT_KEYS_MOVE.indexOf(e.key) >= 0 || (typeahead && e.key.length === 1)) e.preventDefault();
}

// Ids of the hint or error text plus the ones passed in nativeProps, space separated, no duplicates.
function inputDescribedBy<V, E extends HTMLElement>(p: InputHost<V, E>, id: string): string | undefined {
  const ids: string[] = [];
  ((p.nativeProps && p.nativeProps['aria-describedby']) || '').split(/\s+/).concat((p.error || p.hint) ? [id + '-d'] : []).forEach(function (x) {
    if (x && ids.indexOf(x) < 0) ids.push(x);
  });
  return ids.length ? ids.join(' ') : undefined;
}

// Native attributes of the field element. Later sources win: defaults, then nativeProps, then the top-level props.
function inputAttrs<V, E extends HTMLElement>(p: InputHost<V, E>, id: string, defaults?: InputAttrs): InputAttrs {
  return {
    ...defaults, ...p.nativeProps, ...inputDefined({
      id: id, name: p.name, placeholder: p.placeholder, autoFocus: p.autoFocus, autoComplete: p.autoComplete,
      maxLength: p.maxLength, minLength: p.minLength,
      required: p.required || undefined,
      disabled: p.disabled || undefined,
      readOnly: p.locked || undefined, 'aria-readonly': p.locked || undefined,
      'aria-label': p['aria-label'], 'data-testid': p['data-testid'],
      'aria-invalid': p.error ? true : undefined,
      'aria-describedby': inputDescribedBy(p, id),
      onBlur: inputBoth(p, 'onBlur'), onFocus: inputBoth(p, 'onFocus'), onKeyDown: inputBoth(p, 'onKeyDown')
    })
  };
}

// Attributes of a fieldset that holds native inputs (radio, choice cards). The inputs take the focus, so autoFocus and the text-only attributes stay off it.
function inputGroupAttrs<V, E extends HTMLElement>(p: InputHost<V, E>, id: string): InputAttrs {
  return {
    ...inputAttrs(p, id),
    name: undefined, placeholder: undefined, autoComplete: undefined, autoFocus: undefined, required: undefined, readOnly: undefined,
    'aria-readonly': undefined
  };
}

// Index of the option that takes the tab stop: the selected one, else the first enabled one.
function inputGroupStop<T>(opts: { value: T; disabled?: boolean }[], isOn: (value: T) => boolean): number {
  let first = -1;
  for (let i = 0; i < opts.length; i++) {
    if (opts[i].disabled) continue;
    if (isOn(opts[i].value)) return i;
    if (first < 0) first = i;
  }
  return first;
}

// Label, hint and error around a control, with className and style on the outer wrapper.
function inputWrap(p: InputWrapProps, id: string, body: ReactNode, cls?: string): ReactElement {
  return h(Field, {
    id: id, label: p.label, hint: p.hint, error: p.error, style: p.style,
    className: cx(cls, p.size === 'sm' && 'gds-size-sm', p.size === 'lg' && 'gds-size-lg', p.locked && 'is-locked', p.className)
  }, body);
}

function inputAddon(node: ReactNode): ReactElement { return h('span', { className: 'gds-addon' }, node); }

// Joins prefix, suffix and extra nodes to a control.
function inputBox(p: InputAffixProps, control: ReactNode, lead?: ReactNode, trail?: ReactNode): ReactNode {
  const l = p.prefix ? inputAddon(p.prefix) : lead, r = p.suffix ? inputAddon(p.suffix) : null;
  if (!l && !r && !trail) return control;
  return h('div', { className: 'gds-affix' }, l, control, r, trail);
}

// Hidden native input so a plain HTML form submits the value of a custom widget (an array makes one input per item).
function inputHidden(name: string | undefined, value: unknown, disabled?: boolean): ReactElement[] | null {
  if (!name) return null;
  return (Array.isArray(value) ? value : [value]).map(function (v, i) {
    return h('input', { key: i, type: 'hidden', name: name, value: v == null ? '' : String(v), disabled: disabled || undefined });
  });
}

// One stable ref callback that fills both the forwarded ref and an internal one.
function inputRef<E extends HTMLElement>(ref: ForwardedRef<E> | undefined, own: { current: E | null }): (el: E | null) => void {
  return React.useCallback(function (el: E | null) {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  }, [ref]);
}

// Shared body of the text variations. cfg: tag, attrs (defaults), cls, wrap, check + message, lead(ctx), trail(ctx), keydown(e, ctx).
function inputText<E extends HTMLInputElement | HTMLTextAreaElement>(p: InputHost<string, E>, ref: ForwardedRef<E>, cfg: InputTextConfig<E>): ReactElement {
  const id = inputId(p);
  const vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), value = vs[0], setValue = vs[1];
  const bs = useState(false), blurred = bs[0], setBlurred = bs[1];
  const own = useRef<E | null>(null), setRef = inputRef(ref, own);
  const bad = cfg.check && value && !p.locked && !cfg.check(value) ? cfg.message : '';
  inputReport(p, bad);
  const q = bad && blurred && !p.error ? { ...p, error: bad } : p;
  const ctx: InputTextCtx = {
    value: value,
    set: function (v) { setValue(v); if (p.onValueChange) p.onValueChange(v); },
    focus: function () { if (own.current) own.current.focus(); }
  };
  const el = h(cfg.tag || 'input', {
    ...inputAttrs(q, id, cfg.attrs),
    ref: setRef, value: value, className: cx('gds-input', cfg.cls),
    onChange: function (e: ChangeEvent<E>) {
      if (p.locked) return;
      setValue(e.target.value);
      inputCall(p, 'onChange', e);
      if (p.onValueChange) p.onValueChange(e.target.value);
    },
    onBlur: function (e: FocusEvent<E>) { setBlurred(true); inputCall(p, 'onBlur', e); },
    onKeyDown: function (e: KeyboardEvent<E>) {
      inputCall(p, 'onKeyDown', e);
      if (cfg.keydown && !p.locked && !p.disabled) cfg.keydown(e, ctx);
    }
  });
  const body = cfg.tag === 'textarea' ? el : inputBox(q, el, cfg.lead && cfg.lead(ctx), cfg.trail && cfg.trail(ctx));
  return inputWrap(q, id, body, cfg.wrap);
}

// Field rules a variation exposes through its own props.
function inputRules<V>(p: { required?: boolean | string; minLength?: number; maxLength?: number; min?: number | string; max?: number | string; validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult> }): FormRules {
  const r: FormRules = {};
  function on(v: unknown) { return v != null && v !== false; }
  if (on(p.required)) r.required = p.required;
  if (on(p.minLength)) r.minLength = p.minLength;
  if (on(p.maxLength)) r.maxLength = p.maxLength;
  if (on(p.min)) r.min = p.min;
  if (on(p.max)) r.max = p.max;
  if (on(p.validate)) r.validate = p.validate as FormRules['validate'];
  return r;
}

// A variation tells the Form about its own format check (email, url, mask) so submit can stop on it.
function inputReport<V, E extends HTMLElement>(p: InputHost<V, E>, message?: string): void {
  if (p.formEntry) p.formEntry.builtin = message || '';
}

// Wraps the render function of a variation so that, inside a Form, a field with a `name` registers itself by name.
// cfg.empty: the empty value (or a function of the props); cfg.pick: a control without typing, whose error shows on change.
// Outside a Form, or without a name, the variation renders as it is.
function inputField<V, E extends HTMLElement, P extends InputHost<V, E>>(render: (p: P, ref: ForwardedRef<E>) => ReactElement, cfg?: InputFieldConfig<V, P>) {
  const o = cfg || {};
  const empty = o.empty;
  // forwardRef hands the render function the props without ref; P has none.
  const Plain = React.forwardRef<E, P>(function (p, ref) { return render(p as P, ref); });
  const Bound = React.forwardRef<E, P>(function InputBound(props, ref) {
    const p = props as P;
    const t = useT();
    const f = useFormField<V>({
      name: p.name || '', id: p.id, value: p.value, defaultValue: p.defaultValue, rules: inputRules(p), label: typeof p.label === 'string' ? p.label : undefined, pick: o.pick,
      empty: typeof empty === 'function' ? function () { return (empty as (p: P) => V)(p); } : empty
    });
    const q: P = {
      ...p, id: f.id, name: f.name, value: f.value, defaultValue: undefined, validate: undefined, formEntry: f.entry,
      error: f.error || p.error,
      hint: f.checking ? t('form.checking', 'Checking...') : p.hint,
      disabled: f.disabled || p.disabled,
      onValueChange: function (v: V) { f.setValue(v); if (p.onValueChange) p.onValueChange(v); },
      onBlur: function (e: FocusEvent<E>) { f.onBlur(); if (p.onBlur) p.onBlur(e); }
    };
    return render(q, ref);
  });
  return React.forwardRef<E, P>(function InputField(p, ref) {
    const bound = !!React.useContext(FormCtx) && !!p.name;
    return h(bound ? Bound : Plain, { ...p, ref: ref });
  });
}

export { inputAddon, inputAttrs, inputBox, inputCall, inputChain, inputField, inputGroupAttrs, inputGroupStop, inputHidden, inputId, inputLockKeys, inputRef, inputReport, inputText, inputWrap };
