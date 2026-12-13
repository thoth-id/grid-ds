export interface ToggleItem { value: string; label?: React.ReactNode; icon?: IconName; 'aria-label'?: string; disabled?: boolean }
export type ToggleGroupProps = { items: ToggleItem[]; label?: string; size?: ButtonProps['size']; className?: string } & (
  | { type?: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
  | { type: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
);
export declare function ToggleGroup(props: ToggleGroupProps): React.ReactElement;
