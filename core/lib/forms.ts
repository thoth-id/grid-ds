import { gridFmt } from './i18n'
import type { Translate } from './i18n'

export type FormValues = Record<string, unknown>

export interface FormRuleOption<T> {
  /** Replaces the built-in message */
  message?: string
  value: T
}

export interface FormRuleMessage {
  message?: string
}

export type FormRuleBound =
  | FormRuleOption<number | string>
  | number
  | string

export type FormRuleEmail =
  | boolean
  | FormRuleMessage
  | string

export type FormRulePattern =
  | FormRuleOption<RegExp>
  | RegExp
  | string

export type FormValidateResult =
  | boolean
  | null
  | string
  | undefined
  | void

export interface FormRules {
  /** `true`, or the message to show */
  email?: FormRuleEmail
  /** Numbers compare as numbers; strings (ISO dates) as text */
  max?: FormRuleBound
  maxLength?: number | FormRuleOption<number>
  /** Numbers compare as numbers; strings (ISO dates) as text */
  min?: FormRuleBound
  minLength?: number | FormRuleOption<number>
  /** A RegExp, or a pattern string (from JSON) */
  pattern?: FormRulePattern
  /** `true`, or the message to show. Empty text, `null`, `false` and empty lists fail */
  required?: boolean | string
  /**
   * Return the error message, or nothing when valid. May return a promise;
   * it runs 300ms after the last change (at once on blur and submit)
   * and only the latest call counts. `values` is the whole form, nested
   */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>
}

/**
 * What `onSubmit` returns or throws to show a server response on the form.
 * Keys are field paths like `endereco.cidade` or `telefones[0].numero`
 */
export interface FormServerErrors {
  fieldErrors?: Record<string, string>
  formError?: string
}

export interface FormHelpers<I = FormValues> {
  /** The raw values of the mounted fields, before any schema parsing */
  getValues: () => I
  reset: () => void
  setFieldError: (path: string, message?: string) => void
  setFormError: (message?: string) => void
  setValue: (path: string, value: unknown) => void
}

/**
 * Standard Schema v1 (standardschema.dev), copied here so Grid needs no dependency.
 * zod, valibot and arktype implement it.
 */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>
}

export interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined
  readonly validate: (value: unknown) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>
  readonly vendor: string
  readonly version: 1
}

export type StandardSchemaV1Result<Output> = StandardSchemaV1Success<Output> | StandardSchemaV1Failure

export interface StandardSchemaV1Success<Output> {
  readonly issues?: undefined
  readonly value: Output
}

export interface StandardSchemaV1Failure {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>
}

export interface StandardSchemaV1Issue {
  readonly message: string
  readonly path?: ReadonlyArray<PropertyKey | StandardSchemaV1PathSegment> | undefined
}

export interface StandardSchemaV1PathSegment {
  readonly key: PropertyKey
}

export interface StandardSchemaV1Types<Input = unknown, Output = Input> {
  readonly input: Input
  readonly output: Output
}

/** What the form holds while editing (before parsing) */
export type StandardSchemaV1Input<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['input']

export type StandardSchemaV1Output<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['output']

/** A schema node: a type name, an object (a leaf is `{ type }`) or a list holding the item node. */
export type FormShapeNode =
  | readonly unknown[]
  | string
  | { readonly [key: string]: unknown }

export interface FormEntry {
  asyncErr: { value: unknown; msg: string } | null
  builtin: string
  dirty: boolean
  id: string
  label: string
  path: string
  pick: boolean
  revealed: boolean
  rules: FormRules
  seenBuiltin: string
  serverErr: string
  set: ((value: unknown) => void) | null
  timer: number
  token: number
  touched: boolean
  validating: boolean
  value: unknown
}

export interface FormListener {
  fn: () => void
  key: FormEntry | '*'
}

export interface FormStoreProps {
  validate?: (values: FormValues) => Record<string, unknown> | null | undefined
  validateDelay?: number
  onSubmit?: (values: unknown, helpers: FormHelpers) => unknown
}

