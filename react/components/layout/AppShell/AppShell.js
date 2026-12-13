// @exports AppShell
function AppShell(p) {
  var t = useT();
  var os = useState(false), open = os[0], setOpen = os[1];
  var nav = { sections: p.sections || [], header: p.header, footer: p.footer, label: p.label };
  return h('div', { className: cx('gds-shell', p.className), style: p.height ? { height: p.height } : undefined },
    h('div', { className: 'gds-shell-side' }, h(Sidebar, nav)),
    h(Sheet, {
      open: open, onOpenChange: setOpen, side: 'left', title: p.menuTitle || t('appShell.menu'),
      children: h('div', { className: 'gds-shell-nav' }, h(Sidebar, nav))
    }),
    h('div', { className: 'gds-shell-main' },
      h('div', { className: 'gds-shell-bar' },
        h(IconButton, { icon: 'menu', variant: 'ghost', className: 'gds-shell-menu', 'aria-label': t('appShell.openMenu'), 'aria-haspopup': 'dialog', onClick: function () { setOpen(true); } }),
        p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'gds-shell-crumbs' }),
        h('div', { className: 'gds-shell-search' }, p.search),
        p.actions && h('div', { className: 'gds-shell-actions' }, p.actions)),
      h('main', { className: 'gds-shell-content gds-scroll' }, p.children)));
}
