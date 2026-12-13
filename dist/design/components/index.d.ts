import type * as React from 'react';

export type GridStringKey =
  | 'spinner.loading' | 'select.placeholder' | 'calendar.previous' | 'calendar.next' | 'datePicker.placeholder'
  | 'datePicker.label' | 'timePicker.label' | 'timePicker.hour' | 'timePicker.minute' | 'colorPicker.label'
  | 'colorPicker.area' | 'colorPicker.areaValue' | 'colorPicker.hue' | 'colorPicker.hex' | 'inputPicker.clear' | 'dialog.close'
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
  | 'fileInput.rejectSize' | 'fileInput.rejectOne' | 'fileInput.rejectLimit' | 'photo.take' | 'photo.capture' | 'photo.use' | 'photo.retake' | 'photo.remove' | 'photo.cancel' | 'photo.switch' | 'photo.camera' | 'photo.alt' | 'photo.preview' | 'photo.starting' | 'photo.denied' | 'photo.busy' | 'photo.noCamera' | 'photo.insecure' | 'photo.failed' | 'photo.gone' | 'download.label' | 'download.progress'
  | 'download.done' | 'download.retry' | 'download.failed' | 'numberInput.decrease' | 'numberInput.increase'
  | 'input.showPassword' | 'input.clearSearch' | 'input.invalidEmail' | 'input.invalidUrl'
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
  | 'br.cpf.invalid' | 'br.cnpj.invalid' | 'br.phone.invalid' | 'br.cep.invalid' | 'mobile.back' | 'mobile.tabbar.label' | 'mobile.tabbar.unread' | 'mobile.sheet.resize' | 'mobile.sheet.close'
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

/** Replaces {name} placeholders in a string with the matching values. */
export declare function fmt(template: string, vars?: Record<string, string | number>): string;
export declare const strings: { en: GridStrings; ptBR: GridStrings };

/** Short Grid names, or any Material Symbols name such as 'download' or 'mic'. */
export type IconName = 'caret' | 'left' | 'right' | 'check' | 'calendar' | 'clock' | 'info' | 'warning' | 'success' | 'danger' | 'plus' | 'close' | 'more' | 'search' | 'user' | 'home' | 'folder' | 'chart' | 'inbox' | 'menu' | 'settings' | 'grip' | (string & {});

type FieldProps = { label?: React.ReactNode; hint?: React.ReactNode; error?: React.ReactNode };

export type InputSize = 'sm' | 'md' | 'lg';

/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
export interface InputCommonProps<V, E extends HTMLElement> extends FieldProps {
  id?: string;
  /** Binds the field to Form and to a plain HTML form */
  name?: string;
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  onBlur?: React.FocusEventHandler<E>;
  onFocus?: React.FocusEventHandler<E>;
  onKeyDown?: React.KeyboardEventHandler<E>;
  placeholder?: string;
  required?: boolean;
  /** Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form. */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
  disabled?: boolean;
  /** Value locked: no edit border, neutral background. Still focusable, selectable and submitted; ignores every change. */
  locked?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize;
  /** Goes to the outer wrapper */
  className?: string;
  /** Goes to the outer wrapper */
  style?: React.CSSProperties;
  'aria-label'?: string;
  'data-testid'?: string;
}

/** Adornments of the variations that draw a text box */
export interface InputAffixProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

/**
 * `X` holds the props of one variation (they may replace common ones). `N` is the native attributes of the element:
 * `nativeProps` omits every top-level key, so repeating a top-level prop inside it is a type error.
 */
export type InputBaseProps<V, E extends HTMLElement, X extends object = {}, N extends object = React.HTMLAttributes<E>> =
  Omit<InputCommonProps<V, E>, keyof X> & X & {
    /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
    nativeProps?: Omit<N, keyof InputCommonProps<V, E> | keyof X | 'value' | 'defaultValue' | 'onChange' | 'prefix' | 'suffix' | 'readOnly' | 'checked' | 'defaultChecked' | 'children' | 'dangerouslySetInnerHTML'>;
  };

/** Text variations also take the native change event */
export type InputTextProps<E extends HTMLElement, X extends object = {}, N extends object = React.HTMLAttributes<E>> =
  InputBaseProps<string, E, X & { onChange?: React.ChangeEventHandler<E> }, N>;

/** Native attributes of the text input variations (the element type is fixed by each variation) */
export type InputTextNative = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>;

/** Each variation adds its member here, so `Input.Email` and the like type-check next to `<Input />`. */
export interface InputNamespace {}

export type FormValues = Record<string, unknown>;

export interface FormRuleOption<T> {
  value: T;
  /** Replaces the built-in message */
  message?: string;
}

export type FormValidateResult = string | boolean | null | undefined | void;

export interface FormRules {
  /** `true`, or the message to show. Empty text, `null`, `false` and empty lists fail */
  required?: boolean | string;
  minLength?: number | FormRuleOption<number>;
  maxLength?: number | FormRuleOption<number>;
  /** Numbers compare as numbers; strings (ISO dates) as text */
  min?: number | string | FormRuleOption<number | string>;
  max?: number | string | FormRuleOption<number | string>;
  /** A RegExp, or a pattern string (from JSON) */
  pattern?: RegExp | string | FormRuleOption<RegExp>;
  /** `true`, or the message to show */
  email?: boolean | string | { message?: string };
  /** Return the error message, or nothing when valid. May return a promise; it runs 300ms after the last change (at once on blur and submit) and only the latest call counts. `values` is the whole form, nested */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
}

/** What `onSubmit` returns or throws to show a server response on the form. Keys are field paths like `endereco.cidade` or `telefones[0].numero` */
export interface FormServerErrors {
  fieldErrors?: Record<string, string>;
  formError?: string;
}

export interface FormHelpers<I = FormValues> {
  setFieldError: (path: string, message?: string) => void;
  setFormError: (message?: string) => void;
  setValue: (path: string, value: unknown) => void;
  /** The raw values of the mounted fields, before any schema parsing */
  getValues: () => I;
  reset: () => void;
}

export interface UseFieldOptions<T> {
  defaultValue?: T;
  id?: string;
  /** Name shown in the error summary */
  label?: string;
  rules?: FormRules;
  /** The error shows on change instead of on blur (controls without typing) */
  pick?: boolean;
}

export interface FieldState<T> {
  id: string;
  /** Full path, with the enclosing Scope and List: `telefones[0].numero` */
  name: string;
  value: T;
  setValue: (value: T) => void;
  onBlur: () => void;
  /** The error to show now, if any */
  error: string | undefined;
  /** An async rule is running */
  checking: boolean;
  /** True while the form submits */
  disabled: boolean;
  invalid: boolean;
}
/** Binds a custom widget to the enclosing Form by name. Works alone outside a Form. */
export declare function useField<T = unknown>(name: string, options?: UseFieldOptions<T>): FieldState<T>;

export interface FormState extends FormHelpers {
  submitting: boolean;
  submitCount: number;
  formError: string;
  submit: () => Promise<void>;
}
/** State and actions of the enclosing Form. Re-renders only when submitting, submitCount or formError change. */
export declare function useForm(): FormState;