export interface FormStore {
  busy: boolean
  dead: boolean
  extra: Record<string, unknown>
  extraErr: unknown
  extraV: number
  fields: Record<string, FormEntry>
  focus: FormEntry | null
  form: HTMLFormElement | null
  formError: string
  gen: number
  helpers: FormHelpers | null
  listeners: FormListener[]
  lists: Record<string, unknown>
  props: FormStoreProps
  ruleCache: Record<string, { node: unknown; rules: FormRules }>
  schemaAsync: boolean
  schemaErr: Record<string, string>
  schemaFailed: boolean
  schemaTimer: number
  schemaTok: number
  setForm?: (form: HTMLFormElement | null) => void
  shape: FormShapeNode | null | undefined
  slots: number
  std: StandardSchemaV1Props | null
  structured: boolean
  submitCount: number
  submitting: boolean
  t: Translate
  version: number
  warned: Record<string, boolean>
  onReset: (() => void) | null
}

interface FormRuleHit<V = unknown> {
  message?: string
  value: V
}

interface FormRuleObject {
  message?: string
  value?: number | RegExp | string
}

type FormRuleInput =
  | boolean
  | FormRuleObject
  | number
  | RegExp
  | string

type FormSchemaResult = StandardSchemaV1Result<unknown>

export type FormEmptyValue =
  | boolean
  | never[]
  | null
  | string

interface FormRuleResult {
  message?: string
  value?: unknown
}

interface FormJobResult {
  entry: FormEntry
  message: string
}

type FormSettleResults = [FormJobResult[], FormSchemaResult | null]

export interface FormSource {
  shape: FormShapeNode | null | undefined
  std: StandardSchemaV1Props | null
}

export interface FormErrorItem {
  e: FormEntry
  msg: string
}

export interface FormSubmitEvent {
  preventDefault?: () => void
}

const FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const FORM_FOCUSABLE = 'input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])'

export const FORM_RULE_KEYS: (keyof FormRules)[] = [
  'required',
  'min',
  'max',
  'minLength',
  'maxLength',
  'pattern',
  'email',
  'validate'
]

export const FORM_NONE = {
  checking: false,
  error: '',
  submitting: false
}

function isFormStandardSchema(source: unknown): source is StandardSchemaV1 {
  const isMissing = !source
  const isPrimitive = typeof source !== 'object'

  if (isMissing || isPrimitive || !('~standard' in source)) {
    return false
  }

  const standard = source['~standard']

  if (!standard) {
    return false
  }

  return typeof (standard as StandardSchemaV1Props).validate === 'function'
}

// Rules and shape of one schema source: an object (in code or from JSON) or a Standard Schema.
export function formSource(source: StandardSchemaV1 | FormShapeNode | null | undefined): FormSource {
  if (isFormStandardSchema(source)) {
    return {
      shape: null,
      std: source['~standard']
    }
  }

  return {
    shape: source,
    std: null
  }
}

function formHas(object: object, key: string | number): boolean {
  return Object.prototype.hasOwnProperty.call(object, key)
}

function isFormEmpty(value: unknown): boolean {
  const isMissing = value === null || value === undefined
  const isFalse = value === false
  const isBlank = typeof value === 'string' && !value.trim()
  const isEmptyList = Array.isArray(value) && !value.length

  return isMissing || isFalse || isBlank || isEmptyList
}

export function formJoin(prefix: string, name: string): string {
  if (!prefix) {
    return name
  }

  const separator = name.charAt(0) === '[' ? '' : '.'

  return prefix + separator + name
}

// 'telefones[0].numero' -> ['telefones', 0, 'numero']
function getFormParts(path: string): (string | number)[] {
  return String(path)
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)
    .map((part) => /^\d+$/.test(part) ? Number(part) : part)
}

export function formGet(object: unknown, path: string): unknown {
  let current = object

  for (const part of getFormParts(path)) {
    if (typeof current !== 'object') {
      return undefined
    }

    if (current === null) {
      return undefined
    }

    current = Reflect.get(current, part)
  }

  return current
}

