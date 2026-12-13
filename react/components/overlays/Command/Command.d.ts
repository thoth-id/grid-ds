export interface CommandItem { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; keywords?: string; disabled?: boolean }
export interface CommandProps { groups: { label?: string; items: CommandItem[] }[]; placeholder?: string; emptyText?: string; label?: string; onSelect?: (item: CommandItem) => void; defaultQuery?: string; autoFocus?: boolean; className?: string }
export declare function Command(props: CommandProps): React.ReactElement;
export interface CommandDialogProps extends CommandProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; hotkey?: string }
export declare function CommandDialog(props: CommandDialogProps): React.ReactElement | null;
