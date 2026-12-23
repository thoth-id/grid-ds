(function () {
  var G = window.Grid, h = React.createElement;
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var REVENUE = [18400, 21250, 19800, 24100, 26900, 25300, 29700, 31200, 28600, 34800, 37400, 41900];
  var LAST_YEAR = [15200, 17900, 17100, 19600, 21800, 22400, 24100, 25900, 24700, 28300, 30100, 33800];
  var CHANNELS = ['Site', 'App', 'Marketplace', 'WhatsApp', 'Physical store'];
  var ORDERS = [642, 488, 291, 187, 96];
  var LAST_MONTH = [588, 455, 302, 164, 110];
  var CURRENT = [212, 198, 240, 231, 260, 255, 249, 281, 276, 302, 295, 318, 301, 340, 329, 352, 338, 361, 349, 377, 366, 391, 384, 402, 395, 418, 409, 436, 421, 447];
  var PREVIOUS = [180, 176, 201, 194, 215, 209, 207, 226, 221, 244, 238, 252, 246, 268, 259, 275, 270, 288, 281, 299, 292, 310, 305, 321, 316, 334, 327, 342, 338, 355];
  var LATENCY = [212, 205, 230, 244, 238, 262, 301, 356, 342, 298, 276, 251, 247, 233, 229, 240, 268, 289, 273, 255, 244, 236];
  var TIME = new Date(2026, 10, 14, 9, 20).toISOString();
  var CODE_REQUEST = "curl -X POST https://api.acme.com/v1/orders \\\n  -H \"Authorization: Bearer $ACME_TOKEN\" \\\n  -H \"Content-Type: application/json\" \\\n  -d '{\"customer\": \"Marina Souza\", \"items\": 3, \"total\": \"1280.00\", \"note\": \"Delivery scheduled for Saturday, after 2 pm\"}'";
  var CODE_SCRIPT = "// Creates the order and returns its number\nasync function createOrder(customer, items) {\n  const response = await fetch('/v1/orders', {\n    method: 'POST',\n    body: JSON.stringify({ customer, items }),\n  });\n  if (!response.ok) throw new Error('Failed to create the order');\n  return (await response.json()).number;\n}";
  var CODE_REPLY = '{"order": 4821, "customer": "Marina Souza", "status": "scheduled", "note": "Delivery scheduled for Saturday, after 2 pm, at the lobby of block B", "items": [{"sku": "CAD-210", "qty": 2}, {"sku": "MES-044", "qty": 1}], "total": "1280.00"}';

  function brl(value) { return 'R$ ' + value.toLocaleString('en-US'); }
  function brlK(value) { return value === 0 ? '0' : 'R$ ' + (value / 1000) + 'k'; }
  function day(index) { return '2026-11-' + ('0' + (index + 1)).slice(-2); }
  function points(values, count) {
    return values.slice(0, count).map(function (y, i) { return {x: day(i), y: y}; });
  }
  function hours(values) {
    return values.map(function (y, i) { return {x: i, y: y}; });
  }
  function hour(x) { return ('0' + x).slice(-2) + ':00'; }
  function wide(width, child) { return h('div', {style: {width: width}}, child); }
  function barBlock(caption, props) {
    return block(caption, wide(360, h(G.BarChart, Object.assign({height: 200}, props))));
  }

  function lineBlock(caption, props) {
    return block(caption, wide(360, h(G.LineChart, Object.assign({height: 200}, props))));
  }

  function at(daysAgo, hh, mm) {
    var d = new Date();
    d.setDate(d.getDate() - daysAgo);
    d.setHours(hh, mm, 0, 0);
    return d.toISOString();
  }

  var THREAD = [
    {id: 1, author: 'Marina Souza', time: at(1, 17, 40), text: 'Good afternoon! Has order PED-4821 left for delivery?'},
    {id: 2, own: true, time: at(1, 17, 44), text: 'Good afternoon, Marina. It left the distribution center this morning.', status: 'read'},
    {id: 3, own: true, time: at(1, 17, 45), text: 'It should arrive tomorrow by 6 pm.', status: 'read'},
    {id: 4, author: 'Marina Souza', time: at(0, 9, 12), text: 'Perfect, thanks!'},
    {id: 5, author: 'Marina Souza', time: at(0, 9, 13), text: 'Can you send me the invoice?'},
    {id: 6, own: true, time: at(0, 9, 20), text: 'Sure, it is attached.', status: 'delivered', attachments: [{name: 'invoice-4821.pdf', size: '184 KB', href: '#'}]}
  ];

  function threadBlock(caption, messages, props, children) {
    return block(caption, wide(360, h.apply(null, [G.ChatThread, Object.assign({messages: messages, height: 220}, props)].concat(children || []))));
  }

  function card(id, title) { return {id: id, title: title}; }

  function board(props, columns) {
    return frame(520, 230, h(G.Kanban, Object.assign({
      defaultColumns: columns,
      renderCard: function (item) { return item.title; }
    }, props)));
  }

  function columnsOf(limit, count) {
    var titles = ['Update the pricing page', 'Write the 3.2 changelog', 'Rotate the staging API keys'];
    var items = titles.slice(0, count).map(function (title, i) { return card('t' + i, title); });
    return [
      {id: 'todo', title: 'To do', limit: limit, items: items},
      {id: 'done', title: 'Done', items: [card('d1', 'Release checklist for 3.1')]}
    ];
  }

  function flowGraph(nodes, edges, height) {
    return frame(640, height, h(G.FlowGraph, {
      columns: [{id: 'a', label: 'Source'}, {id: 'b', label: 'Target'}],
      nodes: nodes,
      edges: edges
    }));
  }

  gallery.add('Avatar', [
    tab('Sizes', function () {
      var names = {'two words': 'Ana Souza', 'one word': 'Ana', 'no name': undefined};
      return matrix(['sm', 'md', 'lg'], Object.keys(names), function (row, size) {
        return h(G.Avatar, {name: names[row], size: size});
      });
    })
  ]);

  gallery.add('BarChart', [
    tab('Layouts', function () {
      return topRow(
        barBlock('Vertical', {categories: MONTHS.slice(6), data: REVENUE.slice(6), name: '2026', format: brl, axisFormat: brlK}),
        barBlock('Grouped', {categories: MONTHS.slice(6), series: [{name: '2026', data: REVENUE.slice(6)}, {name: '2025', data: LAST_YEAR.slice(6)}], format: brl, axisFormat: brlK}),
        barBlock('Horizontal', {orientation: 'horizontal', categories: CHANNELS, data: ORDERS, name: 'Orders'}),
        barBlock('Horizontal grouped', {orientation: 'horizontal', categories: CHANNELS, series: [{name: 'November', data: ORDERS}, {name: 'October', data: LAST_MONTH}]}));
    }),
    tab('Thresholds', function () {
      function horizontal(caption, thresholds) {
        return barBlock(caption, {orientation: 'horizontal', categories: CHANNELS, data: ORDERS, name: 'Orders', thresholds: thresholds});
      }
      return topRow(
        horizontal('Danger', [{value: 400, label: 'Limit 400', tone: 'danger'}]),
        horizontal('Warning', [{value: 400, label: 'Watch 400', tone: 'warning'}]),
        horizontal('Success', [{value: 400, label: 'Goal 400', tone: 'success'}]),
        horizontal('Together', [{value: 150, label: 'Limit 150', tone: 'danger'}, {value: 400, label: 'Watch 400', tone: 'warning'}, {value: 650, label: 'Goal 650', tone: 'success'}]));
    })
  ]);

  gallery.add('ChatComposer', [
    tab('Slots', function () {
      return topRow(
        block('Default', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop}))),
        block('Attach', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop, onAttach: noop}))),
        block('Leading and trailing', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop},
          h(G.ChatComposer.Leading, null, h(G.IconButton, {icon: 'image', variant: 'ghost', 'aria-label': 'Attach image'})),
          h(G.ChatComposer.Trailing, null, h(G.IconButton, {icon: 'mic', variant: 'ghost', 'aria-label': 'Record audio'}))))),
        block('Custom action', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop},
          h(G.ChatComposer.Action, null, h(G.Button, {variant: 'secondary'}, 'Save draft'))))));
    }),
    tab('States', function () {
      return topRow(
        block('Empty', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop}))),
        block('With text', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop, defaultValue: 'Can you send me the copy of the bill?'}))),
        block('Many lines', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop, maxRows: 3, defaultValue: 'Line 1\nLine 2\nLine 3\nLine 4\nLine 5'}))),
        block('Disabled', wide(360, h(G.ChatComposer, {placeholder: 'Message', onSend: noop, disabled: true, defaultValue: 'This conversation is closed'}))));
    })
  ]);

  gallery.add('ChatMessage', [
    tab('Variants', function () {
      var attachments = [{name: 'invoice-4821.pdf', size: '184 KB', href: '#'}, {name: 'pix-receipt.png', size: '96 KB', href: '#'}];
      return matrix(['received', 'own'], ['default', 'grouped', 'attachments', 'actions'], function (variant, side) {
        var props = {time: TIME, own: side === 'own'};
        if (side === 'received') props.author = 'Marina Souza';
        if (variant === 'grouped') props.grouped = true;
        if (variant === 'attachments') props.attachments = attachments;
        return wide(360, h(G.ChatMessage, props, 'Can you send me the invoice?',
          variant === 'actions' ? h(G.ChatMessage.Actions, null,
            h(G.IconButton, {icon: 'content_copy', variant: 'ghost', 'aria-label': 'Copy'}),
            h(G.IconButton, {icon: 'refresh', variant: 'ghost', 'aria-label': 'Try again'})) : null));
      });
    }),
    tab('Status', function () {
      return matrix(['text', 'attachment'], ['sent', 'delivered', 'read'], function (status, kind) {
        var props = {own: true, time: TIME, status: status};
        if (kind === 'attachment') props.attachments = [{name: 'invoice-4821.pdf', size: '184 KB', href: '#'}];
        return wide(360, h(G.ChatMessage, props, 'Sure, it is attached.'));
      });
    })
  ]);

  gallery.add('ChatThread', [
    tab('Layouts', function () {
      return topRow(
        threadBlock('Full width', THREAD.slice(2)),
        threadBlock('Max width 240', THREAD.slice(2), {maxWidth: 240}));
    }),
    tab('States', function () {
      return topRow(
        threadBlock('Empty', [], {height: 180}, [h(G.ChatThread.Empty, null,
          h(G.Icon, {name: 'chat_bubble'}),
          h('p', {className: 'gds-text', style: {margin: '4px 0 8px'}}, 'No conversations yet'),
          h(G.Button, {size: 'sm'}, 'Start a conversation'))]),
        threadBlock('Footer', THREAD.slice(3, 5), {}, [h(G.ChatThread.Footer, null,
          h('span', {className: 'gds-text gds-muted'}, 'Marina is typing...'),
          h('div', {className: 'gx-row'}, h(G.Button, {size: 'sm'}, 'Send the copy'), h(G.Button, {size: 'sm'}, 'Talk to an agent')))]),
        threadBlock('Scrolling', THREAD, {height: 160}));
    })
  ]);

  gallery.add('CodeBlock', [
    tab('Header', function () {
      return stack(
        block('Title and copy', wide(560, h(G.CodeBlock, {title: 'create-order.sh', code: 'pnpm add @acme/sdk'}))),
        block('Title only', wide(560, h(G.CodeBlock, {title: 'create-order.sh', copy: false, code: 'pnpm add @acme/sdk'}))),
        block('Copy only', wide(560, h(G.CodeBlock, {code: 'pnpm add @acme/sdk'}))),
        block('None', wide(560, h(G.CodeBlock, {copy: false, code: 'pnpm add @acme/sdk'}))));
    }),
    tab('Lines', function () {
      return stack(
        block('Scrolls sideways', wide(560, h(G.CodeBlock, {title: 'create-order.sh', code: CODE_REQUEST}))),
        block('Wraps', wide(560, h(G.CodeBlock, {title: 'create-order.sh', code: CODE_REQUEST, wrap: true}))),
        block('Line numbers', wide(560, h(G.CodeBlock, {title: 'orders.js', code: CODE_SCRIPT, lineNumbers: true}))),
        block('Max height 96', wide(560, h(G.CodeBlock, {title: 'response.json', code: CODE_REPLY, wrap: true, lineNumbers: true, maxHeight: 96}))));
    })
  ]);

  gallery.add('DataList', [
    tab('Values', function () {
      return stack(
        block('Text', wide(480, h(G.DataList, {items: [{label: 'Name', value: 'Marina Souza'}, {label: 'Email', value: 'marina@acme.com'}, {label: 'Role', value: 'Owner'}]}))),
        block('Badges', wide(480, h(G.DataList, {items: [
          {label: 'Status', value: h(G.Badge, {tone: 'success', dot: true}, 'Paid')},
          {label: 'Plan', value: h(G.Badge, null, 'Business')},
          {label: 'Risk', value: h(G.Badge, {tone: 'warning', dot: true}, 'Review')}]}))),
        block('Long values', wide(480, h(G.DataList, {items: [
          {label: 'Address', value: 'Rua das Flores 1200, apartment 84, block B, Jardim Paulista, São Paulo'},
          {label: 'Notes', value: 'Delivery scheduled for Saturday, after 2 pm, at the lobby of block B'}]}))));
    })
  ]);

  gallery.add('FlowGraph', [
    tab('Edges', function () {
      var styles = [['Solid', 'solid'], ['Dashed', 'dashed'], ['Dotted', 'dotted'], ['Dash dot', 'dashdot'], ['Animated', 'solid']];
      var nodes = [], edges = [];
      styles.forEach(function (item, i) {
        nodes.push({id: 's' + i, column: 'a', title: item[0]});
        nodes.push({id: 't' + i, column: 'b', title: 'Target ' + (i + 1)});
        edges.push({from: 's' + i, to: 't' + i, style: item[1], animated: item[0] === 'Animated'});
      });
      return flowGraph(nodes, edges, 335);
    }),
    tab('Tones', function () {
      var tones = [['Ink', 'ink'], ['Quiet', 'quiet'], ['Muted', 'muted'], ['Success', 'success'], ['Warning', 'warning'], ['Danger', 'danger']];
      var nodes = [], edges = [];
      tones.forEach(function (item, i) {
        nodes.push({id: 's' + i, column: 'a', title: item[0], tone: item[1]});
        nodes.push({id: 't' + i, column: 'b', title: 'Target ' + (i + 1)});
        edges.push({from: 's' + i, to: 't' + i, tone: item[1]});
      });
      return flowGraph(nodes, edges, 395);
    })
  ]);

  gallery.add('Kanban', [
    tab('States', function () {
      return topRow(
        block('Default', board({}, columnsOf(undefined, 2))),
        block('Drag handle', board({handle: true}, columnsOf(undefined, 2))),
        block('Limit reached', board({}, columnsOf(2, 2))),
        block('Over the limit', board({}, columnsOf(2, 3))),
        block('Empty column', board({}, columnsOf(undefined, 0))),
        block('Disabled', board({disabled: true}, columnsOf(undefined, 2))));
    })
  ]);

  gallery.add('LineChart', [
    tab('Series', function () {
      var third = PREVIOUS.map(function (v) { return v - 25; });
      return topRow(
        lineBlock('One series', {series: [{name: 'p95 latency', data: hours(LATENCY)}], format: function (v) { return v + ' ms'; }, axisFormat: function (v) { return v + ''; }, xFormat: hour}),
        lineBlock('Two series', {series: [{name: 'This month', data: points(CURRENT, 14)}, {name: 'Previous period', data: points(PREVIOUS, 14)}]}),
        lineBlock('Three series', {series: [{name: 'This month', data: points(CURRENT, 14)}, {name: 'Previous period', data: points(PREVIOUS, 14)}, {name: 'Baseline', data: points(third, 14)}]}),
        lineBlock('Fixed range', {series: [{name: 'p95 latency', data: hours(LATENCY)}], yMin: 0, yMax: 500, format: function (v) { return v + ' ms'; }, axisFormat: function (v) { return v + ''; }, xFormat: hour}));
    }),
    tab('Thresholds', function () {
      function limit(caption, thresholds) {
        return lineBlock(caption, {series: [{name: 'Orders', data: points(CURRENT, 30)}], thresholds: thresholds});
      }
      return topRow(
        limit('Danger', [{value: 300, label: 'Limit 300', tone: 'danger'}]),
        limit('Warning', [{value: 300, label: 'Watch 300', tone: 'warning'}]),
        limit('Success', [{value: 300, label: 'Goal 300', tone: 'success'}]),
        limit('Together', [{value: 150, label: 'Limit 150', tone: 'danger'}, {value: 300, label: 'Watch 300', tone: 'warning'}, {value: 480, label: 'Goal 480', tone: 'success'}]));
    })
  ]);

  gallery.add('List', [
    tab('States', function () {
      var rows = ['title', 'description', 'icon', 'chevron'];
      return matrix(['default', 'muted', 'danger'], rows, function (kind, state) {
        var item = {title: 'Invoices', onClick: noop};
        if (kind !== 'title') item.description = 'Last sent yesterday';
        if (kind === 'icon') item.icon = 'description';
        if (kind === 'chevron') { item.icon = 'description'; item.chevron = true; }
        if (state === 'muted') item.muted = true;
        if (state === 'danger') item.tone = 'danger';
        return wide(260, h(G.List, {label: 'Invoices', items: [item]}));
      });
    }),
    tab('Parts', function () {
      return stack(
        block('Leading and trailing', wide(480, h(G.List, {label: 'Members', items: [
          {title: 'Ana Souza', description: 'ana@acme.com', leading: h(G.Avatar, {name: 'Ana Souza'}), trailing: h(G.Badge, null, 'Owner'), onClick: noop},
          {title: 'Bruno Lima', description: 'bruno@acme.com', leading: h(G.Avatar, {name: 'Bruno Lima'}), trailing: h(G.Badge, {tone: 'warning'}, 'Invited'), onClick: noop}]}))),
        block('Actions', wide(480, h(G.List, {label: 'Notes'},
          h(G.List.Row, {title: 'Saved notes', description: '12 notes, last edited yesterday', icon: 'description'},
            h(G.List.Actions, null,
              h(G.IconButton, {icon: 'edit', variant: 'ghost', size: 'sm', 'aria-label': 'Edit saved notes'}),
              h(G.IconButton, {icon: 'delete', variant: 'ghost', size: 'sm', tone: 'danger', 'aria-label': 'Delete saved notes'})))))),
        block('One line', wide(260, h(G.List, {label: 'Reports', items: [{title: 'Weekly report', description: 'Sends a summary of orders, refunds and open tickets to the whole team every Monday at 8:00.', icon: 'schedule', onClick: noop}]}))),
        block('Wrapped', wide(260, h(G.List, {label: 'Reports', wrap: true, items: [{title: 'Weekly report', description: 'Sends a summary of orders, refunds and open tickets to the whole team every Monday at 8:00.', icon: 'schedule', onClick: noop}]}))));
    })
  ]);

  var DATE = '2026-12-16', NOW = '2026-12-16T10:20';

  // Schedule data, the same as the previews.
  function appt(id, title, start, end, resourceId, tone) {
    return {id: id, title: title, start: start, end: end, resourceId: resourceId, tone: tone};
  }

  var ROOMS = {camila: 'Room 1', andre: 'Room 2', marina: 'Physiotherapy room'};
  var DOCTOR_ROOMS = {camila: 'Dr. Camila, room 1', andre: 'Dr. André, room 2'};

  function rooms(events, names) {
    return events.map(function (event) {
      return Object.assign({location: names[event.resourceId]}, event);
    });
  }

  var CAMILA = {id: 'camila', name: 'Dr. Camila Rocha'};
  var ANDRE = {id: 'andre', name: 'Dr. André Souza'};
  var PROS = [CAMILA, ANDRE];
  var DAY_PROS = [
    {id: 'camila', name: 'Dr. Camila Rocha', sub: 'Dermatology'},
    {id: 'andre', name: 'Dr. André Souza', sub: 'General practice'},
    {id: 'marina', name: 'Marina Alves', sub: 'Physiotherapy'}
  ];
  var DAY = rooms([
    appt('d1', 'Luiza Martins', '2026-12-16T09:00', '2026-12-16T09:45', 'camila'),
    appt('d2', 'Paulo Mendes', '2026-12-16T10:15', '2026-12-16T11:00', 'camila'),
    appt('d3', 'Helena Barros', '2026-12-16T11:30', '2026-12-16T12:30', 'camila', 'danger'),
    appt('d4', 'Fernanda Costa', '2026-12-16T09:30', '2026-12-16T10:30', 'andre', 'warning'),
    appt('d5', 'Renato Dias', '2026-12-16T10:00', '2026-12-16T10:30', 'andre'),
    appt('d6', 'Carlos Eduardo', '2026-12-16T11:00', '2026-12-16T12:00', 'andre'),
    appt('d7', 'Patrícia Nunes', '2026-12-16T09:00', '2026-12-16T10:00', 'marina'),
    appt('d8', 'Marcelo Tavares', '2026-12-16T13:00', '2026-12-16T14:30', 'marina')
  ], ROOMS);
  var DAY_TWO = DAY.filter(function (event) { return event.resourceId !== 'marina'; });
  var DAY_PLAIN = [
    appt('p1', 'Luiza Martins', '2026-12-16T09:00', '2026-12-16T09:45'),
    appt('p2', 'Paulo Mendes', '2026-12-16T10:15', '2026-12-16T11:00'),
    appt('p3', 'Helena Barros', '2026-12-16T11:30', '2026-12-16T12:30', undefined, 'danger')
  ];
  var TRAINING = {id: 'tr', title: 'Team training', start: '2026-12-16', end: '2026-12-16', allDay: true};
  var DAY_ALL = DAY_TWO.concat(TRAINING);
  var WEEK = rooms([
    appt('e1', 'Paulo Mendes', '2026-12-14T09:00', '2026-12-14T09:30', 'camila'),
    appt('e2', 'Ana Beatriz Lima', '2026-12-14T10:00', '2026-12-14T11:00', 'camila'),
    appt('e3', 'João Pereira', '2026-12-15T09:00', '2026-12-15T10:00', 'andre'),
    appt('e4', 'Fernanda Costa', '2026-12-15T09:30', '2026-12-15T10:30', 'camila', 'warning'),
    appt('e5', 'Renato Dias', '2026-12-15T09:45', '2026-12-15T10:15', 'andre'),
    appt('e6', 'Luiza Martins', '2026-12-16T08:30', '2026-12-16T09:00', 'camila'),
    appt('e7', 'Carlos Eduardo', '2026-12-16T11:00', '2026-12-16T12:00', 'andre'),
    appt('e8', 'Helena Barros', '2026-12-16T11:30', '2026-12-16T12:30', 'camila', 'danger'),
    appt('e9', 'Sofia Ramos', '2026-12-16T14:00', '2026-12-16T15:30', 'andre', 'warning'),
    appt('e10', 'Gabriel Nunes', '2026-12-17T09:00', '2026-12-17T09:30', 'andre'),
    appt('e11', 'Patrícia Moura', '2026-12-17T15:00', '2026-12-17T16:00', 'camila'),
    appt('e12', 'Marcos Vieira', '2026-12-18T10:00', '2026-12-18T11:30', 'camila'),
    {id: 'e13', title: 'Team training', start: '2026-12-18', end: '2026-12-18', allDay: true},
    appt('e14', 'Beatriz Campos', '2026-12-19T09:00', '2026-12-19T10:00', 'andre')
  ], DOCTOR_ROOMS);
  var MONTH = [
    appt('m1', 'Paulo Mendes', '2026-12-02T09:00', '2026-12-02T09:30'),
    appt('m2', 'Ana Beatriz Lima', '2026-12-02T14:00', '2026-12-02T15:00', undefined, 'warning'),
    appt('m3', 'João Pereira', '2026-12-09T10:00', '2026-12-09T11:00'),
    appt('m4', 'Fernanda Costa', '2026-12-15T09:30', '2026-12-15T10:30', undefined, 'warning'),
    appt('m5', 'Renato Dias', '2026-12-15T11:00', '2026-12-15T11:30'),
    appt('m6', 'Luiza Martins', '2026-12-16T08:30', '2026-12-16T09:00'),
    appt('m7', 'Carlos Eduardo', '2026-12-16T09:30', '2026-12-16T10:30'),
    appt('m8', 'Helena Barros', '2026-12-16T11:30', '2026-12-16T12:30', undefined, 'danger'),
    appt('m9', 'Sofia Ramos', '2026-12-16T14:00', '2026-12-16T15:30', undefined, 'warning'),
    appt('m10', 'Gabriel Nunes', '2026-12-16T16:00', '2026-12-16T16:30'),
    appt('m11', 'Marcos Vieira', '2026-12-18T10:00', '2026-12-18T11:30'),
    {id: 'm12', title: 'Team training', start: '2026-12-18', end: '2026-12-18', allDay: true},
    appt('m13', 'Patrícia Moura', '2026-12-22T15:00', '2026-12-22T16:00'),
    {id: 'm14', title: 'Year-end on-call', start: '2026-12-24', end: '2026-12-26', allDay: true},
    appt('m15', 'Beatriz Campos', '2026-12-29T09:00', '2026-12-29T10:00')
  ];
  var AGENDA = rooms([
    appt('a1', 'Luiza Martins', '2026-12-16T08:30', '2026-12-16T09:00', 'camila'),
    appt('a2', 'Carlos Eduardo', '2026-12-16T11:00', '2026-12-16T12:00', 'andre'),
    appt('a3', 'Helena Barros', '2026-12-16T11:30', '2026-12-16T12:30', 'camila', 'danger'),
    appt('a4', 'Sofia Ramos', '2026-12-16T14:00', '2026-12-16T15:30', 'andre', 'warning'),
    appt('a5', 'Gabriel Nunes', '2026-12-17T09:00', '2026-12-17T09:30', 'andre'),
    appt('a6', 'Patrícia Moura', '2026-12-17T15:00', '2026-12-17T16:00', 'camila'),
    {id: 'a7', title: 'Team training', start: '2026-12-18', end: '2026-12-18', allDay: true},
    appt('a8', 'Marcos Vieira', '2026-12-18T10:00', '2026-12-18T11:30', 'camila'),
    appt('a9', 'Beatriz Campos', '2026-12-19T09:00', '2026-12-19T10:00', 'andre')
  ], ROOMS);
  var AGENDA_PROS = PROS.concat([{id: 'marina', name: 'Marina Alves'}]);

  // A bordered box for a schedule that fills its parent. A grid gets the height as its own maximum.
  function pane(caption, width, height, child) {
    return block(caption, frame(width, height, child));
  }

  function gridProps(props, height) {
    return Object.assign({date: DATE, now: NOW, height: height - 2}, props);
  }

  function dayView(caption, props, height) {
    return pane(caption, 600, height || 320, h(G.DayView, gridProps(props, height || 320)));
  }

  function weekView(caption, props, height) {
    return pane(caption, 840, height || 320, h(G.WeekView, gridProps(Object.assign({weekStart: 1, startHour: 8, endHour: 17, events: WEEK}, props), height || 320)));
  }

  function monthView(caption, props) {
    return pane(caption, 600, 540, h(G.MonthView, Object.assign({date: DATE, now: NOW, events: MONTH}, props)));
  }

  function agendaView(caption, props) {
    return block(caption, h('div', {style: {width: 600}}, h(G.Agenda, Object.assign({date: DATE, events: AGENDA}, props))));
  }

  // The toolbar and the view it switches to, like the ScheduleToolbar preview.
  function Switcher() {
    var vs = React.useState('week'), view = vs[0], setView = vs[1];
    var ds = React.useState(DATE), date = ds[0], setDate = ds[1];
    var shared = {events: WEEK, date: date, now: NOW, height: 408};
    var body = view === 'day' ? h(G.DayView, Object.assign({resources: PROS, startHour: 8, endHour: 19}, shared))
      : view === 'month' ? h(G.MonthView, {events: WEEK, date: date, now: NOW, weekStart: 0})
      : view === 'agenda' ? h(G.Agenda, {events: WEEK, resources: PROS, date: date, days: 14, now: NOW})
      : h(G.WeekView, Object.assign({weekStart: 1, startHour: 8, endHour: 19, workStart: 9, workEnd: 17, workDays: [1, 2, 3, 4, 5, 6]}, shared));

    return frame(820, 500, h('div', {className: 'gx-stack', style: {gap: 'var(--gds-space-3)'}},
      h(G.ScheduleToolbar, {view: view, date: date, weekStart: 1, agendaDays: 14, now: NOW, onViewChange: setView, onDateChange: setDate}),
      body));
  }

  function toolbar(caption, props) {
    return block(caption, h(G.ScheduleToolbar, Object.assign({date: DATE, now: NOW}, props)));
  }

  gallery.add('ScheduleToolbar', [
    tab('Views', function () {
      return h(Switcher);
    }),
    tab('Options', function () {
      return stack(
        toolbar('All four views', {view: 'week', weekStart: 1}),
        toolbar('Day and week only', {view: 'day', views: ['day', 'week']}),
        toolbar('Month view, week starts on Sunday', {view: 'month', weekStart: 0}),
        toolbar('Week view, week starts on Monday', {view: 'week', weekStart: 1}),
        toolbar('Agenda of 7 days', {view: 'agenda', agendaDays: 7}));
    })
  ]);

  gallery.add('DayView', [
    tab('Resources', function () {
      return row(
        dayView('No resources', {events: DAY_PLAIN, startHour: 9, endHour: 13}),
        dayView('Two resources', {events: DAY_TWO, resources: PROS, startHour: 9, endHour: 13}),
        dayView('Three resources with a sub label', {events: DAY, resources: DAY_PROS, startHour: 9, endHour: 13}));
    }),
    tab('Slots', function () {
      var props = {events: DAY_TWO, resources: PROS, startHour: 9, endHour: 13};

      return row(
        dayView('15 minutes', Object.assign({slot: 15}, props)),
        dayView('30 minutes', Object.assign({slot: 30}, props)),
        dayView('60 minutes', Object.assign({slot: 60}, props)));
    }),
    tab('Options', function () {
      var props = {events: DAY_ALL, resources: PROS, startHour: 8, endHour: 14};

      return row(
        dayView('Work hours 10 to 13', Object.assign({workStart: 10, workEnd: 13}, props)),
        dayView('All-day row', Object.assign({allDayRow: true}, props)),
        dayView('Read only', Object.assign({readOnly: true}, props)));
    })
  ]);

  gallery.add('WeekView', [
    tab('Slots', function () {
      return row(
        weekView('15 minutes', {slot: 15}),
        weekView('30 minutes', {slot: 30}),
        weekView('60 minutes', {slot: 60}));
    }),
    tab('Days', function () {
      return row(
        weekView('Week starts on Sunday', {weekStart: 0, workDays: [1, 2, 3, 4, 5]}),
        weekView('Week starts on Monday', {weekStart: 1, workDays: [1, 2, 3, 4, 5]}),
        weekView('Six work days', {weekStart: 1, workDays: [1, 2, 3, 4, 5, 6]}));
    }),
    tab('Options', function () {
      return row(
        weekView('Work hours 10 to 14', {workStart: 10, workEnd: 14, workDays: [1, 2, 3, 4, 5]}),
        weekView('All-day row', {allDayRow: true, workDays: [1, 2, 3, 4, 5]}),
        weekView('Read only', {readOnly: true, workDays: [1, 2, 3, 4, 5]}));
    })
  ]);

  gallery.add('MonthView', [
    tab('Week start', function () {
      return row(
        monthView('Week starts on Sunday', {weekStart: 0}),
        monthView('Week starts on Monday', {weekStart: 1}));
    }),
    tab('Events', function () {
      return row(
        monthView('No events', {events: []}),
        monthView('1 event a day', {maxEvents: 1}),
        monthView('4 events a day', {maxEvents: 4}));
    })
  ]);

  gallery.add('Agenda', [
    tab('Resources', function () {
      return row(
        agendaView('Without resources', {pageSize: 6}),
        agendaView('With resources', {resources: AGENDA_PROS, pageSize: 6}));
    }),
    tab('Range', function () {
      return row(
        agendaView('The next 2 days', {resources: AGENDA_PROS, days: 2}),
        agendaView('Everything, 4 a page', {resources: AGENDA_PROS, pageSize: 4}));
    })
  ]);

  // Log lines at 09:41:02, two seconds apart.
  var T0 = new Date(2026, 2, 14, 9, 41, 2).getTime();
  var LOG = [
    ['info', 'Server listening on http://0.0.0.0:8080 (pid 4120)'],
    ['neutral', 'GET /api/orders?page=1 200 38ms'],
    ['success', 'Connected to postgres at db.internal:5432 (pool size 10)'],
    ['warning', 'POST /api/webhooks/payments 429 Too Many Requests, retry 1 of 3 in 2s'],
    ['danger', 'connect ECONNREFUSED 10.0.4.17:6379 while opening the cache connection'],
    ['neutral', 'GET /api/orders?page=2 200 44ms']
  ];

  function logEntries(withTime, level) {
    return LOG.map(function (line, index) {
      return {id: index, time: withTime ? T0 + index * 2000 : undefined, tone: line[0], text: line[1], level: level ? level[line[0]] : undefined};
    });
  }

  function logView(caption, props, entries) {
    return block(caption, h('div', {style: {width: 520}}, h(G.LogView, Object.assign({label: caption, height: 300, entries: entries || logEntries(true)}, props))));
  }

  gallery.add('LogView', [
    tab('Tones', function () {
      return row(
        logView('Neutral, info, success, warning and danger', {}),
        logView('With the level filter', {showFilter: true}));
    }),
    tab('Options', function () {
      return row(
        logView('Without a time', {}, logEntries(false)),
        logView('Custom level labels', {}, logEntries(true, {neutral: 'debug', info: 'note', success: 'done', warning: 'warn', danger: 'fatal'})),
        logView('Not following the newest line', {follow: false}));
    })
  ]);

  var GROWTH = [18, 21, 19, 24, 26, 25, 29, 31, 28, 34, 37, 41];
  var SERIES = {
    Growth: GROWTH,
    Decline: GROWTH.slice().reverse(),
    Flat: [20, 20, 21, 20, 20, 21, 20, 20, 21, 20],
    Volatile: [12, 30, 8, 26, 14, 32, 10, 28, 16, 30]
  };

  function spark(data, props) {
    return h('div', {style: {width: 160}}, h(G.Sparkline, Object.assign({data: data, label: 'Series'}, props)));
  }

  gallery.add('Sparkline', [
    tab('Series', function () {
      return matrix(['line', 'with the last value'], Object.keys(SERIES), function (name, col) {
        return spark(SERIES[name], {showLast: col === 'with the last value'});
      });
    }),
    tab('Heights', function () {
      return matrix(['24', '32', '48'], ['line', 'with the last value'], function (kind, height) {
        return spark(GROWTH, {height: Number(height), showLast: kind === 'with the last value'});
      });
    })
  ]);

  var TRENDS = {up: '+12.4%', down: '-3.1%', flat: '0.0%'};

  function stat(props) {
    return h('div', {style: {width: 200}}, h(G.Stat, Object.assign({label: 'Revenue', value: 'R$ 248,310', caption: 'vs. last 30 days'}, props)));
  }

  gallery.add('Stat', [
    tab('Trends', function () {
      return matrix(['up', 'down', 'flat'], ['good: up', 'good: down'], function (good, trend) {
        return stat({trend: trend, delta: TRENDS[trend], good: good === 'good: up' ? 'up' : 'down'});
      });
    }),
    tab('Tones', function () {
      return matrix(['delta', 'sparkline'], ['neutral', 'info', 'success', 'warning', 'danger'], function (tone, col) {
        return stat({
          tone: tone,
          trend: 'up',
          delta: '+12.4%',
          sparkline: col === 'sparkline' ? h(G.Sparkline, {data: GROWTH, label: 'Revenue'}) : undefined
        });
      });
    })
  ]);

  var ORDER = [
    {id: 1, title: 'Order on its way', description: 'Left the distribution center in Campinas.', time: '14 Nov, 08:42', icon: 'local_shipping', status: 'current'},
    {id: 2, title: 'Payment confirmed', description: 'Pix of R$ 1,280.00 received from Marina Souza.', time: '13 Nov, 16:05', icon: 'check', status: 'success'},
    {id: 3, title: 'Card charge attempt', description: 'Card ending 4821 declined by the issuer.', time: '13 Nov, 15:58', icon: 'close', status: 'danger'},
    {id: 4, title: 'Delivery address changed', description: 'Rua das Acácias, 120, Campinas, SP.', time: '13 Nov, 15:40', icon: 'edit'},
    {id: 5, title: 'Order created', time: '13 Nov, 15:32', icon: 'add'}
  ];

  function timeline(props) {
    return h('div', {style: {width: 320}}, h(G.Timeline, Object.assign({label: 'History'}, props)));
  }

  gallery.add('Timeline', [
    tab('Status', function () {
      return matrix(['regular', 'compact'], ['default', 'current', 'success', 'warning', 'danger'], function (status, layout) {
        return timeline({
          compact: layout === 'compact',
          items: [{id: 1, title: 'Payment confirmed', description: 'Pix of R$ 1,280.00 received.', time: '13 Nov, 16:05', icon: 'check', status: status === 'default' ? undefined : status}]
        });
      });
    }),
    tab('Items', function () {
      return matrix(['regular', 'compact'], ['all items', 'first 3'], function (rows, layout) {
        return timeline({compact: layout === 'compact', items: ORDER, maxItems: rows === 'first 3' ? 3 : undefined});
      });
    })
  ]);

  var FILES = [
    {id: 'app', label: 'app', children: [
      {id: 'app/routes', label: 'routes', children: [
        {id: 'app/routes/invoices.tsx', label: 'invoices.tsx', icon: 'code'},
        {id: 'app/routes/customers.tsx', label: 'customers.tsx', icon: 'code'}]},
      {id: 'app/root.tsx', label: 'root.tsx', icon: 'code'}]},
    {id: 'docs', label: 'docs', children: [
      {id: 'docs/api.md', label: 'api.md'},
      {id: 'docs/deploy.md', label: 'deploy.md', disabled: true}]},
    {id: 'package.json', label: 'package.json'}
  ];
  var PLAIN = [
    {id: 'app', label: 'app', children: [
      {id: 'app/routes.ts', label: 'routes.ts'},
      {id: 'app/root.tsx', label: 'root.tsx'}]},
    {id: 'docs', label: 'docs', children: [{id: 'docs/api.md', label: 'api.md'}]},
    {id: 'package.json', label: 'package.json'}
  ];

  function tree(caption, props) {
    return block(caption, h('div', {style: {width: 240, border: '1px solid var(--gds-line)'}}, h(G.Tree, Object.assign({label: caption, items: FILES}, props))));
  }

  gallery.add('Tree', [
    tab('States', function () {
      return row(
        tree('Collapsed', {}),
        tree('Expanded', {defaultExpanded: ['app', 'app/routes', 'docs']}),
        tree('Selected', {defaultExpanded: ['app', 'app/routes'], defaultSelected: 'app/routes/invoices.tsx'}),
        tree('A disabled node', {defaultExpanded: ['docs']}));
    }),
    tab('Icons', function () {
      return row(
        tree('Default icons', {items: PLAIN, defaultExpanded: ['app', 'docs']}),
        tree('Folder and file icons', {items: PLAIN, defaultExpanded: ['app', 'docs'], folderIcon: 'inventory_2', openIcon: 'inventory_2', fileIcon: 'description'}),
        tree('An icon on each file', {defaultExpanded: ['app', 'app/routes', 'docs']}));
    })
  ]);

  var STEPS = [
    {id: 'backlog', label: 'Backlog'},
    {id: 'progress', label: 'In progress'},
    {id: 'review', label: 'In review'},
    {id: 'done', label: 'Done'}
  ];

  function sortable(caption, width, props) {
    return block(caption, h('div', {style: {width: width}}, h(G.Sortable, Object.assign({
      label: caption,
      defaultItems: STEPS,
      itemLabel: function (item) { return item.label; },
      renderItem: function (item) { return item.label; }
    }, props))));
  }

  gallery.add('Sortable', [
    tab('Layouts', function () {
      return row(
        sortable('Vertical', 260, {layout: 'vertical'}),
        sortable('Horizontal', 560, {layout: 'horizontal'}),
        sortable('Grid', 340, {layout: 'grid', minWidth: 150}));
    }),
    tab('States', function () {
      return row(
        sortable('Default', 260, {}),
        sortable('Drag handle', 260, {handle: true}),
        sortable('Locked: Done', 260, {handle: true, locked: function (item) { return item.id === 'done'; }}),
        sortable('Disabled', 260, {disabled: true}));
    })
  ]);

  var CLIENTS = ['Acme Inc', 'North Studio', 'Green House', 'Pixel & Co', 'Aurora Cafe', 'Sun Books', 'Blue Workshop', 'Lima Market'];
  var STATUS = [['Paid', 'success'], ['Due in 3 days', 'warning'], ['Overdue', 'danger'], ['Draft', 'neutral']];
  var AMOUNTS = [1240, 860, 2315.5, 410, 3890, 975.9, 1520, 640];
  var INVOICES = CLIENTS.map(function (client, index) {
    var status = STATUS[index % 4];

    return {
      id: String(42 + index).padStart(4, '0'),
      client: client,
      status: status[0],
      tone: status[1],
      amount: AMOUNTS[index],
      total: 'R$ ' + AMOUNTS[index].toLocaleString('en-US', {minimumFractionDigits: 2})
    };
  });
  var COLUMNS = [
    {key: 'id', label: 'Invoice', width: 100},
    {key: 'client', label: 'Client', sortable: true},
    {key: 'status', label: 'Status', width: 150, render: function (r) { return h(G.Badge, {tone: r.tone, dot: true}, r.status); }},
    {key: 'total', label: 'Total', align: 'right', numeric: true, sortable: true, sortValue: function (r) { return r.amount; }}
  ];

  function table(caption, props, children) {
    return block(caption, h('div', {style: {width: 600}}, h(G.Table, Object.assign({caption: caption, columns: COLUMNS, rows: INVOICES.slice(0, 4)}, props), children)));
  }

  gallery.add('Table', [
    tab('Columns', function () {
      return row(
        table('Left and right aligned', {}),
        table('Sorted by client, ascending', {defaultSort: {key: 'client', dir: 'asc'}}),
        table('Sorted by total, descending', {defaultSort: {key: 'total', dir: 'desc'}}));
    }),
    tab('States', function () {
      var toolbar = h(G.TableToolbar, {
        searchPlaceholder: 'Search clients',
        filters: [{value: 'Paid', label: 'Paid'}, {value: 'Overdue', label: 'Overdue'}, {value: 'Draft', label: 'Draft'}],
        bulkActions: h(G.Button, {icon: 'download'}, 'Export')
      });

      return row(
        table('Selectable, two rows selected', {selectable: true, defaultSelected: ['0043', '0044']}),
        table('Toolbar with search, filters and bulk actions', {selectable: true, defaultSelected: ['0043', '0044'], toolbar: toolbar}),
        table('Empty', {rows: []}, h(G.Table.Empty, null, 'No invoice matches the filters')),
        table('Sticky header, 8 rows in 160 px', {rows: INVOICES, stickyHeader: true, maxHeight: 160}));
    })
  ]);
})();