function formPut(object: object, path: string, value: unknown): void {
  const parts = getFormParts(path)
  let current = object

  for (let i = 0; i < parts.length - 1; i++) {
    const child = Reflect.get(current, parts[i])
    const isMissing = child === null || child === undefined

    if (isMissing) {
      const isNextIndex = typeof parts[i + 1] === 'number'

      Reflect.set(current, parts[i], isNextIndex ? [] : {})
    }

    current = Reflect.get(current, parts[i])
  }

  Reflect.set(current, parts[parts.length - 1], value)
}

function parseFormRegExp(source: string | RegExp): RegExp | null {
  if (source instanceof RegExp) {
    return source
  }

  try {
    return new RegExp(source)
  } catch {
    return null
  }
}

// Rule config: `true`, a message, a bare value or {value, message}.
// A string is the message for required and email, the value for the others.
export function formRule(
  key: 'required' | 'email',
  config: FormRuleInput | null | undefined
): FormRuleMessage | null
export function formRule(
  key: 'minLength' | 'maxLength',
  config: FormRuleInput | null | undefined
): FormRuleHit<number> | null
export function formRule(
  key: 'min' | 'max',
  config: FormRuleInput | null | undefined
): FormRuleHit<number | string> | null
export function formRule(
  key: 'pattern',
  config: FormRuleInput | null | undefined
): FormRuleHit<RegExp> | null
export function formRule(
  key: string,
  config: FormRuleInput | null | undefined
): FormRuleResult | null {
  const isMissing = config === null || config === undefined

  if (isMissing || config === false) {
    return null
  }

  if (config === true) {
    return {}
  }

  if (key === 'pattern') {
    const isObject = typeof config === 'object'
    const isRegExp = config instanceof RegExp
    const isRuleObject = isObject && !isRegExp
    const source = isRuleObject ? config.value : config
    // JSON rules can hold any value here; RegExp coerces it to text.
    const regExp = parseFormRegExp(source as string | RegExp)

    if (!regExp) {
      return null
    }

    let message: string | undefined

    if (typeof config === 'object' && 'message' in config) {
      message = config.message
    }

    return {
      message,
      value: regExp
    }
  }

  if (typeof config === 'string') {
    const isMessageRule = key === 'required' || key === 'email'

    if (isMessageRule) {
      return { message: config }
    }

    return { value: config }
  }

  if (typeof config === 'number' || config instanceof RegExp) {
    return { value: config }
  }

  return config
}

// Numbers compare as numbers, ISO dates and other strings as text. NaN never fails a bound.
function formCompare(value: unknown, bound: number | string): number {
  if (typeof bound === 'string') {
    const text = String(value)

    if (text < bound) {
      return -1
    }

    return text > bound ? 1 : 0
  }

  const number = Number(value)

  if (isNaN(number)) {
    return 0
  }

  if (number < bound) {
    return -1
  }

  return number > bound ? 1 : 0
}

function getFormSyncError(
  rules: FormRules | null | undefined,
  value: unknown,
  t: Translate
): string {
  if (!rules) {
    return ''
  }

  const required = formRule('required', rules.required)

  if (required && isFormEmpty(value)) {
    return required.message || t('form.required', 'This field is required')
  }

  if (isFormEmpty(value)) {
    return ''
  }

  const length = Array.isArray(value) ? value.length : String(value).length
  const minLength = formRule('minLength', rules.minLength)

  if (minLength && length < minLength.value) {
    const template = t('form.minLength', 'Enter at least {n} characters')

    return minLength.message || gridFmt(template, { n: minLength.value })
  }

  const maxLength = formRule('maxLength', rules.maxLength)

  if (maxLength && length > maxLength.value) {
    const template = t('form.maxLength', 'Enter at most {n} characters')

    return maxLength.message || gridFmt(template, { n: maxLength.value })
  }

  const min = formRule('min', rules.min)

  if (min && formCompare(value, min.value) < 0) {
    const template = t('form.min', 'Enter {n} or more')

    return min.message || gridFmt(template, { n: min.value })
  }

  const max = formRule('max', rules.max)

  if (max && formCompare(value, max.value) > 0) {
    const template = t('form.max', 'Enter {n} or less')

    return max.message || gridFmt(template, { n: max.value })
  }

  const pattern = formRule('pattern', rules.pattern)

  if (pattern && !pattern.value.test(String(value))) {
    return pattern.message || t('form.pattern', 'Invalid format')
  }

  const email = formRule('email', rules.email)

  if (email && !FORM_EMAIL.test(String(value).trim())) {
    return email.message || t('form.email', 'Enter a valid email address')
  }

  return ''
}

