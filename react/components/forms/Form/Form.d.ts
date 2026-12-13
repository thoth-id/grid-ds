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
  pattern?: RegExp | FormRuleOption<RegExp>;
  /** `true`, or the message to show */
  email?: boolean | string | { message?: string };
  /** Return the error message, or nothing when valid. May return a promise; it runs 300ms after the last change (at once on blur and submit) and only the latest call counts */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
}

/** What `onSubmit` returns or throws to show a server response on the form */
export interface FormServerErrors {
  fieldErrors?: Record<string, string>;
  formError?: string;
}

export interface FormHelpers {
  setFieldError: (name: string, message?: string) => void;
  setFormError: (message?: string) => void;
  setValue: (name: string, value: unknown) => void;
  reset: () => void;
}

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  initialValues: FormValues;
  /** Form-level check: returns `{ fieldName: message }`. Runs on every change; keep it synchronous */
  validate?: (values: FormValues) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: FormValues, helpers: FormHelpers) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async `validate` rule runs after typing (default 300) */
  validateDelay?: number;
  children?: React.ReactNode;
}
export declare function Form(props: FormProps): React.ReactElement;
