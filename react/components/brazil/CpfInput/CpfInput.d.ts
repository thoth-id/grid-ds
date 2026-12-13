export interface DocumentInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** When the error appears: after the field loses focus (default) or as soon as the number is complete */
  validateOn?: 'blur' | 'change';
  onValidChange?: (valid: boolean) => void;
}
export type CpfInputProps = DocumentInputProps;
export declare function CpfInput(props: CpfInputProps): React.ReactElement;

export declare function isCpf(value: string): boolean;
export declare function formatCpf(value: string): string;
