export type InputTextAreaProps = InputTextProps<HTMLTextAreaElement, { maxLength?: number; minLength?: number }, React.TextareaHTMLAttributes<HTMLTextAreaElement>>;
export declare const InputTextArea: React.ForwardRefExoticComponent<InputTextAreaProps & React.RefAttributes<HTMLTextAreaElement>>;
export interface InputNamespace { TextArea: typeof InputTextArea }
