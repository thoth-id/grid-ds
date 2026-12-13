export type InputTelProps = Omit<InputMaskProps, 'mask'> & {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask'];
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
};
export declare const InputTel: React.ForwardRefExoticComponent<InputTelProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Tel: typeof InputTel }
