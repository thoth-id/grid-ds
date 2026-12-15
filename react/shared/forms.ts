import { FORM_NONE, FORM_RULE_KEYS, formBlur, formChanged, formEntry, formFocus, formGet, formHelpers, formIsLeaf, formJoin, formLeafType, formMergeRules, formNotify, formRule, formShallow, formShapeAt, formStructure, formSubmit, formTypeEmpty, formView } from '../../core/lib/forms';
import type { FormEntry, FormHelpers, FormListener, FormRules, FormStore } from '../../core/lib/forms';
import { React, useEffect, useId, useRef, useState } from './react';


export type { FormEntry, FormHelpers, FormListener, FormRuleOption, FormRules, FormServerErrors, FormStore, FormValidateResult, FormValues, StandardSchemaV1, StandardSchemaV1Failure, StandardSchemaV1Input, StandardSchemaV1Issue, StandardSchemaV1Output, StandardSchemaV1PathSegment, StandardSchemaV1Props, StandardSchemaV1Result, StandardSchemaV1Success, StandardSchemaV1Types } from '../../core/lib/forms';

declare global {
  interface Window { __GRID_DEV?: boolean }
}

export interface UseFieldOptions<T> {
  defaultValue?: T;
  id?: string;
  /** Name shown in the error summary */
  label?: string;
  rules?: FormRules;
  /** The error shows on change instead of on blur (controls without typing) */
  pick?: boolean;
}

export interface FieldState<T> {
  id: string;
  /** Full path, with the enclosing Scope and List: `telefones[0].numero` */
  name: string;
  value: T;
  setValue: (value: T) => void;
  onBlur: () => void;
  /** The error to show now, if any */
  error: string | undefined;
  /** An async rule is running */
  checking: boolean;
  /** True while the form submits */
  disabled: boolean;
  invalid: boolean;
}

export interface FormState extends FormHelpers {
  submitting: boolean;
  submitCount: number;
  formError: string;
  submit: () => Promise<void>;
}

/** The Scope or List around a field: the path prefix and the initial values of that level. */
export interface FormScope { prefix: string; initial: unknown }

export interface FormFieldOptions<T> {
  name: string;
  id?: string;
  value?: T;
  defaultValue?: T;
  rules?: FormRules;
  label?: string;
  pick?: boolean;
  /** The empty value of the field, or a function that returns it */
  empty?: T | (() => T);
}

export interface FormFieldResult<T> extends FieldState<T> {
  entry: FormEntry;
}

type FormNode = string | Record<string, unknown> | null | undefined;

const FormCtx = React.createContext<FormStore | null>(null);
const FormScopeCtx = React.createContext<FormScope | null>(null);

// Development builds of React freeze every element's props. `window.__GRID_DEV` forces the answer, for tests.
function formDev(): boolean {
  if (typeof window !== 'undefined' && window.__GRID_DEV !== undefined) return !!window.__GRID_DEV;
  return Object.isFrozen(React.createElement('i', null).props);
}

function formWarn(s: FormStore, key: string, text: string): void {
  if (!formDev() || s.warned[key]) return;
  s.warned[key] = true;
  if (typeof console !== 'undefined') console.warn('Grid Form: ' + text);
}

// Rules of a schema leaf, built once per node (the pattern becomes a RegExp; an invalid one is dropped).
function formLeafRules(s: FormStore, path: string, node: FormNode): FormRules {
  if (!node || typeof node !== 'object') return {};
  const hit = s.ruleCache[path];
  if (hit && hit.node === node) return hit.rules;
  const out: Record<string, unknown> = {};
  FORM_RULE_KEYS.forEach(function (k: string) {
    if (node[k] === undefined) return;
    if (k !== 'pattern') { out[k] = node[k]; return; }
    const c = formRule('pattern', node[k]);
    if (c) out[k] = c;
    else formWarn(s, 'pattern:' + path, 'the pattern of "' + path + '" is not a valid regular expression.');
  });
  s.ruleCache[path] = { node: node, rules: out };
  return out;
}

