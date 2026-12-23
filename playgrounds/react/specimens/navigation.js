(function () {
  var G = window.Grid, h = React.createElement;

  function stop(event) { event.preventDefault(); }

  function link(label, extra) {
    return Object.assign({label: label, href: '#', onClick: stop}, extra);
  }

  var PAGES = {label: 'Pages', items: [
    {label: 'Dashboard', icon: 'home', shortcut: 'G D'},
    {label: 'Projects', icon: 'folder', shortcut: 'G P'},
    {label: 'Reports', icon: 'chart'}]};
  var ACTIONS = {label: 'Actions', items: [
    {label: 'New project', icon: 'plus', shortcut: 'N'},
    {label: 'Invite member', icon: 'user'},
    {label: 'Settings', icon: 'settings', keywords: 'preferences'}]};

  gallery.add('Breadcrumb', [
    tab('Depth', function () {
      return stack(
        block('Two levels', h(G.Breadcrumb, {items: [link('Projects'), {label: 'Settings'}]})),
        block('Three levels', h(G.Breadcrumb, {items: [link('Projects'), link('Q4 report'), {label: 'Settings'}]})),
        block('Five levels', h(G.Breadcrumb, {items: [link('Home'), link('Projects'), link('Q4 report'), link('Invoices'), {label: 'Invoice 4821'}]})));
    })
  ]);

  function command(groups, label, placeholder) {
    return h(G.Command, {groups: groups, placeholder: placeholder},
      h(G.Command.Trigger, null, h(G.Button, null, label)));
  }

  gallery.add('Command', [
    tab('Lists', function () {
      return topRow(
        block('Groups', wide(340, h(G.Command, {inline: true, groups: [PAGES, ACTIONS]}))),
        block('One group', wide(340, h(G.Command, {inline: true, groups: [ACTIONS]}))),
        block('Disabled item', wide(340, h(G.Command, {inline: true, groups: [{label: 'Actions', items: [
          {label: 'New project', icon: 'plus', shortcut: 'N'},
          {label: 'Invite member', icon: 'user', disabled: true},
          {label: 'Settings', icon: 'settings'}]}]}))));
    }),
    tab('Triggers', function () {
      return row(
        block('Pages and actions', command([PAGES, ACTIONS], 'Open command menu')),
        block('One group', command([ACTIONS], 'Open actions', 'Search actions')));
    })
  ]);

  var FILE = {label: 'File', items: [
    {label: 'New session', shortcut: 'Ctrl+N'},
    {label: 'Open session...', shortcut: 'Ctrl+O'},
    {label: 'Save', icon: 'save', shortcut: 'Ctrl+S'},
    {type: 'separator'},
    {label: 'Import audio', icon: 'upload', disabled: true}]};
  var EDIT = {label: 'Edit', items: [
    {label: 'Undo', shortcut: 'Ctrl+Z'},
    {label: 'Redo', shortcut: 'Ctrl+Shift+Z'},
    {type: 'separator'},
    {label: 'Delete channel', icon: 'delete', tone: 'danger'}]};
  var HELP = {label: 'Help', items: [
    {label: 'Keyboard shortcuts', shortcut: '?'},
    {label: 'Documentation', icon: 'help'}]};

  gallery.add('Menubar', [
    tab('Menus', function () {
      return stack(
        block('Two menus', h(G.Menubar, {label: 'Short', menus: [FILE, HELP]})),
        block('Three menus', h(G.Menubar, {label: 'Application', menus: [FILE, EDIT, HELP]})),
        block('Group label', h(G.Menubar, {label: 'Panels', menus: [{label: 'View', items: [
          {type: 'label', label: 'Panels'},
          {label: 'Show meters', shortcut: 'M'},
          {label: 'Show routing', shortcut: 'R'}]}]})));
    })
  ]);

  var PRODUCT = [
    {label: 'Invoicing', description: 'Issue NF-e and NFS-e in seconds.', icon: 'description'},
    {label: 'Bank reconciliation', description: 'Match Pix and boletos with no spreadsheet.', icon: 'paid'},
    {label: 'Payroll', description: 'Salaries, vacation and 13th pay on time.', icon: 'group'},
    {label: 'Reports', description: 'Cash flow and DRE for your accountant.', icon: 'bar_chart'}];

  function withLinks(links) {
    return links.map(function (item) { return link(item.label, item); });
  }

  gallery.add('NavigationMenu', [
    tab('Layouts', function () {
      return stack(
        block('Links', h(G.NavigationMenu, {label: 'Links', items: [link('Product'), link('Pricing', {active: true}), link('Docs')]})),
        block('One column', h(G.NavigationMenu, {label: 'One column', items: [{label: 'Product', links: withLinks(PRODUCT)}, link('Pricing', {active: true})]})),
        block('Two columns', h(G.NavigationMenu, {label: 'Two columns', items: [{label: 'Product', columns: 2, links: withLinks(PRODUCT)}, link('Docs')]})),
        block('Aligned to the end', h(G.NavigationMenu, {label: 'Aligned', items: [link('Docs'), {label: 'Product', align: 'end', links: withLinks(PRODUCT.slice(0, 2))}]})));
    })
  ]);

  function paginations(position) {
    return [3, 7, 40].map(function (count) {
      var page = position === 'first' ? 1 : position === 'last' ? count : Math.ceil(count / 2);
      return h(G.Pagination, {key: count, pageCount: count, defaultPage: page, label: count + ' pages, ' + position});
    });
  }

  gallery.add('Pagination', [
    tab('Pages', function () {
      return stack(
        block.apply(null, ['First page'].concat(paginations('first'))),
        block.apply(null, ['Middle page'].concat(paginations('middle'))),
        block.apply(null, ['Last page'].concat(paginations('last'))));
    })
  ]);

  function sections(withLabel) {
    return [
      {items: [
        {label: 'Dashboard', icon: 'home', shortcut: 'G D', active: true},
        {label: 'Inbox', icon: 'inbox', badge: 4, shortcut: 'G I'},
        {label: 'Projects', icon: 'folder', shortcut: 'G P'},
        {label: 'Reports', icon: 'chart'}]},
      {label: withLabel ? 'Workspace' : undefined, items: [
        {label: 'Settings', icon: 'settings'},
        {label: 'Members', icon: 'user'}]}];
  }

  gallery.add('Sidebar', [
    tab('Layouts', function () {
      return topRow(
        block('Header and footer', frame(242, 420, h('div', {style: {display: 'flex', height: '100%'}},
          h(G.Sidebar, {label: 'Full', sections: sections(true)},
            h(G.Sidebar.Header, null, h('strong', null, 'Acme')),
            h(G.Sidebar.Footer, null, h('span', {className: 'gds-text gds-muted'}, 'ana@acme.com')))))),
        block('Sections only', frame(242, 420, h('div', {style: {display: 'flex', height: '100%'}},
          h(G.Sidebar, {label: 'Sections', sections: sections(false)})))),
        block('Single section', frame(242, 420, h('div', {style: {display: 'flex', height: '100%'}},
          h(G.Sidebar, {label: 'Single', sections: [sections(false)[1]]})))));
    })
  ]);

  var STEPS = [
    {label: 'Account', description: 'Name and email'},
    {label: 'Plan', description: 'Pick a tier'},
    {label: 'Payment', description: 'Card or Pix'},
    {label: 'Review', description: 'Confirm order'}];

  gallery.add('Stepper', [
    tab('Progress', function () {
      return stack(
        block('First step', wide(760, h(G.Stepper, {label: 'First', steps: STEPS, current: 0}))),
        block('Second step', wide(760, h(G.Stepper, {label: 'Second', steps: STEPS, current: 1}))),
        block('Last step', wide(760, h(G.Stepper, {label: 'Last', steps: STEPS, current: 3}))),
        block('Done', wide(760, h(G.Stepper, {label: 'Done', steps: STEPS, current: 4}))));
    }),
    tab('Orientation', function () {
      var steps = [
        {label: 'Upload file', description: 'customers.csv, 1,204 rows'},
        {label: 'Map columns', description: '2 columns not matched', error: true},
        {label: 'Validate'}];
      return topRow(
        block('Horizontal', wide(520, h(G.Stepper, {label: 'Horizontal', steps: steps, current: 1}))),
        block('Vertical', wide(260, h(G.Stepper, {label: 'Vertical', orientation: 'vertical', steps: steps, current: 1}))));
    })
  ]);

  function items(counts, disabled) {
    return [
      {value: 'overview', label: 'Overview', content: 'Overview of the project.'},
      {value: 'tasks', label: 'Tasks', count: counts ? 12 : undefined, content: 'Task list'},
      {value: 'files', label: 'Files', count: counts ? 4 : undefined, content: 'Files'},
      {value: 'settings', label: 'Settings', disabled: disabled, content: 'Settings'}];
  }

  gallery.add('Tabs', [
    tab('Items', function () {
      return stack(
        block('Plain', wide(480, h(G.Tabs, {label: 'Plain', items: items(false, false), defaultValue: 'overview'}))),
        block('With counts', wide(480, h(G.Tabs, {label: 'Counts', items: items(true, false), defaultValue: 'tasks'}))),
        block('With a disabled tab', wide(480, h(G.Tabs, {label: 'Disabled', items: items(false, true), defaultValue: 'overview'}))));
    })
  ]);
})();
