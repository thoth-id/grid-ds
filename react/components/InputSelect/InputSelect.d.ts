export interface InputOption { value: string; label: string; disabled?: boolean }
/** The custom list: `ref` points to the trigger button */
export type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  options: InputOption[];
  native?: false;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}>;
/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
export type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputAffixProps & {
  options: InputOption[];
  native: true;
}>;
export type InputSelectProps = InputSelectListProps | InputSelectNativeProps;
export declare const InputSelect: React.ForwardRefExoticComponent<
  (InputSelectListProps & React.RefAttributes<HTMLButtonElement>) | (InputSelectNativeProps & React.RefAttributes<HTMLSelectElement>)
>;
export interface InputNamespace { Select: typeof InputSelect }
