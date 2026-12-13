export type InputProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>> & InputNamespace;
