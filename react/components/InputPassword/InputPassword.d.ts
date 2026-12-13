export type InputPasswordProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const InputPassword: React.ForwardRefExoticComponent<InputPasswordProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Password: typeof InputPassword }
