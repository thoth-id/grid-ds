export interface InputChoiceOption extends InputOption { description?: React.ReactNode }
type InputChoiceShared = {
  options: InputChoiceOption[];
  /** Legend of the group */
  label?: React.ReactNode;
  /** Width of each cell in px. Default 180. */
  minWidth?: number;
};
export type InputChoiceProps =
  | InputBaseProps<string | null, HTMLInputElement, InputChoiceShared & { multiple?: false }, React.HTMLAttributes<HTMLFieldSetElement>>
  | InputBaseProps<string[], HTMLInputElement, InputChoiceShared & { multiple: true }, React.HTMLAttributes<HTMLFieldSetElement>>;
export declare const InputChoice: React.ForwardRefExoticComponent<InputChoiceProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Choice: typeof InputChoice }
