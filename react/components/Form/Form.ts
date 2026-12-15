import { formClearTimers, formErrorList, formFocus, formGet, formJoin, formNotify, formReset, formShapeAt, formSource, formStore, formStructure, formSubmit } from '../../../core/lib/forms';
import type { FormShapeNode, FormStore, FormStoreProps } from '../../../core/lib/forms';
import { gridFmt } from '../../../core/lib/i18n';
import { cx, omit } from '../../../core/lib/utils';
import { Alert } from '../Alert/Alert';
import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';
import { Input } from '../Input/Input';
import type { InputNamespace } from '../Input/Input';
import type { DateRange } from '../InputDateRange/InputDateRange';
import { FormCtx, FormScopeCtx, formUse, formWarn, useField } from '../../shared/forms';
import type { FieldState, FormHelpers, FormRules, FormServerErrors, FormValues, StandardSchemaV1, StandardSchemaV1Input, StandardSchemaV1Output, UseFieldOptions } from '../../shared/forms';
import { useT } from '../../shared/i18n';
import { React, h, useEffect, useRef, useState } from '../../shared/react';
import type { FormEvent, FormHTMLAttributes, ForwardRefExoticComponent, MouseEvent, ReactElement, ReactNode } from 'react';

/** Value types of the leaf names of a schema in code or JSON */
export interface FormTypeMap {
  string: string;
  number: number | null;
  boolean: boolean;
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:mm */
  time: string | null;
  file: File | null;
  files: File[];
  strings: string[];
  dateRange: DateRange | null;
}
export type FormTypeName = keyof FormTypeMap;

/** A leaf with rules: `{ type: 'string', required: true, minLength: 3 }` */
export interface FormLeafSchema<T extends string = FormTypeName> extends FormRules {
  type: T;
}

/** Schema written in code: type names, leaves with rules, nested objects, and lists as `[itemSchema]` */
export interface FormSchema {
  [key: string]: FormTypeName | FormLeafSchema | FormSchema | readonly FormSchema[];
}

/** Schema imported from JSON. TypeScript widens its strings, so leaf types are not known: see `FormTyped`. */
export interface FormSchemaJson {
  [key: string]: string | FormLeafJson | FormSchemaJson | readonly FormSchemaJson[];
}
export interface FormLeafJson {
  type: string;
  [rule: string]: unknown;
}
/** Gives a JSON schema its values type: `createForm(json as FormTyped<Cadastro>)` */
export type FormTyped<V> = FormSchemaJson & { readonly '~values'?: V };

type FormNode<N> =
  N extends readonly (infer I)[] ? FormNode<I>[]
  : N extends string ? (string extends N ? unknown : N extends FormTypeName ? FormTypeMap[N] : unknown)
  : N extends { readonly type: infer T } ? (T extends FormTypeName ? FormTypeMap[T] : unknown)
  : { -readonly [K in keyof N]: FormNode<N[K]> };

/** The values type of a schema (what `onSubmit` receives) */
export type FormValuesOf<S> = '~values' extends keyof S ? NonNullable<S['~values']> : FormNode<S>;

/** What counts as a leaf value: everything an Input variation holds */
export type FormLeafValue = string | number | boolean | bigint | Date | File | Blob | DateRange | null | undefined | readonly (string | number | boolean | File | null)[];

type FormStrip<T> = Exclude<T, null | undefined>;
type FormKind<T> = [T] extends [FormLeafValue] ? 'leaf'
  : T extends readonly (infer I)[] ? ([FormStrip<I>] extends [FormLeafValue] ? 'leaf' : 'list')
  : T extends object ? 'group' : 'leaf';
type FormItem<T> = T extends readonly (infer I)[] ? FormStrip<I> : never;

