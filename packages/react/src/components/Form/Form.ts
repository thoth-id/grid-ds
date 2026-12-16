import {
  formClearTimers,
  formErrorList,
  formFocus,
  formGet,
  formJoin,
  formNotify,
  formReset,
  formShapeAt,
  formSource,
  formStore,
  formStructure,
  formSubmit
} from '../../../../core/src/forms'
import type { FormShapeNode, FormStore, FormStoreProps } from '../../../../core/src/forms'
import { gridFmt } from '../../../../core/src/i18n'
import { cx, omit } from '../../../../core/src/utils'
import { Alert } from '../Alert/Alert'
import { Button } from '../Button/Button'
import type { ButtonProps } from '../Button/Button'
import { Input } from '../Input/Input'
import type { InputNamespace } from '../Input/Input'
import type { DateRange } from '../InputDateRange/InputDateRange'
import { FormCtx, FormScopeCtx, formUse, formWarn, useField } from '../../shared/forms'
import type {
  FieldState,
  FormHelpers,
  FormRules,
  FormServerErrors,
  FormValues,
  StandardSchemaV1,
  StandardSchemaV1Input,
  StandardSchemaV1Output,
  UseFieldOptions
} from '../../shared/forms'
import { useT } from '../../shared/i18n'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type {
  FormEvent,
  FormHTMLAttributes,
  ForwardRefExoticComponent,
  MouseEvent as ReactMouseEvent,
  ReactElement,
  ReactNode
} from 'react'

/** Value types of the leaf names of a schema in code or JSON */
export interface FormTypeMap {
  boolean: boolean
  /** YYYY-MM-DD */
  date: string | null
  dateRange: DateRange | null
  file: File | null
  files: File[]
  number: number | null
  string: string
  strings: string[]
  /** HH:mm */
  time: string | null
}

export type FormTypeName = keyof FormTypeMap

/** A leaf with rules: `{ type: 'string', required: true, minLength: 3 }` */
export interface FormLeafSchema<T extends string = FormTypeName> extends FormRules {
  type: T
}

/** Schema written in code: type names, leaves with rules, nested objects, and lists as `[itemSchema]` */
export interface FormSchema {
  [key: string]: FormTypeName | FormLeafSchema | FormSchema | readonly FormSchema[]
}

/** Schema imported from JSON. TypeScript widens its strings, so leaf types are not known: see `FormTyped`. */
export interface FormSchemaJson {
  [key: string]: string | FormLeafJson | FormSchemaJson | readonly FormSchemaJson[]
}

export interface FormLeafJson {
  type: string
  [rule: string]: unknown
}

/** Gives a JSON schema its values type: `createForm(json as FormTyped<Cadastro>)` */
export type FormTyped<V> = FormSchemaJson & { readonly '~values'?: V }

type FormNode<N> =
  N extends readonly (infer I)[] ? FormNode<I>[]
  : N extends string ? (string extends N ? unknown : N extends FormTypeName ? FormTypeMap[N] : unknown)
  : N extends { readonly type: infer T } ? (T extends FormTypeName ? FormTypeMap[T] : unknown)
  : { -readonly [K in keyof N]: FormNode<N[K]> }

/** The values type of a schema (what `onSubmit` receives) */
export type FormValuesOf<S> = '~values' extends keyof S ? NonNullable<S['~values']> : FormNode<S>

type FormLeafItem =
  | boolean
  | File
  | null
  | number
  | string

/** What counts as a leaf value: everything an Input variation holds */
export type FormLeafValue =
  | bigint
  | Blob
  | boolean
  | Date
  | DateRange
  | File
  | null
  | number
  | readonly FormLeafItem[]
  | string
  | undefined

type FormStrip<T> = Exclude<T, null | undefined>

type FormKind<T> = [T] extends [FormLeafValue] ? 'leaf'
  : T extends readonly (infer I)[] ? ([FormStrip<I>] extends [FormLeafValue] ? 'leaf' : 'list')
  : T extends object ? 'group' : 'leaf'

type FormItem<T> = T extends readonly (infer I)[] ? FormStrip<I> : never

type FormKindOf<T> = FormKind<FormStrip<T>>