function getFormAsyncMessage(result: FormValidateResult, t: Translate): string {
  const isText = typeof result === 'string'

  if (isText && result) {
    return result
  }

  return result === false ? t('form.invalid', 'Invalid value') : ''
}

function formCopyRule<K extends keyof FormRules>(target: FormRules, source: FormRules, key: K): void {
  target[key] = source[key]
}

export function formMergeRules(
  base: FormRules | null | undefined,
  override: FormRules | null | undefined
): FormRules {
  const merged: FormRules = { ...base }

  for (const key of FORM_RULE_KEYS) {
    if (override?.[key] !== undefined) {
      formCopyRule(merged, override, key)
    }
  }

  return merged
}

export function formIsLeaf(node: unknown): node is string | { type: string } {
  if (typeof node === 'string') {
    return true
  }

  const isMissing = !node
  const isPrimitive = typeof node !== 'object'
  const isList = Array.isArray(node)

  if (isMissing || isPrimitive || isList) {
    return false
  }

  return 'type' in node && typeof node.type === 'string'
}

// The schema node of a field path ('telefones[0].numero' finds the item of the list 'telefones').
export function formShapeAt(shape: unknown, path: string): unknown {
  let node = shape

  for (const part of getFormParts(path)) {
    if (node === null) {
      break
    }

    if (Array.isArray(node)) {
      node = typeof part === 'number' ? node[0] : undefined

      continue
    }

    if (typeof node !== 'object') {
      return undefined
    }

    const isLeaf = formIsLeaf(node)

    if (isLeaf || !formHas(node, part)) {
      return undefined
    }

    node = Reflect.get(node, part)
  }

  return node
}

export function formTypeEmpty(type: string): FormEmptyValue {
  if (type === 'string') {
    return ''
  }

  if (type === 'boolean') {
    return false
  }

  if (type === 'files' || type === 'strings') {
    return []
  }

  return null
}

export function formLeafType(node: string | { type: string }): string {
  return typeof node === 'string' ? node : node.type
}

export function formEntry(): FormEntry {
  return {
    asyncErr: null,
    builtin: '',
    dirty: false,
    id: '',
    label: '',
    path: '',
    pick: false,
    revealed: false,
    rules: {},
    seenBuiltin: '',
    serverErr: '',
    set: null,
    timer: 0,
    token: 0,
    touched: false,
    validating: false,
    value: undefined
  }
}

export function formStore(): FormStore {
  return {
    busy: false,
    dead: false,
    extra: {},
    extraErr: null,
    extraV: -1,
    fields: {},
    focus: null,
    form: null,
    formError: '',
    gen: 0,
    helpers: null,
    listeners: [],
    lists: {},
    props: {},
    ruleCache: {},
    schemaAsync: false,
    schemaErr: {},
    schemaFailed: false,
    schemaTimer: 0,
    schemaTok: 0,
    shape: null,
    slots: 0,
    std: null,
    structured: false,
    submitCount: 0,
    submitting: false,
    t: (key) => key,
    version: 0,
    warned: {},
    onReset: null
  }
}

function getFormEntries(store: FormStore): FormEntry[] {
  return Object.keys(store.fields).map((path) => store.fields[path])
}

function getFormElement(store: FormStore, entry: FormEntry): HTMLElement | null {
  return store.form?.ownerDocument.getElementById(entry.id) ?? null
}

function sortFormEntriesByDOM(store: FormStore, entries: FormEntry[]): FormEntry[] {
  return entries.slice().sort((firstEntry, secondEntry) => {
    const first = getFormElement(store, firstEntry)
    const second = getFormElement(store, secondEntry)
    const isUnordered = !first || !second || first === second

    if (isUnordered) {
      return 0
    }

    const isFollowing = first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING

    return isFollowing ? -1 : 1
  })
}

