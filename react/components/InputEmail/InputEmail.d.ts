export type InputEmailProps = InputTextProps<HTMLInputElement, InputAffixProps & { multiple?: boolean }, InputTextNative>;
export declare const InputEmail: React.ForwardRefExoticComponent<InputEmailProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Email: typeof InputEmail }