// Re-renders the component only when the selected slice changes. key: an entry, or '*' for every change.
function formUse<T extends Record<string, unknown>>(s: FormStore | null, select: () => T, key: FormEntry | '*'): T {
  const st = useState(0), bump = st[1];
  const sel = useRef(select);
  sel.current = select;
  const now = select();
  const last = useRef<T>(now);
  last.current = now;
  useEffect(function () {
    if (!s) return;
    function fn() {
      const n = sel.current();
      if (!formShallow(last.current, n)) { last.current = n; bump(function (x) { return x + 1; }); }
    }
    const l: FormListener = { key: key, fn: fn };
    s.listeners.push(l);
    fn();
    return function () { s.listeners.splice(s.listeners.indexOf(l), 1); };
  }, [s, key]);
  return now;
}

// One hook behind every bound field: registers the entry by name, keeps the value in this component and
// re-renders only for its own error, checking and submitting state.
function useFormField<T>(o: FormFieldOptions<T>): FormFieldResult<T> {
  const s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx);
  const auto = useId(), id = o.id || auto;
  const path = s && sc ? formJoin(sc.prefix, o.name) : o.name;
  const box = useRef<FormEntry | null>(null);
  if (!box.current) box.current = formEntry();
  const e = box.current;
  const vs = useState<T>(function () {
    let init = s && sc ? formGet(sc.initial, o.name) : undefined;
    if (init === undefined) init = o.defaultValue;
    if (init === undefined && o.empty !== undefined) init = typeof o.empty === 'function' ? (o.empty as () => T)() : o.empty;
    if (init === undefined && s && s.shape) {
      const node = formShapeAt(s.shape, path);
      if (formIsLeaf(node)) init = formTypeEmpty(formLeafType(node));
    }
    return init as T;
  });
  const controlled = o.value !== undefined;
  const value = o.value !== undefined ? o.value : vs[0];
  const node = s && s.shape ? formShapeAt(s.shape, path) : undefined;
  e.path = path; e.id = id; e.value = value; e.pick = !!o.pick;
  e.label = typeof o.label === 'string' ? o.label : o.name;
  e.rules = formMergeRules(s ? formLeafRules(s, path, formIsLeaf(node) ? node : null) : {}, o.rules);
  e.set = function (v) { e.value = v; vs[1](v as T); };

  useEffect(function () {
    if (!s) return;
    s.fields[path] = e;
    if (s.shape && !formIsLeaf(formShapeAt(s.shape, path))) {
      formWarn(s, path, 'the field "' + o.name + '" is not in the schema at "' + path + '". Check the name and the Scope or List around it.');
    }
    formStructure(s);
    formNotify(s, null);
    return function () {
      if (s.fields[path] === e) delete s.fields[path];
      formStructure(s);
      formNotify(s, null);
    };
  }, [s, path]);
  useEffect(function () { return function () { clearTimeout(e.timer); e.token++; }; }, []);

  const view = formUse(s, function () { return s ? formView(s, e) : FORM_NONE; }, e);
  useEffect(function () {
    if (s && s.focus === e && !s.submitting) { s.focus = null; formFocus(s, e); }
    if (s && e.seenBuiltin !== e.builtin) { e.seenBuiltin = e.builtin; formNotify(s, e); }
  });

  return {
    id: id, name: path, value: value, error: view.error || undefined, checking: view.checking, disabled: view.submitting,
    invalid: !!view.error, entry: e,
    setValue: function (v) {
      if (!controlled) e.set && e.set(v); else e.value = v;
      if (s) formChanged(s, e, e.pick);
    },
    onBlur: function () { if (s) formBlur(s, e); }
  };
}

// Binds a custom widget to the enclosing Form by name; it works alone outside a Form.
function useField<T = unknown>(name: string, options?: UseFieldOptions<T>): FieldState<T> {
  const o = options || {};
  const f = useFormField<T>({ name: name, id: o.id, defaultValue: o.defaultValue, rules: o.rules, label: o.label, pick: o.pick });
  return { id: f.id, name: f.name, value: f.value, setValue: f.setValue, onBlur: f.onBlur, error: f.error, checking: f.checking, disabled: f.disabled, invalid: f.invalid };
}

function useForm(): FormState {
  const s = React.useContext(FormCtx);
  if (!s) throw new Error('useForm must be used inside Form');
  const v = formUse(s, function () { return { submitting: s.submitting, submitCount: s.submitCount, formError: s.formError }; }, '*');
  const api = formHelpers(s);
  return { submit: function () { return formSubmit(s); }, ...api, ...v };
}

export { FormCtx, FormScopeCtx, formUse, formWarn, useField, useForm, useFormField };
