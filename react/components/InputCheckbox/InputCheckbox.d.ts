export type InputCheckboxProps = InputBaseProps<boolean | null, HTMLInputElement, {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: React.ReactNode;
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void;
}, InputTextNative> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: { value?: string };
};
export declare const InputCheckbox: React.ForwardRefExoticComponent<InputCheckboxProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Checkbox: typeof InputCheckbox }
