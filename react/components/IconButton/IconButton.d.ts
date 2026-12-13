export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> { icon: IconName; 'aria-label': string }
export declare function IconButton(props: IconButtonProps): React.ReactElement;
