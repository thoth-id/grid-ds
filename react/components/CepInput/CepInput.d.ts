export interface CepInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Called once the eighth digit is typed or pasted. `cep` is the 8 digits */
  onComplete?: (cep: string, formatted: string) => void;
}
export declare function CepInput(props: CepInputProps): React.ReactElement;
export declare function formatCep(value: string): string;