type FormItemOf<T> = FormItem<FormStrip<T>>

/** Every leaf key anywhere in the values */
export type FormNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormNames<FormStrip<V[K]>>
    : FormKindOf<V[K]> extends 'list' ? FormNames<FormItemOf<V[K]>> : K
}[keyof V & string] : never

export type FormGroupNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? K | FormGroupNames<FormStrip<V[K]>>
    : FormKindOf<V[K]> extends 'list' ? FormGroupNames<FormItemOf<V[K]>> : never
}[keyof V & string] : never

export type FormListNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormListNames<FormStrip<V[K]>>
    : FormKindOf<V[K]> extends 'list' ? K | FormListNames<FormItemOf<V[K]>> : never
}[keyof V & string] : never

/** The values of the group called `N` */
export type FormGroupAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group'
    ? (K extends N ? FormStrip<V[K]> : never) | FormGroupAt<FormStrip<V[K]>, N>
    : FormKindOf<V[K]> extends 'list' ? FormGroupAt<FormItemOf<V[K]>, N> : never
}[keyof V & string] : never

/** The item values of the list called `N` */
export type FormListAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormListAt<FormStrip<V[K]>, N>
    : FormKindOf<V[K]> extends 'list'
      ? (K extends N ? FormItemOf<V[K]> : never) | FormListAt<FormItemOf<V[K]>, N>
      : never
}[keyof V & string] : never

/** The value type of the leaf called `N` */
export type FormValueAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormValueAt<FormStrip<V[K]>, N>
    : FormKindOf<V[K]> extends 'list'
      ? FormValueAt<FormItemOf<V[K]>, N>
      : (K extends N ? V[K] : never)
}[keyof V & string] : never

type FormRaw<I, N extends string> = [FormValueAt<I, N>] extends [never] ? unknown : FormValueAt<I, N>

export type FormInitial<T> = [T] extends [FormLeafValue] ? T
  : T extends readonly (infer I)[] ? FormInitial<I>[]
  : T extends object ? { [K in keyof T]?: FormInitial<T[K]> } : T

type FormOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

type FormBoundProps<P, N extends string> = FormOmit<P, 'name'> & { name: N }

type FormBind<C, N extends string> =
  C extends ForwardRefExoticComponent<infer P> ? ForwardRefExoticComponent<FormBoundProps<P, N>>
  : C extends (props: infer P) => infer R ? (props: FormBoundProps<P, N>) => R : never

/** `Input` and every `Input.X` with `name` limited to `N` */
export type FormInput<N extends string> = FormBind<typeof Input, N>
  & { [K in keyof InputNamespace]: FormBind<InputNamespace[K], N> }

export interface FormListItem {
  count: number
  index: number
  move: (to: number) => void
  remove: () => void
}

export interface FormListAddState {
  count: number
  /** `max` reached */
  full: boolean
}

/** What the function form of Scope and List gives: only the names of that group */
export interface FormScoped<V> {
  Input: FormInput<FormNames<V>>
  List: FormListOf<V>
  Scope: FormScopeOf<V>
  useField: <N extends FormNames<V>>(
    name: N,
    options?: UseFieldOptions<FormValueAt<V, N>>
  ) => FieldState<FormValueAt<V, N>>
}

export interface FormScopeProps<V, N extends FormGroupNames<V>> {
  children?: ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => ReactNode)
  /** A group of the values: its fields get the name as a prefix (`endereco.cidade`) */
  name: N
}

export interface FormScopeOf<V> {
  <N extends FormGroupNames<V>>(props: FormScopeProps<V, N>): ReactElement
}

export interface FormListProps<V, N extends FormListNames<V>> {
  /**
   * Adds a secondary button with this label below the items, or a function that draws your own
   * control from `add(initialItem?)`
   */
  add?: ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => ReactNode)
  children?: ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => ReactNode)
  /** Most items allowed: the built-in button disables and `add` does nothing past it */
  max?: number
  /**
   * A list of the values: every item repeats the children with the names prefixed by its index
   * (`telefones[0].numero`)
   */
  name: N
}

export interface FormListOf<V> {
  <N extends FormListNames<V>>(props: FormListProps<V, N>): ReactElement
}