/** Standard Schema v1 (standardschema.dev), copied here so Grid needs no dependency. zod, valibot and arktype implement it. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>;
}
export interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly version: 1;
  readonly vendor: string;
  readonly validate: (value: unknown) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined;
}
export type StandardSchemaV1Result<Output> = StandardSchemaV1Success<Output> | StandardSchemaV1Failure;
export interface StandardSchemaV1Success<Output> {
  readonly value: Output;
  readonly issues?: undefined;
}
export interface StandardSchemaV1Failure {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>;
}
export interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | StandardSchemaV1PathSegment> | undefined;
}
export interface StandardSchemaV1PathSegment {
  readonly key: PropertyKey;
}
export interface StandardSchemaV1Types<Input = unknown, Output = Input> {
  readonly input: Input;
  readonly output: Output;
}
/** What the form holds while editing (before parsing) */
export type StandardSchemaV1Input<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['input'];
export type StandardSchemaV1Output<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['output'];

export interface PwaPushOptions {
  vapidPublicKey: string;
  serviceWorkerUrl?: string;
}
export type PwaPlatform = 'ios' | 'android' | 'desktop';
export type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
export type PwaPermission = NotificationPermission | 'unsupported';
export interface PwaPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys?: { p256dh: string; auth: string };
}
export declare const pwa: {
  init(): void;
  isStandalone(): boolean;
  platform(): PwaPlatform;
  canPromptInstall(): boolean;
  promptInstall(): Promise<PwaInstallOutcome>;
  notificationsSupported(): boolean;
  notificationPermission(): PwaPermission;
  requestNotifications(): Promise<PwaPermission>;
  registerServiceWorker(url?: string, options?: RegistrationOptions): Promise<ServiceWorkerRegistration | null>;
  subscribePush(options: PwaPushOptions): Promise<PwaPushSubscription>;
  unsubscribePush(): Promise<PwaPushSubscription | null>;
  showNotification(title: string, options?: NotificationOptions): Promise<boolean>;
};

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface AccordionItem { value: string; title: React.ReactNode; content: React.ReactNode; disabled?: boolean }
export type AccordionProps = { items: AccordionItem[]; className?: string } & (
  | { type?: 'single'; value?: string | null; defaultValue?: string | null; onChange?: (value: string | null) => void }
  | { type: 'multiple'; value?: string[]; defaultValue?: string[]; onChange?: (value: string[]) => void }
);
export declare function Accordion(props: AccordionProps): React.ReactElement;

export interface ActionSheetAction {
  label: string;
  icon?: IconName;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}
export interface ActionSheetProps {
  title?: string;
  label?: string;
  description?: React.ReactNode;
  actions: ActionSheetAction[];
  cancelLabel?: string;
  onSelect?: (action: ActionSheetAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  contained?: boolean;
  className?: string;
}
export declare function ActionSheet(props: ActionSheetProps): React.ReactElement;

export interface AgendaProps {
  events?: ScheduleEvent[];
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  onLoadMore?: () => void;
  onOpen?: (event: ScheduleEvent) => void;
  now?: ScheduleDate;
  label?: string;
  locale?: string;
  className?: string;
}
export declare function Agenda(props: AgendaProps): React.ReactElement;

export interface AlertProps { tone?: Tone; title?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Alert(props: AlertProps): React.ReactElement;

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

export interface AppBarAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}
export interface AppBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: AppBarAction[];
  large?: boolean;
  scrollRef?: React.RefObject<HTMLElement>;
  className?: string;
}
export declare function AppBar(props: AppBarProps): React.ReactElement;

export interface AppShellProps {
  sections: SidebarProps['sections'];
  header?: React.ReactNode;
  footer?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  search?: React.ReactNode;
  actions?: React.ReactNode;
  label?: string;
  menuTitle?: string;
  height?: number | string;
  className?: string;
  children?: React.ReactNode;
}
export declare function AppShell(props: AppShellProps): React.ReactElement;

export interface AvatarProps { name?: string; src?: string; size?: 'sm' | 'md' | 'lg'; className?: string }
export declare function Avatar(props: AvatarProps): React.ReactElement;

export interface BadgeProps { tone?: Tone; dot?: boolean; className?: string; children?: React.ReactNode }
export declare function Badge(props: BadgeProps): React.ReactElement;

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

export interface BarSeries {
  name: string;
  data: number[];
}

export interface BarChartProps {
  categories: string[];
  series?: BarSeries[];
  data?: number[];
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
export declare function BarChart(props: BarChartProps): React.ReactElement;

export interface BottomSheetProps {
  title?: string;
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  snapPoints?: Array<string | number>;
  snap?: number;
  defaultSnap?: number;
  onSnapChange?: (index: number) => void;
  trigger?: React.ReactElement;
  footer?: React.ReactNode | ((close: () => void) => React.ReactNode);
  hideClose?: boolean;
  contained?: boolean;
  className?: string;
  children?: React.ReactNode | ((close: () => void) => React.ReactNode);
}
export declare function BottomSheet(props: BottomSheetProps): React.ReactElement;

export interface BreadcrumbProps { items: { label: React.ReactNode; href?: string; onClick?: () => void }[]; label?: string; className?: string }
export declare function Breadcrumb(props: BreadcrumbProps): React.ReactElement;

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: IconName;
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface CalendarProps { value?: string; defaultValue?: string; onChange?: (value: string) => void; /** Defaults to the GridProvider locale. */ locale?: string; weekStart?: DatePickerProps['weekStart']; min?: string; max?: string; className?: string }
export declare function Calendar(props: CalendarProps): React.ReactElement;

export interface CardProps { title?: React.ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */ headingLevel?: 2 | 3 | 4 | 5 | 6; description?: React.ReactNode; actions?: React.ReactNode; footer?: React.ReactNode; className?: string; children?: React.ReactNode }
export declare function Card(props: CardProps): React.ReactElement;

export interface CardGridProps { minWidth?: number; className?: string; children?: React.ReactNode }
export declare function CardGrid(props: CardGridProps): React.ReactElement;

export interface CarouselProps { label?: string; slideWidth?: string; className?: string; children?: React.ReactNode }
export declare function Carousel(props: CarouselProps): React.ReactElement;

export interface CepInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Called once the eighth digit is typed or pasted. `cep` is the 8 digits */
  onComplete?: (cep: string, formatted: string) => void;
}
export declare function CepInput(props: CepInputProps): React.ReactElement;
export declare function formatCep(value: string): string;

export interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}
export declare function ChannelStrip(props: ChannelStripProps): React.ReactElement;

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

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> { label?: React.ReactNode; indeterminate?: boolean }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;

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

export type CnpjInputProps = DocumentInputProps;
export declare function CnpjInput(props: CnpjInputProps): React.ReactElement;
/** Accepts the numeric CNPJ and the alphanumeric one */
export declare function isCnpj(value: string): boolean;
export declare function formatCnpj(value: string): string;

export interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  lineNumbers?: boolean;
  copy?: boolean;
  className?: string;
}
export declare function CodeBlock(props: CodeBlockProps): React.ReactElement;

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

