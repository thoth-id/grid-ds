import { gridFmt } from './i18n';
import type { Translate } from './i18n';

export type FormValues = Record<string, unknown>;

export interface FormRuleOption<T> {
  value: T;
  /** Replaces the built-in message */
  message?: string;
}

export type FormValidateResult = string | boolean | null | undefined | void;

export interface FormRules {
  /** `true`, or the message to show. Empty text, `null`, `false` and empty lists fail */
  required?: boolean | string;
  minLength?: number | FormRuleOption<number>;
  maxLength?: number | FormRuleOption<number>;
  /** Numbers compare as numbers; strings (ISO dates) as text */
  min?: number | string | FormRuleOption<number | string>;
  max?: number | string | FormRuleOption<number | string>;
  /** A RegExp, or a pattern string (from JSON) */
  pattern?: RegExp | string | FormRuleOption<RegExp>;
  /** `true`, or the message to show */
  email?: boolean | string | { message?: string };
  /** Return the error message, or nothing when valid. May return a promise; it runs 300ms after the last change (at once on blur and submit) and only the latest call counts. `values` is the whole form, nested */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
}

/** What `onSubmit` returns or throws to show a server response on the form. Keys are field paths like `endereco.cidade` or `telefones[0].numero` */
export interface FormServerErrors {
  fieldErrors?: Record<string, string>;
  formError?: string;
}

export interface FormHelpers<I = FormValues> {
  setFieldError: (path: string, message?: string) => void;
  setFormError: (message?: string) => void;
  setValue: (path: string, value: unknown) => void;
  /** The raw values of the mounted fields, before any schema parsing */
  getValues: () => I;
  reset: () => void;
}

/** Standard Schema v1 (standardschema.dev), copied here so Grid needs no dependency. zod, valibot and arktype implement it. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>;
}
export interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly version: 1;
  readonly vendor: string;
  readonly validate: (value: unknown) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined;
}
export type StandardSchemaV1Result<Output> = StandardSchemaV1Success<Output> | StandardSchemaV1Failure;
export interface StandardSchemaV1Success<Output> {
  readonly value: Output;
  readonly issues?: undefined;
}
export interface StandardSchemaV1Failure {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>;
}
export interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | StandardSchemaV1PathSegment> | undefined;
}
export interface StandardSchemaV1PathSegment {
  readonly key: PropertyKey;
}
export interface StandardSchemaV1Types<Input = unknown, Output = Input> {
  readonly input: Input;
  readonly output: Output;
}
/** What the form holds while editing (before parsing) */
export type StandardSchemaV1Input<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['input'];
export type StandardSchemaV1Output<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['output'];

/** A schema node: a type name, an object (a leaf is `{ type }`) or a list holding the item node. */
export type FormShapeNode = string | readonly unknown[] | { readonly [key: string]: unknown };

export interface FormEntry {
  path: string;
  id: string;
  label: string;
  value: unknown;
  rules: FormRules;
  builtin: string;
  seenBuiltin: string;
  pick: boolean;
  dirty: boolean;
  touched: boolean;
  revealed: boolean;
  serverErr: string;
  asyncErr: { value: unknown; msg: string } | null;
  validating: boolean;
  token: number;
  timer: number;
  set: ((value: unknown) => void) | null;
}

export interface FormListener { key: FormEntry | '*'; fn: () => void }

export interface FormStoreProps {
  validate?: (values: FormValues) => Record<string, unknown> | null | undefined;
  onSubmit?: (values: unknown, helpers: FormHelpers) => unknown;
  validateDelay?: number;
}

export interface FormStore {
  fields: Record<string, FormEntry>;
  lists: Record<string, unknown>;
  ruleCache: Record<string, { node: unknown; rules: FormRules }>;
  dead: boolean;
  structured: boolean;
  extraErr: unknown;
  schemaFailed: boolean;
  listeners: FormListener[];
  props: FormStoreProps;
  t: Translate;
  shape: FormShapeNode | null | undefined;
  std: StandardSchemaV1Props | null;
  form: HTMLFormElement | null;
  setForm?: (el: HTMLFormElement | null) => void;
  onReset: (() => void) | null;
  warned: Record<string, boolean>;
  submitting: boolean;
  submitCount: number;
  formError: string;
  slots: number;
  busy: boolean;
  gen: number;
  version: number;
  extra: Record<string, unknown>;
  extraV: number;
  schemaErr: Record<string, string>;
  schemaAsync: boolean;
  schemaTok: number;
  schemaTimer: number;
  focus: FormEntry | null;
  helpers: FormHelpers | null;
}