/**
 * `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same
 * unless a Standard Schema transforms them)
 */
export interface FormProps<V = FormValues, I = V>
  extends Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'onSubmit'> {
  children?: ReactNode
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number
  /**
   * Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError
   * }` to show server errors
   */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>
}

export type FormSubmitProps = Omit<ButtonProps, 'type'>

export type FormResetProps = Omit<ButtonProps, 'type'>

export interface FormErrorProps {
  className?: string
}

export interface FormLooseScoped {
  Input: FormInput<string>
  List: FormLooseList
  Scope: FormLooseScope
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>
}

export interface FormLooseScopeProps {
  children?: ReactNode | ((scope: FormLooseScoped) => ReactNode)
  name: string
}

export interface FormLooseListProps {
  add?: ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => ReactNode)
  children?: ReactNode | ((scope: FormLooseScoped, item: FormListItem) => ReactNode)
  max?: number
  name: string
}

export interface FormLooseScope {
  (props: FormLooseScopeProps): ReactElement
}

export interface FormLooseList {
  (props: FormLooseListProps): ReactElement
}

export interface FormParts {
  Error: (props: FormErrorProps) => ReactElement | null
  Reset: (props: FormResetProps) => ReactElement
  Submit: (props: FormSubmitProps) => ReactElement
}

export interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): ReactElement
  List: FormListOf<V>
  Scope: FormScopeOf<V>
}

export interface FormLooseComponent extends FormParts {
  (props: FormProps): ReactElement
  List: FormLooseList
  Scope: FormLooseScope
}

/** What `createForm` returns: the components typed from the values */
export interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>
  Input: FormInput<FormNames<V>>
  List: FormListOf<V>
  Scope: FormScopeOf<V>
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>
}

/** The kit createForm returns when the values are not typed */
interface FormLooseKit extends FormParts {
  Form: FormLooseComponent
  Input: FormInput<string>
  List: FormLooseList
  Scope: FormLooseScope
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>
}

// Props the Form body reads on top of the public ones: createForm adds the schema.
interface FormInnerProps extends FormProps {
  schema?: ReturnType<typeof formSource>
}

interface FormSummaryProps {
  store: FormStore
}

interface FormListEntry {
  initial: unknown
  key: number
}

const FORM_OMITTED_PROPS = [
  'children',
  'className',
  'initialValues',
  'onSubmit',
  'schema',
  'validate',
  'validateDelay'
] as const

function useFormStore(name: string): FormStore {
  const store = React.useContext(FormCtx)

  if (!store) {
    throw new Error(`${name} must be used inside Form`)
  }

  return store
}

function useFormScope() {
  return React.useContext(FormScopeCtx) || {
    initial: {},
    prefix: ''
  }
}

function getFormKit(): FormLooseScoped {
  return {
    Input,
    Scope: FormScope,
    List: FormList,
    useField
  }
}

function getFormListMoved(entries: FormListEntry[], key: number, to: number): FormListEntry[] {
  const index = entries.findIndex((entry) => entry.key === key)
  const isOutside = index < 0 || to < 0 || to >= entries.length

  if (isOutside) {
    return entries
  }

  const moved = entries.slice()
  const entry = moved.splice(index, 1)[0]

  moved.splice(to, 0, entry)

  return moved
}