export interface CommandItem { label: string; onSelect?: () => void; icon?: IconName; shortcut?: string; keywords?: string; disabled?: boolean }
export interface CommandProps { groups: { label?: string; items: CommandItem[] }[]; placeholder?: string; emptyText?: string; label?: string; onSelect?: (item: CommandItem) => void; defaultQuery?: string; autoFocus?: boolean; className?: string }
export declare function Command(props: CommandProps): React.ReactElement;
export interface CommandDialogProps extends CommandProps { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void; hotkey?: string }
export declare function CommandDialog(props: CommandDialogProps): React.ReactElement | null;

export interface ContextMenuProps { items: MenuItem[]; label?: string; defaultPosition?: { x: number; y: number }; className?: string; children?: React.ReactNode }
export declare function ContextMenu(props: ContextMenuProps): React.ReactElement;

export interface DocumentInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** When the error appears: after the field loses focus (default) or as soon as the number is complete */
  validateOn?: 'blur' | 'change';
  onValidChange?: (valid: boolean) => void;
}
export type CpfInputProps = DocumentInputProps;
export declare function CpfInput(props: CpfInputProps): React.ReactElement;

export declare function isCpf(value: string): boolean;
export declare function formatCpf(value: string): string;

export interface DataListProps { items: { label: React.ReactNode; value: React.ReactNode }[]; className?: string }
export declare function DataList(props: DataListProps): React.ReactElement;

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

export interface DateRange {
  /** ISO date, YYYY-MM-DD */
  start: string;
  /** ISO date, YYYY-MM-DD */
  end: string;
}
export interface DateRangePreset {
  label: string;
  value: DateRange | (() => DateRange);
}
export interface DateRangePickerProps extends FieldProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange) => void;
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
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
export declare function DateRangePicker(props: DateRangePickerProps): React.ReactElement;

export interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
export declare function DayView(props: DayViewProps): React.ReactElement;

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

export interface DownloadButtonProps {
  /** URL to save. Use with `filename` */
  href?: string;
  filename?: string;
  /** Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself. Reject to show the error and a retry */
  onDownload?: () => Promise<Blob | string | void>;
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  /** 0 to 100 while working */
  progress?: number;
  errorText?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  className?: string;
  /** Idle label, default "Download" */
  children?: React.ReactNode;
}
export declare function DownloadButton(props: DownloadButtonProps): React.ReactElement;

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

export interface EmptyStateProps { title: React.ReactNode; description?: React.ReactNode; icon?: IconName; action?: React.ReactNode; className?: string }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;

export interface FaderProps {
  unit?: 'db' | 'percent';
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (value: number) => React.ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Fader(props: FaderProps): React.ReactElement;

export interface FileProgress {
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
  status?: 'uploading' | 'done' | 'error';
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
}
export interface FileInputProps extends FieldProps {
  files?: File[];
  defaultFiles?: File[];
  onChange?: (files: File[]) => void;
  /** Same format as the native attribute: ".pdf,image/*" */
  accept?: string;
  multiple?: boolean;
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
  disabled?: boolean;
  id?: string;
}
export declare function FileInput(props: FileInputProps): React.ReactElement;

export type FlowTone = 'ink' | 'quiet' | 'muted' | 'success' | 'warning' | 'danger';
export type FlowEdgeStyle = 'solid' | 'dashed' | 'dotted' | 'dashdot';

export interface FlowColumn { id: string; label: string; icon?: IconName; align?: 'start' | 'center' }
export interface FlowNode { id: string; column: string; title: string; subtitle?: string; icon?: IconName; tone?: FlowTone }
export interface FlowEdge { from: string; to: string; style?: FlowEdgeStyle; tone?: FlowTone; animated?: boolean }
export interface FlowLegendItem { style?: FlowEdgeStyle; tone?: FlowTone; label: string }

export interface FlowGraphProps {
  columns: FlowColumn[];
  nodes: FlowNode[];
  edges: FlowEdge[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  legend?: FlowLegendItem[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  label?: string;
  className?: string;
}
export declare function FlowGraph(props: FlowGraphProps): React.ReactElement;

/** Value types of the leaf names of a schema in code or JSON */
export interface FormTypeMap {
  string: string;
  number: number | null;
  boolean: boolean;
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:mm */
  time: string | null;
  file: File | null;
  files: File[];
  strings: string[];
  dateRange: DateRange | null;
}
export type FormTypeName = keyof FormTypeMap;

/** A leaf with rules: `{ type: 'string', required: true, minLength: 3 }` */
export interface FormLeafSchema<T extends string = FormTypeName> extends FormRules {
  type: T;
}

/** Schema written in code: type names, leaves with rules, nested objects, and lists as `[itemSchema]` */
export interface FormSchema {
  [key: string]: FormTypeName | FormLeafSchema | FormSchema | readonly FormSchema[];
}

/** Schema imported from JSON. TypeScript widens its strings, so leaf types are not known: see `FormTyped`. */
export interface FormSchemaJson {
  [key: string]: string | FormLeafJson | FormSchemaJson | readonly FormSchemaJson[];
}
export interface FormLeafJson {
  type: string;
  [rule: string]: unknown;
}
/** Gives a JSON schema its values type: `createForm(json as FormTyped<Cadastro>)` */
export type FormTyped<V> = FormSchemaJson & { readonly '~values'?: V };

type FormNode<N> =
  N extends readonly (infer I)[] ? FormNode<I>[]
  : N extends string ? (string extends N ? unknown : N extends FormTypeName ? FormTypeMap[N] : unknown)
  : N extends { readonly type: infer T } ? (T extends FormTypeName ? FormTypeMap[T] : unknown)
  : { -readonly [K in keyof N]: FormNode<N[K]> };

/** The values type of a schema (what `onSubmit` receives) */
export type FormValuesOf<S> = '~values' extends keyof S ? NonNullable<S['~values']> : FormNode<S>;

/** What counts as a leaf value: everything an Input variation holds */
export type FormLeafValue = string | number | boolean | bigint | Date | File | Blob | DateRange | null | undefined | readonly (string | number | boolean | File | null)[];

type FormStrip<T> = Exclude<T, null | undefined>;
type FormKind<T> = [T] extends [FormLeafValue] ? 'leaf'
  : T extends readonly (infer I)[] ? ([FormStrip<I>] extends [FormLeafValue] ? 'leaf' : 'list')
  : T extends object ? 'group' : 'leaf';
type FormItem<T> = T extends readonly (infer I)[] ? FormStrip<I> : never;

/** Every leaf key anywhere in the values */
export type FormNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormNames<FormItem<FormStrip<V[K]>>> : K
}[keyof V & string] : never;
export type FormGroupNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? K | FormGroupNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupNames<FormItem<FormStrip<V[K]>>> : never
}[keyof V & string] : never;
export type FormListNames<V> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListNames<FormStrip<V[K]>>
    : FormKind<FormStrip<V[K]>> extends 'list' ? K | FormListNames<FormItem<FormStrip<V[K]>>> : never
}[keyof V & string] : never;
/** The values of the group called `N` */
export type FormGroupAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? (K extends N ? FormStrip<V[K]> : never) | FormGroupAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupAt<FormItem<FormStrip<V[K]>>, N> : never
}[keyof V & string] : never;
/** The item values of the list called `N` */
export type FormListAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? (K extends N ? FormItem<FormStrip<V[K]>> : never) | FormListAt<FormItem<FormStrip<V[K]>>, N> : never
}[keyof V & string] : never;
/** The value type of the leaf called `N` */
export type FormValueAt<V, N extends string> = V extends unknown ? {
  [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormValueAt<FormStrip<V[K]>, N>
    : FormKind<FormStrip<V[K]>> extends 'list' ? FormValueAt<FormItem<FormStrip<V[K]>>, N> : (K extends N ? V[K] : never)
}[keyof V & string] : never;

type FormRaw<I, N extends string> = [FormValueAt<I, N>] extends [never] ? unknown : FormValueAt<I, N>;

export type FormInitial<T> = [T] extends [FormLeafValue] ? T
  : T extends readonly (infer I)[] ? FormInitial<I>[]
  : T extends object ? { [K in keyof T]?: FormInitial<T[K]> } : T;

type FormOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type FormBind<C, N extends string> =
  C extends React.ForwardRefExoticComponent<infer P> ? React.ForwardRefExoticComponent<FormOmit<P, 'name'> & { name: N }>
  : C extends (props: infer P) => infer R ? (props: FormOmit<P, 'name'> & { name: N }) => R : never;

/** `Input` and every `Input.X` with `name` limited to `N` */
export type FormInput<N extends string> = FormBind<typeof Input, N> & { [K in keyof InputNamespace]: FormBind<InputNamespace[K], N> };

export interface FormListItem {
  index: number;
  count: number;
  remove: () => void;
  move: (to: number) => void;
}

export interface FormListAddState {
  count: number;
  /** `max` reached */
  full: boolean;
}

/** What the function form of Scope and List gives: only the names of that group */
export interface FormScoped<V> {
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormValueAt<V, N>>) => FieldState<FormValueAt<V, N>>;
}

