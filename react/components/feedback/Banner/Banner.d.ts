export interface BannerProps {
  tone?: 'neutral' | 'info' | 'warning' | 'danger';
  title?: React.ReactNode;
  icon?: IconName;
  action?: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  sticky?: boolean;
  className?: string;
  children?: React.ReactNode;
}
export declare function Banner(props: BannerProps): React.ReactElement;
