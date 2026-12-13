export type InputMultiSelectProps = InputBaseProps<string[], HTMLInputElement, {
  options: InputOption[];
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}, InputTextNative>;
export declare const InputMultiSelect: React.ForwardRefExoticComponent<InputMultiSelectProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { MultiSelect: typeof InputMultiSelect }
