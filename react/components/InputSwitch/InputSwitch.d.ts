export type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: React.ReactNode;
}> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: { value?: string };
};
export declare const InputSwitch: React.ForwardRefExoticComponent<InputSwitchProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Switch: typeof InputSwitch }