function FormSummary(props: FormSummaryProps): ReactElement | null {
  const {
    store
  } = props
  const t = useT()

  function getSnapshot() {
    const list = formErrorList(store)

    return {
      count: list.length,
      formError: store.formError,
      key: list.map((item) => item.e.path + item.msg).join('|'),
      slots: store.slots,
      submitCount: store.submitCount
    }
  }

  formUse(store, getSnapshot, '*')

  const list = formErrorList(store)
  const hasSubmitted = store.submitCount > 0
  const hasManyErrors = list.length >= 3
  const hasFormError = Boolean(store.formError)
  const hasNoSlots = store.slots === 0
  const shouldShowList = hasSubmitted && hasManyErrors
  const hasLoneError = hasFormError && hasNoSlots
  const shouldShow = shouldShowList || hasLoneError

  if (!shouldShow) {
    return null
  }

  function renderError(item: (typeof list)[number]): ReactElement {
    function onClick(event: ReactMouseEvent<HTMLAnchorElement>): void {
      event.preventDefault()
      formFocus(store, item.e)
    }

    return h('li', { key: item.e.path },
      h('a', {
        className: 'gds-link',
        href: `#${item.e.id}`,
        onClick
      },
        `${item.e.label}: ${item.msg}`
      )
    )
  }

  const title = t('form.summary.title', 'Fix {n} errors to continue')
  const hasMessage = shouldShowList && hasLoneError

  return h(Alert, {
    className: 'gds-form-summary',
    tone: 'danger'
  },
    shouldShowList && h(Alert.Title, null, gridFmt(title, { n: list.length })),
    h(Alert.Content, null,
      hasMessage && h('p', { className: 'gds-form-summary-msg' }, store.formError),
      shouldShowList && h('ul', { className: 'gds-form-summary-list' },
        list.map(renderError)
      ),
      !shouldShowList && store.formError
    )
  )
}

function Form(props: FormInnerProps): ReactElement {
  const {
    children,
    className,
    initialValues,
    schema
  } = props
  const t = useT()
  const [key, setKey] = useState(0)
  const storeRef = useRef<FormStore | null>(null)

  if (!storeRef.current) {
    storeRef.current = formStore()
  }

  const store = storeRef.current

  function setForm(element: HTMLFormElement | null): void {
    store.form = element
  }

  function onReset(): void {
    setKey((current) => current + 1)
  }

  if (!store.setForm) {
    store.setForm = setForm
  }

  // The store reads the handlers loosely: `validate` may return nothing and `onSubmit` takes the values as unknown.
  store.props = props as FormStoreProps
  store.t = t
  store.shape = schema ? schema.shape : null
  store.std = schema ? schema.std : null
  store.onReset = onReset

  useEffect(() => {
    store.dead = false

    return () => {
      store.dead = true
      formClearTimers(store)
      store.gen++
    }
  }, [])

  function onSubmit(event: FormEvent<HTMLFormElement>): void {
    formSubmit(store, event)
  }

  const rest = omit(props, FORM_OMITTED_PROPS)

  return h(FormCtx.Provider, { value: store },
    h(FormScopeCtx.Provider, {
      value: {
        initial: initialValues || {},
        prefix: ''
      }
    },
      h('form', {
        noValidate: true,
        ...rest,
        ref: store.setForm,
        className: cx('gds-form', className),
        onSubmit
      },
        h(FormSummary, { store }),
        h(React.Fragment, { key }, children)
      )
    )
  )
}

function FormSubmit(props: FormSubmitProps): ReactElement {
  const {
    children,
    disabled,
    loading,
    ...rest
  } = props
  const store = useFormStore('Form.Submit')
  const t = useT()
  const state = formUse(store, () => ({ submitting: store.submitting }), '*')

  return h(Button, {
    type: 'submit',
    variant: 'primary',
    ...rest,
    disabled,
    loading: state.submitting || loading
  },
    children ?? t('form.submit', 'Submit')
  )
}

function FormResetButton(props: FormResetProps): ReactElement {
  const {
    children,
    disabled,
    onClick,
    ...rest
  } = props
  const store = useFormStore('Form.Reset')
  const t = useT()
  const state = formUse(store, () => ({ submitting: store.submitting }), '*')

  function onResetClick(event: ReactMouseEvent<HTMLButtonElement>): void {
    onClick?.(event)

    formReset(store)
  }

  return h(Button, {
    type: 'button',
    ...rest,
    disabled: state.submitting || disabled,
    onClick: onResetClick
  },
    children ?? t('form.reset', 'Reset')
  )
}

function FormError(props: FormErrorProps): ReactElement | null {
  const {
    className
  } = props
  const store = useFormStore('Form.Error')
  const state = formUse(store, () => ({ formError: store.formError }), '*')

  useEffect(() => {
    store.slots++
    formNotify(store, null)

    return () => {
      store.slots--
      formNotify(store, null)
    }
  }, [])

  if (!state.formError) {
    return null
  }

  return h(Alert, {
    className: cx('gds-form-error', className),
    tone: 'danger'
  },
    h(Alert.Content, null, state.formError)
  )
}