// Values of the mounted fields, shaped like the paths: nested objects and lists.
function getFormValues(store: FormStore): FormValues {
  const values: FormValues = {}
  const listPaths = Object.keys(store.lists).sort((first, second) => first.length - second.length)

  for (const path of listPaths) {
    if (!Array.isArray(formGet(values, path))) {
      formPut(values, path, [])
    }
  }

  for (const entry of getFormEntries(store)) {
    formPut(values, entry.path, entry.value)
  }

  return values
}

export function formNotify(store: FormStore, entry?: FormEntry | null): void {
  for (const listener of store.listeners.slice()) {
    const isWildcard = listener.key === '*'
    const isOwner = listener.key === entry

    if (!entry || isWildcard || isOwner) {
      listener.fn()
    }
  }
}

export function formClearTimers(store: FormStore): void {
  clearTimeout(store.schemaTimer)
  store.schemaTimer = 0

  for (const entry of getFormEntries(store)) {
    clearTimeout(entry.timer)
    entry.timer = 0
    entry.token++
  }

  store.schemaTok++
}

// Form-level validate(values), computed once per change.
function getFormExtra(store: FormStore): Record<string, unknown> {
  if (!store.props.validate) {
    return {}
  }

  if (store.extraV !== store.version) {
    store.extraErr = null

    try {
      const values = getFormValues(store)

      store.extra = store.props.validate(values) || {}
    } catch (error) {
      store.extra = {}
      store.extraErr = error

      if (typeof console !== 'undefined') {
        console.error(error)
      }
    }

    store.extraV = store.version
  }

  return store.extra
}

function formRuleError(store: FormStore, entry: FormEntry): string {
  const extra = getFormExtra(store)
  const fromExtra = extra[entry.path]
  const fromRules = getFormSyncError(entry.rules, entry.value, store.t)
  const fromSchema = typeof fromExtra === 'string' ? fromExtra : ''

  return fromRules || entry.builtin || fromSchema
}

function formMessage(store: FormStore, entry: FormEntry): string {
  if (entry.serverErr) {
    return entry.serverErr
  }

  const message = formRuleError(store, entry) || store.schemaErr[entry.path] || ''

  if (message) {
    return message
  }

  if (entry.asyncErr && entry.asyncErr.value === entry.value) {
    return entry.asyncErr.msg
  }

  return ''
}

export function formView(
  store: FormStore,
  entry: FormEntry
): { checking: boolean; error: string; submitting: boolean } {
  const message = formMessage(store, entry)
  const isOpen = store.submitCount > 0 || entry.revealed
  const shouldShow = Boolean(message) && (isOpen || Boolean(entry.serverErr))

  return {
    checking: Boolean(entry.validating) && isOpen && !shouldShow,
    error: shouldShow ? message : '',
    submitting: store.submitting
  }
}

export function formShallow(first: Record<string, unknown>, second: Record<string, unknown>): boolean {
  for (const key of Object.keys(first)) {
    if (first[key] !== second[key]) {
      return false
    }
  }

  for (const key of Object.keys(second)) {
    if (!(key in first)) {
      return false
    }
  }

  return true
}

function formHasAsync(entry: FormEntry): boolean {
  return typeof entry.rules.validate === 'function'
}

function formRunAsync(store: FormStore, entry: FormEntry): Promise<string> {
  const value = entry.value
  const token = ++entry.token

  function finishAsync(message: string): string {
    if (entry.token === token) {
      entry.asyncErr = {
        msg: message,
        value
      }
      entry.validating = false
      formNotify(store, entry)
    }

    return message
  }

  function onValidate(): FormValidateResult | Promise<FormValidateResult> {
    const values = getFormValues(store)

    if (!entry.rules.validate) {
      return undefined
    }

    return entry.rules.validate(value, values)
  }

  function onSuccess(result: FormValidateResult): string {
    return finishAsync(getFormAsyncMessage(result, store.t))
  }

  function onFailure(error: unknown): string {
    const isObject = typeof error === 'object' && error !== null
    let message = ''

    if (isObject && 'message' in error) {
      const text = error.message

      if (typeof text === 'string') {
        message = text
      }
    }

    if (message) {
      return finishAsync(message)
    }

    return finishAsync(store.t('form.invalid', 'Invalid value'))
  }

  return Promise.resolve().then(onValidate).then(onSuccess, onFailure)
}

