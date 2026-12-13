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
