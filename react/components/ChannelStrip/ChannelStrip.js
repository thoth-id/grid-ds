// @exports ChannelStrip
function ChannelStrip(p) {
  var t = useT();
  var vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
  var pan = useControlled(p.pan, p.defaultPan || 0);
  var mute = useControlled(p.muted, !!p.defaultMuted);
  var solo = useControlled(p.solo, !!p.defaultSolo);
  var name = p.label;
  return h('div', { role: 'group', 'aria-label': name, className: cx('gds-strip', mute[0] && 'is-muted', p.className) },
    h('div', { className: 'gds-strip-name', title: name }, name),
    h('div', { className: 'gds-strip-pan' },
      h(Knob, {
        size: 'sm', label: t('strip.pan'), 'aria-label': t('strip.panOf', { name: name }), min: -100, max: 100, bipolar: true, disabled: p.disabled,
        value: pan[0], format: function (v) { return audioPan(v, t); },
        onChange: function (v) { pan[1](v); if (p.onPanChange) p.onPanChange(v); }
      })),
    h('div', { className: 'gds-strip-fader' },
      h(Fader, {
        label: t('strip.volume', { name: name }), length: p.length || 160, meter: p.level, disabled: p.disabled,
        meterProps: { thickness: 8, label: t('strip.level', { name: name }) },
        value: vol[0], onChange: function (v) { vol[1](v); if (p.onVolumeChange) p.onVolumeChange(v); }
      })),
    h(Group, { label: t('strip.switches', { name: name }), className: 'gds-strip-btns' },
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.mute', { name: name }), pressed: mute[0],
        onChange: function (v) { mute[1](v); if (p.onMutedChange) p.onMutedChange(v); }
      }, t('strip.muteShort')),
      h(Toggle, {
        size: 'sm', disabled: p.disabled, 'aria-label': t('strip.solo', { name: name }), pressed: solo[0],
        onChange: function (v) { solo[1](v); if (p.onSoloChange) p.onSoloChange(v); }
      }, t('strip.soloShort'))));
}
