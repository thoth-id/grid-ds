(function () {
  var G = window.Grid, h = React.createElement;
  var ALIGNS = ['start', 'end'];

  function dialog(props, label) {
    return h(G.Dialog, {dismissible: props.dismissible, width: props.width, label: 'Delete project?'},
      h(G.Dialog.Trigger, null, h(G.Button, null, label)),
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Delete project?')),
      h(G.Dialog.Content, null, h(G.Dialog.Description, null, 'This removes Q4 report and its 12 files. You cannot undo this.')),
      h(G.Dialog.Footer, null, function (close) { return h(React.Fragment, null, h(G.Button, {onClick: close}, 'Cancel'), h(G.Button, {variant: 'primary', tone: 'danger', onClick: close}, 'Delete project')); }));
  }

  function side(edge, showClose) {
    return h(G.Dialog, {side: edge, showClose: showClose, label: 'Filters'},
      h(G.Dialog.Trigger, null, h(G.Button, null, 'Open')),
      h(G.Dialog.Header, null, h(G.Dialog.Title, null, 'Filters')),
      h(G.Dialog.Content, null, h(G.InputCheckbox, {label: 'Paid', defaultValue: true})),
      h(G.Dialog.Footer, null, function (close) { return h(G.Button, {variant: 'primary', onClick: close}, 'Apply'); }));
  }

  gallery.add('Anchor', [
    tab('Sides', function () {
      return matrix(['start', 'center', 'end'], ['bottom', 'top', 'left', 'right'], function (edge, align) {
        return h(G.Anchor, {side: edge, align: align},
          h(G.Anchor.Trigger, null, h(G.Button, null, 'Open')),
          h(G.Anchor.Content, {label: 'Details', style: {width: 160, padding: 'var(--gds-space-3)', border: '1px solid var(--gds-line-strong)', background: 'var(--gds-bg)'}},
            'Anchored panel'));
      });
    })
  ]);

  gallery.add('Dialog', [
    tab('Sizes', function () {
      return matrix([360, 480, 640], ['dismissible', 'not dismissible'], function (kind, width) {
        return dialog({dismissible: kind === 'dismissible', width: width}, 'Open');
      });
    }),
    tab('Sides', function () {
      return matrix(['left', 'right', 'bottom'], ['default', 'no close'], function (kind, edge) {
        return side(edge, kind === 'default');
      });
    })
  ]);

  gallery.add('HoverCard', [
    tab('Align', function () {
      return matrix(ALIGNS, ['auto width', 'width 280'], function (size, align) {
        return h(G.HoverCard, {align: align, width: size === 'width 280' ? 280 : undefined},
          h(G.HoverCard.Trigger, null, h(G.Button, {variant: 'ghost'}, 'Order PED-4821')),
          h(G.HoverCard.Content, null,
            h('p', {className: 'gds-text'}, h('strong', null, 'R$ 1.280,00')),
            h('p', {className: 'gds-text gds-muted'}, 'Paid on November 14 by Marina Souza. Delivery expected on November 21.')));
      });
    })
  ]);

  gallery.add('Popover', [
    tab('Align', function () {
      return matrix(ALIGNS, ['auto width', 'width 280'], function (size, align) {
        return h(G.Popover, {align: align, width: size === 'width 280' ? 280 : undefined, label: 'Share'},
          h(G.Popover.Trigger, null, h(G.Button, null, 'Share')),
          h(G.Popover.Content, null, 'Anyone with the link can view.'));
      });
    })
  ]);

  gallery.add('Tooltip', [
    tab('Sides', function () {
      return matrix(['top', 'bottom'], ['button', 'icon button'], function (kind, side) {
        return h(G.Tooltip, {content: 'Add a member', side: side}, kind === 'button'
          ? h(G.Button, null, 'Hover me')
          : h(G.IconButton, {icon: 'plus', 'aria-label': 'Add a member'}));
      });
    })
  ]);
})();