interface FormRuleHit<V = unknown> { value: V; message?: string }

type FormRuleInput = boolean | string | number | RegExp | { value?: string | number | RegExp; message?: string };

// Rules and shape of one schema source: an object (in code or from JSON) or a Standard Schema.
function formIsStandard(src: unknown): src is StandardSchemaV1 {
  return !!src && typeof src === 'object' && '~standard' in src && !!src['~standard'] && typeof (src['~standard'] as StandardSchemaV1Props).validate === 'function';
}

export function formSource(src: StandardSchemaV1 | FormShapeNode | null | undefined): { std: StandardSchemaV1Props | null; shape: FormShapeNode | null | undefined } {
  if (formIsStandard(src)) return { std: src['~standard'], shape: null };
  return { std: null, shape: src };
}

const FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORM_FOCUSABLE = 'input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])';

export const FORM_RULE_KEYS: (keyof FormRules)[] = ['required', 'min', 'max', 'minLength', 'maxLength', 'pattern', 'email', 'validate'];

export const FORM_NONE = { error: '', checking: false, submitting: false };

function formHas(o: object, k: string | number): boolean { return Object.prototype.hasOwnProperty.call(o, k); }

function formEmpty(v: unknown): boolean {
  return v == null || v === false || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
}

export function formJoin(prefix: string, name: string): string {
  return prefix ? prefix + (name.charAt(0) === '[' ? '' : '.') + name : name;
}

// 'telefones[0].numero' -> ['telefones', 0, 'numero']
function formParts(path: string): (string | number)[] {
  return String(path).replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean).map((k) => /^\d+$/.test(k) ? Number(k) : k);
}

export function formGet(obj: unknown, path: string): unknown {
  const parts = formParts(path);
  for (let i = 0; i < parts.length; i++) {
    if (obj == null || typeof obj !== 'object') return undefined;
    obj = Reflect.get(obj, parts[i]);
  }
  return obj;
}

function formPut(obj: object, path: string, value: unknown): void {
  const parts = formParts(path);
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (Reflect.get(cur, parts[i]) == null) Reflect.set(cur, parts[i], typeof parts[i + 1] === 'number' ? [] : {});
    cur = Reflect.get(cur, parts[i]);
  }
  Reflect.set(cur, parts[parts.length - 1], value);
}

function formRegExp(src: string | RegExp): RegExp | null {
  if (src instanceof RegExp) return src;
  try { return new RegExp(src); } catch (x) { return null; }
}

// Rule config: `true`, a message, a bare value or {value, message}. A string is the message for required and email, the value for the others.
export function formRule(key: 'required' | 'email', cfg: FormRuleInput | null | undefined): { message?: string } | null;
export function formRule(key: 'minLength' | 'maxLength', cfg: FormRuleInput | null | undefined): FormRuleHit<number> | null;
export function formRule(key: 'min' | 'max', cfg: FormRuleInput | null | undefined): FormRuleHit<number | string> | null;
export function formRule(key: 'pattern', cfg: FormRuleInput | null | undefined): FormRuleHit<RegExp> | null;
export function formRule(key: string, cfg: FormRuleInput | null | undefined): { value?: unknown; message?: string } | null {
  if (cfg == null || cfg === false) return null;
  if (cfg === true) return {};
  if (key === 'pattern') {
    const src = cfg && typeof cfg === 'object' && !(cfg instanceof RegExp) ? cfg.value : cfg;
    // JSON rules can hold any value here; RegExp coerces it to text.
    const re = formRegExp(src as string | RegExp);
    return re ? { value: re, message: cfg && typeof cfg === 'object' && 'message' in cfg ? cfg.message : undefined } : null;
  }
  if (typeof cfg === 'string') return key === 'required' || key === 'email' ? { message: cfg } : { value: cfg };
  if (typeof cfg === 'number' || cfg instanceof RegExp) return { value: cfg };
  return cfg;
}

// Numbers compare as numbers, ISO dates and other strings as text. NaN never fails a bound.
function formCompare(v: unknown, bound: number | string): number {
  if (typeof bound === 'string') return String(v) < bound ? -1 : String(v) > bound ? 1 : 0;
  const n = Number(v);
  return isNaN(n) ? 0 : n < bound ? -1 : n > bound ? 1 : 0;
}

