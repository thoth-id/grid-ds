import { cx } from '../../../core/lib/utils';
import { IconButton } from '../IconButton/IconButton';
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks';
import { useT } from '../../shared/i18n';
import { h, useRef } from '../../shared/react';
import type { ChangeEvent, KeyboardEvent as ReactKeyboardEvent, ReactElement } from 'react';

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

function ChatComposer(p: ChatComposerProps): ReactElement {
  const t = useT();
  const vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  const ref = useRef<HTMLTextAreaElement>(null);
  const empty = !value.trim();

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
    if (!text || p.disabled) return;
    if (p.onSend) p.onSend(text);
    setValue('');
  }
  return h('div', { className: cx('gds-chat-composer', p.className) },
    p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
    h('textarea', {
      ref: ref, rows: 1, value: value, disabled: p.disabled, className: 'gds-input gds-textarea gds-chat-input',
      placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
      onChange: function (e: ChangeEvent<HTMLTextAreaElement>) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
      onKeyDown: function (e: ReactKeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
      }
    }),
    h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: p.disabled || empty, onClick: send }));
}

export { ChatComposer };
