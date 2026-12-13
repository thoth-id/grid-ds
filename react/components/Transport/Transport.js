// @exports Transport
var AUDIO_ICONS = { prev: 'skip_previous', play: 'play_arrow', pause: 'pause', stop: 'stop', rec: 'fiber_manual_record', next: 'skip_next', loop: 'repeat' };

function audioGlyph(name) { return h(Icon, { name: AUDIO_ICONS[name], size: 16 }); }

function Transport(p) {
  var t = useT();
  var ps = useControlled(p.playing, !!p.defaultPlaying), playing = ps[0], setPlaying = ps[1];
  var rs = useControlled(p.recording, !!p.defaultRecording), rec = rs[0], setRec = rs[1];
  var lp = useControlled(p.loop, !!p.defaultLoop), loop = lp[0], setLoop = lp[1];
  var dis = p.disabled, size = p.size || 'md';
  var has = function (n) { return (p.controls || ['back', 'record', 'forward', 'loop']).indexOf(n) >= 0; };
  function togglePlay() {
    var v = !playing;
    setPlaying(v);
    if (p.onPlayingChange) p.onPlayingChange(v);
  }
  function space(e) {
    if (e.key !== ' ' || dis || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.closest && e.target.closest('button, a, [role="button"]'))) return;
    e.preventDefault();
    if (e.type === 'keydown' && !e.repeat) togglePlay();
  }
  return h('div', { className: cx('gds-transport', p.className), onKeyDown: space, onKeyUp: space },
    h(Group, { label: p.label || t('transport.label') },
      has('back') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.back'), onClick: p.onBack }, audioGlyph('prev')),
      h(Button, { size: size, disabled: dis, className: 'gds-btn--icon gds-tr-play', 'aria-label': t(playing ? 'transport.pause' : 'transport.play'), onClick: togglePlay }, audioGlyph(playing ? 'pause' : 'play')),
      h(Button, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.stop'),
        onClick: function () {
          setPlaying(false);
          if (rec) { setRec(false); if (p.onRecordingChange) p.onRecordingChange(false); }
          if (playing && p.onPlayingChange) p.onPlayingChange(false);
          if (p.onStop) p.onStop();
        }
      }, audioGlyph('stop')),
      has('record') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon gds-tr-rec', 'aria-label': t('transport.record'), pressed: rec,
        onChange: function (v) { setRec(v); if (p.onRecordingChange) p.onRecordingChange(v); }
      }, audioGlyph('rec')),
      has('forward') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.forward'), onClick: p.onForward }, audioGlyph('next')),
      has('loop') && h(Toggle, {
        size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.loop'), pressed: loop,
        onChange: function (v) { setLoop(v); if (p.onLoopChange) p.onLoopChange(v); }
      }, audioGlyph('loop')),
      p.time != null && h('output', { className: cx('gds-transport-time', 'gds-btn--' + size), 'aria-label': t('transport.position') }, audioTime(p.time, true, p.duration))));
}
