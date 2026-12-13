export type InputSize = 'sm' | 'md' | 'lg';

/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
export interface InputCommonProps<V, E extends HTMLElement> extends FieldProps {
  id?: string;
  /** Binds the field to Form and to a plain HTML form */
  name?: string;
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  onBlur?: React.FocusEventHandler<E>;
  onFocus?: React.FocusEventHandler<E>;
  onKeyDown?: React.KeyboardEventHandler<E>;
  placeholder?: string;
  required?: boolean;
  /** Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form. */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
  disabled?: boolean;
  /** Value locked: no edit border, neutral background. Still focusable, selectable and submitted; ignores every change. */
  locked?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize;
  /** Goes to the outer wrapper */
  className?: string;
  /** Goes to the outer wrapper */
  style?: React.CSSProperties;
  'aria-label'?: string;
  'data-testid'?: string;
}

/** Adornments of the variations that draw a text box */
export interface InputAffixProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

/**
 * `X` holds the props of one variation (they may replace common ones). `N` is the native attributes of the element:
 * `nativeProps` omits every top-level key, so repeating a top-level prop inside it is a type error.
 */
export type InputBaseProps<V, E extends HTMLElement, X extends object = {}, N extends object = React.HTMLAttributes<E>> =
  Omit<InputCommonProps<V, E>, keyof X> & X & {
    /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
    nativeProps?: Omit<N, keyof InputCommonProps<V, E> | keyof X | 'value' | 'defaultValue' | 'onChange' | 'prefix' | 'suffix' | 'readOnly' | 'checked' | 'defaultChecked' | 'children' | 'dangerouslySetInnerHTML'>;
  };

/** Text variations also take the native change event */
export type InputTextProps<E extends HTMLElement, X extends object = {}, N extends object = React.HTMLAttributes<E>> =
  InputBaseProps<string, E, X & { onChange?: React.ChangeEventHandler<E> }, N>;

/** Native attributes of the text input variations (the element type is fixed by each variation) */
export type InputTextNative = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** Each variation adds its member here, so `Input.Email` and the like type-check next to `<Input />`. */
export interface InputNamespace {}
