export interface PhoneInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
}
export declare function PhoneInput(props: PhoneInputProps): React.ReactElement;
export declare function formatPhone(value: string): string;
