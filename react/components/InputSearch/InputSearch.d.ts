export type InputSearchProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const InputSearch: React.ForwardRefExoticComponent<InputSearchProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Search: typeof InputSearch }
