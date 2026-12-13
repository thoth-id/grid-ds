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
  C extends React.ForwardRefExoticComponent<infer P> ? React.ForwardRefExoticComponent<FormOmit<P, 'name'> & { name: N }>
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
    children?: React.ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => React.ReactNode);
  }): React.ReactElement;
}

export interface FormListOf<V> {
  <N extends FormListNames<V>>(props: {
    /** A list of the values: every item repeats the children with the names prefixed by its index (`telefones[0].numero`) */
    name: N;
    children?: React.ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => React.ReactNode);
    /** Adds a secondary button with this label below the items, or a function that draws your own control from `add(initialItem?)` */
    add?: React.ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => React.ReactNode);
    /** Most items allowed: the built-in button disables and `add` does nothing past it */
    max?: number;
  }): React.ReactElement;
}

/** `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same unless a Standard Schema transforms them) */
export interface FormProps<V = FormValues, I = V> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  children?: React.ReactNode;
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
  (props: { name: string; children?: React.ReactNode | ((scope: FormLooseScoped) => React.ReactNode) }): React.ReactElement;
}
export interface FormLooseList {
  (props: {
    name: string;
    children?: React.ReactNode | ((scope: FormLooseScoped, item: FormListItem) => React.ReactNode);
    add?: React.ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => React.ReactNode);
    max?: number;
  }): React.ReactElement;
}

export interface FormParts {
  Submit: (props: FormSubmitProps) => React.ReactElement;
  Reset: (props: FormResetProps) => React.ReactElement;
  Error: (props: FormErrorProps) => React.ReactElement | null;
}

export interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): React.ReactElement;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
}

export interface FormLooseComponent extends FormParts {
  (props: FormProps): React.ReactElement;
  Scope: FormLooseScope;
  List: FormLooseList;
}
export declare const Form: FormLooseComponent;

/** What `createForm` returns: the components typed from the values */
export interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>;
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>;
}

/** A Standard Schema (zod, valibot...): `onSubmit` gets its output type; `initialValues`, `validate`, `getValues` and `useField` use its input type */
export declare function createForm<S extends StandardSchemaV1>(schema: S): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>;
/** A schema object written in code */
export declare function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>;
/** A schema imported from JSON: names are typed, leaf values are `unknown` unless the import is tagged with `FormTyped<Values>` */
export declare function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>;
