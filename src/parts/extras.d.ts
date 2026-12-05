export interface AlertDialogProps {
  title: React.ReactNode;
  description: React.ReactNode;
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onAction?: () => void | Promise<unknown>;
  width?: number | string;
  children?: React.ReactNode;
}
export declare function AlertDialog(props: AlertDialogProps): React.ReactElement;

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

export interface StatProps {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: React.ReactNode;
  trend?: 'up' | 'down' | 'flat';
  good?: 'up' | 'down';
  tone?: Tone;
  caption?: React.ReactNode;
  sparkline?: React.ReactNode;
  className?: string;
}
export declare function Stat(props: StatProps): React.ReactElement;

export interface TimelineItem {
  id?: RowId;
  title: React.ReactNode;
  description?: React.ReactNode;
  time?: string;
  dateTime?: string;
  icon?: IconName;
  status?: 'success' | 'warning' | 'danger' | 'current';
}
export interface TimelineProps {
  items: TimelineItem[];
  label?: string;
  compact?: boolean;
  limit?: number;
  className?: string;
}
export declare function Timeline(props: TimelineProps): React.ReactElement;

export interface ChatAttachment { name: string; size?: string; href?: string }
export type ChatStatus = 'sent' | 'delivered' | 'read';
export interface ChatMessageData {
  id: RowId;
  author?: string;
  own?: boolean;
  time: string | number | Date;
  text: string;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
}
export interface ChatMessageProps {
  author?: string;
  own?: boolean;
  time?: string | number | Date;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
  grouped?: boolean;
  locale?: string;
  className?: string;
  children?: React.ReactNode;
}
export declare function ChatMessage(props: ChatMessageProps): React.ReactElement;

export interface ChatThreadProps {
  messages: ChatMessageData[];
  locale?: string;
  label?: string;
  height?: number | string;
  className?: string;
}
export declare function ChatThread(props: ChatThreadProps): React.ReactElement;

export interface ChatComposerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSend?: (text: string) => void;
  onAttach?: () => void;
  placeholder?: string;
  label?: string;
  maxRows?: number;
  disabled?: boolean;
  className?: string;
}
export declare function ChatComposer(props: ChatComposerProps): React.ReactElement;

export interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  lineNumbers?: boolean;
  copy?: boolean;
  className?: string;
}
export declare function CodeBlock(props: CodeBlockProps): React.ReactElement;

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
