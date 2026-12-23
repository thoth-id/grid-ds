(function () {
  var G = window.Grid, h = React.createElement;

  function percent(value) { return value + '%'; }

  function pan(value) { return value === 0 ? 'C' : (value < 0 ? 'L' : 'R') + Math.abs(value); }

  function voice(rate, count) {
    var out = new Array(count);
    for (var i = 0; i < count; i++) {
      var f = (i + 0.5) * rate / 2 / count, l = function (c, k) { return Math.pow(Math.log2(f / c), 2) * k; };
      out[i] = Math.max(-90, Math.min(0, -14 - 20 * Math.log10(1 + f / 200)
        + 16 * Math.exp(-l(180 + 30 * Math.sin(1), 6)) + 12 * Math.exp(-l(450 + 80 * Math.sin(1.3), 5))
        + 9 * Math.exp(-l(2400 + 300 * Math.sin(0.7), 4)) - Math.max(0, f - 16000) / 200));
    }
    return out;
  }

  function envelope(n, seed, pairs) {
    var out = [], s = seed;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < n; i++) {
      var t = i / n, speech = 0.5 + 0.5 * Math.sin(t * 60 + Math.sin(t * 13) * 2), pause = Math.sin(t * 23) > 0.85 ? 0.12 : 1;
      var a = Math.min(1, (0.15 + 0.7 * speech * speech) * pause * (0.55 + 0.45 * rnd()));
      if (pairs) out.push(-a * (0.8 + 0.2 * rnd()), a);
      else out.push(a);
    }
    return out;
  }

  var SOURCES = [
    {id: 'mic', label: 'Mic', icon: 'mic', description: 'Shure SM7B', level: -18},
    {id: 'system', label: 'System', icon: 'desktop_windows', description: 'All other apps', level: -26},
    {id: 'music', label: 'Music', icon: 'music_note', description: 'Spotify', level: -34}];
  var MIXES = [
    {id: 'personal', label: 'Personal', icon: 'headphones', description: 'Headphones'},
    {id: 'chat', label: 'Chat', icon: 'chat_bubble', description: 'Discord output'},
    {id: 'stream', label: 'Stream', icon: 'sensors', description: 'OBS'}];

  function sends() {
    var v = {};
    SOURCES.forEach(function (r, i) {
      v[r.id] = {};
      MIXES.forEach(function (c, j) { v[r.id][c.id] = {level: [80, 55, 100, 30, 65, 45][(i + j * 2) % 6], on: (i + j) % 4 !== 3}; });
    });
    return v;
  }

  function mixer(p) {
    var rows = SOURCES.map(function (r) { return Object.assign({}, r, {muted: r.id === p.mutedRow}); });
    var cols = MIXES.map(function (c) { return Object.assign({}, c, {hidden: c.id === p.hiddenColumn}); });
    return h(G.SendMatrix, {
      label: p.label, rows: rows, columns: cols, defaultValue: sends(), control: p.control,
      master: p.master === false ? undefined : {personal: 90, chat: 70, stream: 100}
    });
  }

  function strip(props) {
    return h(G.ChannelStrip, Object.assign({label: 'Guitar', level: [-18, -24], defaultVolume: -6, defaultPan: 0}, props));
  }

  gallery.add('ChannelStrip', [
    tab('States', function () {
      return matrix(['default', 'muted', 'solo', 'disabled'], ['strip'], function (row, state) {
        return strip({defaultMuted: state === 'muted', defaultSolo: state === 'solo', disabled: state === 'disabled'});
      });
    }),
    tab('Lengths', function () {
      return matrix(['120', '160', '220'], ['strip'], function (row, length) {
        return strip({length: Number(length)});
      });
    })
  ]);

  gallery.add('Fader', [
    tab('Units', function () {
      return matrix(['db', 'percent'], ['vertical', 'horizontal'], function (orientation, unit) {
        return h(G.Fader, {label: 'Volume', orientation: orientation, unit: unit, length: orientation === 'horizontal' ? 140 : undefined, defaultValue: unit === 'db' ? -6 : 60});
      });
    }),
    tab('States', function () {
      return matrix(['default', 'meter', 'disabled'], ['vertical', 'horizontal'], function (orientation, state) {
        return h(G.Fader, {
          label: 'Volume', orientation: orientation, defaultValue: -6, length: orientation === 'horizontal' ? 140 : undefined,
          meter: state === 'meter' ? [-20, -26] : undefined, disabled: state === 'disabled'
        });
      });
    })
  ]);

  gallery.add('Knob', [
    tab('Sizes', function () {
      return matrix(['sm', 'md', 'lg'], ['stack', 'inline'], function (layout, size) {
        return h(G.Knob, {label: 'Gain', size: size, layout: layout, defaultValue: 40, format: percent});
      });
    }),
    tab('States', function () {
      return matrix(['default', 'bipolar', 'no value', 'disabled'], ['sm', 'md', 'lg'], function (size, state) {
        var bipolar = state === 'bipolar';
        return h(G.Knob, {
          label: bipolar ? 'Pan' : 'Gain', size: size, bipolar: bipolar, min: bipolar ? -100 : 0, max: 100,
          defaultValue: bipolar ? -30 : 40, format: bipolar ? pan : percent,
          showValue: state !== 'no value', disabled: state === 'disabled'
        });
      });
    })
  ]);

  gallery.add('Meter', [
    tab('Layouts', function () {
      return matrix(['mono', 'stereo'], ['vertical', 'horizontal'], function (orientation, channels) {
        var stereo = channels === 'stereo';
        return h(G.Meter, {
          orientation: orientation, value: stereo ? [-18, -24] : -18, labels: stereo, label: 'Level'
        });
      });
    }),
    tab('Units', function () {
      return matrix(['db', 'linear'], ['vertical', 'horizontal'], function (orientation, unit) {
        return h(G.Meter, {orientation: orientation, unit: unit, value: unit === 'db' ? -18 : 0.6, label: 'Level'});
      });
    }),
    tab('Levels', function () {
      return matrix(['-30 dB', '-12 dB', '-3 dB', '0 dB'], ['clip off', 'clip on'], function (clip, level) {
        return h(G.Meter, {value: parseInt(level, 10), clip: clip === 'clip on', label: 'Level'});
      });
    })
  ]);

  gallery.add('SendMatrix', [
    tab('Controls', function () {
      return stack(
        block('Fader', mixer({label: 'Fader sends', control: 'fader'})),
        block('Knob', mixer({label: 'Knob sends', control: 'knob'})));
    }),
    tab('States', function () {
      return stack(
        block('Muted row', mixer({label: 'Muted row sends', mutedRow: 'system'})),
        block('Hidden column', mixer({label: 'Hidden column sends', hiddenColumn: 'chat'})),
        block('Without master', mixer({label: 'Sends without master', master: false})));
    })
  ]);

  gallery.add('Spectrum', [
    tab('Modes', function () {
      var bins = voice(48000, 1024);
      return stack(
        block('Bars', wide(420, h(G.Spectrum, {bins: bins, label: 'Bars'}))),
        block('Line', wide(420, h(G.Spectrum, {bins: bins, mode: 'line', label: 'Line'}))));
    }),
    tab('Ranges', function () {
      var bins = voice(48000, 1024);
      return stack(
        block('Full range', wide(420, h(G.Spectrum, {bins: bins, label: 'Full range'}))),
        block('20 Hz to 2 kHz', wide(420, h(G.Spectrum, {bins: bins, fMax: 2000, label: 'Low end'}))),
        block('16 bands', wide(420, h(G.Spectrum, {bins: bins, bands: 16, label: 'Few bands'}))),
        block('Height 64', wide(420, h(G.Spectrum, {bins: bins, height: 64, label: 'Short'}))));
    })
  ]);

  gallery.add('Transport', [
    tab('Sizes', function () {
      return matrix(['sm', 'md'], ['no time', 'with time'], function (row, size) {
        return h(G.Transport, {size: size, time: row === 'with time' ? 83.25 : undefined, duration: 252});
      });
    }),
    tab('States', function () {
      return matrix(['transport'], ['idle', 'playing', 'recording', 'looping', 'disabled'], function (state) {
        return h(G.Transport, {
          time: 83.25, duration: 252, defaultPlaying: state === 'playing' || state === 'recording',
          defaultRecording: state === 'recording', defaultLoop: state === 'looping', disabled: state === 'disabled'
        });
      });
    })
  ]);

  gallery.add('Waveform', [
    tab('Formats', function () {
      return stack(
        block('Peaks', wide(520, h(G.Waveform, {peaks: envelope(900, 42, false), duration: 252, defaultValue: 83, label: 'Peaks'}))),
        block('Min and max pairs', wide(520, h(G.Waveform, {peaks: envelope(400, 7, true), format: 'pairs', duration: 18, defaultValue: 2.4, label: 'Pairs'}))));
    }),
    tab('States', function () {
      var peaks = envelope(900, 42, false);
      return stack(
        block('Default', wide(520, h(G.Waveform, {peaks: peaks, duration: 252, defaultValue: 83, height: 72, label: 'Default'}))),
        block('Selection', wide(520, h(G.Waveform, {peaks: peaks, duration: 252, defaultValue: 83, height: 72, selectable: true, defaultSelection: {start: 96, end: 131}, label: 'Selection'}))),
        block('No time', wide(520, h(G.Waveform, {peaks: peaks, duration: 252, defaultValue: 83, height: 72, showTime: false, label: 'No time'}))),
        block('Disabled', wide(520, h(G.Waveform, {peaks: peaks, duration: 252, defaultValue: 83, height: 72, disabled: true, label: 'Disabled'}))));
    })
  ]);

  gallery.add('XYPad', [
    tab('Sizes', function () {
      return matrix(['120', '160', '200'], ['values', 'no values'], function (row, size) {
        return h(G.XYPad, {
          size: Number(size), showValue: row === 'values', defaultValue: {x: -30, y: 25},
          xLabel: 'Pan', yLabel: 'Reverb', label: 'Pan and reverb ' + size
        });
      });
    }),
    tab('States', function () {
      return matrix(['default', 'step 25', 'disabled'], ['pad'], function (row, state) {
        return h(G.XYPad, {
          size: 160, defaultValue: {x: 50, y: 60}, xLabel: 'Pan', yLabel: 'Delay', step: state === 'step 25' ? 25 : undefined,
          disabled: state === 'disabled', label: 'Pan and delay ' + state
        });
      });
    })
  ]);
})();