function formSync(r: FormRules | null | undefined, v: unknown, t: Translate): string {
  if (!r) return '';
  const req = formRule('required', r.required);
  if (req && formEmpty(v)) return req.message || t('form.required', 'This field is required');
  if (formEmpty(v)) return '';
  const len = Array.isArray(v) ? v.length : String(v).length;
  const minLen = formRule('minLength', r.minLength);
  if (minLen && len < minLen.value) return minLen.message || gridFmt(t('form.minLength', 'Enter at least {n} characters'), { n: minLen.value });
  const maxLen = formRule('maxLength', r.maxLength);
  if (maxLen && len > maxLen.value) return maxLen.message || gridFmt(t('form.maxLength', 'Enter at most {n} characters'), { n: maxLen.value });
  const min = formRule('min', r.min);
  if (min && formCompare(v, min.value) < 0) return min.message || gridFmt(t('form.min', 'Enter {n} or more'), { n: min.value });
  const max = formRule('max', r.max);
  if (max && formCompare(v, max.value) > 0) return max.message || gridFmt(t('form.max', 'Enter {n} or less'), { n: max.value });
  const pattern = formRule('pattern', r.pattern);
  if (pattern && !pattern.value.test(String(v))) return pattern.message || t('form.pattern', 'Invalid format');
  const email = formRule('email', r.email);
  if (email && !FORM_EMAIL.test(String(v).trim())) return email.message || t('form.email', 'Enter a valid email address');
  return '';
}

function formAsyncMsg(r: FormValidateResult, t: Translate): string {
  if (typeof r === 'string' && r) return r;
  return r === false ? t('form.invalid', 'Invalid value') : '';
}

function formCopyRule<K extends keyof FormRules>(out: FormRules, b: FormRules, k: K): void { out[k] = b[k]; }

export function formMergeRules(a: FormRules | null | undefined, b: FormRules | null | undefined): FormRules {
  const out: FormRules = { ...a };
  FORM_RULE_KEYS.forEach((k) => { if (b && b[k] !== undefined) formCopyRule(out, b, k); });
  return out;
}

export function formIsLeaf(node: unknown): node is string | { type: string } {
  return typeof node === 'string' || (!!node && typeof node === 'object' && !Array.isArray(node) && 'type' in node && typeof node.type === 'string');
}

// The schema node of a field path ('telefones[0].numero' finds the item of the list 'telefones').
export function formShapeAt(shape: unknown, path: string): unknown {
  let node = shape;
  const parts = formParts(path);
  for (let i = 0; i < parts.length && node != null; i++) {
    if (Array.isArray(node)) node = typeof parts[i] === 'number' ? node[0] : undefined;
    else if (typeof node === 'object' && !formIsLeaf(node) && formHas(node, parts[i])) node = Reflect.get(node, parts[i]);
    else return undefined;
  }
  return node;
}

export function formTypeEmpty(type: string): string | boolean | never[] | null {
  if (type === 'string') return '';
  if (type === 'boolean') return false;
  if (type === 'files' || type === 'strings') return [];
  return null;
}

export function formLeafType(node: string | { type: string }): string { return typeof node === 'string' ? node : node.type; }

export function formEntry(): FormEntry {
  return {
    path: '', id: '', label: '', value: undefined, rules: {}, builtin: '', seenBuiltin: '', pick: false,
    dirty: false, touched: false, revealed: false, serverErr: '', asyncErr: null, validating: false, token: 0, timer: 0, set: null
  };
}

export function formStore(): FormStore {
  return {
    fields: {}, lists: {}, ruleCache: {}, dead: false, structured: false, extraErr: null, schemaFailed: false, listeners: [], props: {}, t: (key) => key, shape: null, std: null, form: null, onReset: null, warned: {},
    submitting: false, submitCount: 0, formError: '', slots: 0, busy: false, gen: 0, version: 0,
    extra: {}, extraV: -1, schemaErr: {}, schemaAsync: false, schemaTok: 0, schemaTimer: 0, focus: null, helpers: null
  };
}

function formEntries(s: FormStore): FormEntry[] { return Object.keys(s.fields).map((k) => s.fields[k]); }