export interface FormScopeOf<V> {
  <N extends FormGroupNames<V>>(props: {
    /** A group of the values: its fields get the name as a prefix (`endereco.cidade`) */
    name: N;
    children?: React.ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => React.ReactNode);
  }): React.ReactElement;
}

export interface FormListOf<V> {
  <N extends FormListNames<V>>(props: {
    /** A list of the values: every item repeats the children with the names prefixed by its index (`telefones[0].numero`) */
    name: N;
    children?: React.ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => React.ReactNode);
    /** Adds a secondary button with this label below the items, or a function that draws your own control from `add(initialItem?)` */
    add?: React.ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => React.ReactNode);
    /** Most items allowed: the built-in button disables and `add` does nothing past it */
    max?: number;
  }): React.ReactElement;
}

/** `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same unless a Standard Schema transforms them) */
export interface FormProps<V = FormValues, I = V> extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  children?: React.ReactNode;
}

export type FormSubmitProps = Omit<ButtonProps, 'type'>;
export type FormResetProps = Omit<ButtonProps, 'type'>;
export interface FormErrorProps {
  className?: string;
}

export interface FormLooseScoped {
  Input: FormInput<string>;
  Scope: FormLooseScope;
  List: FormLooseList;
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>;
}
export interface FormLooseScope {
  (props: { name: string; children?: React.ReactNode | ((scope: FormLooseScoped) => React.ReactNode) }): React.ReactElement;
}
export interface FormLooseList {
  (props: {
    name: string;
    children?: React.ReactNode | ((scope: FormLooseScoped, item: FormListItem) => React.ReactNode);
    add?: React.ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => React.ReactNode);
    max?: number;
  }): React.ReactElement;
}

export interface FormParts {
  Submit: (props: FormSubmitProps) => React.ReactElement;
  Reset: (props: FormResetProps) => React.ReactElement;
  Error: (props: FormErrorProps) => React.ReactElement | null;
}

export interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): React.ReactElement;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
}

export interface FormLooseComponent extends FormParts {
  (props: FormProps): React.ReactElement;
  Scope: FormLooseScope;
  List: FormLooseList;
}
export declare const Form: FormLooseComponent;

/** What `createForm` returns: the components typed from the values */
export interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>;
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>;
}

/** A Standard Schema (zod, valibot...): `onSubmit` gets its output type; `initialValues`, `validate`, `getValues` and `useField` use its input type */
export declare function createForm<S extends StandardSchemaV1>(schema: S): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>;
/** A schema object written in code */
export declare function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>;
/** A schema imported from JSON: names are typed, leaf values are `unknown` unless the import is tagged with `FormTyped<Values>` */
export declare function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>;

export interface GridProviderProps {
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>;
  /** BCP 47 tag used by date, number and chart components that have no locale prop of their own, e.g. 'pt-BR'. */
  locale?: string;
  /** Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`. A nested provider adds to its parent's. */
  masks?: Record<string, MaskDefinition>;
  children?: React.ReactNode;
}
export declare function GridProvider(props: GridProviderProps): React.ReactElement;

export interface GroupProps { label?: string; orientation?: 'horizontal' | 'vertical'; className?: string; children?: React.ReactNode }
export declare function Group(props: GroupProps): React.ReactElement;

export interface HoldButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'press' | 'latch' | 'hold') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
export declare function HoldButton(props: HoldButtonProps): React.ReactElement;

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

export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> { icon: IconName; 'aria-label': string }
export declare function IconButton(props: IconButtonProps): React.ReactElement;

export type InputProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const Input: React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLInputElement>> & InputNamespace;

export type InputCheckboxProps = InputBaseProps<boolean | null, HTMLInputElement, {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: React.ReactNode;
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void;
}, InputTextNative> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: { value?: string };
};
export declare const InputCheckbox: React.ForwardRefExoticComponent<InputCheckboxProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Checkbox: typeof InputCheckbox }

export interface InputChoiceOption extends InputOption { description?: React.ReactNode }
type InputChoiceShared = {
  options: InputChoiceOption[];
  /** Legend of the group */
  label?: React.ReactNode;
  /** Width of each cell in px. Default 180. */
  minWidth?: number;
};
export type InputChoiceProps =
  | InputBaseProps<string | null, HTMLInputElement, InputChoiceShared & { multiple?: false }, React.HTMLAttributes<HTMLFieldSetElement>>
  | InputBaseProps<string[], HTMLInputElement, InputChoiceShared & { multiple: true }, React.HTMLAttributes<HTMLFieldSetElement>>;
export declare const InputChoice: React.ForwardRefExoticComponent<InputChoiceProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Choice: typeof InputChoice }

export type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputAffixProps & {
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[];
  defaultOpen?: boolean;
}>;
export declare const InputColor: React.ForwardRefExoticComponent<InputColorProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Color: typeof InputColor }

export type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputAffixProps & {
  options: InputOption[];
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Search text at first render */
  defaultQuery?: string;
}, InputTextNative>;
export declare const InputCombobox: React.ForwardRefExoticComponent<InputComboboxProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Combobox: typeof InputCombobox }

export type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;
export declare const InputDate: React.ForwardRefExoticComponent<InputDateProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Date: typeof InputDate }

