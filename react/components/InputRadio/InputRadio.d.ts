export type InputRadioProps = InputBaseProps<string | null, HTMLInputElement, {
  options: InputOption[];
  /** Legend of the group */
  label?: React.ReactNode;
  orientation?: 'vertical' | 'horizontal';
}, React.HTMLAttributes<HTMLFieldSetElement>>;
export declare const InputRadio: React.ForwardRefExoticComponent<InputRadioProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Radio: typeof InputRadio }
