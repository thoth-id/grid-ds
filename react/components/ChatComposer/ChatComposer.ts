import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { React, h, useRef } from '../../shared/react';
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent, ReactElement, ReactNode, Ref } from 'react';

export interface ChatComposerActionContext {
  send: () => void;
  value: string;
  empty: boolean;
  disabled: boolean;
}
export interface ChatComposerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSend?: (text: string) => void;
  onAttach?: () => void;
  /** Ref to the textarea, to focus it or read the selection. */
  textareaRef?: Ref<HTMLTextAreaElement>;
  autoFocus?: boolean;
  /** `ChatComposer.Leading`, `.Trailing` and `.Action` slots. */
  children?: ReactNode;
  placeholder?: string;
  label?: string;
  maxRows?: number;
  disabled?: boolean;
  className?: string;
}

export interface ChatComposerSlotProps { children?: ReactNode }
export interface ChatComposerActionProps {
  /** Replaces the send button. A function receives `send`, `value`, `empty` and `disabled`. */
  children?: ReactNode | ((context: ChatComposerActionContext) => ReactNode);
}
export interface ChatComposerComponent {
  (props: ChatComposerProps): ReactElement;
  Leading: (props: ChatComposerSlotProps) => ReactElement;
  Trailing: (props: ChatComposerSlotProps) => ReactElement;
  Action: (props: ChatComposerActionProps) => ReactElement;
}

function ChatComposerLeading(p: ChatComposerSlotProps): ReactElement { return h(React.Fragment, null, p.children); }
function ChatComposerTrailing(p: ChatComposerSlotProps): ReactElement { return h(React.Fragment, null, p.children); }
function ChatComposerAction(p: ChatComposerActionProps): ReactElement { return h(React.Fragment, null, typeof p.children === 'function' ? null : p.children); }

function ChatComposer(p: ChatComposerProps): ReactElement {
  const t = useT();
  const slots: { leading?: ReactElement<ChatComposerSlotProps>; trailing?: ReactElement<ChatComposerSlotProps>; action?: ReactElement<ChatComposerActionProps> } = {};
  React.Children.toArray(p.children).forEach(function (c) {
    if (!React.isValidElement(c)) return;
    if (c.type === ChatComposerLeading) slots.leading = c as ReactElement<ChatComposerSlotProps>;
    else if (c.type === ChatComposerTrailing) slots.trailing = c as ReactElement<ChatComposerSlotProps>;
    else if (c.type === ChatComposerAction) slots.action = c as ReactElement<ChatComposerActionProps>;
  });
  const vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  const ref = useRef<HTMLTextAreaElement>(null);
  const empty = !value.trim();
  const blocked = !!p.disabled || empty || !p.onSend;

  function setRefs(el: HTMLTextAreaElement | null) {
    ref.current = el;
    const r = p.textareaRef;
    if (typeof r === 'function') r(el);
    else if (r) (r as { current: HTMLTextAreaElement | null }).current = el;
  }

  useIsoLayoutEffect(function () {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    const max = (parseFloat(cs.lineHeight) || 20) * (p.maxRows || 6) + frame;
    el.style.height = 'auto';
    const full = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    el.style.height = Math.min(full, max) + 'px';
    el.style.overflowY = full > max ? 'auto' : 'hidden';
  }, [value]);

  function send() {
    const text = value.trim();
    if (blocked || !p.onSend) return;
    p.onSend(text);
    setValue('');
  }
  const custom = slots.action && slots.action.props.children;
  const action = !slots.action
    ? h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: blocked, onClick: send })
    : typeof custom === 'function' ? custom({ send: send, value: value, empty: empty, disabled: !!p.disabled }) : custom;
  return h('div', { className: cx('gds-chat-composer', p.className) },
    p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
    slots.leading && h('div', { className: 'gds-chat-slot' }, slots.leading.props.children),
    h('textarea', {
      ref: setRefs, rows: 1, value: value, disabled: p.disabled, autoFocus: p.autoFocus, className: 'gds-input gds-textarea gds-chat-input',
      placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
      onChange: function (e: ChangeEvent<HTMLTextAreaElement>) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
      onKeyDown: function (e: ReactKeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
      }
    }),
    slots.trailing && h('div', { className: 'gds-chat-slot' }, slots.trailing.props.children),
    action);
}

const ChatComposerExport: ChatComposerComponent = Object.assign(ChatComposer, { Leading: ChatComposerLeading, Trailing: ChatComposerTrailing, Action: ChatComposerAction });

export { ChatComposerExport as ChatComposer };
