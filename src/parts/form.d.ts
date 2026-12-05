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

export interface FormFieldRenderProps {
  value: unknown;
  onChange: (valueOrEvent: unknown) => void;
  onBlur: () => void;
  /** Visible error message, if any */
  error?: string;
  id: string;
  name: string;
  disabled?: boolean;
  invalid: boolean;
  /** Id of the hint or error text, for `aria-describedby` */
  describedBy?: string;
}

export interface FormFieldProps {
  name: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  rules?: FormRules;
  id?: string;
  disabled?: boolean;
  /** A render function, or one Grid control (Input, Textarea, Select, NativeSelect, Combobox, Checkbox, Switch, RadioGroup, SegmentedControl, Slider, NumberInput, MultiSelect, DatePicker, TimePicker, MaskedInput, CpfInput, CnpjInput, PhoneInput, CepInput) */
  children: ((field: FormFieldRenderProps) => React.ReactNode) | React.ReactElement;
}
export declare function FormField(props: FormFieldProps): React.ReactElement;

export interface FormSubmitProps extends Omit<ButtonProps, 'type'> {}
export declare function FormSubmit(props: FormSubmitProps): React.ReactElement;

export interface FormResetProps extends Omit<ButtonProps, 'type'> {}
export declare function FormReset(props: FormResetProps): React.ReactElement;

export interface FormErrorProps {
  className?: string;
}
export declare function FormError(props: FormErrorProps): React.ReactElement | null;

export interface FormContextValue {
  values: FormValues;
  /** Errors that are visible now, by field name */
  errors: Record<string, string>;
  /** Fields that lost focus at least once */
  touched: Record<string, boolean>;
  dirty: Record<string, boolean>;
  /** Async rules running, by field name */
  validating: Record<string, boolean>;
  submitting: boolean;
  submitCount: number;
  formError: string;
  /** No field has an error (visible or not) */
  valid: boolean;
  setValue: (name: string, value: unknown) => void;
  setTouched: (name: string) => void;
  setFieldError: (name: string, message?: string) => void;
  setFormError: (message?: string) => void;
  reset: () => void;
  submit: () => Promise<void>;
  focusField: (name: string) => void;
}
export declare function useFormContext(): FormContextValue;
