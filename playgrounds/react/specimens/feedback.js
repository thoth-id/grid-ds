(function () {
  var G = window.Grid, h = React.createElement;
  var TONES = ['neutral', 'info', 'success', 'warning', 'danger'];
  var BANNER_TONES = ['neutral', 'info', 'warning', 'danger'];

  function wait(ms, fail) {
    return new Promise(function (resolve, reject) {
      setTimeout(fail ? function () { reject(new Error('Could not complete the action. The server did not respond.')); } : resolve, ms);
    });
  }

  function alert(tone, title, content, actions) {
    return wide(480, h(G.Alert, {tone: tone},
      title && h(G.Alert.Title, null, title),
      content && h(G.Alert.Content, null, content),
      actions && h(G.Alert.Actions, null, actions)));
  }

  function banner(tone, title, content, props, actions) {
    return wide(560, h(G.Banner, Object.assign({tone: tone}, props),
      title && h(G.Banner.Title, null, title),
      content && h(G.Banner.Content, null, content),
      actions && h(G.Banner.Actions, null, actions)));
  }

  gallery.add('Alert', [
    tab('Tones', function () {
      return matrix(['title and content'], TONES, function (tone) {
        return alert(tone, 'Sync finished', 'The invoices were updated a minute ago.');
      });
    }),
    tab('Layouts', function () {
      return matrix(['neutral'], ['title only', 'content only', 'title and content', 'with actions'], function (layout) {
        if (layout === 'title only') return alert('neutral', 'New billing address');
        if (layout === 'content only') return alert('neutral', null, 'Invoices from January use the new address.');
        if (layout === 'title and content') return alert('neutral', 'New billing address', 'Invoices from January use the new address.');
        return alert('neutral', 'New billing address', 'Invoices from January use the new address.', h(G.Button, {size: 'sm'}, 'Review'));
      });
    })
  ]);

  gallery.add('Badge', [
    tab('Tones', function () {
      return matrix(['plain', 'dot'], TONES, function (tone, style) {
        return h(G.Badge, {tone: tone, dot: style === 'dot'}, 'Badge');
      });
    })
  ]);

  gallery.add('Banner', [
    tab('Tones', function () {
      return matrix(['title and content'], BANNER_TONES, function (tone) {
        return banner(tone, 'Scheduled maintenance.', 'The system will be down on Sunday, from 2 to 4 am.');
      });
    }),
    tab('Layouts', function () {
      return matrix(['neutral'], ['content only', 'title and content', 'dismissible', 'with actions'], function (layout) {
        if (layout === 'content only') return banner('neutral', null, 'You can view the orders but not change them.');
        if (layout === 'title and content') return banner('neutral', 'Read-only mode.', 'You can view the orders but not change them.');
        if (layout === 'dismissible') return banner('neutral', 'Read-only mode.', 'You can view the orders but not change them.', {dismissible: true});
        return banner('neutral', 'Read-only mode.', 'You can view the orders but not change them.', null, h(G.Button, {size: 'sm'}, 'Request edit access'));
      });
    })
  ]);

  gallery.add('Confirm', [
    tab('Variants', function () {
      return matrix(['default', 'destructive'], ['succeeds', 'fails'], function (result, variant) {
        var destructive = variant === 'destructive';

        return h(G.Confirm, {
          destructive: destructive,
          title: destructive ? 'Delete the project Q4 report?' : 'Archive the project Q4 report?',
          description: destructive ? 'This removes the project and its 12 files for good. You cannot undo this.' : 'The project moves to the archive. You can restore it later.',
          actionLabel: destructive ? 'Delete project' : 'Archive project',
          cancelLabel: 'Cancel',
          onAction: function () { return wait(400, result === 'fails'); }
        }, h(G.Confirm.Trigger, null, h(G.Button, {variant: destructive ? 'primary' : 'secondary', tone: destructive ? 'danger' : 'neutral'}, 'Open')));
      });
    })
  ]);

  gallery.add('EmptyState', [
    tab('Examples', function () {
      return matrix(['empty state'], ['full', 'default icon', 'no actions', 'title only'], function (kind) {
        var full = kind === 'full';

        return wide(420, h(G.EmptyState, {icon: kind === 'default icon' || kind === 'title only' ? undefined : 'folder'},
          h(G.EmptyState.Title, null, 'No projects yet'),
          kind !== 'title only' && h(G.EmptyState.Description, null, 'Group your invoices and files in one place.'),
          full && h(G.EmptyState.Actions, null, h(G.Button, {variant: 'primary', icon: 'add'}, 'New project'))));
      });
    })
  ]);

  gallery.add('NotificationBell', [
    tab('Counts', function () {
      return matrix([0, 1, 7, 99, 128], ['default', 'disabled'], function (state, count) {
        return h(G.NotificationBell, {count: count, disabled: state === 'disabled'});
      });
    })
  ]);

  gallery.add('NotificationCenter', [
    tab('States', function () {
      var now = new Date(1700049600 * 1000);
      var items = [
        {id: 1, icon: 'local_shipping', title: 'Order #4821 shipped', body: 'The package arrives by Thursday.', time: new Date((1700049600 - 360) * 1000)},
        {id: 2, icon: 'error', tone: 'danger', title: 'Payment declined', body: 'Update the payment method.', time: new Date((1700049600 - 2520) * 1000)},
        {id: 3, icon: 'description', title: 'Report ready', body: 'The November sales report is ready.', time: new Date((1700049600 - 9 * 86400) * 1000), read: true}
      ];

      return matrix(['default', 'empty', 'loading'], ['end', 'start'], function (align, state) {
        return h(G.NotificationCenter, {
          align: align,
          items: state === 'default' ? items : [],
          loading: state === 'loading',
          now: now
        });
      });
    })
  ]);

  gallery.add('Progress', [
    tab('Tones', function () {
      return matrix(['default', 'success', 'warning', 'danger'], ['0', '35', '64', '100', 'indeterminate'], function (value, tone) {
        return wide(160, h(G.Progress, {
          tone: tone === 'default' ? undefined : tone,
          value: value === 'indeterminate' ? undefined : Number(value),
          label: 'Progress'
        }));
      });
    })
  ]);

  gallery.add('Skeleton', [
    tab('Shapes', function () {
      return matrix(['skeleton'], ['text', 'short text', 'heading', 'avatar', 'card'], function (shape) {
        var props = {
          'short text': {width: '60%'},
          heading: {width: 160, height: 20},
          avatar: {width: 32, height: 32},
          card: {height: 96}
        }[shape];

        return wide(280, h(G.Skeleton, props));
      });
    })
  ]);

  gallery.add('Spinner', [
    tab('Sizes', function () {
      return matrix(['sm', 'md', 'lg'], ['alone', 'with text'], function (kind, size) {
        var spinner = h(G.Spinner, {size: size});

        return kind === 'alone' ? spinner : row(spinner, h('span', {style: {color: 'var(--gds-ink-muted)'}}, 'Loading'));
      });
    })
  ]);

  gallery.add('Toast', [
    tab('Tones', function () {
      return h(G.GridProvider, null,
        matrix(['title', 'description', 'action'], TONES, function (tone, kind) {
          return h(G.Button, {
            size: 'sm',
            onClick: function () {
              G.Toast.show({
                title: 'Invoice sent',
                tone: tone,
                description: kind === 'description' ? 'Acme Ltda will get it by email.' : undefined,
                action: kind === 'action' ? {label: 'Undo', onClick: function () {}} : undefined
              });
            }
          }, 'Show');
        }));
    })
  ]);
})();