function formEl(s: FormStore, e: FormEntry): HTMLElement | null { return s.form ? s.form.ownerDocument.getElementById(e.id) : null; }

function formByDom(s: FormStore, list: FormEntry[]): FormEntry[] {
  return list.slice().sort((a, b) => {
    const x = formEl(s, a), y = formEl(s, b);
    if (!x || !y || x === y) return 0;
    return x.compareDocumentPosition(y) & 4 ? -1 : 1;
  });
}

// Values of the mounted fields, shaped like the paths: nested objects and lists.
function formValues(s: FormStore): FormValues {
  const out: FormValues = {};
  Object.keys(s.lists).sort((a, b) => a.length - b.length).forEach((p) => {
    if (!Array.isArray(formGet(out, p))) formPut(out, p, []);
  });
  formEntries(s).forEach((e) => { formPut(out, e.path, e.value); });
  return out;
}

export function formNotify(s: FormStore, e?: FormEntry | null): void {
  s.listeners.slice().forEach((l) => { if (!e || l.key === '*' || l.key === e) l.fn(); });
}

export function formClearTimers(s: FormStore): void {
  clearTimeout(s.schemaTimer);
  s.schemaTimer = 0;
  formEntries(s).forEach((e) => { clearTimeout(e.timer); e.timer = 0; e.token++; });
  s.schemaTok++;
}

// Form-level validate(values), computed once per change.
function formExtra(s: FormStore): Record<string, unknown> {
  if (!s.props.validate) return {};
  if (s.extraV !== s.version) {
    s.extraErr = null;
    try { s.extra = s.props.validate(formValues(s)) || {}; } catch (x) {
      s.extra = {};
      s.extraErr = x;
      if (typeof console !== 'undefined') console.error(x);
    }
    s.extraV = s.version;
  }
  return s.extra;
}

function formRuleError(s: FormStore, e: FormEntry): string {
  const extra = formExtra(s);
  const fromExtra = extra[e.path];
  return formSync(e.rules, e.value, s.t) || e.builtin || (typeof fromExtra === 'string' ? fromExtra : '');
}

function formMessage(s: FormStore, e: FormEntry): string {
  if (e.serverErr) return e.serverErr;
  const m = formRuleError(s, e) || s.schemaErr[e.path] || '';
  if (m) return m;
  return e.asyncErr && e.asyncErr.value === e.value ? e.asyncErr.msg : '';
}

export function formView(s: FormStore, e: FormEntry): { error: string; checking: boolean; submitting: boolean } {
  const m = formMessage(s, e), open = s.submitCount > 0 || e.revealed;
  const show = !!m && (open || !!e.serverErr);
  return { error: show ? m : '', checking: !!e.validating && open && !show, submitting: s.submitting };
}

export function formShallow(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  for (const k in a) if (a[k] !== b[k]) return false;
  for (const k in b) if (!(k in a)) return false;
  return true;
}

function formHasAsync(e: FormEntry): boolean { return typeof e.rules.validate === 'function'; }

function formRunAsync(s: FormStore, e: FormEntry): Promise<string> {
  const v = e.value, tok = ++e.token;
  function done(msg: string): string {
    if (e.token === tok) {
      e.asyncErr = { value: v, msg };
      e.validating = false;
      formNotify(s, e);
    }
    return msg;
  }
  return Promise.resolve().then(() => e.rules.validate!(v, formValues(s))).then(
    (r) => done(formAsyncMsg(r, s.t)),
    (x: unknown) => {
      const m = typeof x === 'object' && x !== null && 'message' in x ? x.message : '';
      return done((typeof m === 'string' && m) || s.t('form.invalid', 'Invalid value'));
    });
}

// Later calls win: every call bumps the token, so slower earlier answers are dropped.
function formSchedule(s: FormStore, e: FormEntry, now: boolean): void {
  clearTimeout(e.timer);
  e.timer = 0;
  if (!formHasAsync(e)) return;
  e.token++;
  if (formSync(e.rules, e.value, s.t)) { e.validating = false; return; }
  e.validating = true;
  function fire(): void {
    if (formSync(e.rules, e.value, s.t) || e.builtin) { e.validating = false; formNotify(s, e); return; }
    formRunAsync(s, e);
  }
  if (now) fire();
  else {
    const wait = s.props.validateDelay != null ? s.props.validateDelay : 300;
    e.timer = setTimeout(() => { e.timer = 0; fire(); }, wait);
  }
}