/** Every leaf key anywhere in the values */
export type FormNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormNames<FormItem<FormStrip<V[K]>>> : K
}[keyof V & string] : never;
export type FormGroupNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? K | FormGroupNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupNames<FormItem<FormStrip<V[K]>>> : never
}[keyof V & string] : never;
export type FormListNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? K | FormListNames<FormItem<FormStrip<V[K]>>> : never
}[keyof V & string] : never;
/** The values of the group called `N` */
export type FormGroupAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? (K extends N ? FormStrip<V[K]> : never) | FormGroupAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupAt<FormItem<FormStrip<V[K]>>, N> : never
}[keyof V & string] : never;
/** The item values of the list called `N` */
export type FormListAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? (K extends N ? FormItem<FormStrip<V[K]>> : never) | FormListAt<FormItem<FormStrip<V[K]>>, N> : never
}[keyof V & string] : never;
/** The value type of the leaf called `N` */
export type FormValueAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormValueAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormValueAt<FormItem<FormStrip<V[K]>>, N> : (K extends N ? V[K] : never)
}[keyof V & string] : never;

type FormRaw<I, N extends string> = [FormValueAt<I, N>] extends [never] ? unknown : FormValueAt<I, N>;

export type FormInitial<T> = [T] extends [FormLeafValue] ? T
  : T extends readonly (infer I)[] ? FormInitial<I>[]
  : T extends object ? { [K in keyof T]?: FormInitial<T[K]> } : T;

type FormOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type FormBind<C, N extends string> =
  C extends ForwardRefExoticComponent<infer P> ? ForwardRefExoticComponent<FormOmit<P, 'name'> & { name: N }>
  : C extends (props: infer P) => infer R ? (props: FormOmit<P, 'name'> & { name: N }) => R : never;

/** `Input` and every `Input.X` with `name` limited to `N` */
export type FormInput<N extends string> = FormBind<typeof Input, N> & { [K in keyof InputNamespace]: FormBind<InputNamespace[K], N> };

export interface FormListItem {
  index: number;
  count: number;
  remove: () => void;
  move: (to: number) => void;
}

export interface FormListAddState {
  count: number;
  /** `max` reached */
  full: boolean;
}

/** What the function form of Scope and List gives: only the names of that group */
export interface FormScoped<V> {
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormValueAt<V, N>>) => FieldState<FormValueAt<V, N>>;
}

export interface FormScopeOf<V> {
  <N extends FormGroupNames<V>>(props: {
    /** A group of the values: its fields get the name as a prefix (`endereco.cidade`) */
    name: N;
    children?: ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => ReactNode);
  }): ReactElement;
}

export interface FormListOf<V> {
  <N extends FormListNames<V>>(props: {
    /** A list of the values: every item repeats the children with the names prefixed by its index (`telefones[0].numero`) */
    name: N;
    children?: ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => ReactNode);
    /** Adds a secondary button with this label below the items, or a function that draws your own control from `add(initialItem?)` */
    add?: ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => ReactNode);
    /** Most items allowed: the built-in button disables and `add` does nothing past it */
    max?: number;
  }): ReactElement;
}

/** `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same unless a Standard Schema transforms them) */
export interface FormProps<V = FormValues, I = V> extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  children?: ReactNode;
}

export type FormSubmitProps = Omit<ButtonProps, 'type'>;
export type FormResetProps = Omit<ButtonProps, 'type'>;
export interface FormErrorProps {
  className?: string;
}

export interface FormLooseScoped {
  Input: FormInput<string>;
  Scope: FormLooseScope;
  List: FormLooseList;
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>;
}
export interface FormLooseScope {
  (props: { name: string; children?: ReactNode | ((scope: FormLooseScoped) => ReactNode) }): ReactElement;
}
export interface FormLooseList {
  (props: {
    name: string;
    children?: ReactNode | ((scope: FormLooseScoped, item: FormListItem) => ReactNode);
    add?: ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => ReactNode);
    max?: number;
  }): ReactElement;
}

export interface FormParts {
  Submit: (props: FormSubmitProps) => ReactElement;
  Reset: (props: FormResetProps) => ReactElement;
  Error: (props: FormErrorProps) => ReactElement | null;
}

export interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): ReactElement;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
}

export interface FormLooseComponent extends FormParts {
  (props: FormProps): ReactElement;
  Scope: FormLooseScope;
  List: FormLooseList;
}
/** What `createForm` returns: the components typed from the values */
export interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>;
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>;
}

