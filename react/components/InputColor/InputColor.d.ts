export type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputAffixProps & {
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[];
  defaultOpen?: boolean;
}>;
export declare const InputColor: React.ForwardRefExoticComponent<InputColorProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Color: typeof InputColor }