// 'telefones[0].numero' from a Standard Schema issue path
function formIssueMap(issues?: readonly StandardSchemaV1Issue[]): Record<string, string> {
  const out: Record<string, string> = {};
  (issues || []).forEach((i) => {
    let path = '';
    (i.path || []).forEach((seg) => {
      const k = seg && typeof seg === 'object' ? seg.key : seg;
      path += typeof k === 'number' ? '[' + k + ']' : (path ? '.' : '') + String(k);
    });
    if (!formHas(out, path)) out[path] = i.message;
  });
  return out;
}

// A validator that throws or rejects must not leave the form locked: report it and show the generic message.
function formCrash(s: FormStore, x: unknown): void {
  s.busy = false;
  s.submitting = false;
  s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
  if (typeof console !== 'undefined') console.error(x);
  formNotify(s, null);
}

function formStdRun(std: StandardSchemaV1Props, values: FormValues): Promise<StandardSchemaV1Result<unknown>> {
  return new Promise((resolve) => { resolve(std.validate(values)); });
}

function formIsThenable<T>(r: T | PromiseLike<T>): r is PromiseLike<T> {
  return !!r && typeof r === 'object' && 'then' in r && typeof r.then === 'function';
}

// Standard Schema check while editing. A synchronous schema runs at once; an async one waits like an async rule.
function formSchemaCheck(s: FormStore, now: boolean): void {
  const std = s.std;
  if (!std) return;
  clearTimeout(s.schemaTimer);
  s.schemaTimer = 0;
  const tok = ++s.schemaTok;
  function fail(x: unknown): void {
    if (!s.schemaFailed) {
      s.schemaFailed = true;
      if (typeof console !== 'undefined') console.error(x);
    }
    s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
    formNotify(s, null);
  }
  function apply(res: StandardSchemaV1Result<unknown> | null): void {
    s.schemaFailed = false;
    s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
    formNotify(s, null);
  }
  function run(): void {
    s.schemaTimer = 0;
    let r: StandardSchemaV1Result<unknown> | Promise<StandardSchemaV1Result<unknown>>;
    try { r = std!.validate(formValues(s)); } catch (x) { fail(x); return; }
    if (formIsThenable(r)) {
      s.schemaAsync = true;
      r.then((res) => { if (tok === s.schemaTok) apply(res); }, (x: unknown) => { if (tok === s.schemaTok) fail(x); });
    } else apply(r);
  }
  if (s.schemaAsync && !now) s.schemaTimer = setTimeout(run, s.props.validateDelay != null ? s.props.validateDelay : 300);
  else run();
}

// A field or list item appeared, left or moved: values and form-level errors change with it.
export function formStructure(s: FormStore): void {
  s.version++;
  if (s.structured) return;
  s.structured = true;
  Promise.resolve().then(() => {
    s.structured = false;
    if (s.dead) return;
    formSchemaCheck(s, true);
    formNotify(s, null);
  });
}

export function formChanged(s: FormStore, e: FormEntry, reveal?: boolean): void {
  s.version++;
  e.dirty = true;
  e.serverErr = '';
  if (reveal) e.revealed = true;
  formSchedule(s, e, false);
  formSchemaCheck(s, false);
  formNotify(s, s.props.validate || s.std ? null : e);
}

export function formBlur(s: FormStore, e: FormEntry): void {
  e.touched = true;
  if (e.dirty) e.revealed = true;
  if (e.timer) formSchedule(s, e, true);
  if (s.schemaTimer) formSchemaCheck(s, true);
  formNotify(s, e);
}

export function formFocus(s: FormStore, e: FormEntry): void {
  let el = formEl(s, e);
  if (el && !el.matches(FORM_FOCUSABLE)) el = el.querySelector<HTMLElement>(FORM_FOCUSABLE);
  if (el && el.focus) el.focus();
}

function formSetFieldError(s: FormStore, path: string, msg?: string): void {
  const e = s.fields[path];
  if (!e) return;
  e.serverErr = msg || '';
  formNotify(s, e);
}

function formSetValue(s: FormStore, path: string, v: unknown): void {
  const e = s.fields[path];
  if (!e || !e.set) return;
  e.set(v);
  formChanged(s, e, false);
}