export type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputAffixProps & {
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;
export declare const InputDateRange: React.ForwardRefExoticComponent<InputDateRangeProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { DateRange: typeof InputDateRange }

export type InputEmailProps = InputTextProps<HTMLInputElement, InputAffixProps & { multiple?: boolean }, InputTextNative>;
export declare const InputEmail: React.ForwardRefExoticComponent<InputEmailProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Email: typeof InputEmail }

export interface InputFileOwnProps {
  /** Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the dialog and dropped files. */
  accept?: readonly string[] | '*';
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
}
/** Native attributes of the browse button */
export type InputFileNative = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** One file: the value is a `File` or `null` */
export type InputFileSingleProps = InputBaseProps<File | null, HTMLButtonElement, InputFileOwnProps & { multiple?: false }, InputFileNative>;
/** Several files: the value is a `File[]` */
export type InputFileMultipleProps = InputBaseProps<File[], HTMLButtonElement, InputFileOwnProps & { multiple: true }, InputFileNative>;
export type InputFileProps = InputFileSingleProps | InputFileMultipleProps;
export declare const InputFile: React.ForwardRefExoticComponent<InputFileProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { File: typeof InputFile }

/** Augment this in your app to list your masks in the IDE: `interface Register { masks: typeof masks }` */
export interface Register {}
export type RegisteredMasks = Register extends { masks: infer M } ? M : {};
export type InputMaskName = keyof RegisteredMasks | 'cpf' | 'cnpj' | 'phone' | 'cep';
export interface MaskDefinition {
  /** `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: string | ((raw: string) => string);
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: Record<string, RegExp>;
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string) => true | string;
  /** Upper-case every letter typed */
  uppercase?: boolean;
}
/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export declare function defineMasks<T extends Record<string, MaskDefinition>>(defs: T): T;
export type InputMaskProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  /** A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A` letter, `*` letter or digit, any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: InputMaskName | (string & {}) | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}, InputTextNative>;
export declare const InputMask: React.ForwardRefExoticComponent<InputMaskProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Mask: typeof InputMask }

export type InputMultiSelectProps = InputBaseProps<string[], HTMLInputElement, {
  options: InputOption[];
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}, InputTextNative>;
export declare const InputMultiSelect: React.ForwardRefExoticComponent<InputMultiSelectProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { MultiSelect: typeof InputMultiSelect }

export type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputAffixProps & {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}, InputTextNative>;
export declare const InputNumber: React.ForwardRefExoticComponent<InputNumberProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Number: typeof InputNumber }

export type InputOTPProps = InputBaseProps<string, HTMLInputElement, {
  /** Number of cells. Default 6 */
  length?: number;
  /** Splits the cells with a dash: 3 gives 123-456 */
  groupSize?: number;
  /** Characters accepted. Default `numeric` */
  pattern?: 'numeric' | 'alphanumeric';
  onComplete?: (value: string) => void;
}, InputTextNative>;
export declare const InputOTP: React.ForwardRefExoticComponent<InputOTPProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { OTP: typeof InputOTP }

export type InputPasswordProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const InputPassword: React.ForwardRefExoticComponent<InputPasswordProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Password: typeof InputPassword }

/** A camera the browser can use. `id` works as a `camera` value. */
export interface InputPhotoCamera {
  id: string;
  label: string;
}
export interface InputPhotoOwnProps {
  /** `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from `onCamerasChange`. Desktops use the camera they have. */
  camera?: 'front' | 'back' | (string & {});
  /** Cameras the browser reports. Runs after the camera is allowed, since names are hidden before. Use it for your own picker. */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void;
}
/** Native attributes of the main button */
export type InputPhotoNative = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** The value is the `File` (JPEG) taken, or `null` */
export type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>;
export declare const InputPhoto: React.ForwardRefExoticComponent<InputPhotoProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Photo: typeof InputPhoto }

export type InputRadioProps = InputBaseProps<string | null, HTMLInputElement, {
  options: InputOption[];
  /** Legend of the group */
  label?: React.ReactNode;
  orientation?: 'vertical' | 'horizontal';
}, React.HTMLAttributes<HTMLFieldSetElement>>;
export declare const InputRadio: React.ForwardRefExoticComponent<InputRadioProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Radio: typeof InputRadio }

export type InputSearchProps = InputTextProps<HTMLInputElement, InputAffixProps & { maxLength?: number; minLength?: number }, InputTextNative>;
export declare const InputSearch: React.ForwardRefExoticComponent<InputSearchProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Search: typeof InputSearch }

export interface InputOption { value: string; label: string; disabled?: boolean }
/** The custom list: `ref` points to the trigger button */
export type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  options: InputOption[];
  native?: false;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}>;
/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
export type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputAffixProps & {
  options: InputOption[];
  native: true;
}>;
export type InputSelectProps = InputSelectListProps | InputSelectNativeProps;
export declare const InputSelect: React.ForwardRefExoticComponent<
  (InputSelectListProps & React.RefAttributes<HTMLButtonElement>) | (InputSelectNativeProps & React.RefAttributes<HTMLSelectElement>)
>;
export interface InputNamespace { Select: typeof InputSelect }

export type InputSliderProps = InputBaseProps<number, HTMLInputElement, {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean;
  /** Changes how the value is shown */
  format?: (value: number) => React.ReactNode;
}, InputTextNative>;
export declare const InputSlider: React.ForwardRefExoticComponent<InputSliderProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Slider: typeof InputSlider }

export type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: React.ReactNode;
}> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: { value?: string };
};
export declare const InputSwitch: React.ForwardRefExoticComponent<InputSwitchProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Switch: typeof InputSwitch }

export type InputTelProps = Omit<InputMaskProps, 'mask'> & {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask'];
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
};
export declare const InputTel: React.ForwardRefExoticComponent<InputTelProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Tel: typeof InputTel }

export type InputTextAreaProps = InputTextProps<HTMLTextAreaElement, { maxLength?: number; minLength?: number }, React.TextareaHTMLAttributes<HTMLTextAreaElement>>;
export declare const InputTextArea: React.ForwardRefExoticComponent<InputTextAreaProps & React.RefAttributes<HTMLTextAreaElement>>;
export interface InputNamespace { TextArea: typeof InputTextArea }

export type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** 24-hour HH:mm */
  min?: string;
  /** 24-hour HH:mm */
  max?: string;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  defaultOpen?: boolean;
}>;
export declare const InputTime: React.ForwardRefExoticComponent<InputTimeProps & React.RefAttributes<HTMLButtonElement>>;
export interface InputNamespace { Time: typeof InputTime }

export type InputUrlProps = InputTextProps<HTMLInputElement, InputAffixProps, InputTextNative>;
export declare const InputUrl: React.ForwardRefExoticComponent<InputUrlProps & React.RefAttributes<HTMLInputElement>>;
export interface InputNamespace { Url: typeof InputUrl }

export interface InstallPromptProps {
  name?: string;
  variant?: 'card' | 'sheet';
  dismissDays?: number;
  storageKey?: string;
  platform?: PwaPlatform;
  demo?: boolean;
  onInstall?: (outcome: PwaInstallOutcome) => void;
  onDismiss?: () => void;
  className?: string;
}
export declare function InstallPrompt(props: InstallPromptProps): React.ReactElement | null;

