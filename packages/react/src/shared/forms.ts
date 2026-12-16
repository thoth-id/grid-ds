import {
  FORM_NONE,
  FORM_RULE_KEYS,
  formBlur,
  formChanged,
  formEntry,
  formFocus,
  formGet,
  formHelpers,
  formIsLeaf,
  formJoin,
  formLeafType,
  formMergeRules,
  formNotify,
  formRule,
  formShallow,
  formShapeAt,
  formStructure,
  formSubmit,
  formTypeEmpty,
  formView
} from '../../../core/src/forms'
import type { FormEntry, FormHelpers, FormListener, FormRules, FormStore } from '../../../core/src/forms'
import { React, useEffect, useId, useRef, useState } from './react'

export type {
  FormEntry,
  FormHelpers,
  FormListener,
  FormRuleOption,
  FormRules,
  FormServerErrors,
  FormStore,
  FormValidateResult,
  FormValues,
  StandardSchemaV1,
  StandardSchemaV1Failure,
  StandardSchemaV1Input,
  StandardSchemaV1Issue,
  StandardSchemaV1Output,
  StandardSchemaV1PathSegment,
  StandardSchemaV1Props,
  StandardSchemaV1Result,
  StandardSchemaV1Success,
  StandardSchemaV1Types
} from '../../../core/src/forms'

declare global {
  interface Window {
    __GRID_DEV?: boolean
  }
}

export interface UseFieldOptions<T> {
  defaultValue?: T
  id?: string
  /** Name shown in the error summary */
  label?: string
  /** The error shows on change instead of on blur (controls without typing) */
  pick?: boolean
  rules?: FormRules
}

export interface FieldState<T> {
  /** An async rule is running */
  checking: boolean
  /** True while the form submits */
  disabled: boolean
  /** The error to show now, if any */
  error: string | undefined
  id: string
  invalid: boolean
  /** Full path, with the enclosing Scope and List: `telefones[0].numero` */
  name: string
  setValue: (value: T) => void
  value: T
  onBlur: () => void
}

export interface FormState extends FormHelpers {
  formError: string
  submit: () => Promise<void>
  submitCount: number
  submitting: boolean
}

/** The Scope or List around a field: the path prefix and the initial values of that level. */
export interface FormScope {
  initial: unknown
  prefix: string
}

export interface FormFieldOptions<T> {
  defaultValue?: T
  /** The empty value of the field, or a function that returns it */
  empty?: T | (() => T)
  id?: string
  label?: string
  name: string
  pick?: boolean
  rules?: FormRules
  value?: T
}

export interface FormFieldResult<T> extends FieldState<T> {
  entry: FormEntry
}

type FormNode =
  | null
  | Record<string, unknown>
  | string
  | undefined

const FormCtx = React.createContext<FormStore | null>(null)
const FormScopeCtx = React.createContext<FormScope | null>(null)

// Development builds of React freeze every element's props.
// `window.__GRID_DEV` forces the answer, for tests.
function isFormDev(): boolean {
  const hasWindow = typeof window !== 'undefined'
  const hasOverride = hasWindow && window.__GRID_DEV !== undefined

  if (hasOverride) {
    return Boolean(window.__GRID_DEV)
  }

  return Object.isFrozen(React.createElement('i', null).props)
}

function formWarn(store: FormStore, key: string, text: string): void {
  const isDev = isFormDev()

  if (!isDev || store.warned[key]) {
    return
  }

  store.warned[key] = true

  if (typeof console !== 'undefined') {
    console.warn('Grid Form: ' + text)
  }
}

// Rules of a schema leaf, built once per node
// (the pattern becomes a RegExp; an invalid one is dropped).
function getFormLeafRules(
  store: FormStore,
  path: string,
  node: FormNode
): FormRules {
  const isMissing = !node
  const isPrimitive = typeof node !== 'object'

  if (isMissing || isPrimitive) {
    return {}
  }

  const hit = store.ruleCache[path]

  if (hit?.node === node) {
    return hit.rules
  }

  const rules: Record<string, unknown> = {}

  for (const ruleKey of FORM_RULE_KEYS) {
    const value = node[ruleKey]

    if (value === undefined) {
      continue
    }

    if (ruleKey !== 'pattern') {
      rules[ruleKey] = value

      continue
    }

    const pattern = formRule('pattern', value)

    if (pattern) {
      rules[ruleKey] = pattern
    } else {
      formWarn(
        store,
        'pattern:' + path,
        'the pattern of "' + path + '" is not a valid regular expression.'
      )
    }
  }

  store.ruleCache[path] = {
    node,
    rules
  }

  return rules
}

// Re-renders the component only when the selected slice changes.
// key: an entry, or '*' for every change.
function formUse<T extends Record<string, unknown>>(
  store: FormStore | null,
  select: () => T,
  key: FormEntry | '*'
): T {
  const [, bump] = useState(0)
  const selectRef = useRef(select)

  selectRef.current = select

  const now = select()
  const lastRef = useRef<T>(now)

  lastRef.current = now

  useEffect(() => {
    if (!store) {
      return
    }

    function onChange(): void {
      const next = selectRef.current()

      if (!formShallow(lastRef.current, next)) {
        lastRef.current = next
        bump((count) => count + 1)
      }
    }

    const listener: FormListener = {
      fn: onChange,
      key
    }

    store.listeners.push(listener)
    onChange()

    return () => {
      const index = store.listeners.indexOf(listener)

      store.listeners.splice(index, 1)
    }
  }, [store, key])

  return now
}

