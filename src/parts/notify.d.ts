export interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}
export declare function NotificationBell(props: NotificationBellProps): React.ReactElement;

export interface NotificationItem {
  id: RowId;
  title: React.ReactNode;
  body?: React.ReactNode;
  time?: Date | string | number;
  icon?: IconName;
  tone?: Exclude<Tone, 'neutral'>;
  read?: boolean;
}
export interface NotificationCenterProps {
  items: NotificationItem[];
  onRead?: (id: RowId) => void;
  onUnread?: (id: RowId) => void;
  onReadAll?: () => void;
  onOpen?: (item: NotificationItem) => void;
  onLoadMore?: () => void;
  infinite?: boolean;
  loading?: boolean;
  filter?: 'all' | 'unread';
  defaultFilter?: 'all' | 'unread';
  onFilterChange?: (filter: 'all' | 'unread') => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnOpen?: boolean;
  unreadCount?: number;
  label?: string;
  locale?: string;
  now?: Date | number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}
export declare function NotificationCenter(props: NotificationCenterProps): React.ReactElement;
