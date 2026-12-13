export interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> { pressed?: boolean; defaultPressed?: boolean; onChange?: (pressed: boolean) => void; icon?: IconName; size?: ButtonProps['size'] }
export declare function Toggle(props: ToggleProps): React.ReactElement;
