export type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputAffixProps & {
  options: InputOption[];
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Search text at first render */
  defaultQuery?: string;
}, InputTextNative>;
export declare const InputCombobox: React.ForwardRefExoticComponent<InputComboboxProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Combobox: typeof InputCombobox }
