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
/** Binds a custom widget to the enclosing Form by name. Works alone outside a Form. */
export declare function useField<T = unknown>(name: string, options?: UseFieldOptions<T>): FieldState<T>;

export interface FormState extends FormHelpers {
  submitting: boolean;
  submitCount: number;
  formError: string;
  submit: () => Promise<void>;
}
/** State and actions of the enclosing Form. Re-renders only when submitting, submitCount or formError change. */
export declare function useForm(): FormState;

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
