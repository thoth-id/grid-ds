(function () {
  var G = window.Grid, h = React.createElement;

  // A 390 by 420 phone: the sheet opens inside it from the trigger on its screen.
  function phone(caption, title, text, sheet) {
    return block(caption, frame(390, 420, h('div', {style: {display: 'flex', flexDirection: 'column', gap: 16, padding: 16}},
      h('h2', {style: {margin: 0, fontSize: 20}}, title),
      h('p', {style: {margin: 0, color: 'var(--gds-ink-muted)'}}, text),
      sheet)));
  }

  var SHARE = {label: 'Share order', icon: 'share'};

  gallery.add('ActionSheet', [
    tab('Layouts', function () {
      return topRow(
        phone('Actions', 'Order 4807', 'Good Price Market, R$ 212,35. On the way.',
          h(G.ActionSheet, {
            contained: true, title: 'Order 4807', actions: [SHARE, {label: 'Repeat order', icon: 'replay'}, {label: 'Talk to support', icon: 'support_agent', disabled: true}, {label: 'Cancel order', icon: 'delete', tone: 'danger'}]},
            h(G.ActionSheet.Trigger, null, h(G.Button, null, 'Order actions')))),
        phone('Description', 'Profile', 'Marina Costa, marina.costa@email.com.br',
          h(G.ActionSheet, {
            contained: true, label: 'Profile options', description: 'Signing out ends the session on this device.',
            actions: [{label: 'Edit profile', icon: 'edit'}, {label: 'Sign out', icon: 'logout', tone: 'danger'}]},
            h(G.ActionSheet.Trigger, null, h(G.Button, null, 'More options')))),
        phone('Custom cancel', 'Receipt', 'Order 4807, paid with Pix.',
          h(G.ActionSheet, {
            contained: true, title: 'Receipt', cancelLabel: 'Close', actions: [SHARE, {label: 'Copy link', icon: 'content_copy'}]},
            h(G.ActionSheet.Trigger, null, h(G.Button, null, 'Share receipt')))));
    })
  ]);

  function sheet(props, footer) {
    return h(G.BottomSheet, Object.assign({contained: true, padded: true}, props),
      h(G.BottomSheet.Trigger, null, h(G.Button, null, 'Choose a time')),
      h(G.BottomSheet.Header, null, h(G.BottomSheet.Title, null, 'Delivery time')),
      h(G.BottomSheet.Content, null, 'Pick a time for delivery. Orders placed before noon arrive today.'),
      footer);
  }

  function checkout(caption, props, footer) {
    return phone(caption, 'Checkout', 'Delivery in 35 to 45 minutes.', sheet(props, footer));
  }

  gallery.add('BottomSheet', [
    tab('Snaps', function () {
      return topRow(
        checkout('Half', {snapPoints: ['50%']}),
        checkout('Two snaps', {snapPoints: ['40%', '90%']}),
        checkout('Full', {snapPoints: ['90%']}));
    }),
    tab('Options', function () {
      return topRow(
        checkout('Padded', {snapPoints: ['50%']}),
        checkout('No close button', {showClose: false, snapPoints: ['50%']}),
        checkout('With footer', {snapPoints: ['50%']},
          h(G.BottomSheet.Footer, null, function (close) { return h(G.Button, {variant: 'primary', onClick: close}, 'Confirm time'); })));
    })
  ]);

  var ORDER = 'Order 4807 from Good Price Market with scheduled delivery';
  var ORDER_ACTIONS = [{icon: 'share', label: 'Share'}, {icon: 'more_vert', label: 'More options'}];

  function bar(props) {
    return frame(390, 'auto', h(G.AppBar, props));
  }

  gallery.add('AppBar', [
    tab('Variants', function () {
      return stack(
        block('Title and action', bar({title: 'Home', actions: [{icon: 'notifications', label: 'Notifications'}]})),
        block('Back and actions', bar({title: 'Order 4807', onBack: function () {}, actions: ORDER_ACTIONS})),
        block('Long title', bar({title: ORDER, onBack: function () {}, actions: ORDER_ACTIONS})),
        block('Large title', bar({title: 'Orders', large: true, actions: [{icon: 'search', label: 'Search'}, {icon: 'filter_list', label: 'Filter'}]})));
    })
  ]);

  var HOME = {value: 'home', label: 'Home', icon: 'home'};
  var ORDERS = {value: 'orders', label: 'Orders', icon: 'receipt_long'};
  var WALLET = {value: 'wallet', label: 'Wallet', icon: 'account_balance_wallet'};
  var HELP = {value: 'help', label: 'Help', icon: 'help'};
  var PROFILE = {value: 'profile', label: 'Profile', icon: 'person'};

  function bottom(label, items) {
    return block(label, frame(390, 'auto', h(G.TabBar, {label: label, items: items, defaultValue: 'home', fixed: false})));
  }

  gallery.add('TabBar', [
    tab('Items', function () {
      return stack(
        bottom('Three items', [HOME, ORDERS, PROFILE]),
        bottom('Five items', [HOME, ORDERS, WALLET, HELP, PROFILE]),
        bottom('Badges', [HOME, Object.assign({}, ORDERS, {badge: 3, badgeLabel: '3 new orders'}), Object.assign({}, WALLET, {badge: 120}), PROFILE]),
        bottom('Disabled', [HOME, ORDERS, Object.assign({}, WALLET, {disabled: true}), PROFILE]));
    })
  ]);

  gallery.add('InstallPrompt', [
    tab('Platforms', function () {
      return topRow.apply(null, ['android', 'ios'].map(function (platform) {
        return block(platform, h('div', {style: {width: 390}}, h(G.InstallPrompt, {platform: platform, demo: true, name: 'My Store'})));
      }));
    })
  ]);

  gallery.add('NotificationPrompt', [
    tab('States', function () {
      return topRow.apply(null, ['default', 'granted', 'denied', 'unsupported', 'needs-install'].map(function (state) {
        return block(state, h('div', {style: {width: 390}}, h(G.NotificationPrompt, {state: state, platform: state === 'needs-install' ? 'ios' : 'android'})));
      }));
    })
  ]);
})();