export interface KanbanColumn<Item extends { id: RowId }> {
  id: RowId;
  title: string;
  limit?: number;
  items: Item[];
}
export interface KanbanMove {
  itemId: RowId;
  from: { column: RowId; index: number };
  to: { column: RowId; index: number };
}
export interface KanbanProps<Item extends { id: RowId }> {
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  onChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
  renderCard?: (item: Item) => React.ReactNode;
  cardLabel?: (item: Item) => string;
  footer?: (column: KanbanColumn<Item>) => React.ReactNode;
  handle?: boolean;
  disabled?: boolean;
  className?: string;
}
export declare function Kanban<Item extends { id: RowId }>(props: KanbanProps<Item>): React.ReactElement;

export interface KnobProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  bipolar?: boolean;
  layout?: 'stack' | 'inline';
  label?: string;
  'aria-label'?: string;
  format?: (value: number) => React.ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Knob(props: KnobProps): React.ReactElement;

export interface LinePoint {
  x: number | string;
  y: number;
}

export interface LineSeries {
  name: string;
  data: LinePoint[];
}

export interface LineChartProps {
  series: LineSeries[];
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  xFormat?: (x: number, full?: boolean) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  yMin?: number;
  yMax?: number;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
export declare function LineChart(props: LineChartProps): React.ReactElement;

export interface ListItem { title: React.ReactNode; description?: React.ReactNode; leading?: React.ReactNode; trailing?: React.ReactNode; onClick?: () => void; href?: string; id?: RowId }
export interface ListProps { items: ListItem[]; label?: string; className?: string }
export declare function List(props: ListProps): React.ReactElement;

export interface MaskedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'value' | 'defaultValue' | 'onChange'>, FieldProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  /** `0` digit, `A` letter, `*` letter or digit; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: string | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string, formatted: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}
export declare function MaskedInput(props: MaskedInputProps): React.ReactElement;

export interface MenubarMenu { label: string; items: MenuItem[] }
export interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}
export declare function Menubar(props: MenubarProps): React.ReactElement;

export type MeterValue = number | [number, number];

export interface MeterProps {
  value: MeterValue;
  unit?: 'db' | 'linear';
  min?: number;
  max?: number;
  orientation?: 'vertical' | 'horizontal';
  segments?: number;
  length?: number;
  thickness?: number;
  warnAt?: number;
  clipAt?: number;
  peak?: boolean;
  peakHold?: number;
  peakDecay?: number;
  peakStyle?: 'cell' | 'tick';
  clip?: boolean;
  onClipReset?: () => void;
  labels?: boolean;
  label?: string;
  className?: string;
}
export declare function Meter(props: MeterProps): React.ReactElement;

export interface MonthViewProps {
  events?: ScheduleEvent[];
  /** Any day of the month shown. */
  date?: ScheduleDate;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onOpen?: (event: ScheduleEvent) => void;
  label?: string;
  locale?: string;
  className?: string;
}
export declare function MonthView(props: MonthViewProps): React.ReactElement;

export interface MultiSelectOption { value: string; label: string; disabled?: boolean }
export interface MultiSelectProps extends FieldProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
export declare function MultiSelect(props: MultiSelectProps): React.ReactElement;

export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps { options: SelectOption[]; placeholder?: string }
export declare function NativeSelect(props: NativeSelectProps): React.ReactElement;

export interface NavigationLink {
  label: string;
  description?: string;
  href?: string;
  icon?: IconName;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}
export interface NavigationItem {
  label: string;
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[];
  href?: string;
  active?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2;
  align?: 'start' | 'end';
}
export interface NavigationMenuProps {
  items: NavigationItem[];
  label?: string;
  /** Index of the item whose panel starts open. */
  defaultOpen?: number;
  className?: string;
}
export declare function NavigationMenu(props: NavigationMenuProps): React.ReactElement;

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

export interface NotificationPromptProps {
  title?: string;
  description?: string;
  vapidPublicKey?: string;
  serviceWorkerUrl?: string;
  state?: 'default' | 'granted' | 'denied' | 'unsupported' | 'needs-install';
  platform?: PwaPlatform;
  dismissDays?: number;
  storageKey?: string;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
  onError?: (error: unknown) => void;
  className?: string;
}
export declare function NotificationPrompt(props: NotificationPromptProps): React.ReactElement | null;

export interface NumberInputProps extends FieldProps {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  decrementLabel?: string;
  incrementLabel?: string;
  id?: string;
}
export declare function NumberInput(props: NumberInputProps): React.ReactElement;

export interface PadProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'children'> {
  label: React.ReactNode;
  shortcut?: string;
  meta?: React.ReactNode;
  icon?: IconName;
  active?: boolean;
  progress?: number;
  selected?: boolean;
  disabled?: boolean;
  onTrigger?: () => void;
  onSelect?: () => void;
}
export declare function Pad(props: PadProps): React.ReactElement;

export interface PadGridProps {
  label: string;
  minWidth?: number;
  className?: string;
  children?: React.ReactNode;
}
export declare function PadGrid(props: PadGridProps): React.ReactElement;

export interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  tabs?: TabsProps;
  className?: string;
}
export declare function PageHeader(props: PageHeaderProps): React.ReactElement;

export interface PaginationProps { pageCount: number; page?: number; defaultPage?: number; onChange?: (page: number) => void; label?: string; previousLabel?: string; nextLabel?: string; className?: string }
export declare function Pagination(props: PaginationProps): React.ReactElement;

export interface PhoneInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
}
export declare function PhoneInput(props: PhoneInputProps): React.ReactElement;
export declare function formatPhone(value: string): string;

export interface PixPayloadArgs {
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string;
  /** Receiver name, up to 25 characters after removing accents. */
  name: string;
  /** Receiver city, up to 15 characters after removing accents. */
  city: string;
  /** Omit for a code where the payer types the amount. */
  amount?: number | string;
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string;
  description?: string;
}
/** Builds a static Pix "copia e cola" string. Throws an Error when a field is missing or too long. */
export declare function pixPayload(args: PixPayloadArgs): string;
/** CRC16-CCITT-FALSE as 4 uppercase hex digits. */
export declare function pixCrc16(text: string): string;

export interface PixPaymentProps {
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  name?: string;
  city?: string;
  amount?: number | string;
  txid?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: Date | number | string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: Date | number | string;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: 'waiting' | 'paid' | 'expired';
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
  /** QR size in px. Defaults to 192. */
  size?: number;
  className?: string;
}
export declare function PixPayment(props: PixPaymentProps): React.ReactElement;

export interface PopoverProps { trigger: React.ReactElement; label?: string; align?: 'start' | 'end'; width?: number | string; openOn?: 'click' | 'hover'; defaultOpen?: boolean; children?: React.ReactNode }
export declare function Popover(props: PopoverProps): React.ReactElement;

export interface ProgressProps { value?: number; label?: string; tone?: Exclude<Tone, 'neutral'>; className?: string }
export declare function Progress(props: ProgressProps): React.ReactElement;

export interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  className?: string;
}
export declare function QrCode(props: QrCodeProps): React.ReactElement;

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