function FormScope(props: FormLooseScopeProps): ReactElement {
  const {
    children,
    name
  } = props
  const scope = useFormScope()
  const inner = {
    initial: formGet(scope.initial, name) || {},
    prefix: formJoin(scope.prefix, name)
  }
  const content = typeof children === 'function' ? children(getFormKit()) : children

  return h(FormScopeCtx.Provider, { value: inner }, content)
}

function FormList(props: FormLooseListProps): ReactElement {
  const {
    add: addProp,
    children,
    max,
    name
  } = props
  const store = React.useContext(FormCtx)
  const scope = useFormScope()
  const path = formJoin(scope.prefix, name)
  const sequenceRef = useRef(0)
  const [items, setItems] = useState<FormListEntry[]>(() => {
    const initial = formGet(scope.initial, name)
    const list = Array.isArray(initial) ? initial : []

    return list.map((item) => ({
      initial: item || {},
      key: ++sequenceRef.current
    }))
  })
  const isFull = items.length >= (max ?? Infinity)

  useEffect(() => {
    if (!store) {
      return
    }

    store.lists[path] = true

    if (store.shape) {
      const node = formShapeAt(store.shape, path)

      if (!Array.isArray(node)) {
        formWarn(store, `list:${path}`, `the list "${name}" is not in the schema at "${path}".`)
      }
    }

    formStructure(store)

    return () => {
      delete store.lists[path]
      formStructure(store)
    }
  }, [store, path])

  function add(initial?: FormValues): void {
    if (isFull) {
      return
    }

    const entry: FormListEntry = {
      initial: initial || {},
      key: ++sequenceRef.current
    }

    setItems((current) => current.concat(entry))
  }

  function removeKey(key: number): void {
    if (store) {
      store.schemaErr = {}
    }

    setItems((current) => current.filter((entry) => entry.key !== key))
  }

  function moveKey(key: number, to: number): void {
    if (store) {
      store.schemaErr = {}
    }

    setItems((current) => getFormListMoved(current, key, to))
  }

  function onAdd(): void {
    add()
  }

  function renderControl(): ReactNode {
    if (typeof addProp === 'function') {
      return addProp(add, {
        count: items.length,
        full: isFull
      })
    }

    if (addProp) {
      return h(Button, {
        disabled: isFull,
        type: 'button',
        variant: 'secondary',
        onClick: onAdd
      },
        addProp
      )
    }

    return null
  }

  function renderItem(item: FormListEntry, index: number): ReactElement {
    function onRemove(): void {
      removeKey(item.key)
    }

    function onMove(to: number): void {
      moveKey(item.key, to)
    }

    const helpers: FormListItem = {
      index,
      count: items.length,
      remove: onRemove,
      move: onMove
    }
    const content = typeof children === 'function' ? children(getFormKit(), helpers) : children

    return h(FormScopeCtx.Provider, {
      key: item.key,
      value: {
        initial: item.initial,
        prefix: `${path}[${index}]`
      }
    },
      content
    )
  }

  return h(React.Fragment, null,
    items.map(renderItem),
    renderControl()
  )
}

export function createForm<S extends StandardSchemaV1>(
  schema: S
): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>
export function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>
export function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>
export function createForm(source: StandardSchemaV1 | FormShapeNode): FormLooseKit {
  const schema = formSource(source)

  function SchemaForm(props: FormProps): ReactElement {
    return h(Form, {
      ...props,
      schema
    })
  }

  const SchemaFormWithParts = Object.assign(SchemaForm, {
    Submit: FormSubmit,
    Reset: FormResetButton,
    Error: FormError,
    Scope: FormScope,
    List: FormList
  })

  return {
    Form: SchemaFormWithParts,
    Input,
    Scope: FormScope,
    List: FormList,
    Submit: FormSubmit,
    Reset: FormResetButton,
    Error: FormError,
    useField
  }
}

const FormExport: FormLooseComponent = Object.assign(Form, {
  Submit: FormSubmit,
  Reset: FormResetButton,
  Error: FormError,
  Scope: FormScope,
  List: FormList
})

export { FormExport as Form }