// Later calls win: every call bumps the token, so slower earlier answers are dropped.
function formSchedule(store: FormStore, entry: FormEntry, isNow: boolean): void {
  clearTimeout(entry.timer)
  entry.timer = 0

  if (!formHasAsync(entry)) {
    return
  }

  entry.token++

  if (getFormSyncError(entry.rules, entry.value, store.t)) {
    entry.validating = false

    return
  }

  entry.validating = true

  function fire(): void {
    if (getFormSyncError(entry.rules, entry.value, store.t) || entry.builtin) {
      entry.validating = false
      formNotify(store, entry)

      return
    }

    formRunAsync(store, entry)
  }

  function onTimeout(): void {
    entry.timer = 0
    fire()
  }

  if (isNow) {
    fire()
  } else {
    entry.timer = setTimeout(onTimeout, store.props.validateDelay ?? 300)
  }
}

// 'telefones[0].numero' from a Standard Schema issue path
function formIssueMap(issues?: readonly StandardSchemaV1Issue[]): Record<string, string> {
  const map: Record<string, string> = {}

  for (const issue of issues || []) {
    let path = ''

    for (const segment of issue.path || []) {
      let key: PropertyKey | StandardSchemaV1PathSegment = segment

      if (segment && typeof segment === 'object') {
        key = segment.key
      }

      if (typeof key === 'number') {
        path += '[' + key + ']'
      } else {
        const separator = path ? '.' : ''

        path += separator + String(key)
      }
    }

    if (!formHas(map, path)) {
      map[path] = issue.message
    }
  }

  return map
}

// A validator that throws or rejects must not leave the form locked: report it and show the generic message.
function formCrash(store: FormStore, error: unknown): void {
  store.busy = false
  store.submitting = false
  store.formError = store.t('form.error.generic', 'Could not send the form. Try again.')

  if (typeof console !== 'undefined') {
    console.error(error)
  }

  formNotify(store, null)
}

function formStdRun(std: StandardSchemaV1Props, values: FormValues): Promise<FormSchemaResult> {
  return new Promise((resolve) => {
    resolve(std.validate(values))
  })
}

function isFormThenable<T>(value: T | PromiseLike<T>): value is PromiseLike<T> {
  if (!value || typeof value !== 'object') {
    return false
  }

  return 'then' in value && typeof value.then === 'function'
}

function formSchemaFail(store: FormStore, error: unknown): void {
  if (!store.schemaFailed) {
    store.schemaFailed = true

    if (typeof console !== 'undefined') {
      console.error(error)
    }
  }

  store.formError = store.t('form.error.generic', 'Could not send the form. Try again.')
  formNotify(store, null)
}

function formSchemaApply(store: FormStore, result: FormSchemaResult | null): void {
  store.schemaFailed = false
  store.schemaErr = result?.issues ? formIssueMap(result.issues) : {}
  formNotify(store, null)
}

function formSchemaRun(store: FormStore, std: StandardSchemaV1Props, token: number): void {
  let result: FormSchemaResult | Promise<FormSchemaResult>

  store.schemaTimer = 0

  try {
    const values = getFormValues(store)

    result = std.validate(values)
  } catch (error) {
    formSchemaFail(store, error)

    return
  }

  if (!isFormThenable(result)) {
    formSchemaApply(store, result)

    return
  }

  store.schemaAsync = true
  result.then(
    (resolved) => {
      if (token === store.schemaTok) {
        formSchemaApply(store, resolved)
      }
    },
    (error: unknown) => {
      if (token === store.schemaTok) {
        formSchemaFail(store, error)
      }
    }
  )
}