export interface ResizablePanelProps {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  className?: string;
  children?: React.ReactNode;
}
export declare function ResizablePanel(props: ResizablePanelProps): React.ReactElement;

export interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}
export declare function Resizable(props: ResizableProps): React.ReactElement;

export type ScheduleViewName = 'day' | 'week' | 'month' | 'agenda';
export interface ScheduleToolbarProps {
  view?: ScheduleViewName;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  locale?: string;
  className?: string;
}
export declare function ScheduleToolbar(props: ScheduleToolbarProps): React.ReactElement;

export interface SegmentedControlProps { items: SelectOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }
export declare function SegmentedControl(props: SegmentedControlProps): React.ReactElement;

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

export interface SendMatrixRow {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  level?: MeterValue;
  muted?: boolean;
}

export interface SendMatrixColumn {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  hidden?: boolean;
}

export interface SendMatrixCell { level: number; on: boolean }

export type SendMatrixValue = Record<string, Record<string, SendMatrixCell>>;

export interface SendMatrixProps {
  rows: SendMatrixRow[];
  columns: SendMatrixColumn[];
  value?: SendMatrixValue;
  defaultValue?: SendMatrixValue;
  onChange?: (next: SendMatrixValue) => void;
  control?: 'fader' | 'knob';
  unit?: 'db' | 'percent';
  master?: Record<string, number>;
  onMasterChange?: (next: Record<string, number>) => void;
  masterLabel?: string;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  rowActions?: (row: SendMatrixRow) => React.ReactNode;
  label: string;
  className?: string;
}
export declare function SendMatrix(props: SendMatrixProps): React.ReactElement;

export interface SeparatorProps { orientation?: 'horizontal' | 'vertical'; className?: string }
export declare function Separator(props: SeparatorProps): React.ReactElement;

export interface SheetProps extends DialogProps { side?: 'right' | 'left' | 'bottom' }
export declare function Sheet(props: SheetProps): React.ReactElement;

export interface SidebarItem { label: React.ReactNode; icon?: IconName; href?: string; onClick?: () => void; active?: boolean; badge?: React.ReactNode; shortcut?: string }
export interface SidebarProps { sections: { label?: string; items: SidebarItem[] }[]; header?: React.ReactNode; footer?: React.ReactNode; label?: string; className?: string }
export declare function Sidebar(props: SidebarProps): React.ReactElement;

export interface SkeletonProps { width?: number | string; height?: number | string; className?: string }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;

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

export type ChartTone = 'danger' | 'warning' | 'success';

export interface ChartThreshold {
  value: number;
  label?: string;
  tone?: ChartTone;
}

export interface SparklineProps {
  data: number[];
  height?: number;
  showLast?: boolean;
  format?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  label?: string;
  className?: string;
}
export declare function Sparkline(props: SparklineProps): React.ReactElement;

export interface SpectrumProps {
  bins?: number[];
  analyser?: AnalyserNode;
  sampleRate?: number;
  mode?: 'bars' | 'line';
  min?: number;
  max?: number;
  fMin?: number;
  fMax?: number;
  bands?: number;
  height?: number;
  label?: string;
  className?: string;
}
export declare function Spectrum(props: SpectrumProps): React.ReactElement;

export interface SpinnerProps { size?: 'sm' | 'md' | 'lg'; label?: string | null; className?: string }
export declare function Spinner(props: SpinnerProps): React.ReactElement;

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

export interface StepperStep {
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
}
export interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}
export declare function Stepper(props: StepperProps): React.ReactElement;

export interface SwitchProps { 'aria-label'?: string; 'aria-labelledby'?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (checked: boolean) => void; label?: React.ReactNode; disabled?: boolean; id?: string; className?: string }
export declare function Switch(props: SwitchProps): React.ReactElement;

export interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  href?: string;
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
}
export interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}
export declare function TabBar(props: TabBarProps): React.ReactElement;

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

export interface TabItem { value: string; label: React.ReactNode; content?: React.ReactNode; count?: number; disabled?: boolean }
export interface TabsProps { items: TabItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string }
export declare function Tabs(props: TabsProps): React.ReactElement;

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
export declare function Textarea(props: TextareaProps): React.ReactElement;

export interface TileItem {
  value: string;
  label: string;
  description?: React.ReactNode;
  icon?: IconName;
  image?: string;
  preview?: React.ReactNode;
  disabled?: boolean;
}
interface TilePickerBase {
  items: TileItem[];
  label: string;
  columns?: number;
  minWidth?: number;
  aspect?: string;
  size?: 'sm' | 'md';
  className?: string;
}
export interface TilePickerRadioProps extends TilePickerBase {
  type?: 'radio';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
export interface TilePickerCheckboxProps extends TilePickerBase {
  type: 'checkbox';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}
export type TilePickerProps = TilePickerRadioProps | TilePickerCheckboxProps;
export declare function TilePicker(props: TilePickerProps): React.ReactElement;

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

export interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: React.ReactNode;
}
export declare function Toolbar(props: ToolbarProps): React.ReactElement;

export interface TooltipProps { content: React.ReactNode; side?: 'top' | 'bottom'; delay?: number; defaultOpen?: boolean; children: React.ReactElement }
export declare function Tooltip(props: TooltipProps): React.ReactElement;

export interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
}
export declare function Transport(props: TransportProps): React.ReactElement;

export interface TreeNode {
  id: RowId;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[];
}
export interface TreeProps {
  items: TreeNode[];
  label?: string;
  expanded?: RowId[];
  defaultExpanded?: RowId[];
  onExpandedChange?: (expanded: RowId[]) => void;
  selected?: RowId | null;
  defaultSelected?: RowId | null;
  onSelect?: (id: RowId, node: TreeNode) => void;
  folderIcon?: IconName;
  openIcon?: IconName;
  fileIcon?: IconName;
  renderLabel?: (node: TreeNode) => React.ReactNode;
  className?: string;
}
export declare function Tree(props: TreeProps): React.ReactElement;

export interface WaveformSelection { start: number; end: number }

export interface WaveformProps {
  peaks: number[];
  format?: 'abs' | 'pairs';
  duration: number;
  value?: number;
  defaultValue?: number;
  onChange?: (seconds: number) => void;
  selectable?: boolean;
  selection?: WaveformSelection | null;
  defaultSelection?: WaveformSelection | null;
  onSelectionChange?: (selection: WaveformSelection | null) => void;
  step?: number;
  height?: number;
  showTime?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function Waveform(props: WaveformProps): React.ReactElement;

/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
export type ScheduleDate = Date | string;
export interface ScheduleEvent {
  id: RowId;
  title: string;
  /** Local start. */
  start: ScheduleDate;
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate;
  allDay?: boolean;
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone;
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string;
  /** Shown under the title in tall events and in Agenda. */
  location?: string;
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId;
}
export interface ScheduleResource {
  id: RowId;
  name: string;
  /** Second line under the name, such as a specialty or room. */
  sub?: string;
}
export interface ScheduleChange {
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string;
  end: string;
  resourceId?: RowId;
}
export interface ScheduleGridProps {
  events?: ScheduleEvent[];
  /** Any day of the week or day shown. */
  date?: ScheduleDate;
  /** First visible hour. Default 8. */
  startHour?: number;
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number;
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: 15 | 30 | 60;
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number;
  workEnd?: number;
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[];
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate;
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void;
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void;
  /** An event was dragged or resized. Update `events` to keep it. */
  onChange?: (event: ScheduleEvent, change: ScheduleChange) => void;
  /** Click or Enter on an event. */
  onOpen?: (event: ScheduleEvent) => void;
  renderEvent?: (event: ScheduleEvent) => React.ReactNode;
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean;
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean;
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number;
  /** Accessible name of the grid. */
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  className?: string;
}
export interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}
export declare function WeekView(props: WeekViewProps): React.ReactElement;

