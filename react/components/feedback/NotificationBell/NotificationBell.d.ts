export interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}
export declare function NotificationBell(props: NotificationBellProps): React.ReactElement;
