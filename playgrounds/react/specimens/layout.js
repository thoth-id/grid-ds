(function () {
  var G = window.Grid, h = React.createElement;
  var PLANS = [['Free', 'R$ 0'], ['Pro', 'R$ 29'], ['Team', 'R$ 79'], ['Business', 'R$ 199']];

  function fluid(width, child) {
    return h('div', {style: {width: width, maxWidth: '100%'}}, child);
  }

  function accordionItems(disabled) {
    return [
      {value: 'billing', title: 'When am I charged?', content: 'On the first day of each month, for the previous month.'},
      {value: 'cancel', title: 'Can I cancel any time?', content: 'Yes. Your plan stays active until the end of the paid period.'},
      {value: 'invoice', title: 'Where are my invoices?', content: 'Under Settings, Billing. Each one has a PDF.', disabled: disabled}
    ];
  }

  function metric(title, value) {
    return h(G.Card, {key: title},
      h(G.Card.Header, null, h(G.Card.Title, null, title)),
      h(G.Card.Content, null, h('div', {style: {font: '600 24px/30px var(--gds-font-sans)'}}, value)));
  }

  function headerBox(props, title, description, actions) {
    return fluid(560, h('div', {style: {border: '1px solid var(--gds-line)', borderBottom: 0}}, h(G.PageHeader, props,
      h(G.PageHeader.Title, null, title),
      description && h(G.PageHeader.Description, null, description),
      actions && h(G.PageHeader.Actions, null, actions))));
  }

  function proseSample(size) {
    return h('div', {style: {width: 560, maxWidth: '100%', paddingBottom: 8}}, h(G.Prose, {size: size},
      h('h3', null, 'Rollback'),
      h('p', null, 'To undo the change, run ', h('code', null, 'acme rollback --last'), ' and read the ', h('a', {href: '#'}, 'runbook'), '.'),
      h('ul', null, h('li', null, 'Takes about a minute'), h('li', null, 'Safe to repeat'))));
  }

  function panel(text) {
    return h('div', {style: {padding: 12}, className: 'gds-text gds-muted'}, text);
  }

  function shell(aside) {
    function item(label, icon, active) {
      return {label: label, icon: icon, active: active};
    }
    return h('div', {style: {width: 900, maxWidth: '100%', border: '1px solid var(--gds-line)'}},
      h(G.AppShell, {
        height: 280,
        asideBreakpoint: 700,
        sections: [{items: [item('Dashboard', 'home', true), item('Orders', 'inbox'), item('Customers', 'user')]}],
        breadcrumb: [{label: 'Acme', href: '#'}, {label: 'Dashboard'}]
      },
        h(G.AppShell.Header, null, h('strong', null, 'Acme')),
        h(G.AppShell.Actions, null, h(G.Button, {variant: 'primary', icon: 'plus'}, 'New order')),
        h(G.AppShell.Content, null, h('div', {className: 'gds-shell-page'},
          h('h1', {className: 'gds-h1'}, 'Dashboard'),
          h('p', {className: 'gds-text gds-muted', style: {marginTop: 4}}, 'Content scrolls here while the sidebar and top bar stay put.'))),
        aside && h(G.AppShell.Aside, {label: 'Activity'}, h('div', {className: 'gds-shell-page gds-shell-stack'},
          h('h2', {className: 'gds-h3'}, 'Activity'),
          h(G.Card, null, h(G.Card.Content, null, h('span', {className: 'gds-text'}, '12 orders waiting for approval')))))));
  }

  gallery.add('Accordion', [
    tab('Types', function () {
      return matrix(['preview'], ['single', 'multiple', 'disabled'], function (type) {
        if (type === 'single') return fluid(420, h(G.Accordion, {defaultValue: 'billing', items: accordionItems(false)}));
        if (type === 'multiple') return fluid(420, h(G.Accordion, {type: 'multiple', defaultValue: ['billing', 'cancel'], items: accordionItems(false)}));
        return fluid(420, h(G.Accordion, {items: accordionItems(true)}));
      });
    })
  ]);

  gallery.add('AppShell', [
    tab('Layouts', function () {
      return matrix(['preview'], ['desktop', 'with aside'], function (layout) {
        return shell(layout === 'with aside');
      });
    })
  ]);

  gallery.add('Card', [
    tab('Layouts', function () {
      return matrix(['preview'], ['title', 'description', 'actions', 'footer'], function (layout) {
        return fluid(320, h(G.Card, null,
          h(G.Card.Header, null,
            h(G.Card.Title, null, 'Monthly usage'),
            layout !== 'title' && h(G.Card.Description, null, '1 to 31 December'),
            layout === 'actions' && h(G.Card.Actions, null, h(G.Badge, {tone: 'warning'}, '82% used'))),
          h(G.Card.Content, null, h('span', {className: 'gds-text'}, '8.2 GB of 10 GB')),
          layout === 'footer' && h(G.Card.Footer, null,
            h(G.Button, {size: 'sm', variant: 'ghost'}, 'Details'),
            h(G.Button, {size: 'sm', variant: 'primary'}, 'Upgrade'))));
      });
    })
  ]);

  gallery.add('CardGrid', [
    tab('Widths', function () {
      return matrix(['preview'], [130, 190, 280], function (minWidth) {
        return fluid(600, h(G.CardGrid, {minWidth: minWidth},
          metric('Revenue', 'R$ 48.2k'), metric('Customers', '1,284'), metric('Churn', '2.1%'), metric('Open tickets', '37')));
      });
    })
  ]);

  gallery.add('Carousel', [
    tab('Widths', function () {
      return matrix(['preview'], ['40%', '70%', '100%'], function (slideWidth) {
        return fluid(600, h(G.Carousel, {label: 'Plans', slideWidth: slideWidth},
          PLANS.map(function (plan) {
            return h('div', {key: plan[0], style: {padding: 24, height: 120}},
              h('div', {className: 'gds-h3'}, plan[0]),
              h('p', {className: 'gds-text gds-muted'}, plan[1] + ' per month'));
          })));
      });
    })
  ]);

  gallery.add('PageHeader', [
    tab('Layouts', function () {
      return matrix(['preview'], ['title', 'description', 'actions', 'breadcrumb', 'tabs'], function (layout) {
        var exportButton = h(G.Button, {key: 'export', icon: 'download'}, 'Export');
        if (layout === 'title') return headerBox(null, 'Customers');
        if (layout === 'description') return headerBox(null, 'Customers', '1.248 customers across 3 workspaces.');
        if (layout === 'actions') return headerBox(null, 'Customers', '1.248 customers across 3 workspaces.', exportButton);
        if (layout === 'breadcrumb') {
          return headerBox({breadcrumb: [{label: 'Settings', href: '#'}, {label: 'Workspace'}]}, 'Workspace', 'Name, members and billing for Acme Ltda.');
        }
        return headerBox({
          tabs: {label: 'Workspace sections', items: [{value: 'general', label: 'General'}, {value: 'members', label: 'Members', count: 8}, {value: 'billing', label: 'Billing'}]}
        }, 'Workspace', 'Name, members and billing for Acme Ltda.');
      });
    })
  ]);

  gallery.add('Prose', [
    tab('Sizes', function () {
      return matrix(['preview'], ['sm', 'md', 'lg'], function (size) {
        return proseSample(size);
      });
    })
  ]);

  gallery.add('Resizable', [
    tab('Layouts', function () {
      return matrix(['preview'], ['horizontal', 'vertical', 'three panels'], function (layout) {
        var vertical = layout === 'vertical';
        var panels = layout === 'three panels' ? [25, 50, 25] : [50, 50];
        return h('div', {style: {width: 480, height: 160, maxWidth: '100%'}},
          h(G.Resizable, {direction: vertical ? 'vertical' : 'horizontal'}, panels.map(function (size, index) {
            return h(G.ResizablePanel, {key: index, defaultSize: size, minSize: 15, label: 'panel ' + (index + 1)},
              panel('Panel ' + (index + 1) + ', ' + size + '%'));
          })));
      });
    })
  ]);

  gallery.add('Separator', [
    tab('Orientations', function () {
      return matrix(['preview'], ['horizontal', 'vertical'], function (orientation) {
        if (orientation === 'horizontal') {
          return fluid(320, h('div', {className: 'gx-stack', style: {gap: 16}},
            h('span', {className: 'gds-text'}, 'Account'), h(G.Separator, null), h('span', {className: 'gds-text'}, 'Billing')));
        }
        return h('div', {className: 'gx-row', style: {height: 28}},
          h('span', {className: 'gds-text'}, 'Docs'), h(G.Separator, {orientation: 'vertical'}),
          h('span', {className: 'gds-text'}, 'Support'), h(G.Separator, {orientation: 'vertical'}),
          h('span', {className: 'gds-text'}, 'Pricing'));
      });
    })
  ]);

  gallery.add('Typography', [
    tab('Styles', function () {
      return matrix(['sample'], ['h1', 'h2', 'h3', 'body', 'muted', 'caption', 'numeric'], function (style) {
        if (style === 'h1') return h('h1', {className: 'gds-h1'}, 'Projects');
        if (style === 'h2') return h('h2', {className: 'gds-h2'}, 'Billing');
        if (style === 'h3') return h('h3', {className: 'gds-h3'}, 'Monthly usage');
        if (style === 'body') return h('p', {className: 'gds-text'}, 'Invoices are sent on the first day of each month.');
        if (style === 'muted') return h('p', {className: 'gds-text gds-muted'}, 'Invoices are sent on the first day of each month.');
        if (style === 'caption') return h('p', {style: {margin: 0, font: '400 12px/16px var(--gds-font-sans)'}}, 'Updated 5 min ago');
        return h('p', {style: {margin: 0, font: '400 13px/20px var(--gds-font-mono)', whiteSpace: 'pre'}}, '14:30  R$ 1.240,00');
      });
    }),
    tab('Inline', function () {
      return matrix(['sample'], ['link', 'code', 'kbd', 'pre', 'quote'], function (kind) {
        if (kind === 'link') return h('a', {className: 'gds-link', href: '#'}, 'first day');
        if (kind === 'code') return h('code', {className: 'gds-code'}, 'BILLING_KEY');
        if (kind === 'kbd') return h('span', {className: 'gx-row', style: {gap: 4}}, h('kbd', {className: 'gds-kbd'}, '⌘'), h('kbd', {className: 'gds-kbd'}, 'K'));
        if (kind === 'pre') return h('pre', {className: 'gds-pre'}, 'pnpm add @acme/grid');
        return h('blockquote', {className: 'gds-quote'}, 'Make it work, make it right, make it fast.');
      });
    })
  ]);
})();