// Standard Schema check while editing. A synchronous schema runs at once; an async one waits like an async rule.
function formSchemaCheck(store: FormStore, isNow: boolean): void {
  const std = store.std

  if (!std) {
    return
  }

  clearTimeout(store.schemaTimer)
  store.schemaTimer = 0

  const token = ++store.schemaTok

  if (store.schemaAsync && !isNow) {
    store.schemaTimer = setTimeout(() => {
      formSchemaRun(store, std, token)
    }, store.props.validateDelay ?? 300)
  } else {
    formSchemaRun(store, std, token)
  }
}

// A field or list item appeared, left or moved: values and form-level errors change with it.
export function formStructure(store: FormStore): void {
  store.version++

  if (store.structured) {
    return
  }

  store.structured = true
  Promise.resolve().then(() => {
    store.structured = false

    if (store.dead) {
      return
    }

    formSchemaCheck(store, true)
    formNotify(store, null)
  })
}

export function formChanged(store: FormStore, entry: FormEntry, shouldReveal?: boolean): void {
  const hasFormLevel = Boolean(store.props.validate || store.std)

  store.version++
  entry.dirty = true
  entry.serverErr = ''

  if (shouldReveal) {
    entry.revealed = true
  }

  formSchedule(store, entry, false)
  formSchemaCheck(store, false)
  formNotify(store, hasFormLevel ? null : entry)
}

export function formBlur(store: FormStore, entry: FormEntry): void {
  entry.touched = true

  if (entry.dirty) {
    entry.revealed = true
  }

  if (entry.timer) {
    formSchedule(store, entry, true)
  }

  if (store.schemaTimer) {
    formSchemaCheck(store, true)
  }

  formNotify(store, entry)
}

export function formFocus(store: FormStore, entry: FormEntry): void {
  let element = getFormElement(store, entry)

  if (!element) {
    return
  }

  if (!element.matches(FORM_FOCUSABLE)) {
    element = element.querySelector<HTMLElement>(FORM_FOCUSABLE)
  }

  element?.focus?.()
}

function formSetFieldError(store: FormStore, path: string, message?: string): void {
  const entry = store.fields[path]

  if (!entry) {
    return
  }

  entry.serverErr = message || ''
  formNotify(store, entry)
}

function formSetValue(store: FormStore, path: string, value: unknown): void {
  const entry = store.fields[path]

  if (!entry?.set) {
    return
  }

  entry.set(value)
  formChanged(store, entry, false)
}

export function formReset(store: FormStore): void {
  formClearTimers(store)
  store.gen++
  store.busy = false
  store.fields = {}
  store.submitting = false
  store.submitCount = 0
  store.formError = ''
  store.schemaErr = {}
  store.version++
  store.focus = null

  store.onReset?.()

  formNotify(store, null)
}

export function formHelpers(store: FormStore): FormHelpers {
  if (!store.helpers) {
    store.helpers = {
      getValues: () => getFormValues(store),
      reset: () => {
        formReset(store)
      },
      setFieldError: (path, message) => {
        formSetFieldError(store, path, message)
      },
      setFormError: (message) => {
        store.formError = message || ''
        formNotify(store, null)
      },
      setValue: (path, value) => {
        formSetValue(store, path, value)
      }
    }
  }

  return store.helpers
}

function formFinish(store: FormStore, result: unknown, isThrown: boolean, generation: number): void {
  if (store.gen !== generation) {
    return
  }

  store.busy = false
  store.submitting = false

  // What onSubmit returned or threw: the user's code, so the shape is only checked by use.
  const hasResult = Boolean(result)
  const isObject = typeof result === 'object'
  let errors: FormServerErrors | null = null

  if (hasResult && isObject) {
    errors = result as FormServerErrors
  }

  const fieldErrors = errors?.fieldErrors
  let formError = ''

  if (typeof errors?.formError === 'string') {
    formError = errors.formError
  }

  if (fieldErrors || formError) {
    const known: FormEntry[] = []
    const rest: string[] = []

    for (const [path, message] of Object.entries(fieldErrors || {})) {
      const entry = store.fields[path]

      if (entry) {
        entry.serverErr = message
        known.push(entry)
      } else {
        rest.push(message)
      }
    }

    store.formError = formError || rest.join(' ')
    store.focus = sortFormEntriesByDOM(store, known)[0] || null
  } else if (isThrown) {
    store.formError = store.t('form.error.generic', 'Could not send the form. Try again.')
  }

  formNotify(store, null)
}