/** The kit createForm returns when the values are not typed */
interface FormLooseKit extends FormParts {
  Form: FormLooseComponent;
  Input: FormInput<string>;
  Scope: FormLooseScope;
  List: FormLooseList;
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>;
}

// Props the Form body reads on top of the public ones: createForm adds the schema.
type FormInnerProps = FormProps & { schema?: ReturnType<typeof formSource> };

function formNeed(name: string): FormStore {
  const s = React.useContext(FormCtx);
  if (!s) throw new Error(name + ' must be used inside Form');
  return s;
}

function formKit(): FormLooseScoped {
  return { Input: Input, Scope: FormScope, List: FormList, useField: useField };
}

function FormSummary(p: { s: FormStore }): ReactElement | null {
  const s = p.s, t = useT();
  formUse(s, function () {
    const l = formErrorList(s);
    return { n: l.length, key: l.map(function (x) { return x.e.path + x.msg; }).join('|'), formError: s.formError, slots: s.slots, submitCount: s.submitCount };
  }, '*');
  const list = formErrorList(s);
  const showList = s.submitCount > 0 && list.length >= 3;
  const show = showList || (!!s.formError && s.slots === 0);
  if (!show) return null;
  return h(Alert, { tone: 'danger', className: 'gds-form-summary', title: showList ? gridFmt(t('form.summary.title', 'Fix {n} errors to continue'), { n: list.length }) : undefined },
    showList && s.formError && s.slots === 0 && h('p', { className: 'gds-form-summary-msg' }, s.formError),
    showList && h('ul', { className: 'gds-form-summary-list' }, list.map(function (x) {
      return h('li', { key: x.e.path }, h('a', {
        className: 'gds-link', href: '#' + x.e.id,
        onClick: function (ev: MouseEvent<HTMLAnchorElement>) { ev.preventDefault(); formFocus(s, x.e); }
      }, x.e.label + ': ' + x.msg));
    })),
    !showList && s.formError);
}

function Form(p: FormInnerProps): ReactElement {
  const t = useT();
  const box = useRef<FormStore | null>(null);
  if (!box.current) box.current = formStore();
  const s = box.current;
  const ks = useState(0), key = ks[0], setKey = ks[1];
  if (!s.setForm) s.setForm = function (el) { s.form = el; };
  // The store reads the handlers loosely: `validate` may return nothing and `onSubmit` takes the values as unknown.
  s.props = p as FormStoreProps; s.t = t;
  s.shape = p.schema ? p.schema.shape : null;
  s.std = p.schema ? p.schema.std : null;
  s.onReset = function () { setKey(function (n) { return n + 1; }); };
  useEffect(function () {
    s.dead = false;
    return function () { s.dead = true; formClearTimers(s); s.gen++; };
  }, []);

  const rest = omit(p, ['initialValues', 'validate', 'onSubmit', 'validateDelay', 'children', 'className', 'schema']);
  return h(FormCtx.Provider, { value: s },
    h(FormScopeCtx.Provider, { value: { prefix: '', initial: p.initialValues || {} } },
      h('form', {
        noValidate: true, ...rest,
        className: cx('gds-form', p.className), onSubmit: function (e: FormEvent<HTMLFormElement>) { formSubmit(s, e); },
        ref: s.setForm
      },
        h(FormSummary, { s: s }),
        h(React.Fragment, { key: key }, p.children))));
}

function FormSubmit(p: FormSubmitProps): ReactElement {
  const s = formNeed('Form.Submit'), t = useT();
  const st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
  return h(Button, {
    type: 'submit', variant: 'primary', ...omit(p, ['children', 'disabled']),
    loading: st.submitting || p.loading,
    disabled: p.disabled
  }, p.children == null ? t('form.submit', 'Submit') : p.children);
}

function FormResetButton(p: FormResetProps): ReactElement {
  const s = formNeed('Form.Reset'), t = useT();
  const st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
  return h(Button, {
    type: 'button', ...omit(p, ['children', 'onClick', 'disabled']),
    disabled: st.submitting || p.disabled,
    onClick: function (e: MouseEvent<HTMLButtonElement>) { if (p.onClick) p.onClick(e); formReset(s); }
  }, p.children == null ? t('form.reset', 'Reset') : p.children);
}