export function formReset(s: FormStore): void {
  formClearTimers(s);
  s.gen++;
  s.busy = false;
  s.fields = {};
  s.submitting = false; s.submitCount = 0; s.formError = ''; s.schemaErr = {}; s.version++; s.focus = null;
  if (s.onReset) s.onReset();
  formNotify(s, null);
}

export function formHelpers(s: FormStore): FormHelpers {
  if (!s.helpers) {
    s.helpers = {
      setFieldError: (path, msg) => { formSetFieldError(s, path, msg); },
      setFormError: (msg) => { s.formError = msg || ''; formNotify(s, null); },
      setValue: (path, v) => { formSetValue(s, path, v); },
      getValues: () => formValues(s),
      reset: () => { formReset(s); }
    };
  }
  return s.helpers;
}

function formFinish(s: FormStore, r: unknown, thrown: boolean, g: number): void {
  if (s.gen !== g) return;
  s.busy = false;
  s.submitting = false;
  // What onSubmit returned or threw: the user's code, so the shape is only checked by use.
  const obj = r && typeof r === 'object' ? r as FormServerErrors : null;
  const fe = obj && obj.fieldErrors, ge = obj && typeof obj.formError === 'string' ? obj.formError : '';
  if (fe || ge) {
    const known: FormEntry[] = [], rest: string[] = [];
    Object.keys(fe || {}).forEach((p) => {
      if (s.fields[p]) { s.fields[p].serverErr = fe![p]; known.push(s.fields[p]); } else rest.push(fe![p]);
    });
    s.formError = ge || rest.join(' ');
    s.focus = formByDom(s, known)[0] || null;
  } else if (thrown) s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
  formNotify(s, null);
}

function formSend(s: FormStore, values: unknown, g: number): Promise<void> {
  return new Promise((resolve) => { resolve(s.props.onSubmit && s.props.onSubmit(values, formHelpers(s))); })
    .then((r) => { formFinish(s, r, false, g); }, (x: unknown) => { formFinish(s, x, true, g); });
}

export function formSubmit(s: FormStore, ev?: { preventDefault?: () => void } | null): Promise<void> {
  if (ev && ev.preventDefault) ev.preventDefault();
  if (s.busy) return Promise.resolve();
  s.busy = true;
  const g = s.gen;
  function crash(x: unknown): void { if (s.gen === g) formCrash(s, x); }
  try {
    formClearTimers(s);
    s.submitCount++; s.formError = ''; s.submitting = true;
    s.extraV = -1;
    const entries = formEntries(s), snap = formValues(s), sync: Record<string, string> = {};
    entries.forEach((e) => {
      e.serverErr = '';
      const m = formRuleError(s, e);
      if (m) sync[e.path] = m;
    });
    if (s.extraErr) throw s.extraErr;
    formNotify(s, null);
    const jobs = entries.filter((e) => !sync[e.path] && formHasAsync(e)).map((e) => {
      return formRunAsync(s, e).then((msg) => ({ e, msg }));
    });
    const schema = s.std ? formStdRun(s.std, snap) : Promise.resolve(null);
    return Promise.all([Promise.all(jobs), schema]).then((r) => {
      if (s.gen !== g) return;
      const bad: Record<string, string> = { ...sync }, rest: string[] = [], res = r[1];
      r[0].forEach((x) => { if (x.msg) bad[x.e.path] = x.msg; });
      s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
      Object.keys(s.schemaErr).forEach((p) => {
        if (!s.fields[p]) rest.push(s.schemaErr[p]);
        else if (!bad[p]) bad[p] = s.schemaErr[p];
      });
      const list = Object.keys(bad).map((p) => s.fields[p]).filter(Boolean);
      if (list.length || rest.length) {
        s.busy = false;
        s.submitting = false;
        if (rest.length) s.formError = rest.join(' ');
        s.focus = formByDom(s, list)[0] || null;
        formNotify(s, null);
        return;
      }
      return formSend(s, res && res.issues === undefined && 'value' in res ? res.value : snap, g);
    }).then(undefined, crash);
  } catch (x) {
    crash(x);
    return Promise.resolve();
  }
}

// Fields with a visible error, in document order.
export function formErrorList(s: FormStore): { e: FormEntry; msg: string }[] {
  const out: { e: FormEntry; msg: string }[] = [];
  formByDom(s, formEntries(s)).forEach((e) => {
    const v = formView(s, e);
    if (v.error) out.push({ e, msg: v.error });
  });
  return out;
}
