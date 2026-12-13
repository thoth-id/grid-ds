export interface HoverCardProps {
  trigger: React.ReactElement;
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}
export declare function HoverCard(props: HoverCardProps): React.ReactElement;