function FormError(p: FormErrorProps): ReactElement | null {
  const s = formNeed('Form.Error');
  const st = formUse(s, function () { return { formError: s.formError }; }, '*');
  useEffect(function () {
    s.slots++;
    formNotify(s, null);
    return function () { s.slots--; formNotify(s, null); };
  }, []);
  return st.formError ? h(Alert, { tone: 'danger', className: cx('gds-form-error', p.className) }, st.formError) : null;
}

const FormScope: FormLooseScope = function FormScope(p) {
  const sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
  const inner = { prefix: formJoin(sc.prefix, p.name), initial: formGet(sc.initial, p.name) || {} };
  return h(FormScopeCtx.Provider, { value: inner }, typeof p.children === 'function' ? p.children(formKit()) : p.children);
};

interface FormListEntry { key: number; initial: unknown }

const FormList: FormLooseList = function FormList(p) {
  const s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
  const path = formJoin(sc.prefix, p.name);
  const seq = useRef(0);
  const ls = useState<FormListEntry[]>(function () {
    const arr = formGet(sc.initial, p.name);
    return (Array.isArray(arr) ? arr : []).map(function (item) { return { key: ++seq.current, initial: item || {} }; });
  }), items = ls[0], setItems = ls[1];

  useEffect(function () {
    if (!s) return;
    s.lists[path] = true;
    if (s.shape) {
      const node = formShapeAt(s.shape, path);
      if (!Array.isArray(node)) formWarn(s, 'list:' + path, 'the list "' + p.name + '" is not in the schema at "' + path + '".');
    }
    formStructure(s);
    return function () { delete s.lists[path]; formStructure(s); };
  }, [s, path]);

  function add(initial?: FormValues) {
    if (p.max != null && items.length >= p.max) return;
    setItems(function (a) { return a.concat([{ key: ++seq.current, initial: initial || {} }]); });
  }
  function removeKey(key: number) {
    if (s) { s.schemaErr = {}; }
    setItems(function (a) { return a.filter(function (x) { return x.key !== key; }); });
  }
  function moveKey(key: number, to: number) {
    if (s) { s.schemaErr = {}; }
    setItems(function (a) {
      const i = a.findIndex(function (x) { return x.key === key; });
      if (i < 0 || to < 0 || to >= a.length) return a;
      const b = a.slice(), x = b.splice(i, 1)[0];
      b.splice(to, 0, x);
      return b;
    });
  }
  const full = p.max != null && items.length >= p.max;
  const control = typeof p.add === 'function' ? p.add(add, { count: items.length, full: full })
    : p.add ? h(Button, { type: 'button', variant: 'secondary', disabled: full, onClick: function () { add(); } }, p.add) : null;

  return h(React.Fragment, null,
    items.map(function (item, i) {
      const helpers: FormListItem = { index: i, count: items.length, remove: function () { removeKey(item.key); }, move: function (to) { moveKey(item.key, to); } };
      return h(FormScopeCtx.Provider, { key: item.key, value: { prefix: path + '[' + i + ']', initial: item.initial } },
        typeof p.children === 'function' ? p.children(formKit(), helpers) : p.children);
    }),
    control);
};

export function createForm<S extends StandardSchemaV1>(schema: S): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>;
export function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>;
export function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>;
export function createForm(source: StandardSchemaV1 | FormShapeNode): FormLooseKit {
  const schema = formSource(source);
  const SchemaForm = Object.assign(function SchemaForm(p: FormProps) { return h(Form, { ...p, schema: schema }); }, {
    Submit: FormSubmit, Reset: FormResetButton, Error: FormError, Scope: FormScope, List: FormList
  });
  return {
    Form: SchemaForm, Input: Input, Scope: FormScope, List: FormList,
    Submit: FormSubmit, Reset: FormResetButton, Error: FormError, useField: useField
  };
}

const FormExport: FormLooseComponent = Object.assign(Form, { Submit: FormSubmit, Reset: FormResetButton, Error: FormError, Scope: FormScope, List: FormList });

export { FormExport as Form };