function formSend(store: FormStore, values: unknown, generation: number): Promise<void> {
  const submission = new Promise((resolve) => {
    const helpers = formHelpers(store)

    resolve(store.props.onSubmit?.(values, helpers))
  })

  return submission.then(
    (result) => {
      formFinish(store, result, false, generation)
    },
    (error: unknown) => {
      formFinish(store, error, true, generation)
    }
  )
}

function formSettle(
  store: FormStore,
  generation: number,
  sync: Record<string, string>,
  snapshot: FormValues,
  results: FormSettleResults
): Promise<void> | undefined {
  if (store.gen !== generation) {
    return undefined
  }

  const jobResults = results[0]
  const schemaResult = results[1]
  const bad: Record<string, string> = { ...sync }
  const rest: string[] = []

  for (const job of jobResults) {
    if (job.message) {
      bad[job.entry.path] = job.message
    }
  }

  store.schemaErr = schemaResult?.issues ? formIssueMap(schemaResult.issues) : {}

  for (const path of Object.keys(store.schemaErr)) {
    if (!store.fields[path]) {
      rest.push(store.schemaErr[path])
    } else if (!bad[path]) {
      bad[path] = store.schemaErr[path]
    }
  }

  const failed = Object.keys(bad)
    .map((path) => store.fields[path])
    .filter(Boolean)

  if (failed.length || rest.length) {
    store.busy = false
    store.submitting = false

    if (rest.length) {
      store.formError = rest.join(' ')
    }

    store.focus = sortFormEntriesByDOM(store, failed)[0] || null
    formNotify(store, null)

    return undefined
  }

  let values: unknown = snapshot

  const hasNoIssues = schemaResult?.issues === undefined
  const hasValue = schemaResult ? 'value' in schemaResult : false

  if (schemaResult && hasNoIssues && hasValue) {
    values = schemaResult.value
  }

  return formSend(store, values, generation)
}

export function formSubmit(store: FormStore, event?: FormSubmitEvent | null): Promise<void> {
  event?.preventDefault?.()

  if (store.busy) {
    return Promise.resolve()
  }

  store.busy = true

  const generation = store.gen

  function crash(error: unknown): void {
    if (store.gen === generation) {
      formCrash(store, error)
    }
  }

  try {
    formClearTimers(store)
    store.submitCount++
    store.formError = ''
    store.submitting = true
    store.extraV = -1

    const entries = getFormEntries(store)
    const snapshot = getFormValues(store)
    const sync: Record<string, string> = {}

    for (const entry of entries) {
      entry.serverErr = ''

      const message = formRuleError(store, entry)

      if (message) {
        sync[entry.path] = message
      }
    }

    if (store.extraErr) {
      throw store.extraErr
    }

    formNotify(store, null)

    const jobs = entries
      .filter((entry) => {
        const hasNoSyncError = !sync[entry.path]

        return hasNoSyncError && formHasAsync(entry)
      })
      .map((entry) => formRunAsync(store, entry).then((message) => ({ entry, message })))
    const schema = store.std ? formStdRun(store.std, snapshot) : Promise.resolve(null)
    const jobResults = Promise.all(jobs)

    return Promise.all([jobResults, schema])
      .then((results) => formSettle(store, generation, sync, snapshot, results))
      .then(undefined, crash)
  } catch (error) {
    crash(error)

    return Promise.resolve()
  }
}

// Fields with a visible error, in document order.
export function formErrorList(store: FormStore): FormErrorItem[] {
  const list: FormErrorItem[] = []

  for (const entry of sortFormEntriesByDOM(store, getFormEntries(store))) {
    const view = formView(store, entry)

    if (view.error) {
      list.push({
        e: entry,
        msg: view.error
      })
    }
  }

  return list
}
