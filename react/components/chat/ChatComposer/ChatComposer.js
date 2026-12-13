// @exports ChatComposer
function ChatComposer(p) {
  var t = useT();
  var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
  var ref = useRef(null);
  var empty = !value.trim();

  React.useLayoutEffect(function () {
    var el = ref.current, cs = getComputedStyle(el);
    var frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    var max = (parseFloat(cs.lineHeight) || 20) * (p.maxRows || 6) + frame;
    el.style.height = 'auto';
    var full = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
    el.style.height = Math.min(full, max) + 'px';
    el.style.overflowY = full > max ? 'auto' : 'hidden';
  }, [value]);

  function send() {
    var text = value.trim();
    if (!text || p.disabled) return;
    if (p.onSend) p.onSend(text);
    setValue('');
  }
  return h('div', { className: cx('gds-chat-composer', p.className) },
    p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
    h('textarea', {
      ref: ref, rows: 1, value: value, disabled: p.disabled, className: 'gds-input gds-textarea gds-chat-input',
      placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
      onChange: function (e) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
      onKeyDown: function (e) {
        if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
      }
    }),
    h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: p.disabled || empty, onClick: send }));
}
