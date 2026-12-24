(function () {
  var G = window.Grid, h = React.createElement;
  var VARIANTS = ['primary', 'secondary', 'ghost'];

  gallery.add('Button', [
    tab('Variants', function () {
      return matrix(VARIANTS, ['neutral', 'danger'], function (tone, variant) {
        return h(G.Button, {variant: variant, tone: tone}, 'Button');
      });
    }),
    tab('Sizes', function () {
      return matrix(['sm', 'md', 'lg'], VARIANTS, function (variant, size) {
        return h(G.Button, {variant: variant, size: size}, 'Button');
      });
    }),
    tab('States', function () {
      return matrix(['default', 'icon', 'loading', 'disabled'], VARIANTS, function (variant, state) {
        return h(G.Button, {
          variant: variant,
          icon: state === 'icon' ? 'calendar' : undefined,
          loading: state === 'loading',
          disabled: state === 'disabled'
        }, 'Button');
      });
    })
  ]);

  var SIZES = ['sm', 'md', 'lg'];
  var TONES = ['neutral', 'danger'];
  var MENU = [{label: 'Edit', shortcut: 'E'}, {label: 'Duplicate', shortcut: 'D'}, {type: 'separator'}, {label: 'Delete', tone: 'danger'}];

  // Clicks the button inside after a moment, to show the working and failed states.
  function AutoRun(props) {
    var ref = React.useRef(null);
    React.useEffect(function () {
      var id = setTimeout(function () {
        var button = ref.current && ref.current.querySelector('button');
        if (button) button.click();
      }, 200);
      return function () { clearTimeout(id); };
    }, []);
    return h('div', {ref: ref}, props.children);
  }

  function never() { return new Promise(function () {}); }
  function fail() { return Promise.reject(new Error('x')); }

  gallery.add('DownloadButton', [
    tab('Variants', function () {
      return matrix(VARIANTS, TONES, function (tone, variant) {
        return h(G.DownloadButton, {variant: variant, tone: tone}, 'Download');
      });
    }),
    tab('Sizes', function () {
      return matrix(SIZES, ['label', 'size label'], function (row, size) {
        return h(G.DownloadButton, {size: size, sizeLabel: row === 'size label' ? 'CSV, 48 KB' : undefined}, 'Download');
      });
    }),
    tab('States', function () {
      return matrix(['idle', 'working', 'failed', 'disabled'], ['secondary', 'primary'], function (variant, state) {
        if (state === 'working') return h(AutoRun, null, h(G.DownloadButton, {variant: variant, progress: 42, onDownload: never}, 'Download'));
        if (state === 'failed') return h(AutoRun, null, h(G.DownloadButton, {variant: variant, onDownload: fail}, 'Download'));
        return h(G.DownloadButton, {variant: variant, disabled: state === 'disabled'}, 'Download');
      });
    })
  ]);

  function metric(title, value) {
    return h(G.Card, {key: title},
      h(G.Card.Header, null, h(G.Card.Title, null, title)),
      h(G.Card.Content, null, h('div', {style: {font: '600 24px/30px var(--gds-font-sans)'}}, value)));
  }

  gallery.add('Group', [
    tab('Layouts', function () {
      return stack(
        block('Horizontal', h(G.Group, {label: 'View'}, h(G.Button, null, 'Day'), h(G.Button, null, 'Week'), h(G.Button, {variant: 'primary'}, 'Month'))),
        block('Vertical', h(G.Group, {label: 'Stack', layout: 'vertical'}, h(G.Button, null, 'Top'), h(G.Button, null, 'Middle'), h(G.Button, null, 'Bottom'))),
        block('Icons', h(G.Group, {label: 'Align'}, h(G.IconButton, {icon: 'plus', 'aria-label': 'Add'}), h(G.IconButton, {icon: 'search', 'aria-label': 'Search'}), h(G.IconButton, {icon: 'close', 'aria-label': 'Close'}))));
    }),
    tab('Grid', function () {
      return matrix(['preview'], [130, 190, 280], function (minWidth) {
        return wide(600, h(G.Group, {layout: 'grid', minWidth: minWidth},
          metric('Revenue', 'R$ 48.2k'), metric('Customers', '1,284'), metric('Churn', '2.1%'), metric('Open tickets', '37')));
      });
    }),
    tab('Sizes', function () {
      return stack.apply(null, SIZES.map(function (size) {
        return block(size, h(G.Group, {label: 'View ' + size}, h(G.Button, {size: size}, 'Day'), h(G.Button, {size: size}, 'Week'), h(G.Button, {size: size, variant: 'primary'}, 'Month')));
      }));
    })
  ]);

  var HOLD_VARIANTS = ['secondary', 'ghost'];

  gallery.add('HoldButton', [
    tab('Variants', function () {
      return matrix(HOLD_VARIANTS, TONES, function (tone, variant) {
        return h(G.HoldButton, {icon: 'mic', variant: variant, tone: tone}, 'Talk');
      });
    }),
    tab('Sizes', function () {
      return matrix(SIZES, ['idle', 'pressed'], function (state, size) {
        return h(G.HoldButton, {icon: 'mic', size: size, pressed: state === 'pressed', onPressedChange: function () {}}, 'Talk');
      });
    }),
    tab('States', function () {
      return matrix(['idle', 'pressed', 'disabled'], HOLD_VARIANTS, function (variant, state) {
        return h(G.HoldButton, {icon: 'mic', variant: variant, pressed: state === 'pressed', disabled: state === 'disabled', onPressedChange: function () {}}, 'Talk');
      });
    })
  ]);

  gallery.add('IconButton', [
    tab('Variants', function () {
      return matrix(VARIANTS, TONES, function (tone, variant) {
        return h(G.IconButton, {icon: 'plus', variant: variant, tone: tone, 'aria-label': 'Add'});
      });
    }),
    tab('Sizes', function () {
      return matrix(SIZES, VARIANTS, function (variant, size) {
        return h(G.IconButton, {icon: 'plus', variant: variant, size: size, 'aria-label': 'Add'});
      });
    }),
    tab('States', function () {
      return matrix(['default', 'disabled'], VARIANTS, function (variant, state) {
        return h(G.IconButton, {icon: 'plus', variant: variant, disabled: state === 'disabled', 'aria-label': 'Add'});
      });
    })
  ]);

  function menu(button, items, label) {
    return h(G.Menu, null,
      h(G.Menu.Trigger, null, button),
      h(G.Menu.Content, {items: items, label: label}));
  }

  gallery.add('Menu', [
    tab('Variants', function () {
      return matrix(VARIANTS, TONES, function (tone, variant) {
        return menu(h(G.Button, {variant: variant, tone: tone}, 'Actions'), MENU);
      });
    }),
    tab('Sizes', function () {
      return matrix(SIZES, ['label', 'icon'], function (kind, size) {
        return kind === 'label'
          ? menu(h(G.Button, {size: size}, 'Actions'), MENU)
          : menu(h(G.IconButton, {icon: 'more_vert', 'aria-label': 'More actions', size: size}), MENU);
      });
    }),
    tab('Items', function () {
      return row(
        menu(h(G.Button, null, 'Icons and shortcuts'),
          [{label: 'Open', icon: 'folder'}, {label: 'Rename', icon: 'edit', shortcut: 'F2'}, {label: 'Download', icon: 'download'}]),
        menu(h(G.Button, null, 'Labels, disabled and danger'),
          [{type: 'label', label: 'Selection'}, {label: 'Copy'}, {label: 'Paste', disabled: true}, {type: 'separator'}, {label: 'Delete', tone: 'danger'}]));
    })
  ]);

  gallery.add('Pad', [
    tab('States', function () {
      return matrix(['default', 'selected', 'active', 'disabled'], ['plain', 'shortcut'], function (kind, state) {
        var props = {
          label: 'Applause', icon: 'volume_up', onTrigger: function () {},
          selected: state === 'selected', active: state === 'active', progress: state === 'active' ? 42 : 0, disabled: state === 'disabled'
        };
        if (kind === 'shortcut') {
          props.shortcut = 'Q';
          props.meta = '0:06';
        }
        return wide(170, h(G.Group, {label: 'Sample', layout: 'grid', minWidth: 150}, h(G.Pad, props)));
      });
    }),
    tab('Grids', function () {
      var names = ['Intro', 'Interview', 'Screen share', 'Break', 'Outro', 'Q and A'];
      return stack.apply(null, [120, 200].map(function (minWidth) {
        return block('Min width ' + minWidth, wide(640, h(G.Group, {label: 'Scenes ' + minWidth, layout: 'grid', minWidth: minWidth}, names.map(function (name) {
          return h(G.Pad, {key: name, label: name, icon: 'videocam', onTrigger: function () {}});
        }))));
      }));
    })
  ]);

  gallery.add('SegmentedControl', [
    tab('Items', function () {
      return stack(
        block('Two options', h(G.SegmentedControl, {label: 'Theme', defaultValue: 'light', items: [{value: 'light', label: 'Light'}, {value: 'dark', label: 'Dark'}]})),
        block('Three options', h(G.SegmentedControl, {label: 'Density', defaultValue: 'md', items: [{value: 'sm', label: 'Compact'}, {value: 'md', label: 'Comfortable'}, {value: 'lg', label: 'Site'}]})),
        block('Disabled option', h(G.SegmentedControl, {label: 'Period', defaultValue: 'week', items: [{value: 'day', label: 'Day'}, {value: 'week', label: 'Week'}, {value: 'month', label: 'Month'}, {value: 'year', label: 'Year', disabled: true}]})),
        block('Six options', h(G.SegmentedControl, {label: 'Weekday', defaultValue: 'wed', items: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(function (d) { return {value: d.toLowerCase(), label: d}; })})));
    })
  ]);

  gallery.add('TilePicker', [
    tab('Types', function () {
      return stack(
        block('Single', wide(560, h(G.TilePicker, {label: 'Plan', columns: 3, defaultValue: 'team', items: [
          {value: 'solo', label: 'Solo', description: '1 seat', icon: 'person'},
          {value: 'team', label: 'Team', description: '10 seats', icon: 'group'},
          {value: 'org', label: 'Organization', description: 'Unlimited', icon: 'public', disabled: true}]}))),
        block('Multiple', wide(560, h(G.TilePicker, {label: 'Sources', multiple: true, columns: 3, aspect: '3/1', defaultValue: ['chrome'], items: [
          {value: 'chrome', label: 'Chrome', description: 'Browser', icon: 'web'},
          {value: 'code', label: 'Code', description: 'Editor', icon: 'code'},
          {value: 'terminal', label: 'Terminal', description: 'Shell', icon: 'terminal'}]}))));
    }),
    tab('Sizes', function () {
      var icons = ['home', 'folder', 'mic', 'search'];
      return stack.apply(null, SIZES.map(function (size) {
        return block(size, wide(480, h(G.TilePicker, {label: 'Icon ' + size, size: size, columns: 4, defaultValue: 'mic', items: icons.map(function (n) {
          return {value: n, label: n, icon: n};
        })})));
      }));
    })
  ]);

  gallery.add('Toggle', [
    tab('Sizes', function () {
      return matrix(SIZES, ['off', 'on', 'icon'], function (state, size) {
        return state === 'icon'
          ? h(G.Toggle, {icon: 'menu', size: size, 'aria-label': 'Compact list'})
          : h(G.Toggle, {size: size, defaultPressed: state === 'on'}, 'Archived');
      });
    }),
    tab('States', function () {
      return matrix(['off', 'on', 'disabled'], ['text', 'icon'], function (kind, state) {
        var on = state === 'on', off = state === 'disabled';
        return kind === 'icon'
          ? h(G.Toggle, {icon: 'menu', defaultPressed: on, disabled: off, 'aria-label': 'Compact list'})
          : h(G.Toggle, {defaultPressed: on, disabled: off}, 'Archived');
      });
    })
  ]);

  gallery.add('ToggleGroup', [
    tab('Types', function () {
      var status = [{value: 'paid', label: 'Paid'}, {value: 'due', label: 'Due'}, {value: 'overdue', label: 'Overdue'}, {value: 'draft', label: 'Draft', disabled: true}];
      return stack(
        block('Multiple', h(G.ToggleGroup, {label: 'Status filter', defaultValue: ['paid', 'due'], items: status})),
        block('Single', h(G.ToggleGroup, {type: 'single', label: 'Status', defaultValue: 'due', items: status})),
        block('Icons', h(G.ToggleGroup, {type: 'single', label: 'View', defaultValue: 'list', items: [{value: 'list', label: 'List', icon: 'list'}, {value: 'table', label: 'Table', icon: 'table'}, {value: 'chart', label: 'Chart', icon: 'bar_chart'}]})),
        block('Icon only', h(G.ToggleGroup, {type: 'single', label: 'Layout', defaultValue: 'list', items: [{value: 'list', icon: 'list', 'aria-label': 'List'}, {value: 'table', icon: 'table', 'aria-label': 'Table'}, {value: 'chart', icon: 'bar_chart', 'aria-label': 'Chart'}]})));
    }),
    tab('Sizes', function () {
      var items = [{value: 'a', label: 'Paid'}, {value: 'b', label: 'Due'}, {value: 'c', label: 'Overdue'}];
      return matrix(['multiple', 'single'], SIZES, function (size, type) {
        return type === 'single'
          ? h(G.ToggleGroup, {type: 'single', label: 'Single ' + size, size: size, defaultValue: 'b', items: items})
          : h(G.ToggleGroup, {label: 'Multiple ' + size, size: size, defaultValue: ['a'], items: items});
      });
    })
  ]);

  gallery.add('Toolbar', [
    tab('Layouts', function () {
      return stack(
        block('Horizontal', h(G.Toolbar, {label: 'Recording'},
          h(G.Toggle, {icon: 'mic', 'aria-label': 'Arm microphone', defaultPressed: true}),
          h(G.Toggle, {icon: 'headphones', 'aria-label': 'Monitor input'}),
          h(G.Separator),
          h(G.IconButton, {icon: 'volume_up', 'aria-label': 'Volume'}),
          h(G.IconButton, {icon: 'tune', 'aria-label': 'Settings'}),
          h(G.IconButton, {icon: 'save', 'aria-label': 'Save take'}))),
        block('Vertical', h(G.Toolbar, {label: 'View', orientation: 'vertical'},
          h(G.IconButton, {icon: 'list', 'aria-label': 'List view'}),
          h(G.IconButton, {icon: 'table', 'aria-label': 'Table view'}),
          h(G.IconButton, {icon: 'bar_chart', 'aria-label': 'Chart view'}))),
        block('With a group', h(G.Toolbar, {label: 'Text style'},
          h(G.ToggleGroup, {label: 'Emphasis', defaultValue: ['bold'], items: [{value: 'bold', label: 'B'}, {value: 'italic', label: 'I'}, {value: 'underline', label: 'U'}]}),
          h(G.Separator),
          h(G.IconButton, {icon: 'delete', 'aria-label': 'Clear formatting'}))));
    })
  ]);
})();
