(function () {
  var G = window.Grid, h = React.createElement;
  var SIZES = ['sm', 'md', 'lg'];
  var CITIES = [
    {value: 'sp', label: 'São Paulo'}, {value: 'ssa', label: 'Salvador'}, {value: 'stos', label: 'Santos'}, {value: 'sl', label: 'São Luís'},
    {value: 'rj', label: 'Rio de Janeiro'}, {value: 'bh', label: 'Belo Horizonte'}, {value: 'cwb', label: 'Curitiba'}];
  var CONFIG = 'port = 8080\nworkers = 4\nhost = "0.0.0.0"\n';
  var BROKEN = 'port = 80 80\nworkers = 4\nhost = "0.0.0.0"\n';

  gallery.add('Calendar', [
    tab('Options', function () {
      return topRow(
        block('Selected', h(G.Calendar, {defaultValue: '2026-12-18', locale: 'en-US'})),
        block('Week starts on Monday', h(G.Calendar, {defaultValue: '2026-12-18', locale: 'en-US', weekStart: 1})),
        block('Min and max', h(G.Calendar, {defaultValue: '2026-12-18', locale: 'en-US', min: '2026-12-10', max: '2026-12-24'})),
        block('pt-BR', h(G.Calendar, {defaultValue: '2026-12-18', locale: 'pt-BR'})));
    })
  ]);

  gallery.add('CodeEditor', [
    tab('States', function () {
      return wide(480, stack(
        h(G.CodeEditor, {label: 'Default', title: 'server.toml', defaultValue: CONFIG, minRows: 3}),
        h(G.CodeEditor, {label: 'With error', title: 'broken.toml', defaultValue: BROKEN, minRows: 3, errorLine: 1, error: 'Invalid number "80 80".'}),
        h(G.CodeEditor, {label: 'Locked', title: 'server.toml', defaultValue: CONFIG, minRows: 3, locked: true}),
        h(G.CodeEditor, {label: 'Disabled', title: 'server.toml', defaultValue: CONFIG, minRows: 3, disabled: true})));
    }),
    tab('Options', function () {
      return wide(480, stack(
        h(G.CodeEditor, {label: 'Without title', defaultValue: CONFIG, minRows: 3}),
        h(G.CodeEditor, {label: 'Without line numbers', title: 'server.toml', defaultValue: CONFIG, minRows: 3, lineNumbers: false}),
        h(G.CodeEditor, {label: 'Without copy', title: 'server.toml', defaultValue: CONFIG, minRows: 3, copy: false}),
        h(G.CodeEditor, {label: 'Fixed rows', title: 'server.toml', defaultValue: CONFIG, minRows: 6, maxRows: 6})));
    })
  ]);

  gallery.add('Field', [
    tab('States', function () {
      return matrix(['default', 'hint', 'error'], ['label', 'no label'], function (kind, state) {
        var props = {hint: state === 'hint' ? 'Shown on invoices.' : undefined, error: state === 'error' ? 'Required.' : undefined};
        if (kind === 'label') props.label = 'Label';
        else props['aria-label'] = 'Value';
        return wide(220, h(G.Input, props));
      });
    })
  ]);

  gallery.add('Form', [
    tab('Examples', function () {
      return topRow(
        block('Sign in', wide(320, h(G.Form, {onSubmit: noop},
          h(G.Input.Email, {name: 'email', label: 'Email', required: true}),
          h(G.Input.Password, {name: 'password', label: 'Password', required: true}),
          row(h(G.Form.Submit, null, 'Sign in'), h(G.Form.Reset, null, 'Clear'))))),
        block('Subscribe', wide(420, h(G.Form, {onSubmit: noop},
          h('div', {style: {display: 'flex', gap: 12, alignItems: 'end'}},
            h('div', {style: {flex: 1}}, h(G.Input.Email, {name: 'subscribe', label: 'Email', hint: 'Weekly, no spam.', required: true})),
            h(G.Form.Submit, null, 'Subscribe'))))));
    })
  ]);

  gallery.add('Input', [
    tab('Types', function () {
      var types = {
        Text: [G.Input, 'Q4 report'],
        Email: [G.Input.Email, 'ana@acme.com.br'],
        Password: [G.Input.Password, 'secret123'],
        Search: [G.Input.Search, 'Acme'],
        Tel: [G.Input.Tel, '11912345678'],
        URL: [G.Input.Url, 'acme.com.br'],
        TextArea: [G.Input.TextArea, 'Anything the team should know']
      };
      return matrix(['empty', 'filled'], Object.keys(types), function (type, state) {
        return wide(240, h(types[type][0], {
          'aria-label': type,
          placeholder: 'Placeholder',
          defaultValue: state === 'filled' ? types[type][1] : undefined
        }));
      });
    }),
    tab('Sizes', function () {
      return matrix(SIZES, ['plain', 'affixes'], function (kind, size) {
        return wide(220, h(G.Input, kind === 'plain'
          ? {'aria-label': 'Name', size: size, defaultValue: 'Q4 report'}
          : {'aria-label': 'Price', size: size, defaultValue: '29,00', prefix: 'R$', suffix: 'per month'}));
      });
    }),
    tab('States', function () {
      return matrix(['Input', 'TextArea'], ['default', 'required', 'hint', 'error', 'locked', 'disabled'], function (state, type) {
        var props = {label: 'Label', defaultValue: 'Value'};
        if (state === 'required') { props.required = true; props.defaultValue = undefined; props.placeholder = 'Cannot be empty'; }
        if (state === 'hint') props.hint = 'Shown on invoices.';
        if (state === 'error') props.error = 'Enter a valid value.';
        if (state === 'locked') props.locked = true;
        if (state === 'disabled') props.disabled = true;
        return wide(240, h(type === 'Input' ? G.Input : G.Input.TextArea, props));
      });
    })
  ]);

  gallery.add('InputCheckbox', [
    tab('States', function () {
      var values = {unchecked: false, checked: true, indeterminate: null};
      return matrix(['unchecked', 'checked', 'indeterminate'], ['default', 'locked', 'disabled', 'error'], function (state, value) {
        return h(G.InputCheckbox, {
          label: 'Option',
          defaultValue: values[value],
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Required.' : undefined
        });
      });
    }),
    tab('Cells', function () {
      return matrix(['empty', 'checked'], ['default', 'locked', 'disabled', 'error'], function (state, value) {
        return wide(260, h(G.InputCheckbox, {
          label: 'Billing',
          layout: 'cells',
          options: BILLING,
          minWidth: 120,
          defaultValue: value === 'checked' ? ['monthly'] : [],
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Choose a plan.' : undefined
        }));
      });
    }),
    tab('Options', function () {
      return topRow(
        block('Descriptions', wide(500, h(G.InputCheckbox, {label: 'Extras', layout: 'cells', defaultValue: ['backups'], minWidth: 160, options: [
          {value: 'backups', label: 'Backups', description: 'Daily, kept 30 days'},
          {value: 'sso', label: 'Single sign-on', description: 'SAML and OIDC'},
          {value: 'audit', label: 'Audit log', description: 'Kept 1 year'}]}))),
        block('Disabled option', wide(380, h(G.InputCheckbox, {label: 'Notify me by', layout: 'cells', defaultValue: ['email'], minWidth: 120, options: [
          {value: 'email', label: 'Email'}, {value: 'sms', label: 'SMS'}, {value: 'push', label: 'Push', disabled: true}]}))),
        block('Many options', wide(520, h(G.InputCheckbox, {label: 'Days', layout: 'cells', defaultValue: ['mon', 'wed'], minWidth: 100, options: [
          {value: 'mon', label: 'Mon'}, {value: 'tue', label: 'Tue'}, {value: 'wed', label: 'Wed'}, {value: 'thu', label: 'Thu'}, {value: 'fri', label: 'Fri'}]}))));
    })
  ]);

  var BILLING = [{value: 'monthly', label: 'Monthly'}, {value: 'yearly', label: 'Yearly'}];

  gallery.add('InputColor', [
    tab('States', function () {
      return matrix(SIZES, ['default', 'locked', 'disabled', 'error'], function (state, size) {
        return wide(200, h(G.InputColor, {
          'aria-label': 'Colour',
          size: size,
          defaultValue: '#1f5fbf',
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Invalid colour.' : undefined
        }));
      });
    })
  ]);

  gallery.add('InputCombobox', [
    tab('States', function () {
      return matrix(SIZES, ['empty', 'filled', 'locked', 'disabled', 'error'], function (state, size) {
        return wide(200, h(G.InputCombobox, {
          'aria-label': 'City',
          size: size,
          options: CITIES,
          placeholder: 'Search a city',
          defaultValue: state === 'empty' || state === 'error' ? undefined : 'rj',
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Choose a city.' : undefined
        }));
      });
    })
  ]);

  gallery.add('InputDate', [
    tab('States', function () {
      return matrix(SIZES, ['empty', 'filled', 'locked', 'disabled', 'error'], function (state, size) {
        return wide(200, h(G.InputDate, {
          'aria-label': 'Date',
          size: size,
          locale: 'en-US',
          defaultValue: state === 'empty' || state === 'error' ? undefined : '2026-12-18',
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Pick a date.' : undefined
        }));
      });
    })
  ]);

  gallery.add('InputDateRange', [
    tab('States', function () {
      var range = {start: '2026-12-02', end: '2026-12-09'};
      function period(props) {
        return wide(300, h(G.InputDateRange, Object.assign({'aria-label': 'Period', locale: 'en-US'}, props)));
      }
      return topRow(
        block('Empty', period({})),
        block('Filled', period({defaultValue: range})),
        block('Small', period({size: 'sm', defaultValue: range})),
        block('Large', period({size: 'lg', defaultValue: range})),
        block('Locked', period({locked: true, defaultValue: range})),
        block('Disabled', period({disabled: true, defaultValue: range})),
        block('Error', period({error: 'Pick a period.'})));
    })
  ]);

  var FILLED = ['empty', 'filled'];
  var STATES = ['default', 'error', 'locked', 'disabled'];

  function stateProps(state) {
    return {
      error: state === 'error' ? 'Something is wrong.' : undefined,
      locked: state === 'locked',
      disabled: state === 'disabled'
    };
  }

  function props(base, extra) {
    return Object.assign({}, base, extra);
  }

  function pdf(name, kb) {
    return new File([new ArrayBuffer(kb * 1024)], name, {type: 'application/pdf'});
  }

  function photo() {
    var c = document.createElement('canvas');
    c.width = 640;
    c.height = 480;
    var x = c.getContext('2d');
    x.fillStyle = '#b8c7d6';
    x.fillRect(0, 0, 640, 480);
    x.fillStyle = '#e9d9a6';
    x.beginPath();
    x.arc(470, 130, 50, 0, 7);
    x.fill();
    x.fillStyle = '#6f8a74';
    x.fillRect(0, 330, 640, 150);
    x.fillStyle = '#4d6652';
    x.beginPath();
    x.moveTo(0, 330);
    x.lineTo(180, 190);
    x.lineTo(360, 330);
    x.fill();
    var b = atob(c.toDataURL('image/jpeg', 0.8).split(',')[1]), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new File([a], 'photo-1760000000000.jpg', {type: 'image/jpeg'});
  }

  var PLANS = [
    {value: 'free', label: 'Free'}, {value: 'pro', label: 'Pro'}, {value: 'team', label: 'Team'},
    {value: 'business', label: 'Business'}, {value: 'enterprise', label: 'Enterprise', disabled: true}
  ];
  var TEAMS = ['Design', 'Engineering', 'Finance', 'Operations'].map(function (t) { return {value: t.toLowerCase(), label: t}; });
  var BILLING_CUSTOM = [{value: 'monthly', label: 'Monthly'}, {value: 'yearly', label: 'Yearly'}, {value: 'custom', label: 'Custom', disabled: true}];

  gallery.add('InputFile', [
    tab('Layouts', function () {
      return matrix(FILLED, ['dropzone', 'button'], function (layout, fill) {
        return wide(300, h(G.InputFile, {
          layout: layout === 'button' ? 'button' : undefined,
          defaultValue: fill === 'filled' ? pdf('Proposal.pdf', 860) : undefined
        }));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(300, h(G.InputFile, props(stateProps(state), {
          defaultValue: fill === 'filled' ? pdf('Proposal.pdf', 860) : undefined
        })));
      });
    })
  ]);

  gallery.add('InputMask', [
    tab('Masks', function () {
      var masks = [
        ['cpf', 'cpf', '12345678909'],
        ['plate', 'AAA-0A00', 'BRA2E19'],
        ['date', '00/00/0000', '17092024'],
        ['card', '0000 0000 0000 0000', '4111111111111111'],
        ['protocol', '0000.0000', '20240917']
      ];
      return matrix(FILLED, masks.map(function (m) { return m[0]; }), function (name, fill) {
        var m = masks.filter(function (item) { return item[0] === name; })[0];
        return wide(260, h(G.InputMask, {mask: m[1], uppercase: true, defaultValue: fill === 'filled' ? m[2] : undefined}));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(260, h(G.InputMask, props(stateProps(state), {mask: 'cpf', defaultValue: fill === 'filled' ? '12345678909' : undefined})));
      });
    })
  ]);

  gallery.add('InputMultiSelect', [
    tab('Sizes', function () {
      return matrix(SIZES, FILLED, function (fill, size) {
        return wide(280, h(G.InputMultiSelect, {
          size: size, options: TEAMS, placeholder: 'Add teams',
          defaultValue: fill === 'filled' ? ['design', 'finance'] : undefined
        }));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(280, h(G.InputMultiSelect, props(stateProps(state), {
          options: TEAMS, placeholder: 'Add teams',
          defaultValue: fill === 'filled' ? ['design', 'finance'] : undefined
        })));
      });
    })
  ]);

  gallery.add('InputNumber', [
    tab('Sizes', function () {
      return matrix(SIZES, ['plain', 'prefix', 'suffix'], function (affix, size) {
        return wide(200, h(G.InputNumber, {
          size: size, defaultValue: 12,
          prefix: affix === 'prefix' ? 'R$' : undefined,
          suffix: affix === 'suffix' ? '%' : undefined
        }));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(200, h(G.InputNumber, props(stateProps(state), {defaultValue: fill === 'filled' ? 12 : null})));
      });
    })
  ]);

  gallery.add('InputOTP', [
    tab('Layouts', function () {
      return matrix(FILLED, ['4 digits', '6 digits in 3s', '8 digits in 4s'], function (layout, fill) {
        var length = layout === '4 digits' ? 4 : layout === '6 digits in 3s' ? 6 : 8;
        return h(G.InputOTP, {
          length: length, groupSize: length === 4 ? undefined : length / 2,
          defaultValue: fill === 'filled' ? '48291537'.slice(0, length) : undefined
        });
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return h(G.InputOTP, props(stateProps(state), {length: 6, groupSize: 3, defaultValue: fill === 'filled' ? '482915' : undefined}));
      });
    })
  ]);

  gallery.add('InputPhoto', [
    tab('States', function () {
      var file = React.useMemo(photo, []);
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(280, h(G.InputPhoto, props(stateProps(state), {defaultValue: fill === 'filled' ? file : undefined})));
      });
    })
  ]);

  gallery.add('InputRadio', [
    tab('States', function () {
      return matrix(['vertical', 'horizontal'], STATES, function (state, orientation) {
        return h(G.InputRadio, props(stateProps(state), {
          orientation: orientation, options: BILLING_CUSTOM, defaultValue: state === 'locked' ? 'yearly' : undefined
        }));
      });
    }),
    tab('Cells', function () {
      return matrix(['empty', 'chosen'], ['default', 'locked', 'disabled', 'error'], function (state, value) {
        return wide(260, h(G.InputRadio, {
          label: 'Billing',
          layout: 'cells',
          options: BILLING,
          minWidth: 120,
          defaultValue: value === 'chosen' ? 'monthly' : null,
          locked: state === 'locked',
          disabled: state === 'disabled',
          error: state === 'error' ? 'Choose a plan.' : undefined
        }));
      });
    }),
    tab('Options', function () {
      return topRow(
        block('Descriptions', wide(500, h(G.InputRadio, {label: 'Plan', layout: 'cells', defaultValue: 'pro', minWidth: 160, options: [
          {value: 'free', label: 'Free', description: '1 project'},
          {value: 'pro', label: 'Pro', description: '10 projects'},
          {value: 'team', label: 'Team', description: 'Unlimited'}]}))),
        block('Disabled option', wide(380, h(G.InputRadio, {label: 'Notify me by', layout: 'cells', defaultValue: 'email', minWidth: 120, options: [
          {value: 'email', label: 'Email'}, {value: 'sms', label: 'SMS'}, {value: 'push', label: 'Push', disabled: true}]}))),
        block('Many options', wide(520, h(G.InputRadio, {label: 'Day', layout: 'cells', defaultValue: 'mon', minWidth: 100, options: [
          {value: 'mon', label: 'Mon'}, {value: 'tue', label: 'Tue'}, {value: 'wed', label: 'Wed'}, {value: 'thu', label: 'Thu'}, {value: 'fri', label: 'Fri'}]}))));
    })
  ]);

  gallery.add('InputSelect', [
    tab('Sizes', function () {
      return matrix(SIZES, FILLED, function (fill, size) {
        return wide(220, h(G.InputSelect, {
          size: size, options: PLANS, placeholder: 'Choose a plan', defaultValue: fill === 'filled' ? 'team' : undefined
        }));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES.concat('prefix'), function (state, fill) {
        return wide(220, h(G.InputSelect, props(stateProps(state), {
          options: PLANS, placeholder: 'Choose a plan', prefix: state === 'prefix' ? 'Plan' : undefined,
          defaultValue: fill === 'filled' ? 'team' : undefined
        })));
      });
    })
  ]);

  gallery.add('InputSlider', [
    tab('States', function () {
      return matrix(['0', '50', '100'], STATES, function (state, value) {
        return wide(200, h(G.InputSlider, props(stateProps(state), {defaultValue: Number(value)})));
      });
    })
  ]);

  gallery.add('InputSwitch', [
    tab('States', function () {
      return matrix(['off', 'on'], ['default', 'locked', 'disabled'], function (state, value) {
        return h(G.InputSwitch, {
          label: 'Notifications', defaultValue: value === 'on',
          locked: state === 'locked', disabled: state === 'disabled'
        });
      });
    })
  ]);

  gallery.add('InputTime', [
    tab('Sizes', function () {
      return matrix(SIZES, FILLED, function (fill, size) {
        return wide(180, h(G.InputTime, {size: size, defaultValue: fill === 'filled' ? '14:30' : undefined}));
      });
    }),
    tab('States', function () {
      return matrix(FILLED, STATES, function (state, fill) {
        return wide(180, h(G.InputTime, props(stateProps(state), {defaultValue: fill === 'filled' ? '14:30' : undefined})));
      });
    })
  ]);
})();