function getFormInitialValue<T>(
  store: FormStore | null,
  scope: FormScope | null,
  options: FormFieldOptions<T>,
  path: string
): T {
  const {
    defaultValue,
    empty,
    name
  } = options
  let initial: unknown

  if (store && scope) {
    initial = formGet(scope.initial, name)
  }

  if (initial === undefined) {
    initial = defaultValue
  }

  if (initial === undefined && empty !== undefined) {
    if (typeof empty === 'function') {
      initial = (empty as () => T)()
    } else {
      initial = empty
    }
  }

  if (initial === undefined && store?.shape) {
    const node = formShapeAt(store.shape, path)

    if (formIsLeaf(node)) {
      initial = formTypeEmpty(formLeafType(node))
    }
  }

  return initial as T
}

// One hook behind every bound field: registers the entry by name, keeps the value in this component and
// re-renders only for its own error, checking and submitting state.
function useFormField<T>(options: FormFieldOptions<T>): FormFieldResult<T> {
  const {
    id: idProp,
    label,
    name,
    pick,
    rules,
    value: valueProp
  } = options
  const store = React.useContext(FormCtx)
  const scope = React.useContext(FormScopeCtx)
  const autoId = useId()
  const id = idProp || autoId
  let path = name

  if (store && scope) {
    path = formJoin(scope.prefix, name)
  }

  const [state, setState] = useState<T>(
    () => getFormInitialValue(store, scope, options, path)
  )
  const entryRef = useRef<FormEntry | null>(null)

  if (!entryRef.current) {
    entryRef.current = formEntry()
  }

  const entry = entryRef.current
  const isControlled = valueProp !== undefined
  const value = isControlled ? valueProp : state
  const node = store?.shape ? formShapeAt(store.shape, path) : undefined
  const leaf = formIsLeaf(node) ? node : null
  const leafRules = store ? getFormLeafRules(store, path, leaf) : {}

  entry.path = path
  entry.id = id
  entry.value = value
  entry.pick = Boolean(pick)
  entry.label = typeof label === 'string' ? label : name
  entry.rules = formMergeRules(leafRules, rules)

  function setEntryValue(next: unknown): void {
    entry.value = next
    setState(next as T)
  }

  entry.set = setEntryValue

  useEffect(() => {
    if (!store) {
      return
    }

    store.fields[path] = entry

    if (store.shape) {
      const shapeNode = formShapeAt(store.shape, path)

      if (!formIsLeaf(shapeNode)) {
        formWarn(
          store,
          path,
          'the field "' + name + '" is not in the schema at "' + path
            + '". Check the name and the Scope or List around it.'
        )
      }
    }

    formStructure(store)
    formNotify(store, null)

    return () => {
      if (store.fields[path] === entry) {
        delete store.fields[path]
      }

      formStructure(store)
      formNotify(store, null)
    }
  }, [store, path])

  useEffect(() => {
    return () => {
      clearTimeout(entry.timer)
      entry.token++
    }
  }, [])

  function selectView(): ReturnType<typeof formView> {
    if (!store) {
      return FORM_NONE
    }

    return formView(store, entry)
  }

  const view = formUse(store, selectView, entry)

  useEffect(() => {
    if (!store) {
      return
    }

    if (store.focus === entry && !store.submitting) {
      store.focus = null
      formFocus(store, entry)
    }

    if (entry.seenBuiltin !== entry.builtin) {
      entry.seenBuiltin = entry.builtin
      formNotify(store, entry)
    }
  })

  function setValue(next: T): void {
    if (isControlled) {
      entry.value = next
    } else if (entry.set) {
      entry.set(next)
    }

    if (store) {
      formChanged(store, entry, entry.pick)
    }
  }

  function onBlur(): void {
    if (store) {
      formBlur(store, entry)
    }
  }

  return {
    id,
    name: path,
    value,
    error: view.error || undefined,
    checking: view.checking,
    disabled: view.submitting,
    invalid: Boolean(view.error),
    entry,
    setValue,
    onBlur
  }
}

// Binds a custom widget to the enclosing Form by name; it works alone outside a Form.
function useField<T = unknown>(
  name: string,
  options?: UseFieldOptions<T>
): FieldState<T> {
  const {
    defaultValue,
    id,
    label,
    pick,
    rules
  } = options || {}
  const field = useFormField<T>({
    defaultValue,
    id,
    label,
    name,
    pick,
    rules
  })

  return {
    id: field.id,
    name: field.name,
    value: field.value,
    setValue: field.setValue,
    onBlur: field.onBlur,
    error: field.error,
    checking: field.checking,
    disabled: field.disabled,
    invalid: field.invalid
  }
}

function selectFormState(store: FormStore): Pick<FormState, 'formError' | 'submitCount' | 'submitting'> {
  return {
    formError: store.formError,
    submitCount: store.submitCount,
    submitting: store.submitting
  }
}

function useForm(): FormState {
  const store = React.useContext(FormCtx)

  if (!store) {
    throw new Error('useForm must be used inside Form')
  }

  const state = formUse(store, () => selectFormState(store), '*')
  const helpers = formHelpers(store)

  return {
    ...helpers,
    ...state,
    submit: () => formSubmit(store)
  }
}

export { FormCtx, FormScopeCtx, formUse, formWarn, useField, useForm, useFormField }