export interface XYValue { x: number; y: number }

export interface XYPadProps {
  value?: XYValue;
  defaultValue?: XYValue;
  onChange?: (value: XYValue) => void;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  step?: number;
  bigStep?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  size?: number;
  showValue?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
export declare function XYPad(props: XYPadProps): React.ReactElement;

declare global {
  interface Window {
    Grid: {
      fmt: typeof fmt;
      strings: typeof strings;
      useField: typeof useField;
      useForm: typeof useForm;
      pwa: typeof pwa;
      Accordion: typeof Accordion;
      ActionSheet: typeof ActionSheet;
      Agenda: typeof Agenda;
      Alert: typeof Alert;
      AlertDialog: typeof AlertDialog;
      AppBar: typeof AppBar;
      AppShell: typeof AppShell;
      Avatar: typeof Avatar;
      Badge: typeof Badge;
      Banner: typeof Banner;
      BarChart: typeof BarChart;
      BottomSheet: typeof BottomSheet;
      Breadcrumb: typeof Breadcrumb;
      Button: typeof Button;
      Calendar: typeof Calendar;
      Card: typeof Card;
      CardGrid: typeof CardGrid;
      Carousel: typeof Carousel;
      CepInput: typeof CepInput;
      formatCep: typeof formatCep;
      ChannelStrip: typeof ChannelStrip;
      ChatComposer: typeof ChatComposer;
      ChatMessage: typeof ChatMessage;
      ChatThread: typeof ChatThread;
      Checkbox: typeof Checkbox;
      ChoiceCards: typeof ChoiceCards;
      CnpjInput: typeof CnpjInput;
      isCnpj: typeof isCnpj;
      formatCnpj: typeof formatCnpj;
      CodeBlock: typeof CodeBlock;
      ColorPicker: typeof ColorPicker;
      Combobox: typeof Combobox;
      Command: typeof Command;
      CommandDialog: typeof CommandDialog;
      ContextMenu: typeof ContextMenu;
      CpfInput: typeof CpfInput;
      isCpf: typeof isCpf;
      formatCpf: typeof formatCpf;
      DataList: typeof DataList;
      DatePicker: typeof DatePicker;
      DateRangePicker: typeof DateRangePicker;
      DayView: typeof DayView;
      Dialog: typeof Dialog;
      DownloadButton: typeof DownloadButton;
      DropdownMenu: typeof DropdownMenu;
      EmptyState: typeof EmptyState;
      Fader: typeof Fader;
      FileInput: typeof FileInput;
      FlowGraph: typeof FlowGraph;
      Form: typeof Form;
      createForm: typeof createForm;
      GridProvider: typeof GridProvider;
      Group: typeof Group;
      HoldButton: typeof HoldButton;
      HoverCard: typeof HoverCard;
      IconButton: typeof IconButton;
      Input: typeof Input;
      InputCheckbox: typeof InputCheckbox;
      InputChoice: typeof InputChoice;
      InputColor: typeof InputColor;
      InputCombobox: typeof InputCombobox;
      InputDate: typeof InputDate;
      InputDateRange: typeof InputDateRange;
      InputEmail: typeof InputEmail;
      InputFile: typeof InputFile;
      InputMask: typeof InputMask;
      defineMasks: typeof defineMasks;
      InputMultiSelect: typeof InputMultiSelect;
      InputNumber: typeof InputNumber;
      InputOTP: typeof InputOTP;
      InputPassword: typeof InputPassword;
      InputPhoto: typeof InputPhoto;
      InputRadio: typeof InputRadio;
      InputSearch: typeof InputSearch;
      InputSelect: typeof InputSelect;
      InputSlider: typeof InputSlider;
      InputSwitch: typeof InputSwitch;
      InputTel: typeof InputTel;
      InputTextArea: typeof InputTextArea;
      InputTime: typeof InputTime;
      InputUrl: typeof InputUrl;
      InstallPrompt: typeof InstallPrompt;
      Kanban: typeof Kanban;
      Knob: typeof Knob;
      LineChart: typeof LineChart;
      List: typeof List;
      MaskedInput: typeof MaskedInput;
      Menubar: typeof Menubar;
      Meter: typeof Meter;
      MonthView: typeof MonthView;
      MultiSelect: typeof MultiSelect;
      NativeSelect: typeof NativeSelect;
      NavigationMenu: typeof NavigationMenu;
      NotificationBell: typeof NotificationBell;
      NotificationCenter: typeof NotificationCenter;
      NotificationPrompt: typeof NotificationPrompt;
      NumberInput: typeof NumberInput;
      Pad: typeof Pad;
      PadGrid: typeof PadGrid;
      PageHeader: typeof PageHeader;
      Pagination: typeof Pagination;
      PhoneInput: typeof PhoneInput;
      formatPhone: typeof formatPhone;
      PixPayment: typeof PixPayment;
      pixPayload: typeof pixPayload;
      pixCrc16: typeof pixCrc16;
      Popover: typeof Popover;
      Progress: typeof Progress;
      QrCode: typeof QrCode;
      RadioGroup: typeof RadioGroup;
      Resizable: typeof Resizable;
      ResizablePanel: typeof ResizablePanel;
      ScheduleToolbar: typeof ScheduleToolbar;
      SegmentedControl: typeof SegmentedControl;
      Select: typeof Select;
      SendMatrix: typeof SendMatrix;
      Separator: typeof Separator;
      Sheet: typeof Sheet;
      Sidebar: typeof Sidebar;
      Skeleton: typeof Skeleton;
      Slider: typeof Slider;
      Sortable: typeof Sortable;
      Sparkline: typeof Sparkline;
      Spectrum: typeof Spectrum;
      Spinner: typeof Spinner;
      Stat: typeof Stat;
      Stepper: typeof Stepper;
      Switch: typeof Switch;
      TabBar: typeof TabBar;
      Table: typeof Table;
      TableToolbar: typeof TableToolbar;
      Tabs: typeof Tabs;
      Textarea: typeof Textarea;
      TilePicker: typeof TilePicker;
      TimePicker: typeof TimePicker;
      Timeline: typeof Timeline;
      Toaster: typeof Toaster;
      toast: typeof toast;
      Toggle: typeof Toggle;
      ToggleGroup: typeof ToggleGroup;
      Toolbar: typeof Toolbar;
      Tooltip: typeof Tooltip;
      Transport: typeof Transport;
      Tree: typeof Tree;
      Waveform: typeof Waveform;
      WeekView: typeof WeekView;
      XYPad: typeof XYPad;
    };
  }
}
