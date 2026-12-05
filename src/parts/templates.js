// @exports AppShell, PageHeader
// @previews TemplateLogin, TemplateDashboard, TemplateTablePage, TemplateSettings, TemplateLanding, AppShell, PageHeader
function AppShell(p) {
  var t = useT();
  var os = useState(false), open = os[0], setOpen = os[1];
  var nav = { sections: p.sections || [], header: p.header, footer: p.footer, label: p.label };
  return h('div', { className: cx('g-shell', p.className), style: p.height ? { height: p.height } : undefined },
    h('div', { className: 'g-shell-side' }, h(Sidebar, nav)),
    h(Sheet, {
      open: open, onOpenChange: setOpen, side: 'left', title: p.menuTitle || t('appShell.menu'),
      children: h('div', { className: 'g-shell-nav' }, h(Sidebar, nav))
    }),
    h('div', { className: 'g-shell-main' },
      h('div', { className: 'g-shell-bar' },
        h(IconButton, { icon: 'menu', variant: 'ghost', className: 'g-shell-menu', 'aria-label': t('appShell.openMenu'), 'aria-haspopup': 'dialog', onClick: function () { setOpen(true); } }),
        p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'g-shell-crumbs' }),
        h('div', { className: 'g-shell-search' }, p.search),
        p.actions && h('div', { className: 'g-shell-actions' }, p.actions)),
      h('main', { className: 'g-shell-content g-scroll' }, p.children)));
}

function PageHeader(p) {
  return h('header', { className: cx('g-pageheader', p.className) },
    p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'g-pageheader-crumbs' }),
    h('div', { className: 'g-pageheader-row' },
      h('div', { className: 'g-pageheader-text' },
        h('h1', { className: 'g-h1' }, p.title),
        p.description && h('p', { className: 'g-text g-muted' }, p.description)),
      p.actions && h('div', { className: 'g-pageheader-actions' }, p.actions)),
    p.tabs && h(Tabs, Object.assign({}, p.tabs, { className: 'g-pageheader-tabs' })));
}
