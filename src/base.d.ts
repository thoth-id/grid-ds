import type * as React from 'react';

type FieldProps = { label?: React.ReactNode; hint?: React.ReactNode; error?: React.ReactNode };
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: IconName;
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface GroupProps { label?: string; orientation?: 'horizontal' | 'vertical'; className?: string; children?: React.ReactNode }
export declare function Group(props: GroupProps): React.ReactElement;

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'>, FieldProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}
export declare function Input(props: InputProps): React.ReactElement;

export interface SelectOption { value: string; label: string; disabled?: boolean }
export interface SelectProps extends FieldProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function Select(props: SelectProps): React.ReactElement;

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> { label?: React.ReactNode; indeterminate?: boolean }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;

export interface RadioGroupProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: React.ReactNode;
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  className?: string;
}
export declare function RadioGroup(props: RadioGroupProps): React.ReactElement;

export interface SwitchProps { 'aria-label'?: string; 'aria-labelledby'?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (checked: boolean) => void; label?: React.ReactNode; disabled?: boolean; id?: string; className?: string }
export declare function Switch(props: SwitchProps): React.ReactElement;

export interface DatePickerProps extends FieldProps {
  /** ISO date, YYYY-MM-DD */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  min?: string;
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function DatePicker(props: DatePickerProps): React.ReactElement;

export interface TimePickerProps extends FieldProps {
  /** 24-hour HH:MM */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function TimePicker(props: TimePickerProps): React.ReactElement;

export interface SpinnerProps { size?: 'sm' | 'md' | 'lg'; label?: string | null; className?: string }
export declare function Spinner(props: SpinnerProps): React.ReactElement;

export interface BadgeProps { tone?: Tone; dot?: boolean; className?: string; children?: React.ReactNode }
export declare function Badge(props: BadgeProps): React.ReactElement;

export interface AlertProps { tone?: Tone; title?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Alert(props: AlertProps): React.ReactElement;

export interface CardProps { title?: React.ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */ headingLevel?: 2 | 3 | 4 | 5 | 6; description?: React.ReactNode; actions?: React.ReactNode; footer?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Card(props: CardProps): React.ReactElement;

export interface CardGridProps { minWidth?: number; className?: string; children?: React.ReactNode }
export declare function CardGrid(props: CardGridProps): React.ReactElement;

/** Short Grid names, or any Material Symbols name such as 'download' or 'mic'. */
export type IconName = 'caret' | 'left' | 'right' | 'check' | 'calendar' | 'clock' | 'info' | 'warning' | 'success' | 'danger' | 'plus' | 'close' | 'more' | 'search' | 'user' | 'home' | 'folder' | 'chart' | 'inbox' | 'menu' | 'settings' | 'grip' | (string & {});

export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> { icon: IconName; 'aria-label': string }
export declare function IconButton(props: IconButtonProps): React.ReactElement;

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
export declare function Textarea(props: TextareaProps): React.ReactElement;

export interface SegmentedControlProps { items: SelectOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }
export declare function SegmentedControl(props: SegmentedControlProps): React.ReactElement;

export type MenuItem =
  | { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; danger?: boolean; disabled?: boolean; type?: undefined }
  | { type: 'separator' }
  | { type: 'label'; label: string };
export interface DropdownMenuProps {
  items: MenuItem[];
  label?: string;
  icon?: IconName;
  'aria-label'?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}
export declare function DropdownMenu(props: DropdownMenuProps): React.ReactElement;

export interface ContextMenuProps { items: MenuItem[]; label?: string; defaultPosition?: { x: number; y: number }; className?: string; children?: React.ReactNode }
export declare function ContextMenu(props: ContextMenuProps): React.ReactElement;

export interface ComboboxProps extends FieldProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  defaultQuery?: string;
  id?: string;
}
export declare function Combobox(props: ComboboxProps): React.ReactElement;

export interface ColorPickerProps extends FieldProps {
  /** #rrggbb */
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  presets?: string[];
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function ColorPicker(props: ColorPickerProps): React.ReactElement;

export interface ChoiceOption extends SelectOption { description?: React.ReactNode }
export type ChoiceCardsProps = {
  options: ChoiceOption[];
  label?: React.ReactNode;
  name?: string;
  minWidth?: number;
  className?: string;
} & (
  | { type?: 'radio'; value?: string; defaultValue?: string; onChange?: (value: string) => void }
  | { type: 'checkbox'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);
export declare function ChoiceCards(props: ChoiceCardsProps): React.ReactElement;

export interface SliderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: React.ReactNode;
  showValue?: boolean;
  format?: (value: number) => React.ReactNode;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Slider(props: SliderProps): React.ReactElement;

export interface DialogProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  footer?: React.ReactNode | ((close: () => void) => React.ReactNode);
  trigger?: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  alert?: boolean;
  width?: number | string;
  children?: React.ReactNode;
}
export declare function Dialog(props: DialogProps): React.ReactElement;

export interface PopoverProps { trigger: React.ReactElement; label?: string; align?: 'start' | 'end'; width?: number | string; openOn?: 'click' | 'hover'; defaultOpen?: boolean; children?: React.ReactNode }
export declare function Popover(props: PopoverProps): React.ReactElement;

export interface TooltipProps { content: React.ReactNode; side?: 'top' | 'bottom'; delay?: number; defaultOpen?: boolean; children: React.ReactElement }
export declare function Tooltip(props: TooltipProps): React.ReactElement;

export interface TabItem { value: string; label: React.ReactNode; content?: React.ReactNode; count?: number; disabled?: boolean }
export interface TabsProps { items: TabItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;

export interface ProgressProps { value?: number; label?: string; tone?: Exclude<Tone, 'neutral'>; className?: string }
export declare function Progress(props: ProgressProps): React.ReactElement;

export interface SkeletonProps { width?: number | string; height?: number | string; className?: string }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;

export interface TableColumn<Row> {
  key: string;
  label: React.ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number;
  render?: (row: Row) => React.ReactNode;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
}
export type RowId = string | number;
export interface TableProps<Row extends Record<string, unknown>> {
  columns: TableColumn<Row>[];
  rows: Row[];
  caption?: string;
  empty?: React.ReactNode;
  defaultSort?: { key: string; dir: 'asc' | 'desc' };
  selectable?: boolean;
  selected?: RowId[];
  defaultSelected?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  toolbar?: React.ReactNode | ((context: TableContext) => React.ReactNode);
  resizable?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  virtual?: boolean;
  className?: string;
}
export interface TableContext { selected: RowId[]; clear: () => void }
export declare function Table<Row extends Record<string, unknown>>(props: TableProps<Row>): React.ReactElement;

export interface TableToolbarProps {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: { value: string; label: string; disabled?: boolean }[];
  filterType?: 'single' | 'multiple';
  filterLabel?: string;
  filterValue?: string | string[] | null;
  defaultFilterValue?: string | string[] | null;
  onFilterChange?: (value: string | string[] | null) => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  bulkActions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}
export declare function TableToolbar(props: TableToolbarProps): React.ReactElement;

export interface DataListProps { items: { label: React.ReactNode; value: React.ReactNode }[]; className?: string }
export declare function DataList(props: DataListProps): React.ReactElement;

export interface AvatarProps { name?: string; src?: string; size?: 'sm' | 'md' | 'lg'; className?: string }
export declare function Avatar(props: AvatarProps): React.ReactElement;

export interface SeparatorProps { orientation?: 'horizontal' | 'vertical'; className?: string }
export declare function Separator(props: SeparatorProps): React.ReactElement;

export interface AccordionItem { value: string; title: React.ReactNode; content: React.ReactNode; disabled?: boolean }
export type AccordionProps = { items: AccordionItem[]; className?: string } & (
  | { type?: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);
export declare function Accordion(props: AccordionProps): React.ReactElement;

export interface BreadcrumbProps { items: { label: React.ReactNode; href?: string; onClick?: () => void }[]; label?: string; className?: string }
export declare function Breadcrumb(props: BreadcrumbProps): React.ReactElement;

export interface CalendarProps { value?: string; defaultValue?: string; onChange?: (value: string) => void; /** Defaults to the GridProvider locale. */ locale?: string; weekStart?: DatePickerProps['weekStart']; min?: string; max?: string; className?: string }
export declare function Calendar(props: CalendarProps): React.ReactElement;

export interface CommandItem { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; keywords?: string; disabled?: boolean }
export interface CommandProps { groups: { label?: string; items: CommandItem[] }[]; placeholder?: string; emptyText?: string; label?: string; onSelect?: (item: CommandItem) => void; defaultQuery?: string; autoFocus?: boolean; className?: string }
export declare function Command(props: CommandProps): React.ReactElement;
export interface CommandDialogProps extends CommandProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; hotkey?: string }
export declare function CommandDialog(props: CommandDialogProps): React.ReactElement | null;

export interface SheetProps extends DialogProps { side?: 'right' | 'left' | 'bottom' }
export declare function Sheet(props: SheetProps): React.ReactElement;

export interface ToastOptions { title: React.ReactNode; description?: React.ReactNode; tone?: Tone; action?: { label: string; onClick: () => void }; duration?: number }
export declare function toast(options: string | ToastOptions): number;
export declare function Toaster(): React.ReactElement;

export interface ToggleProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> { pressed?: boolean; defaultPressed?: boolean; onChange?: (pressed: boolean) => void; icon?: IconName; size?: ButtonProps['size'] }
export declare function Toggle(props: ToggleProps): React.ReactElement;

export interface ToggleItem { value: string; label?: React.ReactNode; icon?: IconName; 'aria-label'?: string; disabled?: boolean }
export type ToggleGroupProps = { items: ToggleItem[]; label?: string; size?: ButtonProps['size']; className?: string } & (
  | { type?: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
  | { type: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
);
export declare function ToggleGroup(props: ToggleGroupProps): React.ReactElement;

export interface PaginationProps { pageCount: number; page?: number; defaultPage?: number; onChange?: (page: number) => void; label?: string; previousLabel?: string; nextLabel?: string; className?: string }
export declare function Pagination(props: PaginationProps): React.ReactElement;

export interface EmptyStateProps { title: React.ReactNode; description?: React.ReactNode; icon?: IconName; action?: React.ReactNode; className?: string }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;

export interface InputOTPProps extends FieldProps { length?: number; groupSize?: number; pattern?: 'numeric' | 'alphanumeric'; value?: string; defaultValue?: string; onChange?: (value: string) => void; onComplete?: (value: string) => void; disabled?: boolean; id?: string }
export declare function InputOTP(props: InputOTPProps): React.ReactElement;

export interface SidebarItem { label: React.ReactNode; icon?: IconName; href?: string; onClick?: () => void; active?: boolean; badge?: React.ReactNode; shortcut?: string }
export interface SidebarProps { sections: { label?: string; items: SidebarItem[] }[]; header?: React.ReactNode; footer?: React.ReactNode; label?: string; className?: string }
export declare function Sidebar(props: SidebarProps): React.ReactElement;

export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps { options: SelectOption[]; placeholder?: string }
export declare function NativeSelect(props: NativeSelectProps): React.ReactElement;

export interface ListItem { title: React.ReactNode; description?: React.ReactNode; leading?: React.ReactNode; trailing?: React.ReactNode; onClick?: () => void; href?: string; id?: RowId }
export interface ListProps { items: ListItem[]; label?: string; className?: string }
export declare function List(props: ListProps): React.ReactElement;

export interface CarouselProps { label?: string; slideWidth?: string; className?: string; children?: React.ReactNode }
export declare function Carousel(props: CarouselProps): React.ReactElement;

export interface SortableProps<Item extends { id: RowId }> {
  items?: Item[];
  defaultItems?: Item[];
  onChange?: (items: Item[]) => void;
  renderItem?: (item: Item) => React.ReactNode;
  itemLabel?: (item: Item) => string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  minWidth?: number;
  handle?: boolean;
  locked?: (item: Item) => boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}
export declare function Sortable<Item extends { id: RowId }>(props: SortableProps<Item>): React.ReactElement;

export type GridStringKey =
  | 'spinner.loading' | 'select.placeholder' | 'calendar.previous' | 'calendar.next' | 'datePicker.placeholder'
  | 'datePicker.label' | 'timePicker.label' | 'timePicker.hour' | 'timePicker.minute' | 'colorPicker.label'
  | 'colorPicker.area' | 'colorPicker.areaValue' | 'colorPicker.hue' | 'colorPicker.hex' | 'dialog.close'
  | 'combobox.empty' | 'table.empty' | 'table.selectRow' | 'table.selectAll' | 'table.resize' | 'table.search'
  | 'table.filters' | 'table.selected' | 'table.selected.one' | 'table.clear' | 'breadcrumb.label' | 'command.search'
  | 'command.placeholder' | 'command.list' | 'command.empty' | 'command.dialog' | 'toast.region' | 'toast.dismiss'
  | 'pagination.label' | 'pagination.previous' | 'pagination.next' | 'otp.label' | 'otp.character' | 'sidebar.label'
  | 'carousel.slide' | 'carousel.previous' | 'carousel.next' | 'sortable.help' | 'sortable.item' | 'sortable.locked' | 'pad.help' | 'pad.progress' | 'hold.help' | 'sortable.reorder'
  | 'sortable.picked' | 'sortable.pickedKeyboard' | 'sortable.moved' | 'sortable.dropped' | 'sortable.cancelled'
  | 'sortable.position' | 'dateRange.placeholder' | 'dateRange.label' | 'dateRange.to' | 'dateRange.today'
  | 'dateRange.last7' | 'dateRange.last30' | 'dateRange.thisMonth' | 'dateRange.lastMonth' | 'stepper.complete'
  | 'stepper.error' | 'fileInput.none' | 'fileInput.count' | 'fileInput.chooseOne' | 'fileInput.chooseMany'
  | 'fileInput.remove' | 'fileInput.removeAll' | 'fileInput.drop' | 'fileInput.browse' | 'fileInput.list'
  | 'avatar.label' | 'fileInput.uploaded' | 'fileInput.failed' | 'fileInput.uploading' | 'fileInput.rejectType'
  | 'fileInput.rejectSize' | 'fileInput.rejectOne' | 'fileInput.rejectLimit' | 'download.label' | 'download.progress'
  | 'download.done' | 'download.retry' | 'download.failed' | 'numberInput.decrease' | 'numberInput.increase'
  | 'multiSelect.remove' | 'multiSelect.added' | 'multiSelect.removed' | 'multiSelect.create' | 'multiSelect.empty'
  | 'kanban.help' | 'kanban.card' | 'kanban.cards' | 'kanban.move' | 'kanban.moved' | 'kanban.pickedKeyboard'
  | 'kanban.position' | 'kanban.overLimit' | 'kanban.empty' | 'flow.label' | 'flow.cleared' | 'flow.selected'
  | 'flow.selectedIn' | 'flow.fedBy' | 'flow.noInputs' | 'flow.feeds' | 'flow.noOutputs' | 'charts.value'
  | 'charts.noData' | 'charts.category' | 'charts.point' | 'charts.bar' | 'charts.line' | 'charts.and' | 'charts.sparkline' | 'charts.sparkline.one'
  | 'charts.barSummary' | 'charts.barSummary.one' | 'charts.barSummaryMulti' | 'charts.barSummaryMulti.one'
  | 'charts.barValues' | 'charts.linePoints' | 'charts.lineSummary' | 'charts.lineSummary.one'
  | 'charts.lineSummaryMulti' | 'charts.lineSummaryMulti.one' | 'audio.left' | 'audio.right' | 'audio.center'
  | 'meter.label' | 'meter.clip' | 'meter.clipped' | 'fader.label' | 'fader.level' | 'fader.volume' | 'strip.pan'
  | 'strip.panOf' | 'strip.volume' | 'strip.level' | 'strip.switches' | 'strip.mute' | 'strip.solo'
  | 'strip.muteShort' | 'strip.soloShort' | 'smx.send' | 'smx.hide' | 'smx.show' | 'smx.master'
  | 'smx.masterOf' | 'smx.source' | 'spectrum.label' | 'spectrum.none' | 'spectrum.peak' | 'spectrum.summary'
  | 'waveform.label' | 'waveform.value' | 'waveform.valueSelection' | 'waveform.range' | 'transport.label'
  | 'transport.back' | 'transport.play' | 'transport.pause' | 'transport.stop' | 'transport.record'
  | 'transport.forward' | 'transport.loop' | 'transport.position' | 'xy.pan' | 'xy.send' | 'xy.label'
  | 'resizable.resize' | 'resizable.resizePanels' | 'navigationMenu.label' | 'appShell.menu' | 'appShell.openMenu'
  | 'br.cpf.invalid' | 'br.cnpj.invalid' | 'mobile.back' | 'mobile.tabbar.label' | 'mobile.tabbar.unread' | 'mobile.sheet.resize' | 'mobile.sheet.close'
  | 'mobile.action.cancel' | 'extras.alertDialog.error' | 'extras.alertDialog.cancel' | 'extras.alertDialog.confirm'
  | 'extras.stat.up' | 'extras.stat.down' | 'extras.stat.flat' | 'extras.timeline.status.success'
  | 'extras.timeline.status.warning' | 'extras.timeline.status.danger' | 'extras.timeline.status.current'
  | 'extras.timeline.showLess' | 'extras.timeline.showMore' | 'extras.chat.sent' | 'extras.chat.delivered'
  | 'extras.chat.read' | 'extras.chat.newMessage' | 'extras.chat.today' | 'extras.chat.yesterday'
  | 'extras.chat.messages' | 'extras.chat.attach' | 'extras.chat.placeholder' | 'extras.chat.message'
  | 'extras.chat.send' | 'extras.code.copied' | 'extras.code.copy' | 'extras.code.label' | 'extras.banner.dismiss'
  | 'pix.qr.label'
  | 'pix.qr.error'
  | 'pix.title'
  | 'pix.amount'
  | 'pix.expiresIn'
  | 'pix.waiting'
  | 'pix.paid'
  | 'pix.paidHint'
  | 'pix.expired'
  | 'pix.expiredHint'
  | 'pix.regenerate'
  | 'pix.code.label'
  | 'pix.copy'
  | 'pix.copied'
  | 'pix.steps.title'
  | 'pix.step1'
  | 'pix.step2'
  | 'pix.step3'
  | 'pix.error'
  | 'pwa.install.title'
  | 'pwa.install.titleNamed'
  | 'pwa.install.body'
  | 'pwa.install.button'
  | 'pwa.install.dismiss'
  | 'pwa.install.ios.title'
  | 'pwa.install.ios.step1'
  | 'pwa.install.ios.step2'
  | 'pwa.install.ios.step3'
  | 'pwa.notify.title'
  | 'pwa.notify.body'
  | 'pwa.notify.enable'
  | 'pwa.notify.later'
  | 'pwa.notify.error'
  | 'pwa.notify.granted.title'
  | 'pwa.notify.granted.body'
  | 'pwa.notify.denied.title'
  | 'pwa.notify.denied.body'
  | 'pwa.notify.denied.ios'
  | 'pwa.notify.denied.android'
  | 'pwa.notify.denied.desktop'
  | 'pwa.notify.unsupported.title'
  | 'pwa.notify.unsupported.body'
  | 'pwa.notify.install.title'
  | 'pwa.notify.install.body'
  | 'notify.title'
  | 'notify.bell.unread'
  | 'notify.bell.unread.one'
  | 'notify.unread'
  | 'notify.unread.one'
  | 'notify.markAll'
  | 'notify.filter.label'
  | 'notify.filter.all'
  | 'notify.filter.unread'
  | 'notify.today'
  | 'notify.yesterday'
  | 'notify.markRead'
  | 'notify.markUnread'
  | 'notify.unreadItem'
  | 'notify.empty.title'
  | 'notify.empty.desc'
  | 'notify.emptyUnread.title'
  | 'notify.emptyUnread.desc'
  | 'notify.loadMore'
  | 'notify.loading'
  | 'notify.new'
  | 'notify.new.one'
  | 'form.required'
  | 'form.minLength'
  | 'form.maxLength'
  | 'form.min'
  | 'form.max'
  | 'form.pattern'
  | 'form.email'
  | 'form.invalid'
  | 'form.checking'
  | 'form.summary.title'
  | 'form.summary.title.one'
  | 'form.error.generic'
  | 'form.submit'
  | 'form.reset'
  | 'schedule.today'
  | 'schedule.previous'
  | 'schedule.next'
  | 'schedule.day'
  | 'schedule.week'
  | 'schedule.month'
  | 'schedule.agenda'
  | 'schedule.view'
  | 'schedule.toolbar'
  | 'schedule.allDay'
  | 'schedule.pending'
  | 'schedule.confirmed'
  | 'schedule.cancelled'
  | 'schedule.more'
  | 'schedule.loadMore'
  | 'schedule.empty'
  | 'schedule.help'
  | 'schedule.changed'
  | 'schedule.events'
  | 'schedule.events.one'
  | 'schedule.weekLabel'
  | 'schedule.dayLabel'
  | 'schedule.monthLabel'
  | 'schedule.agendaLabel';
/** Every built-in text of the library, by key. */
export type GridStrings = Record<GridStringKey, string>;

export interface GridProviderProps {
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>;
  /** BCP 47 tag used by date, number and chart components that have no locale prop of their own, e.g. 'pt-BR'. */
  locale?: string;
  children?: React.ReactNode;
}
export declare function GridProvider(props: GridProviderProps): React.ReactElement;

/** Replaces {name} placeholders in a string with the matching values. */
export declare function fmt(template: string, vars?: Record<string, string | number>): string;
export declare const strings: { en: GridStrings; ptBR: GridStrings };

declare global {
  interface Window {
    Grid: {
      GridProvider: typeof GridProvider; fmt: typeof fmt; strings: typeof strings;
      Sortable: typeof Sortable;
      Accordion: typeof Accordion; Breadcrumb: typeof Breadcrumb; Calendar: typeof Calendar; Command: typeof Command;
      CommandDialog: typeof CommandDialog; Sheet: typeof Sheet; Toaster: typeof Toaster; toast: typeof toast;
      Toggle: typeof Toggle; ToggleGroup: typeof ToggleGroup; Pagination: typeof Pagination; EmptyState: typeof EmptyState;
      InputOTP: typeof InputOTP; Sidebar: typeof Sidebar; NativeSelect: typeof NativeSelect; List: typeof List; Carousel: typeof Carousel;
      Button: typeof Button; IconButton: typeof IconButton; Group: typeof Group; SegmentedControl: typeof SegmentedControl;
      DropdownMenu: typeof DropdownMenu; ContextMenu: typeof ContextMenu; Input: typeof Input; Textarea: typeof Textarea;
      Select: typeof Select; Combobox: typeof Combobox; Checkbox: typeof Checkbox; RadioGroup: typeof RadioGroup;
      ChoiceCards: typeof ChoiceCards; Switch: typeof Switch; Slider: typeof Slider; DatePicker: typeof DatePicker;
      TimePicker: typeof TimePicker; ColorPicker: typeof ColorPicker; Dialog: typeof Dialog; Popover: typeof Popover;
      Tooltip: typeof Tooltip; Tabs: typeof Tabs; Spinner: typeof Spinner; Progress: typeof Progress; Skeleton: typeof Skeleton;
      Badge: typeof Badge; Alert: typeof Alert; Table: typeof Table; TableToolbar: typeof TableToolbar; DataList: typeof DataList; Avatar: typeof Avatar;
      Card: typeof Card; CardGrid: typeof CardGrid; Separator: typeof Separator;
    };
  }
}
