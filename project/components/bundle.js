/* @ds-bundle: {"format":4,"namespace":"Grid","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Toggle"},{"name":"Group"},{"name":"ToggleGroup"},{"name":"SegmentedControl"},{"name":"DropdownMenu"},{"name":"ContextMenu"},{"name":"Command"},{"name":"CommandDialog"},{"name":"Input"},{"name":"InputOTP"},{"name":"Textarea"},{"name":"Select"},{"name":"NativeSelect"},{"name":"Combobox"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"ChoiceCards"},{"name":"Switch"},{"name":"Slider"},{"name":"DatePicker"},{"name":"Calendar"},{"name":"TimePicker"},{"name":"ColorPicker"},{"name":"Dialog"},{"name":"Sheet"},{"name":"Popover"},{"name":"Tooltip"},{"name":"Tabs"},{"name":"Breadcrumb"},{"name":"Pagination"},{"name":"Sidebar"},{"name":"Spinner"},{"name":"Progress"},{"name":"Skeleton"},{"name":"Badge"},{"name":"Alert"},{"name":"Toaster"},{"name":"EmptyState"},{"name":"Table"},{"name":"TableToolbar"},{"name":"DataList"},{"name":"List"},{"name":"Avatar"},{"name":"Card"},{"name":"CardGrid"},{"name":"Sortable"},{"name":"Accordion"},{"name":"Carousel"},{"name":"Separator"},{"name":"Meter"},{"name":"Knob"},{"name":"Fader"},{"name":"ChannelStrip"},{"name":"Spectrum"},{"name":"Waveform"},{"name":"Transport"},{"name":"XYPad"},{"name":"MaskedInput"},{"name":"CpfInput"},{"name":"CnpjInput"},{"name":"PhoneInput"},{"name":"CepInput"},{"name":"Sparkline"},{"name":"BarChart"},{"name":"LineChart"},{"name":"DateRangePicker"},{"name":"Stepper"},{"name":"AlertDialog"},{"name":"HoverCard"},{"name":"Stat"},{"name":"Timeline"},{"name":"ChatThread"},{"name":"ChatMessage"},{"name":"ChatComposer"},{"name":"CodeBlock"},{"name":"Banner"},{"name":"FlowGraph"},{"name":"FileInput"},{"name":"DownloadButton"},{"name":"NumberInput"},{"name":"MultiSelect"},{"name":"Kanban"},{"name":"TabBar"},{"name":"AppBar"},{"name":"BottomSheet"},{"name":"ActionSheet"},{"name":"Resizable"},{"name":"ResizablePanel"},{"name":"Tree"},{"name":"Menubar"},{"name":"NavigationMenu"},{"name":"Toolbar"},{"name":"AppShell"},{"name":"PageHeader"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect, useId = React.useId;

  // One row per string: [key, English, Brazilian Portuguese]. Rows ending in .one are the singular used when n is 1.
  var STRINGS = [
    ['spinner.loading', 'Loading', 'Carregando'],
    ['select.placeholder', 'Select', 'Selecione'],
    ['calendar.previous', 'Previous month', 'Mês anterior'],
    ['calendar.next', 'Next month', 'Próximo mês'],
    ['datePicker.placeholder', 'Pick a date', 'Escolha uma data'],
    ['datePicker.label', 'Choose a date', 'Escolha uma data'],
    ['timePicker.label', 'Choose a time', 'Escolha um horário'],
    ['timePicker.hour', 'Hour', 'Hora'],
    ['timePicker.minute', 'Min', 'Min'],
    ['colorPicker.label', 'Choose a colour', 'Escolha uma cor'],
    ['colorPicker.area', 'Saturation and brightness', 'Saturação e brilho'],
    ['colorPicker.areaValue', 'Saturation {s}%, brightness {v}%', 'Saturação {s}%, brilho {v}%'],
    ['colorPicker.hue', 'Hue', 'Matiz'],
    ['colorPicker.hex', 'Hex', 'Hexadecimal'],
    ['dialog.close', 'Close', 'Fechar'],
    ['combobox.empty', 'No results', 'Nenhum resultado'],
    ['table.empty', 'Nothing here yet', 'Nada por aqui ainda'],
    ['table.selectRow', 'Select row', 'Selecionar linha'],
    ['table.selectAll', 'Select all rows', 'Selecionar todas as linhas'],
    ['table.resize', 'Resize {name} column', 'Redimensionar a coluna {name}'],
    ['table.search', 'Search', 'Buscar'],
    ['table.filters', 'Filters', 'Filtros'],
    ['table.selected', '{n} selected', '{n} selecionados'],
    ['table.selected.one', '1 selected', '1 selecionado'],
    ['table.clear', 'Clear', 'Limpar'],
    ['breadcrumb.label', 'Breadcrumb', 'Trilha de navegação'],
    ['command.search', 'Search commands', 'Buscar comandos'],
    ['command.placeholder', 'Type a command or search', 'Digite um comando ou busque'],
    ['command.list', 'Commands', 'Comandos'],
    ['command.empty', 'No results', 'Nenhum resultado'],
    ['command.dialog', 'Command menu', 'Menu de comandos'],
    ['toast.region', 'Notifications', 'Notificações'],
    ['toast.dismiss', 'Dismiss', 'Dispensar'],
    ['pagination.label', 'Pagination', 'Paginação'],
    ['pagination.previous', 'Previous page', 'Página anterior'],
    ['pagination.next', 'Next page', 'Próxima página'],
    ['otp.label', 'Verification code', 'Código de verificação'],
    ['otp.character', 'Character {i} of {n}', 'Caractere {i} de {n}'],
    ['sidebar.label', 'Main', 'Principal'],
    ['carousel.slide', '{i} of {n}', '{i} de {n}'],
    ['carousel.previous', 'Previous slide', 'Slide anterior'],
    ['carousel.next', 'Next slide', 'Próximo slide'],
    ['sortable.help', 'Press Space to pick up an item, the arrow keys to move it, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um item, as setas para movê-lo, Espaço para soltá-lo e Esc para cancelar.'],
    ['sortable.item', 'sortable item', 'item reordenável'],
    ['sortable.reorder', 'Reorder {name}', 'Reordenar {name}'],
    ['sortable.picked', 'Picked up {name}.', '{name} pego.'],
    ['sortable.pickedKeyboard', 'Picked up {name}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'],
    ['sortable.moved', 'Moved {name} to position {pos} of {n}.', '{name} movido para a posição {pos} de {n}.'],
    ['sortable.dropped', '{name} dropped in place.', '{name} solto no mesmo lugar.'],
    ['sortable.cancelled', 'Move cancelled.', 'Movimento cancelado.'],
    ['sortable.position', '{name}, position {pos} of {n}.', '{name}, posição {pos} de {n}.'],
    ['dateRange.placeholder', 'Pick a date range', 'Escolha um período'],
    ['dateRange.label', 'Choose a date range', 'Escolha um período'],
    ['dateRange.to', '{start} to {end}', '{start} a {end}'],
    ['dateRange.today', 'Today', 'Hoje'],
    ['dateRange.last7', 'Last 7 days', 'Últimos 7 dias'],
    ['dateRange.last30', 'Last 30 days', 'Últimos 30 dias'],
    ['dateRange.thisMonth', 'This month', 'Este mês'],
    ['dateRange.lastMonth', 'Last month', 'Mês passado'],
    ['stepper.complete', ', completed', ', concluído'],
    ['stepper.error', ', has an error', ', com erro'],
    ['fileInput.none', 'No file chosen', 'Nenhum arquivo escolhido'],
    ['fileInput.count', '{n} files', '{n} arquivos'],
    ['fileInput.chooseOne', 'Choose file', 'Escolher arquivo'],
    ['fileInput.chooseMany', 'Choose files', 'Escolher arquivos'],
    ['fileInput.remove', 'Remove {name}', 'Remover {name}'],
    ['fileInput.removeAll', 'Remove all files', 'Remover todos os arquivos'],
    ['fileInput.drop', 'Drop files here or', 'Solte os arquivos aqui ou'],
    ['fileInput.browse', 'browse', 'procure'],
    ['fileInput.list', 'Selected files', 'Arquivos selecionados'],
    ['avatar.label', 'Avatar', 'Avatar'],
    ['fileInput.uploaded', 'Uploaded', 'Enviado'],
    ['fileInput.failed', 'Failed', 'Falhou'],
    ['fileInput.uploading', 'Uploading {name}', 'Enviando {name}'],
    ['fileInput.rejectType', '{name}: file type not accepted', '{name}: tipo de arquivo não aceito'],
    ['fileInput.rejectSize', '{name}: larger than {size}', '{name}: maior que {size}'],
    ['fileInput.rejectOne', '{name}: only one file is allowed', '{name}: só é permitido um arquivo'],
    ['fileInput.rejectLimit', '{name}: limit of {n} files reached', '{name}: limite de {n} arquivos atingido'],
    ['download.label', 'Download', 'Baixar'],
    ['download.progress', 'Downloading {n}%', 'Baixando {n}%'],
    ['download.done', 'Downloaded', 'Baixado'],
    ['download.retry', 'Retry', 'Tentar de novo'],
    ['download.failed', 'Download failed', 'Falha no download'],
    ['numberInput.decrease', 'Decrease', 'Diminuir'],
    ['numberInput.increase', 'Increase', 'Aumentar'],
    ['multiSelect.remove', 'Remove {name}', 'Remover {name}'],
    ['multiSelect.added', 'Added {name}', '{name} adicionado'],
    ['multiSelect.removed', 'Removed {name}', '{name} removido'],
    ['multiSelect.create', 'Create "{name}"', 'Criar "{name}"'],
    ['multiSelect.empty', 'No results', 'Nenhum resultado'],
    ['kanban.help', 'Press Space to pick up a card, Up and Down to move it in the column, Left and Right to move it to another column, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um cartão, as setas para cima e para baixo para movê-lo na coluna, as setas para a esquerda e para a direita para mudá-lo de coluna, Espaço para soltá-lo e Esc para cancelar.'],
    ['kanban.card', 'sortable card', 'cartão reordenável'],
    ['kanban.cards', '{title} cards', 'Cartões de {title}'],
    ['kanban.move', 'Move {name}', 'Mover {name}'],
    ['kanban.moved', 'Moved {name} to {column}, position {pos} of {n}.', '{name} movido para {column}, posição {pos} de {n}.'],
    ['kanban.pickedKeyboard', 'Picked up {name} from {column}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego em {column}, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'],
    ['kanban.position', '{name}, {column}, position {pos} of {n}.', '{name}, {column}, posição {pos} de {n}.'],
    ['kanban.overLimit', ', over the limit', ', acima do limite'],
    ['kanban.empty', 'No cards. Drop one here.', 'Nenhum cartão. Solte um aqui.'],
    ['flow.label', 'Flow graph', 'Diagrama de fluxo'],
    ['flow.cleared', 'Selection cleared', 'Seleção removida'],
    ['flow.selected', '{title} selected.', '{title} selecionado.'],
    ['flow.selectedIn', '{title}, {column} selected.', '{title}, {column}, selecionado.'],
    ['flow.fedBy', 'Fed by {list}.', 'Recebe de {list}.'],
    ['flow.noInputs', 'No inputs.', 'Sem entradas.'],
    ['flow.feeds', 'Feeds {list}.', 'Alimenta {list}.'],
    ['flow.noOutputs', 'No outputs.', 'Sem saídas.'],
    ['charts.value', 'Value', 'Valor'],
    ['charts.noData', 'No data', 'Sem dados'],
    ['charts.category', 'Category', 'Categoria'],
    ['charts.point', 'Point', 'Ponto'],
    ['charts.bar', 'Bar chart', 'Gráfico de barras'],
    ['charts.line', 'Line chart', 'Gráfico de linhas'],
    ['charts.and', 'and', 'e'],
    ['charts.sparkline', '{n} points, last {last}, lowest {lowest}, highest {highest}', '{n} pontos, último {last}, menor {lowest}, maior {highest}'],
    ['charts.sparkline.one', '1 point, last {last}, lowest {lowest}, highest {highest}', '1 ponto, último {last}, menor {lowest}, maior {highest}'],
    ['charts.barSummary', '{label}. {n} categories', '{label}. {n} categorias'],
    ['charts.barSummary.one', '{label}. 1 category', '{label}. 1 categoria'],
    ['charts.barSummaryMulti', '{label}. {n} categories, {names}', '{label}. {n} categorias, {names}'],
    ['charts.barSummaryMulti.one', '{label}. 1 category, {names}', '{label}. 1 categoria, {names}'],
    ['charts.barValues', '{label} values', 'Valores de {label}'],
    ['charts.linePoints', '{label} points', 'Pontos de {label}'],
    ['charts.lineSummary', '{label}. {count} series, {n} points from {from} to {to}', '{label}. {count} série, {n} pontos de {from} a {to}'],
    ['charts.lineSummary.one', '{label}. {count} series, 1 point from {from} to {to}', '{label}. {count} série, 1 ponto de {from} a {to}'],
    ['charts.lineSummaryMulti', '{label}. {count} series ({names}), {n} points from {from} to {to}', '{label}. {count} séries ({names}), {n} pontos de {from} a {to}'],
    ['charts.lineSummaryMulti.one', '{label}. {count} series ({names}), 1 point from {from} to {to}', '{label}. {count} séries ({names}), 1 ponto de {from} a {to}'],
    ['audio.left', 'L', 'E'],
    ['audio.right', 'R', 'D'],
    ['audio.center', 'C', 'C'],
    ['meter.label', 'Level', 'Nível'],
    ['meter.clip', '{label} clip indicator', 'Indicador de clipping de {label}'],
    ['meter.clipped', '{label} clipped, reset', '{label} em clipping, redefinir'],
    ['fader.label', 'Fader', 'Fader'],
    ['fader.level', '{label} level', 'Nível de {label}'],
    ['fader.volume', 'Volume', 'Volume'],
    ['strip.pan', 'Pan', 'Pan'],
    ['strip.panOf', '{name} pan', 'Pan de {name}'],
    ['strip.volume', '{name} volume', 'Volume de {name}'],
    ['strip.level', '{name} level', 'Nível de {name}'],
    ['strip.switches', '{name} switches', 'Controles de {name}'],
    ['strip.mute', 'Mute {name}', 'Silenciar {name}'],
    ['strip.solo', 'Solo {name}', 'Solo em {name}'],
    ['strip.muteShort', 'M', 'M'],
    ['strip.soloShort', 'S', 'S'],
    ['spectrum.label', 'Spectrum', 'Espectro'],
    ['spectrum.none', 'no signal', 'sem sinal'],
    ['spectrum.peak', 'peak {freq} at {level}', 'pico de {freq} a {level}'],
    ['spectrum.summary', '{label}, {summary}', '{label}, {summary}'],
    ['waveform.label', 'Playhead', 'Posição de reprodução'],
    ['waveform.value', '{time} of {total}', '{time} de {total}'],
    ['waveform.valueSelection', '{time} of {total}, selection {start} to {end}', '{time} de {total}, seleção de {start} a {end}'],
    ['waveform.range', '{start} to {end}', '{start} a {end}'],
    ['transport.label', 'Transport', 'Transporte'],
    ['transport.back', 'Back', 'Voltar'],
    ['transport.play', 'Play', 'Reproduzir'],
    ['transport.pause', 'Pause', 'Pausar'],
    ['transport.stop', 'Stop', 'Parar'],
    ['transport.record', 'Record', 'Gravar'],
    ['transport.forward', 'Forward', 'Avançar'],
    ['transport.loop', 'Loop', 'Repetir'],
    ['transport.position', 'Position', 'Posição'],
    ['xy.pan', 'Pan', 'Pan'],
    ['xy.send', 'Send', 'Envio'],
    ['xy.label', '{x} and {y}', '{x} e {y}'],
    ['resizable.resize', 'Resize {name}', 'Redimensionar {name}'],
    ['resizable.resizePanels', 'Resize panels', 'Redimensionar painéis'],
    ['navigationMenu.label', 'Main', 'Principal'],
    ['appShell.menu', 'Menu', 'Menu'],
    ['appShell.openMenu', 'Open menu', 'Abrir menu'],
    ['br.cpf.invalid', 'Invalid CPF', 'CPF inválido'],
    ['br.cnpj.invalid', 'Invalid CNPJ', 'CNPJ inválido'],
    ['mobile.back', 'Back', 'Voltar'],
    ['mobile.tabbar.label', 'Main navigation', 'Navegação principal'],
    ['mobile.tabbar.unread', 'unread', 'não lidas'],
    ['mobile.sheet.resize', 'Resize sheet', 'Redimensionar painel'],
    ['mobile.sheet.close', 'Close', 'Fechar'],
    ['mobile.action.cancel', 'Cancel', 'Cancelar'],
    ['extras.alertDialog.error', 'Something went wrong. Try again.', 'Algo deu errado. Tente novamente.'],
    ['extras.alertDialog.cancel', 'Cancel', 'Cancelar'],
    ['extras.alertDialog.confirm', 'Confirm', 'Confirmar'],
    ['extras.stat.up', 'Up', 'Subiu'],
    ['extras.stat.down', 'Down', 'Caiu'],
    ['extras.stat.flat', 'No change', 'Sem variação'],
    ['extras.timeline.status.success', 'Completed', 'Concluído'],
    ['extras.timeline.status.warning', 'Needs attention', 'Requer atenção'],
    ['extras.timeline.status.danger', 'Failed', 'Falhou'],
    ['extras.timeline.status.current', 'Current', 'Atual'],
    ['extras.timeline.showLess', 'Show less', 'Mostrar menos'],
    ['extras.timeline.showMore', 'Show more', 'Mostrar mais'],
    ['extras.chat.sent', 'Sent', 'Enviada'],
    ['extras.chat.delivered', 'Delivered', 'Entregue'],
    ['extras.chat.read', 'Read', 'Lida'],
    ['extras.chat.newMessage', 'New message from {author}', 'Nova mensagem de {author}'],
    ['extras.chat.today', 'Today', 'Hoje'],
    ['extras.chat.yesterday', 'Yesterday', 'Ontem'],
    ['extras.chat.messages', 'Messages', 'Mensagens'],
    ['extras.chat.attach', 'Attach file', 'Anexar arquivo'],
    ['extras.chat.placeholder', 'Write a message', 'Escreva uma mensagem'],
    ['extras.chat.message', 'Message', 'Mensagem'],
    ['extras.chat.send', 'Send', 'Enviar'],
    ['extras.code.copied', 'Copied', 'Copiado'],
    ['extras.code.copy', 'Copy', 'Copiar'],
    ['extras.code.label', 'Code', 'Código'],
    ['extras.banner.dismiss', 'Dismiss', 'Dispensar']
  ];
  var STR_EN = {}, STR_PT_BR = {};
  STRINGS.forEach(function (r) { STR_EN[r[0]] = r[1]; STR_PT_BR[r[0]] = r[2]; });
  var gridStrings = { en: STR_EN, ptBR: STR_PT_BR };

  // Replaces {name} placeholders in str with vars.name; unknown names stay as written.
  function gridFmt(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }

  var StringsCtx = React.createContext({ strings: null, locale: undefined });
  // t(key, vars) or t(key, fallback). Order: provider strings, then the fallback, then the English default.
  // With vars.n === 1 the key + '.one' string is used when the same dictionary has it.
  function useT() {
    var s = React.useContext(StringsCtx).strings;
    return function (key, arg) {
      var own = s && s[key] != null, src = own ? s : STR_EN;
      var v = own ? s[key] : typeof arg === 'string' ? arg : STR_EN[key];
      if (v == null) return key;
      if (!arg || typeof arg !== 'object') return v;
      if (arg.n === 1 && src[key + '.one'] != null) v = src[key + '.one'];
      return gridFmt(v, arg);
    };
  }
  // The locale prop of a component wins, then the provider's locale.
  function useLocale(prop) {
    return prop || React.useContext(StringsCtx).locale;
  }
  function GridProvider(p) {
    var value = React.useMemo(function () { return { strings: p.strings || null, locale: p.locale }; }, [p.strings, p.locale]);
    return h(StringsCtx.Provider, { value: value }, p.children);
  }

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function omit(o, keys) { var r = {}; for (var k in o) { if (keys.indexOf(k) < 0) r[k] = o[k]; } return r; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fromISO(s) { if (!s) return null; var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function sameDay(a, b) { return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function addMonths(d, n) {
    var x = new Date(d.getFullYear(), d.getMonth() + n, 1);
    var last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
    return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), last));
  }

  // Short names kept from the first release; any other name is passed to Material Symbols as is.
  var ICONS = {
    caret: 'arrow_drop_down', left: 'arrow_left', right: 'arrow_right', check: 'check', calendar: 'calendar_today',
    clock: 'schedule', info: 'info', warning: 'warning', success: 'check_circle', danger: 'error', plus: 'add',
    close: 'close', more: 'more_horiz', search: 'search', user: 'person', home: 'home', folder: 'folder',
    chart: 'bar_chart', inbox: 'inbox', menu: 'menu', settings: 'tune', grip: 'drag_indicator'
  };

  function Icon(p) {
    return h('span', { className: cx('g-icon', p.className), 'aria-hidden': true, style: p.size ? { fontSize: p.size } : undefined }, ICONS[p.name] || p.name);
  }

  function useDismiss(ref, open, close) {
    useEffect(function () {
      if (!open) return;
      function onDown(e) { if (ref.current && !ref.current.contains(e.target)) close(); }
      document.addEventListener('pointerdown', onDown);
      return function () { document.removeEventListener('pointerdown', onDown); };
    }, [open]);
  }

  function useControlled(value, initial) {
    var st = useState(initial);
    var ctl = value !== undefined;
    return [ctl ? value : st[0], function (v) { if (!ctl) st[1](v); }];
  }

  function Field(p) {
    var desc = p.error || p.hint;
    return h('div', { className: cx('g-field', p.error && 'is-invalid') },
      p.label && h('label', { className: 'g-label', htmlFor: p.id }, p.label),
      p.children,
      desc && h('div', { className: p.error ? 'g-error' : 'g-hint', id: p.id + '-d' }, desc));
  }

  function Spinner(p) {
    var t = useT();
    var label = p.label === undefined ? t('spinner.loading') : p.label;
    return h('span', {
      className: cx('g-spinner', 'g-spinner--' + (p.size || 'md'), p.className),
      role: label ? 'status' : undefined,
      'aria-label': label || undefined,
      'aria-hidden': label ? undefined : true
    }, h('i'), h('i'), h('i'), h('i'));
  }

  function Button(p) {
    var rest = omit(p, ['variant', 'size', 'loading', 'icon', 'className', 'children', 'disabled']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('g-btn', 'g-btn--' + (p.variant || 'secondary'), 'g-btn--' + (p.size || 'md'), p.loading && 'is-loading', p.className),
      disabled: p.disabled || p.loading,
      'aria-busy': p.loading || undefined
    }),
      p.loading ? h(Spinner, { size: 'sm', label: null }) : p.icon ? h(Icon, { name: p.icon }) : null,
      p.children);
  }

  function Group(p) {
    return h('div', {
      role: 'group',
      'aria-label': p.label,
      className: cx('g-group', p.orientation === 'vertical' && 'g-group--v', p.className)
    }, p.children);
  }

  function Input(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'prefix', 'suffix']);
    var input = h('input', Object.assign({}, rest, {
      id: id,
      className: cx('g-input', p.className),
      'aria-invalid': p.error ? true : undefined,
      'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
    }));
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      p.prefix || p.suffix
        ? h('div', { className: 'g-affix' },
          p.prefix && h('span', { className: 'g-addon' }, p.prefix),
          input,
          p.suffix && h('span', { className: 'g-addon' }, p.suffix))
        : input);
  }

  function Select(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var wrap = useRef(null), btn = useRef(null), list = useRef(null), userOpen = useRef(false);
    useDismiss(wrap, open, function () { setOpen(false); });
    var selected = opts.find(function (o) { return o.value === value; });

    useEffect(function () { if (open && userOpen.current && list.current) list.current.focus({ preventScroll: true }); }, [open]);
    useEffect(function () {
      var l = list.current; if (!open || !l) return;
      var el = l.children[active]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [active, open]);

    function openList() {
      var i = opts.findIndex(function (o) { return o.value === value; });
      setActive(i < 0 ? 0 : i);
      userOpen.current = true;
      setOpen(true);
    }
    function close() { setOpen(false); if (btn.current) btn.current.focus(); }
    function choose(o) {
      if (!o || o.disabled) return;
      setValue(o.value);
      if (p.onChange) p.onChange(o.value);
      close();
    }
    function move(dir) {
      var i = active;
      for (var k = 0; k < opts.length; k++) { i = (i + dir + opts.length) % opts.length; if (!opts[i].disabled) break; }
      setActive(i);
    }
    function onTrigKey(e) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); openList(); }
    }
    function onListKey(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(opts.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'Tab') setOpen(false);
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'g-input g-trigger',
          'aria-haspopup': 'listbox', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: function () { if (open) setOpen(false); else openList(); },
          onKeyDown: onTrigKey
        },
          h('span', { className: selected ? 'g-value' : 'g-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
          h(Icon, { name: 'caret' })),
        open && h('ul', {
          className: 'g-pop g-list', role: 'listbox', ref: list, tabIndex: -1,
          'aria-labelledby': id, 'aria-activedescendant': id + '-o' + active,
          onKeyDown: onListKey
        }, opts.map(function (o, i) {
          return h('li', {
            key: o.value, id: id + '-o' + i, role: 'option',
            'aria-selected': o.value === value,
            'aria-disabled': o.disabled || undefined,
            className: cx('g-option', i === active && 'is-active'),
            onPointerMove: function () { if (!o.disabled) setActive(i); },
            onClick: function () { choose(o); }
          }, h('span', null, o.label), o.value === value && h(Icon, { name: 'check' }));
        }))));
  }

  function Checkbox(p) {
    var auto = useId(), id = p.id || auto;
    var ref = useRef(null);
    useEffect(function () { if (ref.current) ref.current.indeterminate = !!p.indeterminate; }, [p.indeterminate]);
    var rest = omit(p, ['label', 'indeterminate', 'className', 'id']);
    return h('label', { className: cx('g-check', p.disabled && 'is-disabled', p.className), htmlFor: id },
      h('input', Object.assign({ type: 'checkbox' }, rest, { id: id, ref: ref, className: 'g-check-input' })),
      h('span', { className: 'g-check-box', 'aria-hidden': true },
        h(Icon, { name: 'check', className: 'g-check-mark', size: 12 }),
        h('span', { className: 'g-check-dash' })),
      p.label && h('span', { className: 'g-check-label' }, p.label));
  }

  function RadioGroup(p) {
    var auto = useId(), name = p.name || auto;
    var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
    return h('fieldset', { className: cx('g-radios', p.orientation === 'horizontal' && 'is-row', p.className), disabled: p.disabled },
      p.label && h('legend', { className: 'g-label' }, p.label),
      (p.options || []).map(function (o) {
        return h('label', { key: o.value, className: cx('g-check', (o.disabled || p.disabled) && 'is-disabled') },
          h('input', {
            type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled,
            className: 'g-check-input',
            onChange: function () { setValue(o.value); if (p.onChange) p.onChange(o.value); }
          }),
          h('span', { className: 'g-radio-dot', 'aria-hidden': true }),
          h('span', { className: 'g-check-label' }, o.label));
      }));
  }

  function Switch(p) {
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.checked, !!p.defaultChecked), on = vs[0], setOn = vs[1];
    return h('div', { className: cx('g-switch-row', p.disabled && 'is-disabled', p.className) },
      h('button', {
        type: 'button', role: 'switch', id: id, disabled: p.disabled,
        'aria-checked': on, 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], className: 'g-switch',
        onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
      }, h('span', { className: 'g-switch-thumb' })),
      p.label && h('label', { htmlFor: id, className: 'g-check-label' }, p.label));
  }

  function Calendar(p) {
    var t = useT(), locale = useLocale(p.locale);
    var focus = p.focus, ws = p.weekStart || 0;
    var y = focus.getFullYear(), m = focus.getMonth();
    var first = new Date(y, m, 1);
    var start = addDays(first, -((first.getDay() - ws + 7) % 7));
    var days = [];
    for (var i = 0; i < 42; i++) days.push(addDays(start, i));
    var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    var full = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
    var title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(first);
    var today = new Date();
    var grid = useRef(null);

    useEffect(function () {
      var g = grid.current; if (!g) return;
      if (!p.autoFocus && !g.contains(document.activeElement)) return;
      var b = g.querySelector('[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
    }, [focus.getTime()]);

    function blocked(d) { return (p.min && d < p.min) || (p.max && d > p.max); }
    function onKey(e) {
      var steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      var dow = (focus.getDay() - ws + 7) % 7, d = null;
      if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
      else if (e.key === 'PageUp') d = addMonths(focus, -1);
      else if (e.key === 'PageDown') d = addMonths(focus, 1);
      else if (e.key === 'Home') d = addDays(focus, -dow);
      else if (e.key === 'End') d = addDays(focus, 6 - dow);
      else if (e.key === 'Escape') { e.preventDefault(); p.onClose(); return; }
      if (d) { e.preventDefault(); p.setFocus(d); }
    }

    return h('div', { className: 'g-cal' },
      h('div', { className: 'g-cal-head' },
        h('button', { type: 'button', className: 'g-btn g-btn--ghost g-cal-nav', 'aria-label': t('calendar.previous'), onClick: function () { p.setFocus(addMonths(focus, -1)); } }, h(Icon, { name: 'left' })),
        h('div', { className: 'g-cal-title', 'aria-live': 'polite' }, title),
        h('button', { type: 'button', className: 'g-btn g-btn--ghost g-cal-nav', 'aria-label': t('calendar.next'), onClick: function () { p.setFocus(addMonths(focus, 1)); } }, h(Icon, { name: 'right' }))),
      h('div', { className: 'g-cal-grid', ref: grid, onKeyDown: onKey },
        days.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'g-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
        days.map(function (d) {
          var isToday = sameDay(d, today);
          return h('button', {
            key: toISO(d), type: 'button',
            tabIndex: sameDay(d, focus) ? 0 : -1,
            className: cx('g-day', d.getMonth() !== m && 'is-out', isToday && 'is-today'),
            'aria-pressed': sameDay(d, p.value),
            'aria-current': isToday ? 'date' : undefined,
            'aria-label': full.format(d),
            disabled: blocked(d),
            onClick: function () { p.onSelect(d); }
          }, d.getDate());
        })));
  }

  function DatePicker(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var selected = fromISO(value);
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
    var wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
    useDismiss(wrap, open, function () { setOpen(false); });
    var fmt = new Intl.DateTimeFormat(useLocale(p.locale), { day: '2-digit', month: 'short', year: 'numeric' });

    function close() { setOpen(false); if (btn.current) btn.current.focus(); }
    function toggle() {
      if (open) { setOpen(false); return; }
      userOpen.current = true;
      setFocus(selected || new Date());
      setOpen(true);
    }
    function select(d) {
      var v = toISO(d);
      setValue(v);
      if (p.onChange) p.onChange(v);
      close();
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'g-input g-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: toggle,
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
        },
          h('span', { className: selected ? 'g-value g-tnum' : 'g-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))),
          h(Icon, { name: 'calendar' })),
        open && h('div', { className: 'g-pop g-pop--fit', role: 'dialog', 'aria-label': p.label || t('datePicker.label') },
          h(Calendar, {
            value: selected, focus: focus, setFocus: setFocus, onSelect: select, onClose: close,
            locale: p.locale, weekStart: p.weekStart, min: fromISO(p.min), max: fromISO(p.max),
            autoFocus: userOpen.current
          }))));
  }

  function TimePicker(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var step = p.step || 15;
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var wrap = useRef(null), btn = useRef(null), pop = useRef(null), userOpen = useRef(false);
    useDismiss(wrap, open, function () { setOpen(false); });
    var parts = value ? value.split(':') : [], hh = parts[0], mm = parts[1];
    var hours = [], mins = [];
    for (var i = 0; i < 24; i++) hours.push(pad(i));
    for (var j = 0; j < 60; j += step) mins.push(pad(j));

    useEffect(function () {
      if (!open || !pop.current) return;
      pop.current.querySelectorAll('.g-time-col').forEach(function (col) {
        var s = col.querySelector('[aria-pressed="true"]');
        if (!s) return;
        var head = col.querySelector('.g-time-head').offsetHeight, row = s.offsetHeight;
        var rows = Math.floor((col.clientHeight - head) / row);
        col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
      });
      if (userOpen.current) {
        var f = pop.current.querySelector('[aria-pressed="true"]') || pop.current.querySelector('.g-time-opt');
        if (f) f.focus({ preventScroll: true });
      }
    }, [open]);

    function close() { setOpen(false); if (btn.current) btn.current.focus(); }
    function set(nh, nm, done) {
      var v = nh + ':' + nm;
      setValue(v);
      if (p.onChange) p.onChange(v);
      if (done) close();
    }
    function onKey(e) {
      var t = e.target;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (t.classList.contains('g-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        var n = e.key === 'ArrowDown' ? t.nextElementSibling : t.previousElementSibling;
        if (n && n.classList.contains('g-time-opt')) n.focus();
      }
    }
    function column(label, items, current, pick) {
      return h('div', { className: 'g-time-col', role: 'group', 'aria-label': label },
        h('div', { className: 'g-time-head', 'aria-hidden': true }, label),
        items.map(function (x) {
          return h('button', { key: x, type: 'button', className: 'g-time-opt', 'aria-pressed': x === current, onClick: function () { pick(x); } }, x);
        }));
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'g-input g-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: function () { if (open) setOpen(false); else { userOpen.current = true; setOpen(true); } },
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); userOpen.current = true; setOpen(true); } }
        },
          h('span', { className: value ? 'g-value g-mono' : 'g-placeholder' }, value || (p.placeholder || '--:--')),
          h(Icon, { name: 'clock' })),
        open && h('div', { className: 'g-pop g-time', ref: pop, role: 'dialog', 'aria-label': p.label || t('timePicker.label'), onKeyDown: onKey },
          column(p.hourLabel || t('timePicker.hour'), hours, hh, function (x) { set(x, mm || mins[0], false); }),
          column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { set(hh || '09', x, true); }))));
  }

  function Badge(p) {
    return h('span', { className: cx('g-badge', 'g-badge--' + (p.tone || 'neutral'), p.className) },
      p.dot && h('span', { className: 'g-badge-dot', 'aria-hidden': true }),
      p.children);
  }

  var ALERT_ICON = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

  function Alert(p) {
    var tone = p.tone || 'neutral';
    return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('g-alert', 'g-alert--' + tone, p.className) },
      h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'g-alert-body' },
        p.title && h('strong', { className: 'g-alert-title' }, p.title),
        p.children && h('div', { className: 'g-alert-text' }, p.children)),
      p.action && h('div', { className: 'g-alert-action' }, p.action));
  }

  function Card(p) {
    return h('section', { className: cx('g-card', p.className) },
      (p.title || p.actions) && h('header', { className: 'g-card-head' },
        h('div', null,
          p.title && h('h' + (p.headingLevel || 3), { className: 'g-card-title' }, p.title),
          p.description && h('p', { className: 'g-card-desc' }, p.description)),
        p.actions),
      h('div', { className: 'g-card-body' }, p.children),
      p.footer && h('footer', { className: 'g-card-foot' }, p.footer));
  }

  function CardGrid(p) {
    return h('div', { className: cx('g-cardgrid', p.className), style: p.minWidth ? { '--g-min': p.minWidth + 'px' } : undefined }, p.children);
  }

  function clamp(n) { return Math.max(0, Math.min(1, n)); }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  function IconButton(p) {
    var rest = omit(p, ['icon']);
    return h(Button, Object.assign({}, rest, { className: cx('g-btn--icon', p.className) }), h(Icon, { name: p.icon }));
  }

  function Textarea(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('textarea', Object.assign({ rows: 4 }, rest, {
        id: id,
        className: cx('g-input g-textarea', p.className),
        'aria-invalid': p.error ? true : undefined,
        'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
      })));
  }

  function useRoving(items, value, pick) {
    return function (e) {
      var en = items.filter(function (t) { return !t.disabled; });
      var i = en.findIndex(function (t) { return t.value === value; }), n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = en[(i + 1) % en.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = en[(i - 1 + en.length) % en.length];
      else if (e.key === 'Home') n = en[0];
      else if (e.key === 'End') n = en[en.length - 1];
      if (!n) return;
      e.preventDefault();
      pick(n.value);
      var b = e.currentTarget.querySelector('[data-v="' + n.value + '"]');
      if (b) b.focus();
    };
  }

  function SegmentedControl(p) {
    var items = p.items || [];
    var vs = useControlled(p.value, p.defaultValue || (items[0] && items[0].value)), value = vs[0], setValue = vs[1];
    function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
    return h('div', { role: 'radiogroup', 'aria-label': p.label, className: cx('g-seg', p.className), onKeyDown: useRoving(items, value, pick) },
      items.map(function (t) {
        var on = t.value === value;
        return h('button', {
          key: t.value, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1,
          'data-v': t.value, disabled: t.disabled, className: 'g-seg-item',
          onClick: function () { pick(t.value); }
        }, t.label);
      }));
  }

  function Menu(p) {
    var ref = useRef(null);
    useEffect(function () {
      if (!p.autoFocus || !ref.current) return;
      var f = ref.current.querySelector('[role="menuitem"]:not([aria-disabled="true"])');
      if (f) f.focus();
    }, []);
    function onKey(e) {
      var list = Array.prototype.slice.call(ref.current.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])'));
      var i = list.indexOf(document.activeElement), n = null;
      if (e.key === 'ArrowDown') n = list[(i + 1) % list.length];
      else if (e.key === 'ArrowUp') n = list[(i - 1 + list.length) % list.length];
      else if (e.key === 'Home') n = list[0];
      else if (e.key === 'End') n = list[list.length - 1];
      else if (e.key === 'Escape') { e.preventDefault(); p.onClose(true); return; }
      else if (e.key === 'Tab') { p.onClose(false); return; }
      if (n) { e.preventDefault(); n.focus(); }
    }
    return h('div', { className: cx('g-pop g-menu', p.className), role: 'menu', ref: ref, style: p.style, 'aria-label': p.label, onKeyDown: onKey },
      p.items.map(function (it, i) {
        if (it.type === 'separator') return h('div', { key: i, role: 'separator', className: 'g-menu-sep' });
        if (it.type === 'label') return h('div', { key: i, className: 'g-menu-label' }, it.label);
        return h('button', {
          key: i, type: 'button', role: 'menuitem', tabIndex: -1,
          'aria-disabled': it.disabled || undefined,
          className: cx('g-menu-item', it.danger && 'is-danger'),
          onClick: function () { if (it.disabled) return; if (it.onSelect) it.onSelect(); p.onClose(true); }
        },
          it.icon && h(Icon, { name: it.icon }),
          h('span', { className: 'g-menu-text' }, it.label),
          it.shortcut && h('kbd', { className: 'g-menu-kbd' }, it.shortcut));
      }));
  }

  function DropdownMenu(p) {
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
    useDismiss(wrap, open, function () { setOpen(false); });
    function close(refocus) { setOpen(false); if (refocus && btn.current) btn.current.focus(); }
    function show() { userOpen.current = true; setOpen(true); }
    return h('div', { className: 'g-pop-wrap g-inline', ref: wrap },
      h('button', {
        type: 'button', ref: btn,
        className: cx('g-btn', 'g-btn--' + (p.variant || 'secondary'), 'g-btn--' + (p.size || 'md'), !p.label && 'g-btn--icon'),
        'aria-haspopup': 'menu', 'aria-expanded': open,
        'aria-label': p.label ? undefined : p['aria-label'],
        onClick: function () { if (open) setOpen(false); else show(); },
        onKeyDown: function (e) { if (!open && ['ArrowDown', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); show(); } }
      },
        p.icon && h(Icon, { name: p.icon }),
        p.label,
        p.label && h(Icon, { name: 'caret' })),
      open && h(Menu, { items: p.items, onClose: close, autoFocus: userOpen.current, label: p.label || p['aria-label'], className: p.align === 'end' ? 'is-end' : '' }));
  }

  function ContextMenu(p) {
    var ps = useState(p.defaultPosition || null), pos = ps[0], setPos = ps[1];
    var anchor = useRef(null), area = useRef(null);
    useDismiss(anchor, !!pos, function () { setPos(null); });
    return h('div', {
      className: cx('g-context', p.className), ref: area,
      onContextMenu: function (e) {
        e.preventDefault();
        var r = area.current.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top, user: true });
      }
    },
      p.children,
      pos && h('div', { className: 'g-context-anchor', ref: anchor, style: { left: pos.x, top: pos.y } },
        h(Menu, { items: p.items, autoFocus: !!pos.user, label: p.label, style: { top: 0, left: 0 }, onClose: function () { setPos(null); } })));
  }

  function Combobox(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
    var selected = opts.find(function (o) { return o.value === value; });
    var qs = useState(p.defaultQuery != null ? p.defaultQuery : (selected ? selected.label : '')), query = qs[0], setQuery = qs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var wrap = useRef(null), list = useRef(null);
    useDismiss(wrap, open, function () { setOpen(false); });
    var q = norm(query.trim());
    var shown = !q || (selected && query === selected.label) ? opts : opts.filter(function (o) { return norm(o.label).indexOf(q) >= 0; });

    useEffect(function () {
      var l = list.current; if (!open || !l) return;
      var el = l.children[active]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [active, open]);

    function choose(o) {
      if (!o || o.disabled) return;
      setValue(o.value);
      setQuery(o.label);
      if (p.onChange) p.onChange(o.value);
      setOpen(false);
    }
    function onKey(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setOpen(true); setActive(0); } else setActive(Math.min(active + 1, shown.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } }
      else if (e.key === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } else setQuery(''); }
    }
    function mark(o) {
      var i = q ? norm(o.label).indexOf(q) : -1;
      if (i < 0) return o.label;
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'g-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-pop-wrap', ref: wrap },
        h('div', { className: 'g-combo' },
          h(Icon, { name: 'search', className: 'g-combo-icon' }),
          h('input', {
            id: id, className: 'g-input g-combo-input', role: 'combobox', autoComplete: 'off',
            'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': id + '-l',
            'aria-activedescendant': open && shown[active] ? id + '-o' + active : undefined,
            'aria-invalid': p.error ? true : undefined,
            'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
            placeholder: p.placeholder, value: query, disabled: p.disabled,
            onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
            onClick: function () { setOpen(true); },
            onKeyDown: onKey
          })),
        open && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'g-pop g-list' },
          shown.length ? shown.map(function (o, i) {
            return h('li', {
              key: o.value, id: id + '-o' + i, role: 'option',
              'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
              className: cx('g-option', i === active && 'is-active'),
              onPointerMove: function () { if (!o.disabled) setActive(i); },
              onPointerDown: function (e) { e.preventDefault(); },
              onClick: function () { choose(o); }
            }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
          }) : h('li', { className: 'g-option g-empty', role: 'presentation' }, p.emptyText || t('combobox.empty')))));
  }

  function hexToHsv(x) {
    var n = parseInt(x.slice(1), 16);
    var r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    var mx = Math.max(r, g, b), d = mx - Math.min(r, g, b), hue = 0;
    if (d) {
      if (mx === r) hue = ((g - b) / d) % 6;
      else if (mx === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    return { h: hue, s: mx ? d / mx : 0, v: mx };
  }
  function hsvToHex(c) {
    function f(n) { var k = (n + c.h / 60) % 6; return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1)); }
    return '#' + [f(5), f(3), f(1)].map(function (v) { var s = Math.round(v * 255).toString(16); return s.length < 2 ? '0' + s : s; }).join('');
  }
  var HEX = /^#[0-9a-f]{6}$/i;
  var PRESETS = ['#111111', '#5e5e5e', '#c62828', '#9a4a00', '#157030', '#1f5fbf', '#6b3fa0', '#ffffff'];

  function ColorPicker(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.value, p.defaultValue || '#111111'), value = vs[0], setValue = vs[1];
    var hs = useState(function () { return hexToHsv(value); }), hsv = hs[0], setHsv = hs[1];
    var ts = useState(value.toLowerCase()), text = ts[0], setText = ts[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var wrap = useRef(null), btn = useRef(null), area = useRef(null), hue = useRef(null);
    useDismiss(wrap, open, function () { setOpen(false); });

    useEffect(function () {
      if (value.toLowerCase() !== hsvToHex(hsv)) setHsv(hexToHsv(value));
      setText(value.toLowerCase());
    }, [value]);

    function commit(c) {
      var x = hsvToHex(c);
      setHsv(c);
      setValue(x);
      setText(x);
      if (p.onChange) p.onChange(x);
    }
    function drag(ref, fn) {
      return {
        onPointerDown: function (e) { ref.current.setPointerCapture(e.pointerId); fn(e, ref.current.getBoundingClientRect()); },
        onPointerMove: function (e) { if (e.buttons & 1) fn(e, ref.current.getBoundingClientRect()); }
      };
    }
    function onArea(e, r) { commit({ h: hsv.h, s: clamp((e.clientX - r.left) / r.width), v: 1 - clamp((e.clientY - r.top) / r.height) }); }
    function onHue(e, r) { commit({ h: Math.min(359.9, clamp((e.clientX - r.left) / r.width) * 360), s: hsv.s, v: hsv.v }); }
    function areaKey(e) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!d) return;
      e.preventDefault();
      var m = e.shiftKey ? 0.1 : 0.01;
      commit({ h: hsv.h, s: clamp(hsv.s + d[0] * m), v: clamp(hsv.v + d[1] * m) });
    }
    function hueKey(e) {
      var d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
      if (!d) return;
      e.preventDefault();
      commit({ h: (hsv.h + d * (e.shiftKey ? 10 : 1) + 360) % 360, s: hsv.s, v: hsv.v });
    }
    var pure = hsvToHex({ h: hsv.h, s: 1, v: 1 });

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'g-input g-trigger', 'aria-haspopup': 'dialog', 'aria-expanded': open,
          onClick: function () { setOpen(!open); }
        },
          h('span', { className: 'g-color-val' }, h('span', { className: 'g-swatch', style: { background: value } }), h('span', { className: 'g-mono' }, value.toLowerCase())),
          h(Icon, { name: 'caret' })),
        open && h('div', {
          className: 'g-pop g-color', role: 'dialog', 'aria-label': p.label || t('colorPicker.label'),
          onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); if (btn.current) btn.current.focus(); } }
        },
          h('div', Object.assign({
            ref: area, className: 'g-color-area', role: 'slider', tabIndex: 0,
            'aria-label': t('colorPicker.area'),
            'aria-valuetext': t('colorPicker.areaValue', { s: Math.round(hsv.s * 100), v: Math.round(hsv.v * 100) }),
            style: { backgroundColor: pure }, onKeyDown: areaKey
          }, drag(area, onArea)),
            h('span', { className: 'g-color-thumb', style: { left: hsv.s * 100 + '%', top: (1 - hsv.v) * 100 + '%', background: value } })),
          h('div', Object.assign({
            ref: hue, className: 'g-color-hue', role: 'slider', tabIndex: 0,
            'aria-label': t('colorPicker.hue'), 'aria-valuemin': 0, 'aria-valuemax': 360, 'aria-valuenow': Math.round(hsv.h),
            onKeyDown: hueKey
          }, drag(hue, onHue)),
            h('span', { className: 'g-color-thumb g-color-thumb--bar', style: { left: hsv.h / 360 * 100 + '%', background: pure } })),
          h('div', { className: 'g-color-presets' }, (p.presets || PRESETS).map(function (c) {
            return h('button', {
              key: c, type: 'button', className: 'g-color-preset', 'aria-label': c,
              'aria-pressed': c.toLowerCase() === value.toLowerCase(), style: { background: c },
              onClick: function () { commit(hexToHsv(c)); }
            });
          })),
          h('input', {
            className: 'g-input g-mono', 'aria-label': t('colorPicker.hex'), value: text, spellCheck: false,
            onChange: function (e) {
              var t = e.target.value, x = t.charAt(0) === '#' ? t : '#' + t;
              setText(t);
              if (HEX.test(x)) commit(hexToHsv(x));
            },
            onBlur: function () { setText(value.toLowerCase()); }
          }))));
  }

  function ChoiceCards(p) {
    var multi = p.type === 'checkbox', auto = useId(), name = p.name || auto;
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined)), value = vs[0], setValue = vs[1];
    function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
    function toggle(v) {
      var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : v;
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
    return h('fieldset', { className: cx('g-choices', p.className), style: p.minWidth ? { '--g-min': p.minWidth + 'px' } : undefined },
      p.label && h('legend', { className: 'g-label' }, p.label),
      h('div', { className: 'g-choices-grid' }, (p.options || []).map(function (o) {
        return h('label', { key: o.value, className: cx('g-choice', o.disabled && 'is-disabled') },
          h('input', {
            type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: o.disabled,
            className: 'g-check-input', onChange: function () { toggle(o.value); }
          }),
          h('span', { className: multi ? 'g-check-box' : 'g-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'g-check-mark', size: 12 })),
          h('span', { className: 'g-choice-text' },
            h('span', { className: 'g-choice-title' }, o.label),
            o.description && h('span', { className: 'g-choice-desc' }, o.description)));
      })));
  }

  function Slider(p) {
    var auto = useId(), id = p.id || auto;
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
    var vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
    var pct = (value - min) / (max - min) * 100;
    return h('div', { className: cx('g-field', p.className) },
      (p.label || p.showValue !== false) && h('div', { className: 'g-slider-head' },
        p.label && h('label', { className: 'g-label', htmlFor: id }, p.label),
        p.showValue !== false && h('output', { className: 'g-slider-val', htmlFor: id }, p.format ? p.format(value) : value)),
      h('input', {
        type: 'range', id: id, min: min, max: max, step: p.step || 1, value: value, disabled: p.disabled,
        className: 'g-slider', style: { '--p': pct + '%' },
        onChange: function (e) { var v = +e.target.value; setValue(v); if (p.onChange) p.onChange(v); }
      }));
  }

  function Dialog(p) {
    var t = useT();
    var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpenRaw = vs[1];
    var panel = useRef(null), back = useRef(null), auto = useId();
    function setOpen(v) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }

    useEffect(function () {
      if (!open) return;
      back.current = document.activeElement;
      var f = panel.current.querySelector('[data-autofocus], input, select, textarea, .g-dialog-foot button');
      (f || panel.current).focus({ preventScroll: true });
      return function () { if (back.current && back.current.focus) back.current.focus(); };
    }, [open]);

    function onKey(e) {
      if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var f = panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex="0"]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function close() { setOpen(false); }

    return h(React.Fragment, null,
      p.trigger && React.cloneElement(p.trigger, { onClick: function () { setOpen(true); }, 'aria-haspopup': 'dialog' }),
      open && h('div', { className: cx('g-overlay', p.side && 'g-overlay--' + p.side), onPointerDown: function (e) { if (e.target === e.currentTarget && !p.alert) close(); } },
        h('div', {
          ref: panel, role: p.alert ? 'alertdialog' : 'dialog', 'aria-modal': true,
          'aria-labelledby': auto + 't', 'aria-describedby': p.description ? auto + 'd' : undefined,
          tabIndex: -1, className: cx('g-dialog', p.side && 'g-sheet g-sheet--' + p.side), style: p.width ? { width: p.width } : undefined, onKeyDown: onKey
        },
          h('header', { className: 'g-dialog-head' },
            h('h2', { id: auto + 't', className: 'g-dialog-title' }, p.title),
            !p.alert && h('button', { type: 'button', className: 'g-btn g-btn--ghost g-btn--icon g-dialog-x', 'aria-label': t('dialog.close'), onClick: close }, h(Icon, { name: 'close' }))),
          (p.description || p.children) && h('div', { className: 'g-dialog-body' },
            p.description && h('p', { id: auto + 'd', className: 'g-dialog-desc' }, p.description),
            p.children),
          p.footer && h('footer', { className: 'g-dialog-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
  }

  function Popover(p) {
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var wrap = useRef(null), timer = useRef(0), auto = useId();
    var hover = p.openOn === 'hover';
    useDismiss(wrap, open, function () { setOpen(false); });
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function later(v, ms) { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(v); }, ms); }
    var trigger = React.cloneElement(p.trigger, hover
      ? { 'aria-describedby': open ? auto : undefined }
      : { onClick: function () { setOpen(!open); }, 'aria-expanded': open, 'aria-controls': auto, 'aria-haspopup': 'dialog' });
    return h('div', {
      className: 'g-pop-wrap g-inline', ref: wrap,
      onMouseEnter: hover ? function () { later(true, 300); } : undefined,
      onMouseLeave: hover ? function () { later(false, 150); } : undefined,
      onFocus: hover ? function () { later(true, 0); } : undefined,
      onBlur: hover ? function () { later(false, 0); } : undefined,
      onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
    },
      trigger,
      open && h('div', {
        id: auto, role: hover ? undefined : 'dialog', 'aria-label': hover ? undefined : p.label,
        className: cx('g-pop g-popover', p.align === 'end' && 'is-end'),
        style: p.width ? { width: p.width } : undefined
      }, p.children));
  }

  function Tooltip(p) {
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var timer = useRef(0), auto = useId();
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 400 : p.delay); }
    function hide() { clearTimeout(timer.current); setOpen(false); }
    return h('span', { className: 'g-tip-wrap', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onKeyDown: function (e) { if (e.key === 'Escape') hide(); } },
      React.cloneElement(p.children, { 'aria-describedby': open ? auto : undefined }),
      open && h('span', { id: auto, role: 'tooltip', className: cx('g-tip', p.side === 'bottom' && 'is-bottom') }, p.content));
  }

  function Tabs(p) {
    var items = p.items || [];
    var vs = useControlled(p.value, p.defaultValue || (items[0] && items[0].value)), value = vs[0], setValue = vs[1];
    var auto = useId();
    function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
    var current = items.find(function (t) { return t.value === value; });
    return h('div', { className: cx('g-tabs', p.className) },
      h('div', { role: 'tablist', 'aria-label': p.label, className: 'g-tablist', onKeyDown: useRoving(items, value, pick) },
        items.map(function (t) {
          var on = t.value === value;
          return h('button', {
            key: t.value, type: 'button', role: 'tab', id: auto + 't' + t.value, 'data-v': t.value,
            'aria-selected': on, 'aria-controls': on && current && current.content !== undefined ? auto + 'p' : undefined, tabIndex: on ? 0 : -1, disabled: t.disabled,
            className: 'g-tab', onClick: function () { pick(t.value); }
          }, t.label, t.count != null && h('span', { className: 'g-tab-count' }, t.count));
        })),
      current && current.content !== undefined && h('div', { role: 'tabpanel', id: auto + 'p', 'aria-labelledby': auto + 't' + value, tabIndex: 0, className: 'g-tabpanel' }, current.content));
  }

  function Progress(p) {
    var ind = p.value == null;
    return h('div', {
      className: cx('g-progress', ind && 'is-indeterminate', p.tone && 'g-progress--' + p.tone, p.className),
      role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': ind ? undefined : p.value
    }, h('div', { className: 'g-progress-bar', style: ind ? undefined : { width: Math.max(0, Math.min(100, p.value)) + '%' } }));
  }

  function Skeleton(p) {
    return h('span', { className: cx('g-skeleton', p.className), style: { width: p.width, height: p.height }, 'aria-hidden': true });
  }

  function checkBox() {
    return h('span', { className: 'g-check-box', 'aria-hidden': true },
      h(Icon, { name: 'check', className: 'g-check-mark', size: 12 }),
      h('span', { className: 'g-check-dash' }));
  }

  var TableCtx = React.createContext(null);
  var TABLE_OVERSCAN = 6;

  function Table(p) {
    var t = useT();
    var cols = p.columns || [], rows = p.rows || [];
    var virtual = !!p.virtual, resizable = !!p.resizable, sticky = !!p.stickyHeader || virtual;
    var ss = useState(p.defaultSort || null), sort = ss[0], setSort = ss[1];
    var vs = useControlled(p.selected, p.defaultSelected || []), selected = vs[0], setSelectedRaw = vs[1];
    var ws = useState({}), widths = ws[0], setWidths = ws[1];
    var fs = useState(0), first = fs[0], setFirst = fs[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var ms = useState({ rh: 36, hh: 36, vh: 400 }), metrics = ms[0], setMetrics = ms[1];
    var head = useRef(null), wrap = useRef(null), drag = useRef(null), pending = useRef(null), tries = useRef(0);
    function rowId(r, i) { return r.id != null ? r.id : i; }
    var ids = React.useMemo(function () { return rows.map(rowId); }, [rows]);
    var selSet = React.useMemo(function () { return new Set(selected); }, [selected]);
    var count = 0;
    ids.forEach(function (id) { if (selSet.has(id)) count++; });
    var all = ids.length > 0 && count === ids.length, some = count > 0 && !all;
    useEffect(function () { if (head.current) head.current.indeterminate = some; }, [some]);
    function setSelected(v) { setSelectedRaw(v); if (p.onSelectionChange) p.onSelectionChange(v); }
    function toggleRow(id) { setSelected(selSet.has(id) ? selected.filter(function (x) { return x !== id; }) : selected.concat(id)); }
    function sortBy(key) { setSort(!sort || sort.key !== key ? { key: key, dir: 'asc' } : sort.dir === 'asc' ? { key: key, dir: 'desc' } : null); }

    var shown = React.useMemo(function () {
      var list = rows.map(function (r, i) { return { r: r, id: ids[i] }; });
      if (sort) {
        var col = cols.find(function (c) { return c.key === sort.key; });
        var get = col && col.sortValue ? col.sortValue : function (r) { return r[sort.key]; };
        list.sort(function (a, b) {
          var x = get(a.r), y = get(b.r);
          var d = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          return sort.dir === 'asc' ? d : -d;
        });
      }
      return list;
    }, [rows, ids, cols, sort]);
    var n = shown.length;
    var span = cols.length + (p.selectable ? 1 : 0);

    function colOf(key) { return cols.find(function (c) { return c.key === key; }); }
    function minOf(c) { return c.minWidth != null ? c.minWidth : 48; }
    function maxOf(c) { return c.maxWidth != null ? c.maxWidth : Infinity; }
    function measure() {
      var w = {};
      Array.prototype.forEach.call(wrap.current.querySelectorAll('thead th[data-col]'), function (th) { w[th.getAttribute('data-col')] = th.getBoundingClientRect().width; });
      return Object.assign({}, widths, w);
    }
    var aw = useState({}), autoW = aw[0], setAutoW = aw[1];
    React.useLayoutEffect(function () {
      if (!resizable || !wrap.current) return;
      var el = wrap.current;
      function read() {
        var w = {};
        Array.prototype.forEach.call(el.querySelectorAll('thead th[data-col]'), function (th) { w[th.getAttribute('data-col')] = Math.round(th.getBoundingClientRect().width); });
        setAutoW(w);
      }
      read();
      if (typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(read);
      ro.observe(el);
      return function () { ro.disconnect(); };
    }, [resizable, cols.length]);
    function setWidth(key, w, base) {
      var o = Object.assign({}, base);
      o[key] = w;
      setWidths(o);
    }
    function dragStart(e, c) {
      if (e.button !== 0) return;
      e.preventDefault();
      var base = measure();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { id: e.pointerId, key: c.key, x: e.clientX, w: base[c.key], base: base, last: base[c.key] };
      setWidths(base);
      e.currentTarget.classList.add('is-active');
    }
    function dragMove(e, c) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      d.last = Math.round(Math.max(Math.min(minOf(c), d.w), Math.min(maxOf(c), d.w + e.clientX - d.x)));
      setWidth(d.key, d.last, d.base);
    }
    function dragEnd(e) {
      var d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      drag.current = null;
      e.currentTarget.classList.remove('is-active');
      if (d.last !== Math.round(d.w) && p.onColumnResize) p.onColumnResize(d.key, d.last);
    }
    function resizeKey(e, c) {
      var k = e.key, base = measure(), cur = Math.round(base[c.key]), w;
      var step = e.shiftKey ? 50 : 10;
      if (k === 'ArrowRight') w = cur + step;
      else if (k === 'ArrowLeft') w = cur - step;
      else if (k === 'Home') w = minOf(c);
      else if (k === 'End' && maxOf(c) !== Infinity) w = maxOf(c);
      else return;
      e.preventDefault();
      w = Math.max(minOf(c), Math.min(maxOf(c), w));
      setWidth(c.key, w, base);
      if (w !== cur && p.onColumnResize) p.onColumnResize(c.key, w);
    }

    var rh = metrics.rh, hh = metrics.hh, vh = metrics.vh;
    var a = 0, b = n, act = -1;
    if (virtual) {
      var f = Math.min(first, Math.max(0, n - 1));
      a = Math.max(0, f - TABLE_OVERSCAN);
      b = Math.min(n, f + Math.ceil(vh / rh) + TABLE_OVERSCAN + 1);
      act = Math.max(a, Math.min(b - 1, active));
    }
    React.useLayoutEffect(function () {
      var el = wrap.current;
      if (!virtual || !el) return;
      var tr = el.querySelector('tbody tr[data-index]'), th = el.querySelector('thead');
      var next = { rh: tr ? tr.getBoundingClientRect().height || rh : rh, hh: th ? th.getBoundingClientRect().height : hh, vh: el.clientHeight || vh };
      if (Math.abs(next.rh - rh) > 0.5 || Math.abs(next.hh - hh) > 0.5 || next.vh !== vh) setMetrics(next);
    });
    useEffect(function () {
      var el = wrap.current;
      if (!virtual || !el || typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(function () { setMetrics(function (m) { return el.clientHeight && el.clientHeight !== m.vh ? Object.assign({}, m, { vh: el.clientHeight }) : m; }); });
      ro.observe(el);
      return function () { ro.disconnect(); };
    }, [virtual]);
    useEffect(function () {
      var t = pending.current;
      if (t == null || !wrap.current) return;
      var el = wrap.current.querySelector('tr[data-index="' + t + '"]');
      if (el) { pending.current = null; el.focus({ preventScroll: true }); }
      else if (++tries.current > 3) pending.current = null;
    });
    function onScroll(e) {
      if (!virtual) return;
      var f = Math.floor(e.currentTarget.scrollTop / rh);
      if (f !== first) setFirst(f);
    }
    function goTo(t) {
      var el = wrap.current, top = el.scrollTop;
      if (t * rh < top) top = t * rh;
      else if (hh + (t + 1) * rh > top + el.clientHeight) top = hh + (t + 1) * rh - el.clientHeight;
      el.scrollTop = top;
      pending.current = t;
      tries.current = 0;
      setActive(t);
      setFirst(Math.floor(el.scrollTop / rh));
    }
    function rowKey(e) {
      if (e.target !== e.currentTarget) return;
      var i = +e.currentTarget.getAttribute('data-index'), k = e.key, page = Math.max(1, Math.floor((vh - hh) / rh) - 1), t;
      if (k === 'ArrowDown') t = i + 1;
      else if (k === 'ArrowUp') t = i - 1;
      else if (k === 'PageDown') t = i + page;
      else if (k === 'PageUp') t = i - page;
      else if (k === 'Home') t = 0;
      else if (k === 'End') t = n - 1;
      else if (k === ' ' && p.selectable) { e.preventDefault(); toggleRow(shown[i].id); return; }
      else return;
      e.preventDefault();
      goTo(Math.max(0, Math.min(n - 1, t)));
    }

    function renderRow(x, i) {
      var isSel = selSet.has(x.id);
      return h('tr', {
        key: x.id, className: isSel ? 'is-selected' : undefined,
        'data-index': virtual ? i : undefined, 'aria-rowindex': virtual ? i + 2 : undefined,
        tabIndex: virtual ? (i === act ? 0 : -1) : undefined,
        onFocus: virtual ? function () { if (active !== i) setActive(i); } : undefined,
        onKeyDown: virtual ? rowKey : undefined
      },
        p.selectable && h('td', { className: 'g-table-check' },
          h('label', { className: 'g-check' },
            h('input', { type: 'checkbox', className: 'g-check-input', checked: isSel, tabIndex: virtual ? -1 : undefined, 'aria-label': t('table.selectRow'), onChange: function () { toggleRow(x.id); } }),
            checkBox())),
        cols.map(function (c) {
          return h('td', { key: c.key, className: c.numeric ? 'g-tnum' : undefined, style: { textAlign: c.align } }, c.render ? c.render(x.r) : x.r[c.key]);
        }));
    }
    function spacer(key, px) {
      return h('tr', { key: key, className: 'g-table-spacer', 'aria-hidden': true, style: { height: px } }, h('td', { colSpan: span, style: { height: px } }));
    }
    var body = [];
    if (n) {
      if (a > 0) body.push(spacer('sp-top', a * rh));
      for (var i = a; i < b; i++) body.push(renderRow(shown[i], i));
      if (b < n) body.push(spacer('sp-bottom', (n - b) * rh));
    } else body = h('tr', null, h('td', { colSpan: span, className: 'g-table-empty' }, p.empty || t('table.empty')));

    var total = null;
    if (resizable && cols.length && cols.every(function (c) { return widths[c.key] != null; })) {
      total = cols.reduce(function (s, c) { return s + widths[c.key]; }, p.selectable ? 40 : 0);
    }
    var maxHeight = p.maxHeight != null ? p.maxHeight : virtual ? 400 : undefined;
    var ctx = { selected: selected, clear: function () { setSelected([]); } };
    var tb = typeof p.toolbar === 'function' ? p.toolbar(ctx) : p.toolbar;

    var grid = h('div', {
      ref: wrap, className: cx('g-table-wrap', sticky && 'g-scroll', !tb && p.className), style: maxHeight != null ? { maxHeight: maxHeight } : undefined, onScroll: virtual ? onScroll : undefined,
      tabIndex: sticky && !virtual ? 0 : undefined, role: sticky && !virtual && p.caption ? 'region' : undefined, 'aria-label': sticky && !virtual && p.caption ? p.caption : undefined
    },
      h('table', { className: cx('g-table', sticky && 'g-table--sticky', virtual && 'g-table--virtual', resizable && 'g-table--fixed'), style: total != null ? { width: total } : undefined, 'aria-rowcount': virtual && n ? n + 1 : undefined },
        p.caption && h('caption', { className: 'g-sr' }, p.caption),
        h('thead', null, h('tr', { 'aria-rowindex': virtual ? 1 : undefined },
          p.selectable && h('th', { scope: 'col', className: 'g-table-check' },
            h('label', { className: 'g-check' },
              h('input', { type: 'checkbox', ref: head, className: 'g-check-input', checked: all, 'aria-label': t('table.selectAll'), onChange: function () { setSelected(all ? [] : ids); } }),
              checkBox())),
          cols.map(function (c) {
            var on = sort && sort.key === c.key;
            var name = typeof c.label === 'string' ? c.label : c.key;
            return h('th', {
              key: c.key, scope: 'col', 'data-col': c.key, style: { width: widths[c.key] != null ? widths[c.key] : c.width, textAlign: c.align },
              'aria-sort': on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
            }, c.sortable
              ? h('button', { type: 'button', className: 'g-sort', onClick: function () { sortBy(c.key); } },
                c.label, h(Icon, { name: 'caret', className: cx('g-sort-icon', on && 'is-' + sort.dir) }))
              : c.label,
              resizable && c.resizable !== false && h('span', {
                role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('table.resize', { name: name }), tabIndex: 0, className: 'g-col-resize',
                'aria-valuenow': widths[c.key] != null ? Math.round(widths[c.key]) : autoW[c.key], 'aria-valuemin': minOf(c), 'aria-valuemax': maxOf(c) === Infinity ? undefined : maxOf(c),
                onFocus: function () { if (widths[c.key] == null) setWidths(measure()); },
                onPointerDown: function (e) { dragStart(e, c); }, onPointerMove: function (e) { dragMove(e, c); },
                onPointerUp: dragEnd, onPointerCancel: dragEnd, onLostPointerCapture: dragEnd,
                onKeyDown: function (e) { resizeKey(e, c); }
              }));
          }))),
        h('tbody', null, body)));

    return tb
      ? h(TableCtx.Provider, { value: ctx }, h('div', { className: cx('g-table-box', p.className) }, tb, grid))
      : grid;
  }

  function TableToolbar(p) {
    var t = useT();
    var ctx = React.useContext(TableCtx);
    var qs = useControlled(p.search, p.defaultSearch || ''), q = qs[0], setQ = qs[1];
    var selCount = p.selectedCount != null ? p.selectedCount : ctx ? ctx.selected.length : 0;
    var clear = p.onClearSelection || (ctx && ctx.clear);
    return h('div', { className: cx('g-table-toolbar', selCount > 0 && 'is-selecting', p.className) },
      h('div', { className: 'g-table-tools' },
        p.onSearchChange && h('div', { className: 'g-table-search' },
          h(Input, {
            type: 'search', value: q, placeholder: p.searchPlaceholder || t('table.search'), 'aria-label': p.searchLabel || t('table.search'), prefix: h(Icon, { name: 'search' }),
            onChange: function (e) { setQ(e.target.value); p.onSearchChange(e.target.value); }
          })),
        p.filters && h(ToggleGroup, {
          items: p.filters, type: p.filterType, label: p.filterLabel || t('table.filters'), value: p.filterValue, defaultValue: p.defaultFilterValue, onChange: p.onFilterChange
        })),
      h('div', { className: 'g-table-tools' },
        h('span', { className: 'g-table-count', role: 'status' }, selCount > 0 ? t('table.selected', { n: selCount }) : null),
        selCount > 0 ? p.bulkActions : p.children,
        selCount > 0 && clear && h(Button, { variant: 'ghost', onClick: clear }, t('table.clear'))));
  }

  function DataList(p) {
    return h('dl', { className: cx('g-datalist', p.className) }, (p.items || []).map(function (it, i) {
      return h('div', { key: i, className: 'g-datalist-row' }, h('dt', null, it.label), h('dd', null, it.value));
    }));
  }

  function Avatar(p) {
    var t = useT();
    var fs = useState(false), failed = fs[0], setFailed = fs[1];
    var initials = (p.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
    return h('span', { className: cx('g-avatar', 'g-avatar--' + (p.size || 'md'), p.className), role: 'img', 'aria-label': p.name || t('avatar.label') },
      p.src && !failed ? h('img', { src: p.src, alt: '', onError: function () { setFailed(true); } }) : (initials || h(Icon, { name: 'user' })));
  }

  function Separator(p) {
    var v = p.orientation === 'vertical';
    return h(v ? 'span' : 'hr', { className: cx('g-sep', v && 'g-sep--v', p.className), role: v ? 'separator' : undefined, 'aria-orientation': v ? 'vertical' : undefined });
  }

  function Accordion(p) {
    var multi = p.type === 'multiple', auto = useId();
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
    function isOpen(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
    function toggle(v) {
      var nv = multi ? (isOpen(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : (isOpen(v) ? null : v);
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
    return h('div', { className: cx('g-accordion', p.className) }, (p.items || []).map(function (it) {
      var open = isOpen(it.value), id = auto + it.value;
      return h('div', { key: it.value, className: cx('g-acc-item', open && 'is-open') },
        h('h3', { className: 'g-acc-h' },
          h('button', { type: 'button', id: id + 'b', className: 'g-acc-trigger', 'aria-expanded': open, 'aria-controls': id + 'p', disabled: it.disabled, onClick: function () { toggle(it.value); } },
            h('span', null, it.title), h(Icon, { name: 'caret', className: 'g-acc-icon' }))),
        h('div', { id: id + 'p', role: 'region', 'aria-labelledby': id + 'b', className: 'g-acc-panel', inert: open ? undefined : '' },
          h('div', { className: 'g-acc-inner' }, h('div', { className: 'g-acc-content' }, it.content))));
    }));
  }

  function Breadcrumb(p) {
    var t = useT();
    var items = p.items || [];
    return h('nav', { 'aria-label': p.label || t('breadcrumb.label'), className: cx('g-crumbs', p.className) },
      h('ol', null, items.map(function (it, i) {
        var last = i === items.length - 1;
        return h('li', { key: i },
          last ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href, onClick: it.onClick, className: 'g-crumb-link' }, it.label),
          !last && h('span', { className: 'g-crumb-sep', 'aria-hidden': true }, '/'));
      })));
  }

  function CalendarBox(p) {
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var selected = fromISO(value);
    var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
    return h('div', { className: cx('g-cal-box', p.className) },
      h(Calendar, {
        value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
        min: fromISO(p.min), max: fromISO(p.max), onClose: function () {},
        onSelect: function (d) { var v = toISO(d); setValue(v); setFocus(d); if (p.onChange) p.onChange(v); }
      }));
  }

  function Command(p) {
    var t = useT();
    var auto = useId();
    var qs = useState(p.defaultQuery || ''), query = qs[0], setQuery = qs[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var list = useRef(null), input = useRef(null);
    var q = norm(query.trim()), flat = [];
    var groups = (p.groups || []).map(function (g) {
      var items = g.items.filter(function (it) { return !q || norm(it.label + ' ' + (it.keywords || '')).indexOf(q) >= 0; });
      return { label: g.label, items: items.map(function (it) { flat.push(it); return { it: it, i: flat.length - 1 }; }) };
    }).filter(function (g) { return g.items.length; });

    useEffect(function () { if (p.autoFocus && input.current) input.current.focus({ preventScroll: true }); }, []);
    useEffect(function () {
      var l = list.current, el = l && l.querySelector('[data-i="' + active + '"]');
      if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [active]);

    function run(it) { if (!it || it.disabled) return; if (it.onSelect) it.onSelect(); if (p.onSelect) p.onSelect(it); }
    function onKey(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(active + 1, flat.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      else if (e.key === 'Enter') { e.preventDefault(); run(flat[active]); }
      else if (e.key === 'Escape' && p.onClose) { e.preventDefault(); p.onClose(); }
    }

    return h('div', { className: cx('g-command', p.className) },
      h('div', { className: 'g-command-search' },
        h(Icon, { name: 'search' }),
        h('input', {
          ref: input, className: 'g-command-input', role: 'combobox', 'aria-expanded': true,
          'aria-controls': auto + 'l', 'aria-activedescendant': flat[active] ? auto + 'o' + active : undefined,
          'aria-label': p.label || t('command.search'), placeholder: p.placeholder || t('command.placeholder'),
          value: query, onChange: function (e) { setQuery(e.target.value); setActive(0); }, onKeyDown: onKey
        })),
      h('div', { id: auto + 'l', role: 'listbox', ref: list, className: 'g-command-list', 'aria-label': p.label || t('command.list') },
        groups.length ? groups.map(function (g, gi) {
          return h('div', { key: gi, role: 'group', 'aria-label': g.label, className: 'g-command-group' },
            g.label && h('div', { className: 'g-menu-label', 'aria-hidden': true }, g.label),
            g.items.map(function (x) {
              return h('div', {
                key: x.i, id: auto + 'o' + x.i, 'data-i': x.i, role: 'option',
                'aria-selected': x.i === active, 'aria-disabled': x.it.disabled || undefined,
                className: cx('g-menu-item', x.i === active && 'is-active'),
                onPointerMove: function () { setActive(x.i); },
                onClick: function () { run(x.it); }
              },
                x.it.icon && h(Icon, { name: x.it.icon }),
                h('span', { className: 'g-menu-text' }, x.it.label),
                x.it.shortcut && h('kbd', { className: 'g-menu-kbd' }, x.it.shortcut));
            }));
        }) : h('div', { className: 'g-command-empty' }, p.emptyText || t('command.empty'))));
  }

  function CommandDialog(p) {
    var t = useT();
    var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpenRaw = vs[1];
    function setOpen(v) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }
    useEffect(function () {
      if (!p.hotkey) return;
      function onKey(e) { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === p.hotkey) { e.preventDefault(); setOpen(!open); } }
      document.addEventListener('keydown', onKey);
      return function () { document.removeEventListener('keydown', onKey); };
    }, [open, p.hotkey]);
    if (!open) return null;
    return h('div', { className: 'g-overlay g-overlay--top', onPointerDown: function (e) { if (e.target === e.currentTarget) setOpen(false); } },
      h('div', { role: 'dialog', 'aria-modal': true, 'aria-label': p.label || t('command.dialog'), className: 'g-dialog g-command-dialog' },
        h(Command, Object.assign({}, p, {
          autoFocus: true,
          onClose: function () { setOpen(false); },
          onSelect: function (it) { setOpen(false); if (p.onSelect) p.onSelect(it); }
        }))));
  }

  function Sheet(p) {
    return h(Dialog, Object.assign({}, p, { side: p.side || 'right' }));
  }

  var toasts = { items: [], subs: [], id: 0 };
  function emitToasts() { toasts.subs.forEach(function (f) { f(toasts.items.slice()); }); }
  function dismissToast(id) { toasts.items = toasts.items.filter(function (t) { return t.id !== id; }); emitToasts(); }
  function toast(t) {
    var id = ++toasts.id;
    var item = Object.assign({ id: id, tone: 'neutral', duration: 5000 }, typeof t === 'string' ? { title: t } : t);
    toasts.items = toasts.items.concat(item).slice(-3);
    emitToasts();
    if (item.duration !== Infinity) setTimeout(function () { dismissToast(id); }, item.duration);
    return id;
  }

  function Toaster() {
    var t = useT();
    var s = useState(toasts.items), items = s[0], set = s[1];
    useEffect(function () {
      toasts.subs.push(set);
      return function () { toasts.subs = toasts.subs.filter(function (f) { return f !== set; }); };
    }, []);
    return h('div', { className: 'g-toaster', role: 'region', 'aria-label': t('toast.region') }, items.map(function (x) {
      return h('div', { key: x.id, role: x.tone === 'danger' ? 'alert' : 'status', className: cx('g-toast', 'g-toast--' + x.tone) },
        x.tone !== 'neutral' && h(Icon, { name: ALERT_ICON[x.tone] }),
        h('div', { className: 'g-toast-body' },
          h('strong', { className: 'g-toast-title' }, x.title),
          x.description && h('div', { className: 'g-toast-desc' }, x.description)),
        x.action && h(Button, { size: 'sm', onClick: function () { x.action.onClick(); dismissToast(x.id); } }, x.action.label),
        h('button', { type: 'button', className: 'g-btn g-btn--ghost g-btn--sm g-btn--icon', 'aria-label': t('toast.dismiss'), onClick: function () { dismissToast(x.id); } }, h(Icon, { name: 'close' })));
    }));
  }

  function Toggle(p) {
    var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
    var rest = omit(p, ['pressed', 'defaultPressed', 'onChange', 'icon', 'className', 'children', 'size']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      'aria-pressed': on,
      className: cx('g-btn g-toggle', 'g-btn--' + (p.size || 'md'), !p.children && 'g-btn--icon', p.className),
      onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
    }), p.icon && h(Icon, { name: p.icon }), p.children);
  }

  function ToggleGroup(p) {
    var multi = p.type !== 'single';
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
    function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
    function toggle(v) {
      var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : (isOn(v) ? null : v);
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
    return h('div', { role: 'group', 'aria-label': p.label, className: cx('g-group', p.className) }, (p.items || []).map(function (it) {
      return h('button', {
        key: it.value, type: 'button', 'aria-pressed': isOn(it.value), disabled: it.disabled,
        'aria-label': it.label ? undefined : it['aria-label'],
        className: cx('g-btn g-toggle', 'g-btn--' + (p.size || 'md'), !it.label && 'g-btn--icon'),
        onClick: function () { toggle(it.value); }
      }, it.icon && h(Icon, { name: it.icon }), it.label);
    }));
  }

  function pageList(page, count) {
    var out = [], i;
    if (count <= 7) { for (i = 1; i <= count; i++) out.push(i); return out; }
    var s = page <= 3 ? 2 : page >= count - 2 ? count - 4 : page - 1;
    var e = page <= 3 ? 5 : page >= count - 2 ? count - 1 : page + 1;
    out.push(1);
    if (s > 2) out.push('gap-s');
    for (i = s; i <= e; i++) out.push(i);
    if (e < count - 1) out.push('gap-e');
    out.push(count);
    return out;
  }

  function Pagination(p) {
    var t = useT();
    var vs = useControlled(p.page, p.defaultPage || 1), page = vs[0], setPage = vs[1];
    var count = p.pageCount || 1;
    function go(n) { if (n < 1 || n > count || n === page) return; setPage(n); if (p.onChange) p.onChange(n); }
    return h('nav', { 'aria-label': p.label || t('pagination.label'), className: cx('g-pagination', p.className) },
      h('div', { className: 'g-group' },
        h('button', { type: 'button', className: 'g-btn g-btn--md g-btn--icon', 'aria-label': p.previousLabel || t('pagination.previous'), disabled: page <= 1, onClick: function () { go(page - 1); } }, h(Icon, { name: 'left' })),
        pageList(page, count).map(function (n) {
          if (typeof n === 'string') return h('span', { key: n, className: 'g-btn g-btn--md g-page g-page-gap', 'aria-hidden': true }, '…');
          return h('button', {
            key: n, type: 'button', 'aria-current': n === page ? 'page' : undefined,
            className: cx('g-btn g-btn--md g-page g-tnum', n === page && 'g-btn--primary'),
            onClick: function () { go(n); }
          }, n);
        }),
        h('button', { type: 'button', className: 'g-btn g-btn--md g-btn--icon', 'aria-label': p.nextLabel || t('pagination.next'), disabled: page >= count, onClick: function () { go(page + 1); } }, h(Icon, { name: 'right' }))));
  }

  function EmptyState(p) {
    return h('div', { className: cx('g-empty-state', p.className) },
      h('span', { className: 'g-empty-icon', 'aria-hidden': true }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
      h('p', { className: 'g-empty-title' }, p.title),
      p.description && h('p', { className: 'g-empty-desc' }, p.description),
      p.action && h('div', { className: 'g-empty-action' }, p.action));
  }

  function InputOTP(p) {
    var t = useT();
    var len = p.length || 6, auto = useId(), id = p.id || auto;
    var alnum = p.pattern === 'alphanumeric';
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var refs = useRef([]), pending = useRef(null);
    useEffect(function () { if (pending.current != null) { focusAt(pending.current); pending.current = null; } }, [value]);
    function clean(s) { return (alnum ? s.replace(/[^0-9a-z]/gi, '').toUpperCase() : s.replace(/\D/g, '')); }
    function update(v) {
      v = v.slice(0, len);
      setValue(v);
      if (p.onChange) p.onChange(v);
      if (v.length === len && p.onComplete) p.onComplete(v);
    }
    function focusAt(i) { var el = refs.current[Math.max(0, Math.min(len - 1, i))]; if (el) { el.focus(); el.select(); } }
    function onChange(i, e) {
      var t = clean(e.target.value), old = value.charAt(i);
      if (!t) return;
      if (old && t.length > 1 && t.charAt(0) === old) t = t.slice(1);
      var at = Math.min(i, value.length);
      pending.current = at + t.length;
      update(value.slice(0, at) + t + value.slice(at + t.length));
    }
    function onKey(i, e) {
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (i < value.length) { update(value.slice(0, i) + value.slice(i + 1)); }
        else if (i > 0) { pending.current = i - 1; update(value.slice(0, i - 1)); }
      }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); focusAt(i - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); focusAt(Math.min(i + 1, value.length)); }
    }
    var size = p.groupSize || len, cells = [];
    for (var i = 0; i < len; i++) cells.push(i);
    var groups = [];
    for (var g = 0; g < len; g += size) groups.push(cells.slice(g, g + size));

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-otp', role: 'group', 'aria-label': p.label ? undefined : t('otp.label') },
        groups.map(function (cellsOf, gi) {
          return h(React.Fragment, { key: gi },
            gi > 0 && h('span', { className: 'g-otp-sep', 'aria-hidden': true }),
            h('div', { className: 'g-otp-group' }, cellsOf.map(function (ci) {
              return h('input', {
                key: ci, id: ci === 0 ? id : undefined, ref: function (el) { refs.current[ci] = el; },
                className: 'g-input g-otp-cell', value: value.charAt(ci), disabled: p.disabled,
                inputMode: alnum ? 'text' : 'numeric', autoComplete: ci === 0 ? 'one-time-code' : 'off',
                'aria-label': t('otp.character', { i: ci + 1, n: len }),
                'aria-invalid': p.error ? true : undefined,
                onFocus: function (e) { if (ci > value.length) focusAt(value.length); else e.target.select(); },
                onChange: function (e) { onChange(ci, e); },
                onKeyDown: function (e) { onKey(ci, e); }
              });
            })));
        })));
  }

  function Sidebar(p) {
    var t = useT();
    return h('nav', { 'aria-label': p.label || t('sidebar.label'), className: cx('g-sidebar', p.className) },
      p.header && h('div', { className: 'g-sidebar-head' }, p.header),
      h('div', { className: 'g-sidebar-body g-scroll' }, (p.sections || []).map(function (s, si) {
        return h('div', { key: si, className: 'g-sidebar-section' },
          s.label && h('div', { className: 'g-menu-label' }, s.label),
          h('ul', null, s.items.map(function (it, i) {
            return h('li', { key: i },
              h(it.href ? 'a' : 'button', {
                type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick,
                'aria-current': it.active ? 'page' : undefined, className: 'g-side-item'
              },
                it.icon && h(Icon, { name: it.icon }),
                h('span', { className: 'g-menu-text' }, it.label),
                it.badge != null && h('span', { className: 'g-side-badge' }, it.badge)));
          })));
      })),
      p.footer && h('div', { className: 'g-sidebar-foot' }, p.footer));
  }

  function NativeSelect(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'options', 'placeholder']);
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-native' },
        h('select', Object.assign({}, rest, {
          id: id, className: cx('g-input g-native-select', p.className),
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
        }),
          p.placeholder && h('option', { value: '', disabled: true }, p.placeholder),
          (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); })),
        h(Icon, { name: 'caret', className: 'g-native-icon' })));
  }

  function List(p) {
    return h('ul', { className: cx('g-listview', p.className), 'aria-label': p.label }, (p.items || []).map(function (it, i) {
      var inner = [
        it.leading && h('span', { key: 'l', className: 'g-li-lead' }, it.leading),
        h('span', { key: 't', className: 'g-li-text' },
          h('span', { className: 'g-li-title' }, it.title),
          it.description && h('span', { className: 'g-li-desc' }, it.description)),
        it.trailing && h('span', { key: 'r', className: 'g-li-trail' }, it.trailing)
      ];
      return h('li', { key: it.id != null ? it.id : i },
        it.onClick || it.href
          ? h(it.href ? 'a' : 'button', { type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick, className: 'g-li g-li--action' }, inner)
          : h('div', { className: 'g-li' }, inner));
    }));
  }

  function Carousel(p) {
    var t = useT();
    var track = useRef(null);
    var kids = React.Children.toArray(p.children);
    function step(dir) {
      var t = track.current;
      if (!t || !t.firstChild) return;
      var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      t.scrollBy({ left: dir * t.firstChild.getBoundingClientRect().width, behavior: smooth ? 'smooth' : 'auto' });
    }
    return h('section', {
      className: cx('g-carousel', p.className), 'aria-roledescription': 'carousel', 'aria-label': p.label,
      onKeyDown: function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      }
    },
      h('div', { className: 'g-carousel-track', ref: track, tabIndex: 0, style: { '--g-slide': p.slideWidth || '80%' } },
        kids.map(function (k, i) {
          return h('div', { key: i, className: 'g-carousel-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': t('carousel.slide', { i: i + 1, n: kids.length }) }, k);
        })),
      h('div', { className: 'g-carousel-nav g-group' },
        h(IconButton, { icon: 'left', 'aria-label': t('carousel.previous'), onClick: function () { step(-1); } }),
        h(IconButton, { icon: 'right', 'aria-label': t('carousel.next'), onClick: function () { step(1); } })));
  }

  function moveItem(arr, from, to) {
    var a = arr.slice();
    a.splice(to, 0, a.splice(from, 1)[0]);
    return a;
  }

  var HOLD_MS = 300, HOLD_SLOP = 8, activeHold = null;
  function holdBlock(ev) { if (activeHold && activeHold.armed && ev.cancelable) ev.preventDefault(); }
  // A touchmove listener must exist before the touch starts, or the browser sends the moves as non-cancelable.
  function useHoldGuard(ref) {
    useEffect(function () {
      var el = ref.current;
      el.addEventListener('touchmove', holdBlock, { passive: false });
      return function () { el.removeEventListener('touchmove', holdBlock); };
    }, []);
  }
  function dragHold(e, card, immediate) {
    var hold = { armed: immediate || e.pointerType !== 'touch', t: 0 }, el = e.target, x = e.clientX, y = e.clientY;
    activeHold = hold;
    hold.slipped = function (ev) {
      var dx = ev.clientX - x, dy = ev.clientY - y;
      return !hold.armed && Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP;
    };
    hold.end = function () {
      clearTimeout(hold.t);
      card.classList.remove('is-armed');
      el.removeEventListener('touchmove', holdBlock);
      if (activeHold === hold) activeHold = null;
    };
    if (!hold.armed) hold.t = setTimeout(function () {
      hold.armed = true;
      card.classList.add('is-armed');
      el.addEventListener('touchmove', holdBlock, { passive: false });
    }, HOLD_MS);
    return hold;
  }

  function Sortable(p) {
    var t = useT();
    var vs = useControlled(p.items, p.defaultItems || []), list = vs[0], setList = vs[1];
    var ds = useState(null), drag = ds[0], setDrag = ds[1];
    var ms = useState(''), msg = ms[0], setMsg = ms[1];
    var auto = useId();
    var els = useRef({}), prev = useRef({}), slots = useRef([]), dragRef = useRef(null), rootRef = useRef(null);
    dragRef.current = drag;
    useHoldGuard(rootRef);
    var layout = p.layout || 'vertical';
    var name = p.itemLabel || function (it) { return String(it.label || it.title || it.id); };
    var order = drag ? moveItem(list, drag.from, drag.over) : list;

    // FLIP: items that changed slot start at their old position and slide to the new one.
    React.useLayoutEffect(function () {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var next = {}, sx = window.scrollX, sy = window.scrollY;
      Object.keys(els.current).forEach(function (id) {
        var el = els.current[id];
        var r = el.getBoundingClientRect();
        next[id] = { x: r.left + sx, y: r.top + sy };
        var o = prev.current[id];
        if (!o || reduce || (drag && !drag.kb && String(drag.id) === id)) return;
        var dx = o.x - next[id].x, dy = o.y - next[id].y;
        if (!dx && !dy) return;
        el.style.transition = 'none';
        el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
        el.getBoundingClientRect();
        el.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)';
        el.style.transform = '';
      });
      prev.current = next;
      if (drag && drag.kb) {
        var f = els.current[String(drag.id)], t = f && (f.querySelector('.g-sort-handle') || f);
        if (t && document.activeElement !== t) t.focus({ preventScroll: true });
      }
    });

    function measure() {
      var sx = window.scrollX, sy = window.scrollY;
      slots.current = list.map(function (it) {
        var r = els.current[String(it.id)].getBoundingClientRect();
        return { x: r.left + sx, y: r.top + sy, w: r.width, h: r.height };
      });
    }
    function target(px, py) {
      var s = slots.current, best = 0, bd = Infinity;
      for (var i = 0; i < s.length; i++) {
        var cx = s[i].x + s[i].w / 2, cy = s[i].y + s[i].h / 2;
        var d = layout === 'vertical' ? Math.abs(cy - py) : layout === 'horizontal' ? Math.abs(cx - px) : (cx - px) * (cx - px) + (cy - py) * (cy - py);
        if (d < bd) { bd = d; best = i; }
      }
      return best;
    }
    function commit(from, to, item) {
      if (from !== to) {
        var next = moveItem(list, from, to);
        setList(next);
        if (p.onChange) p.onChange(next);
        setMsg(t('sortable.moved', { name: name(item), pos: to + 1, n: list.length }));
      } else setMsg(t('sortable.dropped', { name: name(item) }));
    }

    function onPointerDown(e, item, index) {
      if (e.button !== 0 || p.disabled) return;
      if (!p.handle && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
      var startX = e.clientX, startY = e.clientY, pid = e.pointerId, started = false;
      var r = els.current[String(item.id)].getBoundingClientRect();
      var hold = dragHold(e, els.current[String(item.id)], !!p.handle);
      function move(ev) {
        if (ev.pointerId !== pid) return;
        if (!hold.armed) {
          if (hold.slipped(ev)) stop();
          return;
        }
        if (!started) {
          if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
          started = true;
          measure();
          document.body.classList.add('g-dragging');
          setMsg(t('sortable.picked', { name: name(item) }));
        }
        ev.preventDefault();
        if (ev.clientY < 48) window.scrollBy(0, -12);
        else if (ev.clientY > window.innerHeight - 48) window.scrollBy(0, 12);
        var over = target(ev.clientX + window.scrollX, ev.clientY + window.scrollY);
        setDrag({ id: item.id, from: index, over: over, x: ev.clientX, y: ev.clientY, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height });
      }
      function stop() {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        hold.end();
      }
      function up(ev) {
        if (ev.pointerId !== pid) return;
        stop();
        document.body.classList.remove('g-dragging');
        if (!started) return;
        var d = dragRef.current;
        if (d) commit(d.from, ev.type === 'pointercancel' ? d.from : d.over, item);
        setDrag(null);
      }
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
    }

    function onKey(e, item, index) {
      var d = drag;
      if (e.key === ' ' || e.key === 'Enter') {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (d && d.kb) { commit(d.from, d.over, item); setDrag(null); }
        else {
          measure();
          setDrag({ id: item.id, from: index, over: index, kb: true });
          setMsg(t('sortable.pickedKeyboard', { name: name(item), pos: index + 1, n: list.length }));
        }
        return;
      }
      if (!d || !d.kb) return;
      if (e.key === 'Escape' || e.key === 'Tab') {
        if (e.key === 'Escape') e.preventDefault();
        setDrag(null);
        setMsg(t('sortable.cancelled'));
        return;
      }
      var cols = 1;
      if (layout === 'grid') {
        var s = slots.current;
        cols = s.filter(function (x) { return Math.abs(x.y - s[0].y) < 1; }).length || 1;
      }
      var step = {
        ArrowUp: layout === 'horizontal' ? 0 : -cols, ArrowDown: layout === 'horizontal' ? 0 : cols,
        ArrowLeft: layout === 'vertical' ? 0 : -1, ArrowRight: layout === 'vertical' ? 0 : 1
      }[e.key];
      if (!step) return;
      e.preventDefault();
      var over = Math.max(0, Math.min(list.length - 1, d.over + step));
      setDrag(Object.assign({}, d, { over: over }));
      setMsg(t('sortable.position', { name: name(item), pos: over + 1, n: list.length }));
    }

    function content(it) {
      return h('div', { className: 'g-sortable-content' }, p.renderItem ? p.renderItem(it) : name(it));
    }
    var ghostItem = drag && !drag.kb ? list[drag.from] : null;

    return h('div', { ref: rootRef, className: cx('g-sortable', 'g-sortable--' + layout, p.className), style: layout === 'grid' ? { '--g-min': (p.minWidth || 160) + 'px' } : undefined },
      h('p', { id: auto + 'help', className: 'g-sr' }, t('sortable.help')),
      h('ul', { className: 'g-sortable-list', 'aria-label': p.label }, order.map(function (it) {
        var id = String(it.id);
        var idx = list.findIndex(function (x) { return x.id === it.id; });
        var isDrag = drag && drag.id === it.id;
        var handlers = {
          tabIndex: p.disabled ? -1 : 0,
          'aria-roledescription': t('sortable.item'),
          'aria-describedby': auto + 'help',
          'aria-pressed': isDrag && drag.kb ? true : undefined,
          onPointerDown: function (e) { onPointerDown(e, it, idx); },
          onKeyDown: function (e) { onKey(e, it, idx); }
        };
        return h('li', Object.assign({
          key: id,
          ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; },
          className: cx('g-sortable-item', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && 'g-sortable-grab')
        }, p.handle ? {} : handlers),
          p.handle && h('button', Object.assign({ type: 'button', className: 'g-sort-handle', 'aria-label': t('sortable.reorder', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
          content(it));
      })),
      ghostItem && h('div', {
        className: 'g-sort-ghost', 'aria-hidden': true,
        style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
      }, h('div', { className: 'g-sortable-item' },
        p.handle && h('span', { className: 'g-sort-handle' }, h(Icon, { name: 'grip' })),
        content(ghostItem))),
      h('div', { className: 'g-sr', 'aria-live': 'assertive' }, msg));
  }

  // part: audio
  // @exports Meter, Knob, Fader, ChannelStrip, Spectrum, Waveform, Transport, XYPad
  function audioClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function audioSnap(v, lo, hi, step) {
    var r = Math.round((v - lo) / step) * step + lo;
    return audioClamp(Math.round(r * 10000) / 10000, lo, hi);
  }
  function audioDb(v, min) {
    if (v <= min) return '-inf';
    return (Math.abs(v) < 0.05 ? '0.0' : (v > 0 ? '+' : '') + v.toFixed(1)) + ' dB';
  }
  function audioKey(e, v, lo, hi, step) {
    var k = e.key, n;
    if (k === 'ArrowUp' || k === 'ArrowRight') n = v + step;
    else if (k === 'ArrowDown' || k === 'ArrowLeft') n = v - step;
    else if (k === 'PageUp') n = v + step * 10;
    else if (k === 'PageDown') n = v - step * 10;
    else if (k === 'Home') n = lo;
    else if (k === 'End') n = hi;
    else return null;
    return audioClamp(n, lo, hi);
  }

  function Meter(p) {
    var t = useT();
    var db = p.unit !== 'linear';
    var min = p.min != null ? p.min : db ? -60 : 0, max = p.max != null ? p.max : db ? 0 : 1;
    var vert = p.orientation !== 'horizontal';
    var n = p.segments || (vert ? 24 : 32);
    var vals = Array.isArray(p.value) ? p.value : [p.value == null ? min : p.value];
    var fmt = function (v) { return db ? audioDb(v, min) : v.toFixed(2); };
    var frac = function (v) { return audioClamp((v - min) / (max - min), 0, 1); };
    var fracs = vals.map(frac);
    var warn = frac(p.warnAt != null ? p.warnAt : db ? -12 : 0.7), clip = frac(p.clipAt != null ? p.clipAt : db ? -3 : 0.92);
    var peakOn = p.peak !== false, tick = p.peakStyle === 'tick';
    var cs = useState(false), clipped = cs[0], setClipped = cs[1];
    var ps = useState([]), peaks = ps[0], setPeaks = ps[1];
    var pk = useRef({ v: [], t: [], last: 0, raf: 0, fracs: fracs, n: n, hold: 0, decay: 0, tick: false, set: null });
    var key = fracs.join(',');
    pk.current.fracs = fracs; pk.current.n = n; pk.current.set = setPeaks;
    pk.current.hold = p.peakHold != null ? p.peakHold : tick ? 1500 : 1200;
    pk.current.tick = tick;
    pk.current.decay = p.peakDecay != null ? p.peakDecay : 0.5;

    useEffect(function () {
      if (!peakOn) return;
      var s = pk.current, now = performance.now();
      fracs.forEach(function (f, i) {
        if (s.v[i] == null || f >= s.v[i]) { s.v[i] = f; s.t[i] = now; }
      });
      if (s.raf) return;
      s.last = now;
      function tick(t) {
        var dt = (t - s.last) / 1000, busy = false, idx = [];
        s.last = t;
        s.fracs.forEach(function (f, i) {
          if (s.v[i] > f) {
            busy = true;
            if (t - s.t[i] > s.hold) s.v[i] = Math.max(f, s.v[i] - s.decay * dt);
          }
          var cell = Math.ceil(s.v[i] * s.n - 1e-9) - 1;
          if (s.tick) idx.push(s.v[i] > f + 0.004 ? Math.round(s.v[i] * 1000) / 1000 : -1);
          else idx.push(s.v[i] > f && cell >= Math.ceil(f * s.n - 1e-9) ? cell : -1);
        });
        s.set(function (old) { return old.join() === idx.join() ? old : idx; });
        s.raf = busy ? requestAnimationFrame(tick) : 0;
      }
      s.raf = requestAnimationFrame(tick);
    }, [key, peakOn, tick]);
    useEffect(function () { return function () { cancelAnimationFrame(pk.current.raf); pk.current.raf = 0; }; }, []);

    var top = Math.max.apply(null, vals);
    var hit = p.clip && top >= max - (max - min) * 0.002;
    useEffect(function () { if (hit && !clipped) setClipped(true); }, [hit, clipped]);
    var names = vals.length > 1 ? [t('audio.left'), t('audio.right')] : [];
    var text = vals.map(function (v, i) { return (names[i] ? names[i] + ' ' : '') + fmt(v); }).join(', ');
    var meter = h('div', {
      role: 'meter', className: cx('g-meter', vert ? 'g-meter--v' : 'g-meter--h', p.className),
      'aria-label': p.label || t('meter.label'), 'aria-valuemin': min, 'aria-valuemax': max,
      'aria-valuenow': Math.round(audioClamp(top, min, max) * 100) / 100, 'aria-valuetext': text,
      style: { '--len': (p.length || (vert ? 160 : 200)) + 'px', '--th': (p.thickness || 10) + 'px' }
    }, vals.map(function (v, c) {
      var lit = Math.ceil(fracs[c] * n - 1e-9), cells = [];
      for (var i = 0; i < n; i++) {
        var up = (i + 1) / n;
        cells.push(h('i', {
          key: i,
          className: cx(up > clip + 1e-9 ? 'is-clip' : up > warn + 1e-9 ? 'is-warn' : null, i < lit && 'is-on', peakOn && !tick && peaks[c] === i && 'is-peak')
        }));
      }
      return h('div', { key: c, className: 'g-meter-c', 'aria-hidden': true },
        p.labels && names[c] && h('span', { className: 'g-meter-lab' }, names[c]),
        h('span', { className: 'g-meter-ch' }, cells,
          peakOn && tick && peaks[c] >= 0 && h('b', { className: 'g-meter-tick', style: { '--pk': peaks[c] } })));
    }));
    if (!p.clip) return meter;
    return h('div', { className: cx('g-meter-wrap', vert ? 'is-v' : 'is-h') }, meter,
      h('button', {
        type: 'button', className: cx('g-meter-clip', clipped && 'is-on'),
        'aria-label': t(clipped ? 'meter.clipped' : 'meter.clip', { label: p.label || t('meter.label') }),
        onClick: function () { setClipped(false); if (p.onClipReset) p.onClipReset(); }
      }));
  }

  function Knob(p) {
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step || 1;
    var bipolar = !!p.bipolar && min < 0 && max > 0;
    var def = p.defaultValue != null ? p.defaultValue : bipolar ? 0 : min;
    var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
    var ds = useState(false), drag = ds[0], setDrag = ds[1];
    var dial = useRef(null), wheel = useRef(null), dragRef = useRef(null);

    function commit(v) {
      v = audioSnap(v, min, max, step);
      if (v === value) return;
      setValue(v);
      if (p.onChange) p.onChange(v);
    }
    wheel.current = function (e) {
      e.preventDefault();
      commit(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 5));
    };
    useEffect(function () {
      var el = dial.current;
      function onWheel(e) { if (!p.disabled) wheel.current(e); }
      el.addEventListener('wheel', onWheel, { passive: false });
      return function () { el.removeEventListener('wheel', onWheel); };
    }, [p.disabled]);

    var f = (value - min) / (max - min), c = bipolar ? -min / (max - min) : 0;
    var pt = function (fr, r) {
      var a = (-135 + 270 * fr) * Math.PI / 180;
      return [24 + r * Math.sin(a), 24 - r * Math.cos(a)];
    };
    var arc = function (a, b) {
      var lo = Math.min(a, b), hi = Math.max(a, b);
      if (hi - lo < 0.002) return null;
      var s = pt(lo, 17), e = pt(hi, 17);
      return 'M' + s[0].toFixed(2) + ' ' + s[1].toFixed(2) + 'A17 17 0 ' + ((hi - lo) * 270 > 180 ? 1 : 0) + ' 1 ' + e[0].toFixed(2) + ' ' + e[1].toFixed(2);
    };
    var tip = pt(f, 14), root = pt(f, 5);
    var shown = p.format ? p.format(value) : String(value);
    var text = typeof shown === 'string' ? shown : String(value);

    return h('div', { className: cx('g-knob', 'g-knob--' + (p.size || 'md'), p.disabled && 'is-disabled', p.className) },
      h('div', {
        ref: dial, id: p.id, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: cx('g-knob-dial', drag && 'is-drag'),
        'aria-label': p['aria-label'] || p.label, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': text,
        'aria-disabled': p.disabled || undefined,
        onPointerDown: function (e) {
          if (p.disabled || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = { y: e.clientY, raw: value };
          setDrag(true);
        },
        onPointerMove: function (e) {
          var d = dragRef.current;
          if (!d) return;
          d.raw = audioClamp(d.raw + (d.y - e.clientY) * (max - min) / (e.shiftKey ? 1500 : 150), min, max);
          d.y = e.clientY;
          commit(d.raw);
        },
        onPointerUp: function () { dragRef.current = null; setDrag(false); },
        onPointerCancel: function () { dragRef.current = null; setDrag(false); },
        onKeyDown: function (e) {
          if (p.disabled) return;
          var v = audioKey(e, value, min, max, step);
          if (v == null) return;
          e.preventDefault();
          commit(v);
        },
        onDoubleClick: function () { if (!p.disabled) commit(def); }
      }, h('svg', { viewBox: '0 0 48 48', 'aria-hidden': true, focusable: 'false' },
        h('rect', { className: 'g-knob-body', x: 0.5, y: 0.5, width: 47, height: 47 }),
        h('path', { className: 'g-knob-track', d: arc(0, 1) }),
        bipolar && h('line', { className: 'g-knob-mid', x1: 24, y1: 3.5, x2: 24, y2: 8 }),
        arc(c, f) && h('path', { className: 'g-knob-arc', d: arc(c, f) }),
        h('line', { className: 'g-knob-ind', x1: root[0], y1: root[1], x2: tip[0], y2: tip[1] }))),
      (p.label || p.showValue !== false) && h('div', { className: 'g-knob-txt' },
        p.label && h('span', { className: 'g-knob-lab' }, p.label),
        p.showValue !== false && h('output', { className: 'g-knob-val' }, shown)));
  }

  function audioStops(min, max, ticks) {
    var mid = ticks.filter(function (t) { return t > min && t < max; }).sort(function (a, b) { return b - a; });
    return [max].concat(mid, [min]);
  }
  function audioToFrac(v, s) {
    v = audioClamp(v, s[s.length - 1], s[0]);
    for (var i = 0; i < s.length - 2 && v < s[i + 1]; i++);
    return 1 - (i + (s[i] - v) / (s[i] - s[i + 1])) / (s.length - 1);
  }
  function audioFromFrac(f, s) {
    var g = (1 - audioClamp(f, 0, 1)) * (s.length - 1), i = Math.min(Math.floor(g), s.length - 2);
    return s[i] - (g - i) * (s[i] - s[i + 1]);
  }

  function Fader(p) {
    var t = useT();
    var vert = p.orientation !== 'horizontal';
    var min = p.min == null ? -60 : p.min, max = p.max == null ? 6 : p.max, step = p.step || 0.5;
    var def = p.defaultValue != null ? p.defaultValue : audioClamp(0, min, max);
    var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
    var stops = audioStops(min, max, p.ticks || [0, -6, -12, -24, -40]);
    var len = p.length || (vert ? 200 : 240);
    var track = useRef(null), drag = useRef(null);
    var fmt = p.format || function (v) { return audioDb(v, min); };

    function commit(v) {
      v = audioSnap(v, min, max, step);
      if (v === value) return;
      setValue(v);
      if (p.onChange) p.onChange(v);
    }
    function at(e) {
      var r = track.current.getBoundingClientRect();
      return vert ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
    }
    var fr = audioToFrac(value, stops);
    var meter = p.meter != null && h(Meter, Object.assign({ unit: 'db', orientation: vert ? 'vertical' : 'horizontal', length: len, label: t('fader.level', { label: p.label || t('fader.label') }) }, p.meterProps, { value: p.meter }));

    return h('div', { className: cx('g-fader', vert ? 'g-fader--v' : 'g-fader--h', p.disabled && 'is-disabled', p.className) },
      h('div', { className: 'g-fader-body', style: { '--len': len + 'px' } },
        h('div', { className: 'g-fader-scale', 'aria-hidden': true }, stops.map(function (t, i) {
          return h('span', { key: i, className: cx('g-fader-tick', t === 0 && 'is-zero'), style: { '--p': audioToFrac(t, stops) * 100 + '%' } },
            h('span', null, t <= min ? '-inf' : t > 0 ? '+' + t : String(t)), h('i'));
        })),
        h('div', {
          ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'g-fader-track',
          id: p.id, 'aria-label': p.label || t('fader.volume'), 'aria-orientation': vert ? 'vertical' : 'horizontal',
          'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': String(fmt(value)),
          'aria-disabled': p.disabled || undefined,
          style: { '--p': fr * 100 + '%' },
          onPointerDown: function (e) {
            if (p.disabled || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            var onCap = e.target.classList.contains('g-fader-cap');
            drag.current = { at: at(e), fr: onCap ? fr : at(e) };
            if (!onCap) commit(audioFromFrac(drag.current.fr, stops));
          },
          onPointerMove: function (e) {
            var d = drag.current;
            if (!d) return;
            var a = at(e);
            d.fr = audioClamp(d.fr + (a - d.at) * (e.shiftKey ? 0.1 : 1), 0, 1);
            d.at = a;
            commit(audioFromFrac(d.fr, stops));
          },
          onPointerUp: function () { drag.current = null; },
          onPointerCancel: function () { drag.current = null; },
          onKeyDown: function (e) {
            if (p.disabled) return;
            var v = audioKey(e, value, min, max, step);
            if (v == null) return;
            e.preventDefault();
            commit(v);
          },
          onDoubleClick: function () { if (!p.disabled) commit(def); }
        }, h('span', { className: 'g-fader-cap' })),
        meter),
      p.showValue !== false && h('output', { className: 'g-fader-val' }, fmt(value)));
  }

  function audioPan(v, t) { return v === 0 ? t('audio.center') : t(v < 0 ? 'audio.left' : 'audio.right') + Math.abs(v); }

  function ChannelStrip(p) {
    var t = useT();
    var vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
    var pan = useControlled(p.pan, p.defaultPan || 0);
    var mute = useControlled(p.muted, !!p.defaultMuted);
    var solo = useControlled(p.solo, !!p.defaultSolo);
    var name = p.label;
    return h('div', { role: 'group', 'aria-label': name, className: cx('g-strip', mute[0] && 'is-muted', p.className) },
      h('div', { className: 'g-strip-name', title: name }, name),
      h('div', { className: 'g-strip-pan' },
        h(Knob, {
          size: 'sm', label: t('strip.pan'), 'aria-label': t('strip.panOf', { name: name }), min: -100, max: 100, bipolar: true, disabled: p.disabled,
          value: pan[0], format: function (v) { return audioPan(v, t); },
          onChange: function (v) { pan[1](v); if (p.onPanChange) p.onPanChange(v); }
        })),
      h('div', { className: 'g-strip-fader' },
        h(Fader, {
          label: t('strip.volume', { name: name }), length: p.length || 160, meter: p.level, disabled: p.disabled,
          meterProps: { thickness: 8, label: t('strip.level', { name: name }) },
          value: vol[0], onChange: function (v) { vol[1](v); if (p.onVolumeChange) p.onVolumeChange(v); }
        })),
      h(Group, { label: t('strip.switches', { name: name }), className: 'g-strip-btns' },
        h(Toggle, {
          size: 'sm', disabled: p.disabled, 'aria-label': t('strip.mute', { name: name }), pressed: mute[0],
          onChange: function (v) { mute[1](v); if (p.onMutedChange) p.onMutedChange(v); }
        }, t('strip.muteShort')),
        h(Toggle, {
          size: 'sm', disabled: p.disabled, 'aria-label': t('strip.solo', { name: name }), pressed: solo[0],
          onChange: function (v) { solo[1](v); if (p.onSoloChange) p.onSoloChange(v); }
        }, t('strip.soloShort'))));
  }

  function audioTime(t, ms, total) {
    t = Math.max(0, t || 0);
    var m = Math.floor(t / 60), sec = t - m * 60, hr = 0, s;
    if ((total != null ? total : t) >= 3600) { hr = Math.floor(m / 60); m -= hr * 60; }
    s = (hr ? hr + ':' + pad(m) : pad(m)) + ':' + (ms ? pad(Math.floor(sec)) + '.' + String(Math.floor((sec % 1) * 1000 + 1e-6)).padStart(3, '0') : pad(Math.floor(sec + 1e-6)));
    return s;
  }

  function audioVisible(ref, cb) {
    var seen = false, io = null;
    function sync() { cb(seen && !document.hidden); }
    io = new IntersectionObserver(function (e) { seen = e[0].isIntersecting; sync(); });
    io.observe(ref);
    document.addEventListener('visibilitychange', sync);
    return function () { io.disconnect(); document.removeEventListener('visibilitychange', sync); cb(false); };
  }

  function audioBands(bins, rate, n, fmin, fmax, min) {
    var N = bins.length, bw = rate / 2 / N, out = [], ratio = fmax / fmin;
    for (var k = 0; k < n; k++) {
      var lo = fmin * Math.pow(ratio, k / n) / bw, hi = fmin * Math.pow(ratio, (k + 1) / n) / bw, v = -Infinity;
      if (hi - lo < 1) {
        var x = (lo + hi) / 2, i = Math.min(N - 2, Math.max(0, Math.floor(x))), a = bins[i], b = bins[i + 1];
        v = a + (b - a) * Math.min(1, Math.max(0, x - i));
      } else {
        for (var j = Math.max(0, Math.floor(lo)); j <= Math.min(N - 1, Math.floor(hi)); j++) if (bins[j] > v) v = bins[j];
      }
      out.push(isFinite(v) ? v : min);
    }
    return out;
  }

  function Spectrum(p) {
    var t = useT();
    var min = p.min != null ? p.min : -80, max = p.max != null ? p.max : 0;
    var line = p.mode === 'line';
    var ls = useState(null), live = ls[0], setLive = ls[1];
    var root = useRef(null);
    var an = p.analyser;
    useEffect(function () {
      if (!an) { setLive(null); return; }
      var buf = new Float32Array(an.frequencyBinCount), raf = 0;
      function frame() {
        an.getFloatFrequencyData(buf);
        setLive({ bins: Array.prototype.slice.call(buf), rate: an.context.sampleRate });
        raf = requestAnimationFrame(frame);
      }
      var stop = audioVisible(root.current, function (on) {
        if (on && !raf) raf = requestAnimationFrame(frame);
        if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
      });
      return function () { stop(); cancelAnimationFrame(raf); };
    }, [an]);

    var bins = live ? live.bins : p.bins || [], rate = live ? live.rate : p.sampleRate || 48000;
    var fmin = p.fMin || 20, fmax = Math.min(p.fMax || 20000, rate / 2);
    var n = p.bands || (line ? 120 : 48);
    var vals = bins.length > 1 ? audioBands(bins, rate, n, fmin, fmax, min) : [];
    var span = Math.log(fmax / fmin);
    var px = function (f) { return Math.log(f / fmin) / span; };
    var fr = function (v) { return audioClamp((v - min) / (max - min), 0, 1); };
    var hi = 0;
    vals.forEach(function (v, i) { if (v > vals[hi]) hi = i; });
    var peakF = vals.length ? fmin * Math.pow(fmax / fmin, (hi + 0.5) / n) : 0;
    var summary = vals.length && vals[hi] > min ? t('spectrum.peak', { freq: peakF >= 1000 ? (peakF / 1000).toFixed(1) + ' kHz' : Math.round(peakF) + ' Hz', level: audioDb(vals[hi], min - 1) }) : t('spectrum.none');
    var freqs = [100, 1000, 10000].filter(function (f) { return f > fmin && f < fmax; });
    var rows = [];
    for (var d = max; d >= min; d -= 20) rows.push(d);

    var shape;
    if (line) {
      shape = vals.length ? h('polyline', {
        className: 'g-spec-line', fill: 'none',
        points: vals.map(function (v, i) { return ((i + 0.5) / n * 1000).toFixed(1) + ',' + ((1 - fr(v)) * 100).toFixed(2); }).join(' ')
      }) : null;
    } else {
      shape = vals.map(function (v, i) {
        var f = fr(v) * 100;
        return h('rect', { key: i, className: 'g-spec-bar', x: (i * 1000 / n + 0.75).toFixed(2), width: (1000 / n - 1.5).toFixed(2), y: (100 - f).toFixed(2), height: f.toFixed(2) });
      });
    }

    return h('div', {
      ref: root, role: 'img', 'aria-label': t('spectrum.summary', { label: p.label || t('spectrum.label'), summary: summary }),
      className: cx('g-spec', p.className), style: { '--h': (p.height || 160) + 'px' }
    },
      h('div', { className: 'g-spec-y', 'aria-hidden': true }, rows.map(function (d) {
        return h('span', { key: d, style: { top: (1 - fr(d)) * 100 + '%' } }, d);
      })),
      h('div', { className: 'g-spec-plot', 'aria-hidden': true },
        h('svg', { viewBox: '0 0 1000 100', preserveAspectRatio: 'none', focusable: 'false' },
          rows.map(function (d) { return h('line', { key: 'y' + d, className: 'g-spec-grid', x1: 0, x2: 1000, y1: (1 - fr(d)) * 100, y2: (1 - fr(d)) * 100 }); }),
          freqs.map(function (f) { return h('line', { key: 'x' + f, className: 'g-spec-grid', x1: px(f) * 1000, x2: px(f) * 1000, y1: 0, y2: 100 }); }),
          shape)),
      h('div', { className: 'g-spec-x', 'aria-hidden': true }, freqs.map(function (f) {
        return h('span', { key: f, style: { left: px(f) * 100 + '%' } }, f >= 1000 ? f / 1000 + 'k' : f);
      })));
  }

  var AUDIO_RULER = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600];

  function Waveform(p) {
    var tr = useT();
    var dur = Math.max(0.001, p.duration);
    var pairs = p.format === 'pairs';
    var step = p.step || 1, height = p.height || 96;
    var vs = useControlled(p.value, p.defaultValue || 0), time = audioClamp(vs[0], 0, dur), setTime = vs[1];
    var ss = useControlled(p.selection, p.defaultSelection || null), sel = ss[0], setSel = ss[1];
    var ws = useState(600), w = ws[0], setW = ws[1];
    var track = useRef(null), drag = useRef(null), anchor = useRef(null);

    useEffect(function () {
      var el = track.current;
      setW(el.clientWidth || 600);
      var ro = new ResizeObserver(function () { setW(el.clientWidth || 600); });
      ro.observe(el);
      return function () { ro.disconnect(); };
    }, []);

    function seek(t) {
      t = audioClamp(t, 0, dur);
      if (t === time) return;
      setTime(t);
      if (p.onChange) p.onChange(t);
    }
    function pick(a, b) {
      var next = a == null ? null : { start: Math.min(a, b), end: Math.max(a, b) };
      setSel(next);
      if (p.onSelectionChange) p.onSelectionChange(next);
    }
    function at(e) {
      var r = track.current.getBoundingClientRect();
      return audioClamp((e.clientX - r.left) / r.width, 0, 1) * dur;
    }

    var cols = Math.max(1, Math.floor(w / 3)), path = '', mid = height / 2;
    var count = pairs ? Math.floor(p.peaks.length / 2) : p.peaks.length;
    for (var c = 0; c < cols && count; c++) {
      var a = Math.floor(c * count / cols), b = Math.max(a + 1, Math.floor((c + 1) * count / cols)), lo = 0, hi = 0;
      for (var i = a; i < b && i < count; i++) {
        var mn = pairs ? p.peaks[i * 2] : -Math.abs(p.peaks[i]), mx = pairs ? p.peaks[i * 2 + 1] : Math.abs(p.peaks[i]);
        if (mn < lo) lo = mn;
        if (mx > hi) hi = mx;
      }
      var y1 = mid - audioClamp(hi, 0, 1) * (mid - 1), y2 = mid - audioClamp(lo, -1, 0) * (mid - 1);
      if (y2 - y1 < 1) { y1 = mid - 0.5; y2 = mid + 0.5; }
      path += 'M' + (c * 3 + 1.5) + ' ' + y1.toFixed(1) + 'V' + y2.toFixed(1);
    }
    var span = AUDIO_RULER.find(function (s) { return s / dur * w >= 72; }) || AUDIO_RULER[AUDIO_RULER.length - 1];
    var marks = [];
    for (var t = 0; t <= dur + 1e-6; t += span) marks.push(t);
    var pct = function (t) { return t / dur * 100 + '%'; };
    var text = sel
      ? tr('waveform.valueSelection', { time: audioTime(time, false, dur), total: audioTime(dur, false, dur), start: audioTime(sel.start, false, dur), end: audioTime(sel.end, false, dur) })
      : tr('waveform.value', { time: audioTime(time, false, dur), total: audioTime(dur, false, dur) });

    function key(e) {
      var dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, t;
      if (e.key === 'Escape') { if (sel) { e.preventDefault(); pick(null); } return; }
      if (dir) t = time + dir * step;
      else if (e.key === 'PageUp' || e.key === 'PageDown') t = time + (e.key === 'PageUp' ? 10 : -10) * step;
      else if (e.key === 'Home') t = 0;
      else if (e.key === 'End') t = dur;
      else return;
      e.preventDefault();
      t = audioClamp(t, 0, dur);
      if (p.selectable && e.shiftKey) {
        if (anchor.current == null) anchor.current = sel && Math.abs(sel.start - time) < 1e-6 ? sel.end : sel && Math.abs(sel.end - time) < 1e-6 ? sel.start : time;
        pick(anchor.current, t);
      } else {
        anchor.current = null;
        if (sel) pick(null);
      }
      seek(t);
    }

    return h('div', { className: cx('g-wave', p.disabled && 'is-disabled', p.className), style: { '--h': height + 'px' } },
      h('div', {
        ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'g-wave-track', id: p.id,
        'aria-label': p.label || tr('waveform.label'), 'aria-valuemin': 0, 'aria-valuemax': dur, 'aria-valuenow': Math.round(time * 100) / 100, 'aria-valuetext': text,
        'aria-disabled': p.disabled || undefined,
        onPointerDown: function (e) {
          if (p.disabled || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          var inRuler = e.clientY - track.current.getBoundingClientRect().top < 22, t = at(e);
          drag.current = { x: e.clientX, t0: t, select: !!p.selectable && !inRuler, moved: false };
          anchor.current = null;
          seek(t);
        },
        onPointerMove: function (e) {
          var d = drag.current;
          if (!d) return;
          var t = at(e);
          if (d.select) {
            if (!d.moved && Math.abs(e.clientX - d.x) < 4) return;
            d.moved = true;
            pick(d.t0, t);
          } else seek(t);
        },
        onPointerUp: function () {
          var d = drag.current;
          drag.current = null;
          if (d && d.select && !d.moved && sel) pick(null);
        },
        onPointerCancel: function () { drag.current = null; },
        onKeyDown: function (e) { if (!p.disabled) key(e); },
        onBlur: function () { anchor.current = null; }
      },
        h('div', { className: 'g-wave-ruler', 'aria-hidden': true }, marks.map(function (m) {
          return h('span', { key: m, className: 'g-wave-mark', style: { left: pct(m) } }, h('i'), h('em', null, audioTime(m, false, dur)));
        }), sel && h('div', { className: 'g-wave-sel is-ruler', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } })),
        h('div', { className: 'g-wave-plot', 'aria-hidden': true },
          sel && h('div', { className: 'g-wave-sel', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } }),
          h('svg', { className: 'g-wave-base', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false' },
            h('line', { className: 'g-wave-zero', x1: 0, x2: w, y1: mid, y2: mid }),
            h('path', { d: path })),
          h('svg', { className: 'g-wave-played', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false', style: { clipPath: 'inset(0 ' + (100 - time / dur * 100) + '% 0 0)' } },
            h('path', { d: path })),
          h('span', { className: 'g-wave-head', style: { left: pct(time) } }, h('i')))),
      p.showTime !== false && h('div', { className: 'g-wave-foot', 'aria-hidden': true },
        h('output', null, audioTime(time, true, dur)),
        sel && h('output', null, tr('waveform.range', { start: audioTime(sel.start, true, dur), end: audioTime(sel.end, true, dur) }))));
  }

  var AUDIO_ICONS = { prev: 'skip_previous', play: 'play_arrow', pause: 'pause', stop: 'stop', rec: 'fiber_manual_record', next: 'skip_next', loop: 'repeat' };
  function audioGlyph(name) { return h(Icon, { name: AUDIO_ICONS[name], size: 16 }); }

  function Transport(p) {
    var t = useT();
    var ps = useControlled(p.playing, !!p.defaultPlaying), playing = ps[0], setPlaying = ps[1];
    var rs = useControlled(p.recording, !!p.defaultRecording), rec = rs[0], setRec = rs[1];
    var lp = useControlled(p.loop, !!p.defaultLoop), loop = lp[0], setLoop = lp[1];
    var dis = p.disabled, size = p.size || 'md';
    var has = function (n) { return (p.controls || ['back', 'record', 'forward', 'loop']).indexOf(n) >= 0; };
    function togglePlay() {
      var v = !playing;
      setPlaying(v);
      if (p.onPlayingChange) p.onPlayingChange(v);
    }
    function space(e) {
      if (e.key !== ' ' || dis || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.closest && e.target.closest('button, a, [role="button"]'))) return;
      e.preventDefault();
      if (e.type === 'keydown' && !e.repeat) togglePlay();
    }
    return h('div', { className: cx('g-transport', p.className), onKeyDown: space, onKeyUp: space },
      h(Group, { label: p.label || t('transport.label') },
        has('back') && h(Button, { size: size, disabled: dis, className: 'g-btn--icon', 'aria-label': t('transport.back'), onClick: p.onBack }, audioGlyph('prev')),
        h(Button, { size: size, disabled: dis, className: 'g-btn--icon g-tr-play', 'aria-label': t(playing ? 'transport.pause' : 'transport.play'), onClick: togglePlay }, audioGlyph(playing ? 'pause' : 'play')),
        h(Button, {
          size: size, disabled: dis, className: 'g-btn--icon', 'aria-label': t('transport.stop'),
          onClick: function () {
            setPlaying(false);
            if (rec) { setRec(false); if (p.onRecordingChange) p.onRecordingChange(false); }
            if (playing && p.onPlayingChange) p.onPlayingChange(false);
            if (p.onStop) p.onStop();
          }
        }, audioGlyph('stop')),
        has('record') && h(Toggle, {
          size: size, disabled: dis, className: 'g-btn--icon g-tr-rec', 'aria-label': t('transport.record'), pressed: rec,
          onChange: function (v) { setRec(v); if (p.onRecordingChange) p.onRecordingChange(v); }
        }, audioGlyph('rec')),
        has('forward') && h(Button, { size: size, disabled: dis, className: 'g-btn--icon', 'aria-label': t('transport.forward'), onClick: p.onForward }, audioGlyph('next')),
        has('loop') && h(Toggle, {
          size: size, disabled: dis, className: 'g-btn--icon', 'aria-label': t('transport.loop'), pressed: loop,
          onChange: function (v) { setLoop(v); if (p.onLoopChange) p.onLoopChange(v); }
        }, audioGlyph('loop')),
        p.time != null && h('output', { className: cx('g-transport-time', 'g-btn--' + size), 'aria-label': t('transport.position') }, audioTime(p.time, true, p.duration))));
  }

  function XYPad(p) {
    var t = useT();
    var xmin = p.xMin != null ? p.xMin : -100, xmax = p.xMax != null ? p.xMax : 100;
    var ymin = p.yMin != null ? p.yMin : 0, ymax = p.yMax != null ? p.yMax : 100;
    var step = p.step || 1, big = p.bigStep || step * 10, size = p.size || 200;
    var def = p.defaultValue || { x: audioClamp(0, xmin, xmax), y: ymin };
    var vs = useControlled(p.value, def), v = vs[0], setV = vs[1];
    var xl = p.xLabel || t('xy.pan'), yl = p.yLabel || t('xy.send');
    var fx = p.formatX || (xmin === -100 && xmax === 100 ? function (n) { return audioPan(n, t); } : function (n) { return String(n); });
    var fy = p.formatY || function (n) { return n + '%'; };
    var surf = useRef(null), drag = useRef(false);

    function commit(x, y) {
      x = audioSnap(x, xmin, xmax, step); y = audioSnap(y, ymin, ymax, step);
      if (x === v.x && y === v.y) return;
      var next = { x: x, y: y };
      setV(next);
      if (p.onChange) p.onChange(next);
    }
    function from(e) {
      var r = surf.current.getBoundingClientRect();
      commit(xmin + audioClamp((e.clientX - r.left) / r.width, 0, 1) * (xmax - xmin), ymin + audioClamp(1 - (e.clientY - r.top) / r.height, 0, 1) * (ymax - ymin));
    }
    var left = (v.x - xmin) / (xmax - xmin) * 100 + '%', top = (1 - (v.y - ymin) / (ymax - ymin)) * 100 + '%';
    var text = xl + ' ' + fx(v.x) + ', ' + yl + ' ' + fy(v.y);

    return h('div', { className: cx('g-xy', p.disabled && 'is-disabled', p.className), style: { '--s': size + 'px' } },
      h('div', {
        ref: surf, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'g-xy-pad', id: p.id,
        'aria-label': p.label || t('xy.label', { x: xl, y: yl.toLowerCase() }), 'aria-valuemin': xmin, 'aria-valuemax': xmax, 'aria-valuenow': v.x, 'aria-valuetext': text,
        'aria-disabled': p.disabled || undefined,
        onPointerDown: function (e) {
          if (p.disabled || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = true;
          from(e);
        },
        onPointerMove: function (e) { if (drag.current) from(e); },
        onPointerUp: function () { drag.current = false; },
        onPointerCancel: function () { drag.current = false; },
        onKeyDown: function (e) {
          if (p.disabled) return;
          var s = e.shiftKey ? big : step, dx = 0, dy = 0;
          if (e.key === 'ArrowRight') dx = s; else if (e.key === 'ArrowLeft') dx = -s;
          else if (e.key === 'ArrowUp') dy = s; else if (e.key === 'ArrowDown') dy = -s;
          else if (e.key === 'Home') { e.preventDefault(); commit(def.x, def.y); return; }
          else return;
          e.preventDefault();
          commit(audioClamp(v.x + dx, xmin, xmax), audioClamp(v.y + dy, ymin, ymax));
        },
        onDoubleClick: function () { if (!p.disabled) commit(def.x, def.y); }
      },
        h('span', { className: 'g-xy-q', 'aria-hidden': true }),
        h('span', { className: 'g-xy-h', 'aria-hidden': true, style: { top: top } }),
        h('span', { className: 'g-xy-v', 'aria-hidden': true, style: { left: left } }),
        h('span', { className: 'g-xy-dot', 'aria-hidden': true, style: { left: left, top: top } })),
      p.showValue !== false && h('div', { className: 'g-xy-vals' },
        h('output', null, h('span', null, xl), fx(v.x)),
        h('output', null, h('span', null, yl), fy(v.y))));
  }

  // part: br
  // @exports MaskedInput, CpfInput, CnpjInput, PhoneInput, CepInput, isCpf, isCnpj, formatCpf, formatCnpj, formatPhone, formatCep

  var BR_CPF_MASK = '000.000.000-00';
  var BR_CNPJ_MASK = '**.***.***/****-00';
  var BR_CEP_MASK = '00000-000';
  var BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  var BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  function brIsSlot(c) { return c === '0' || c === 'A' || c === '*'; }

  function brAccepts(slot, ch) {
    if (slot === '0') return /[0-9]/.test(ch);
    if (slot === 'A') return /[A-Za-z]/.test(ch);
    return /[0-9A-Za-z]/.test(ch);
  }

  function brResolve(mask, s) { return typeof mask === 'function' ? mask(s) : mask; }

  function brSlots(m) { return m.split('').filter(brIsSlot); }

  // Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
  function brCleanWith(m, text, upper) {
    var slots = brSlots(m), raw = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (raw.length < slots.length && brAccepts(slots[raw.length], ch)) raw += upper ? ch.toUpperCase() : ch;
    }
    return raw;
  }

  function brClean(mask, text, upper) {
    var m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
    var raw = brCleanWith(m, text, upper);
    var m2 = brResolve(mask, raw);
    return m2 === m ? raw : brCleanWith(m2, text, upper);
  }

  // A separator is written only when a character follows it, so "123" stays "123" and not "123.".
  function brFormat(mask, text, upper) {
    var raw = brClean(mask, text, upper), m = brResolve(mask, raw), out = '', k = 0;
    for (var i = 0; i < m.length && k < raw.length; i++) {
      var c = m.charAt(i);
      if (brIsSlot(c)) out += raw.charAt(k++); else out += c;
    }
    return out;
  }

  // Caret index right after the n-th filled slot.
  function brCaret(mask, raw, n) {
    if (n <= 0) return 0;
    var m = brResolve(mask, raw), k = 0;
    for (var i = 0; i < m.length; i++) {
      if (brIsSlot(m.charAt(i)) && ++k === n) return i + 1;
    }
    return brFormat(mask, raw).length;
  }

  function brDigits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

  function brPhoneMask(raw) { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

  // Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
  function brPhoneStrip(text, paste) {
    var t = String(text == null ? '' : text), d = brDigits(t);
    if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
    return t;
  }

  function isCpf(value) {
    var d = brDigits(value);
    if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    for (var t = 9; t < 11; t++) {
      var s = 0;
      for (var i = 0; i < t; i++) s += +d.charAt(i) * (t + 1 - i);
      if ((s * 10) % 11 % 10 !== +d.charAt(t)) return false;
    }
    return true;
  }

  function brCnpjDv(chars, weights) {
    var s = 0;
    for (var i = 0; i < weights.length; i++) s += (chars.charCodeAt(i) - 48) * weights[i];
    var r = s % 11;
    return r < 2 ? 0 : 11 - r;
  }

  // Digits and letters, so it accepts the numeric CNPJ and the alphanumeric one (letters count as ASCII code - 48).
  function isCnpj(value) {
    var c = String(value == null ? '' : value).toUpperCase().replace(/[^0-9A-Z]/g, '');
    if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
    return brCnpjDv(c, BR_CNPJ_W1) === +c.charAt(12) && brCnpjDv(c, BR_CNPJ_W2) === +c.charAt(13);
  }

  function formatCpf(value) { return brFormat(BR_CPF_MASK, String(value == null ? '' : value)); }
  function formatCnpj(value) { return brFormat(BR_CNPJ_MASK, String(value == null ? '' : value), true); }
  function formatPhone(value) { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }
  function formatCep(value) { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

  function MaskedInput(p) {
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
    var ts = useState(0), tick = ts[0], setTick = ts[1];
    var caret = useRef(null);
    var mask = p.mask, upper = !!p.uppercase;
    var raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper);
    var digitsOnly = brSlots(brResolve(mask, '')).every(function (s) { return s === '0'; });

    React.useLayoutEffect(function () {
      var el = document.getElementById(id);
      if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    });

    function onChange(e) {
      var el = e.target, text = el.value;
      var type = (e.nativeEvent && e.nativeEvent.inputType) || '';
      var paste = type === 'insertFromPaste' || type === 'insertFromDrop';
      var clean = p.sanitize ? p.sanitize(text, paste) : text;
      var next = brClean(mask, clean, upper), n;
      if (clean !== text) n = next.length;
      else {
        n = brClean(mask, text.slice(0, el.selectionStart), upper).length;
        // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
        if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
        else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
      }
      caret.current = brCaret(mask, next, n);
      setTick(tick + 1);
      if (next === raw) return;
      setValue(next);
      if (p.onValueChange) p.onValueChange(next, brFormat(mask, next, upper));
    }

    var rest = omit(p, ['mask', 'value', 'defaultValue', 'onValueChange', 'uppercase', 'sanitize', 'className', 'id']);
    return h(Input, Object.assign({ type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined }, rest, {
      id: id,
      className: cx('g-masked', p.className),
      value: brFormat(mask, raw, upper),
      onChange: onChange
    }));
  }

  function brDocInput(p, cfg) {
    var t = useT();
    var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
    var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
    var raw = brClean(cfg.mask, String(vs[0] == null ? '' : vs[0]), cfg.upper);
    var valid = cfg.test(raw);
    var prev = useRef(false);

    useEffect(function () {
      if (prev.current === valid) return;
      prev.current = valid;
      if (p.onValidChange) p.onValidChange(valid);
    }, [valid]);

    var live = p.validateOn === 'change' && raw.length >= cfg.length;
    var error = p.error || (raw && !valid && (blurred || live) ? t(cfg.key, cfg.fallback) : undefined);

    return h(MaskedInput, Object.assign({ placeholder: cfg.mask.replace(/\*/g, '0') }, omit(p, ['validateOn', 'onValidChange', 'value', 'defaultValue', 'onValueChange', 'error', 'onBlur']), {
      mask: cfg.mask,
      uppercase: cfg.upper,
      value: raw,
      error: error,
      onValueChange: function (r, f) {
        setValue(r);
        if (p.onValueChange) p.onValueChange(r, f);
      },
      onBlur: function (e) {
        setBlurred(true);
        if (p.onBlur) p.onBlur(e);
      }
    }));
  }

  function CpfInput(p) {
    return brDocInput(p, { mask: BR_CPF_MASK, length: 11, test: isCpf, key: 'br.cpf.invalid', fallback: 'Invalid CPF' });
  }

  function CnpjInput(p) {
    return brDocInput(p, { mask: BR_CNPJ_MASK, length: 14, test: isCnpj, upper: true, key: 'br.cnpj.invalid', fallback: 'Invalid CNPJ' });
  }

  function PhoneInput(p) {
    return h(MaskedInput, Object.assign({ type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(00) 00000-0000' }, omit(p, ['showCountryCode']), {
      mask: brPhoneMask,
      sanitize: brPhoneStrip,
      prefix: p.showCountryCode ? '+55' : p.prefix
    }));
  }

  function CepInput(p) {
    var vs = useControlled(p.value, p.defaultValue || ''), setValue = vs[1];
    var raw = brClean(BR_CEP_MASK, String(vs[0] == null ? '' : vs[0]));
    return h(MaskedInput, Object.assign({ placeholder: '00000-000', autoComplete: 'postal-code' }, omit(p, ['onComplete', 'value', 'defaultValue', 'onValueChange']), {
      mask: BR_CEP_MASK,
      value: raw,
      onValueChange: function (r, f) {
        setValue(r);
        if (p.onValueChange) p.onValueChange(r, f);
        if (r.length === 8 && p.onComplete) p.onComplete(r, f);
      }
    }));
  }

  // part: charts
  // @exports Sparkline, BarChart, LineChart
  var CHARTS_SERIES = [
    { c: 'var(--ink)', d: null },
    { c: 'var(--ink-muted)', d: '5 3' },
    { c: 'var(--ink-subtle)', d: '1.5 3' }
  ];
  var CHARTS_TONE = { danger: 'var(--danger)', warning: 'var(--warning)', success: 'var(--success)' };
  var CHARTS_STEPS = [1, 2, 2.5, 5, 10];

  function chartsStyle(i) { return CHARTS_SERIES[i % CHARTS_SERIES.length]; }

  function chartsWidth(ref) {
    var st = useState(0);
    useEffect(function () {
      var el = ref.current;
      if (!el) return;
      function measure() { st[1](Math.round(el.getBoundingClientRect().width)); }
      measure();
      if (window.ResizeObserver) {
        var ro = new window.ResizeObserver(measure);
        ro.observe(el);
        return function () { ro.disconnect(); };
      }
      window.addEventListener('resize', measure);
      return function () { window.removeEventListener('resize', measure); };
    }, []);
    return st[0];
  }

  function chartsFormat(locale) {
    return function (v) { return Number(v).toLocaleString(locale); };
  }

  function chartsTicks(lo, hi, count) {
    if (hi === lo) { hi = lo + 1; }
    var raw = (hi - lo) / Math.max(1, count - 1);
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var step = mag;
    for (var i = 0; i < CHARTS_STEPS.length; i++) {
      step = CHARTS_STEPS[i] * mag;
      if (step >= raw) break;
    }
    var dec = Math.max(0, -Math.floor(Math.log10(step)) + 1);
    var a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
    var ticks = [];
    for (var v = a; v <= b + step / 2; v += step) ticks.push(Number(v.toFixed(dec)));
    return { ticks: ticks, lo: ticks[0], hi: ticks[ticks.length - 1] };
  }

  function chartsPoint(x) {
    if (typeof x === 'number') return x;
    var s = String(x);
    if (s.length > 10) return new Date(s).getTime();
    var d = fromISO(s), a = s.split('-');
    return d && d.getMonth() === +a[1] - 1 && d.getDate() === +a[2] ? d.getTime() : NaN;
  }

  function chartsDateTicks(lo, hi, max, locale) {
    var plans = [{ d: 1 }, { d: 2 }, { d: 7 }, { d: 14 }, { m: 1 }, { m: 2 }, { m: 3 }, { m: 6 }, { m: 12 }, { m: 24 }, { m: 60 }];
    var start = new Date(lo), out = [], plan, i;
    if (!isFinite(lo) || !isFinite(hi)) return [];
    for (i = 0; i < plans.length; i++) {
      plan = plans[i];
      out = [];
      for (var k = 0; ; k++) {
        var t = plan.d ? addDays(start, k * plan.d) : addMonths(start, k * plan.m);
        if (t.getTime() > hi) break;
        out.push(t.getTime());
      }
      if (out.length <= max) break;
    }
    var opts = plan.d ? { day: 'numeric', month: 'short' } : { month: 'short', year: '2-digit' };
    return out.map(function (t) { return { t: t, label: new Date(t).toLocaleDateString(locale, opts) }; });
  }

  function chartsSwatch(i, kind) {
    var s = chartsStyle(i);
    return kind === 'bar'
      ? h('svg', { width: 8, height: 8, 'aria-hidden': true, className: 'g-chart-sw' }, h('rect', { width: 8, height: 8, fill: s.c }))
      : h('svg', { width: 16, height: 8, 'aria-hidden': true, className: 'g-chart-sw' }, h('line', { x1: 0, x2: 16, y1: 4, y2: 4, stroke: s.c, strokeWidth: 2, strokeDasharray: s.d || undefined }));
  }

  function chartsLegend(series, kind) {
    return h('ul', { className: 'g-chart-legend' }, series.map(function (s, i) {
      return h('li', { key: i }, chartsSwatch(i, kind), s.name);
    }));
  }

  function chartsTip(title, rows, x, y, w, kind) {
    var flip = x > w / 2;
    return h('div', { className: 'g-chart-tip', 'aria-hidden': true, style: { left: flip ? x - 10 : x + 10, top: Math.max(0, y), transform: flip ? 'translateX(-100%)' : undefined } },
      h('div', { className: 'g-chart-tip-t' }, title),
      rows.map(function (r, i) {
        return h('div', { className: 'g-chart-tip-r', key: i }, chartsSwatch(r.i, kind), h('span', { className: 'g-chart-tip-n' }, r.name), h('span', { className: 'g-chart-tip-v' }, r.value));
      }));
  }

  function chartsTable(label, head, rows) {
    return h('table', { className: 'g-sr' },
      h('caption', null, label),
      h('thead', null, h('tr', null, head.map(function (c, i) { return h('th', { key: i, scope: 'col' }, c); }))),
      h('tbody', null, rows.map(function (r, i) {
        return h('tr', { key: i }, r.map(function (c, j) { return j === 0 ? h('th', { key: j, scope: 'row' }, c) : h('td', { key: j }, c); }));
      })));
  }

  function chartsThresholds(list, sc, horiz, x0, x1, y0, y1, fmt) {
    return (list || []).map(function (t, i) {
      var col = CHARTS_TONE[t.tone || 'danger'], p = sc(t.value), txt = t.label || fmt(t.value);
      if (horiz) {
        var end = p > x1 - txt.length * 7 - 8;
        return h('g', { key: 't' + i, className: 'g-chart-thr' },
          h('line', { x1: p, x2: p, y1: y0, y2: y1, stroke: col, strokeDasharray: '4 3' }),
          h('text', { x: end ? p - 4 : p + 4, y: y0 - 6, textAnchor: end ? 'end' : 'start', fill: col }, txt));
      }
      var below = p < y0 + 14;
      return h('g', { key: 't' + i, className: 'g-chart-thr' },
        h('line', { x1: x0, x2: x1, y1: p, y2: p, stroke: col, strokeDasharray: '4 3' }),
        h('text', { x: x1 - 4, y: below ? p + 13 : p - 5, textAnchor: 'end', fill: col }, txt));
    });
  }

  function Sparkline(p) {
    var t = useT(), locale = useLocale(p.locale);
    var ref = useRef(null), w = chartsWidth(ref);
    var data = p.data || [], height = p.height || 32, pd = 3;
    var fmt = p.format || chartsFormat(locale);
    var lo = Math.min.apply(null, data), hi = Math.max.apply(null, data);
    var span = hi - lo || 1, n = data.length;
    var px = function (i) { return pd + (n < 2 ? 0 : i * (w - pd * 2) / (n - 1)); };
    var py = function (v) { return hi === lo ? height / 2 : height - pd - (v - lo) / span * (height - pd * 2); };
    var d = data.map(function (v, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(v).toFixed(1); }).join('');
    var last = data[n - 1];
    var summary = (p.label ? p.label + ': ' : '') + (n ? t('charts.sparkline', { n: n, last: fmt(last), lowest: fmt(lo), highest: fmt(hi) }) : t('charts.noData'));
    return h('span', { className: cx('g-spark', p.className), role: 'img', 'aria-label': summary },
      h('svg', { ref: ref, className: 'g-spark-svg', height: height, 'aria-hidden': true },
        w > 0 && n > 0 && h(React.Fragment, null,
          h('path', { d: d, className: 'g-spark-line' }),
          p.showLast && h('rect', { x: px(n - 1) - 2.5, y: py(last) - 2.5, width: 5, height: 5, fill: 'var(--ink)' }))),
      p.showLast && n > 0 && h('span', { className: 'g-spark-val', 'aria-hidden': true }, fmt(last)));
  }

  function chartsKey(e, i, n) {
    var k = e.key, j = null;
    if (k === 'ArrowRight' || k === 'ArrowDown') j = Math.min(n - 1, i + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp') j = Math.max(0, i - 1);
    else if (k === 'Home') j = 0;
    else if (k === 'End') j = n - 1;
    if (j !== null) e.preventDefault();
    return j;
  }

  function BarChart(p) {
    var t = useT(), locale = useLocale(p.locale);
    var ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
    var hs = useState(null), hov = hs[0], setHov = hs[1];
    var fs = useState(null), foc = fs[0], setFoc = fs[1];
    var cs = useState(false), closed = cs[0], setClosed = cs[1];
    var horiz = p.orientation === 'horizontal', height = p.height || 240;
    var cats = p.categories || [];
    var series = p.series || [{ name: p.name || t('charts.value'), data: p.data || [] }];
    var ns = series.length, n = cats.length;
    var fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
    var vals = [0];
    series.forEach(function (s) { vals = vals.concat(s.data); });
    (p.thresholds || []).forEach(function (t) { vals.push(t.value); });
    var maxLen = 0;
    cats.forEach(function (c) { maxLen = Math.max(maxLen, String(c).length); });
    var mt = horiz && (p.thresholds || []).length ? 22 : 10, mr = 14, mb = 26;
    var plotH0 = height - mt - mb;
    var tk = chartsTicks(Math.min.apply(null, vals), Math.max.apply(null, vals), horiz ? 5 : Math.max(3, Math.min(6, Math.floor(plotH0 / 44) + 1)));
    var tickW = 0;
    tk.ticks.forEach(function (t) { tickW = Math.max(tickW, afmt(t).length); });
    var ml = horiz ? Math.min(150, Math.max(48, maxLen * 6.6 + 16)) : tickW * 7.2 + 14;
    var x0 = ml, x1 = w - mr, y0 = mt, y1 = height - mb;
    var sc = horiz
      ? function (v) { return x0 + (v - tk.lo) / (tk.hi - tk.lo) * (x1 - x0); }
      : function (v) { return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0); };
    var band = (horiz ? (y1 - y0) : (x1 - x0)) / Math.max(1, n);
    var barW = Math.min(horiz ? 28 : 56, band * 0.72 / ns), total = barW * ns + (ns - 1);
    var rects = [];
    cats.forEach(function (c, ci) {
      var off = (horiz ? y0 : x0) + band * ci + (band - total) / 2;
      series.forEach(function (s, si) {
        var b = sc(s.data[ci]), o = off + si * (barW + 1), z = sc(0);
        rects.push(horiz
          ? { c: ci, s: si, x: Math.min(z, b), y: o, w: Math.abs(b - z), h: barW }
          : { c: ci, s: si, x: o, y: Math.min(z, b), w: barW, h: Math.abs(b - z) });
      });
    });
    var step = Math.max(1, Math.ceil((horiz ? 18 : maxLen * 6.6 + 10) / Math.max(1, band)));
    var act = closed ? null : hov !== null ? hov : foc ? foc.c : null;
    var focI = foc ? foc.c * ns + foc.s : 0;
    var title = p.label || t('charts.bar');
    var summary = ns > 1
      ? t('charts.barSummaryMulti', { label: title, n: n, names: series.map(function (s) { return s.name; }).join(' ' + t('charts.and') + ' ') })
      : t('charts.barSummary', { label: title, n: n });

    function focusBar(i) { if (refs.current[i]) refs.current[i].focus(); }
    function onKey(e, i) {
      if (e.key === 'Escape') { setClosed(true); setHov(null); return; }
      var j = chartsKey(e, i, n * ns);
      if (j !== null) { setClosed(false); focusBar(j); }
    }

    var body = null;
    if (w > 0) {
      var grid = tk.ticks.map(function (t) {
        var q = sc(t);
        return horiz
          ? h('g', { key: 'g' + t }, h('line', { x1: q, x2: q, y1: y0, y2: y1, className: 'g-chart-grid' }), h('text', { x: q, y: y1 + 16, textAnchor: 'middle', className: 'g-chart-tick' }, afmt(t)))
          : h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'g-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'g-chart-tick' }, afmt(t)));
      });
      var labels = cats.map(function (c, ci) {
        if (ci % step) return null;
        var m = (horiz ? y0 : x0) + band * (ci + 0.5);
        var txt = String(c);
        if (horiz && txt.length * 6.6 > ml - 16) txt = txt.slice(0, Math.floor((ml - 16) / 6.6) - 1) + '…';
        return horiz
          ? h('text', { key: 'c' + ci, x: x0 - 8, y: m + 4, textAnchor: 'end', className: 'g-chart-cat' }, txt)
          : h('text', { key: 'c' + ci, x: m, y: y1 + 16, textAnchor: 'middle', className: 'g-chart-cat' }, txt);
      });
      var hl = act !== null && (horiz
        ? h('rect', { x: x0, y: y0 + band * act, width: x1 - x0, height: band, className: 'g-chart-hl' })
        : h('rect', { x: x0 + band * act, y: y0, width: band, height: y1 - y0, className: 'g-chart-hl' }));
      var z = sc(0);
      var svg = h('svg', { className: 'g-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
        hl, grid,
        horiz ? h('line', { x1: z, x2: z, y1: y0, y2: y1, className: 'g-chart-axis' }) : h('line', { x1: x0, x2: x1, y1: z, y2: z, className: 'g-chart-axis' }),
        rects.map(function (r) { return h('rect', { key: r.c + '-' + r.s, x: r.x, y: r.y, width: r.w, height: r.h, fill: chartsStyle(r.s).c }); }),
        labels,
        chartsThresholds(p.thresholds, sc, horiz, x0, x1, y0, y1, fmt));
      var tip = null;
      if (act !== null) {
        var tx, ty;
        var ext = rects.slice(act * ns, act * ns + ns);
        if (horiz) {
          tx = Math.max.apply(null, ext.map(function (r) { return r.x + r.w; }));
          ty = y0 + band * act;
        } else {
          tx = x0 + band * (act + 0.5);
          ty = Math.min.apply(null, ext.map(function (r) { return r.y; })) - 8;
        }
        tip = chartsTip(String(cats[act]), series.map(function (s, si) { return { i: si, name: s.name, value: fmt(s.data[act]) }; }), tx, ty, w, 'bar');
      }
      body = h(React.Fragment, null, svg,
        h('div', { className: 'g-chart-hit', role: 'group', 'aria-label': t('charts.barValues', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
          cats.map(function (c, ci) {
            return h('div', {
              key: 'b' + ci, className: 'g-chart-band',
              style: horiz ? { left: x0, top: y0 + band * ci, width: x1 - x0, height: band } : { left: x0 + band * ci, top: y0, width: band, height: y1 - y0 },
              onPointerMove: function () { setClosed(false); setHov(ci); },
              onPointerDown: function () { setClosed(false); setHov(ci); }
            });
          }),
          rects.map(function (r, i) {
            return h('div', {
              key: 'f' + i, ref: function (el) { refs.current[i] = el; },
              className: 'g-chart-focus', role: 'img', tabIndex: i === focI ? 0 : -1,
              'aria-label': cats[r.c] + (ns > 1 ? ', ' + series[r.s].name : '') + ': ' + fmt(series[r.s].data[r.c]),
              style: { left: r.x - 2, top: r.y - 2, width: Math.max(r.w, 1) + 4, height: Math.max(r.h, 1) + 4 },
              onFocus: function () { setClosed(false); setFoc({ c: r.c, s: r.s }); },
              onBlur: function () { setFoc(null); },
              onKeyDown: function (e) { onKey(e, i); }
            });
          })),
        tip);
    }

    return h('div', { className: cx('g-chart', p.className) },
      ns > 1 && chartsLegend(series, 'bar'),
      h('div', { ref: ref, className: 'g-chart-plot', style: { height: height } }, body),
      chartsTable(title, [t('charts.category')].concat(series.map(function (s) { return s.name; })),
        cats.map(function (c, ci) { return [String(c)].concat(series.map(function (s) { return fmt(s.data[ci]); })); })));
  }

  function LineChart(p) {
    var t = useT();
    var ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
    var hs = useState(null), hov = hs[0], setHov = hs[1];
    var fs = useState(null), foc = fs[0], setFoc = fs[1];
    var cs = useState(false), closed = cs[0], setClosed = cs[1];
    var height = p.height || 240, locale = useLocale(p.locale);
    var series = (p.series || []).map(function (s) {
      return { name: s.name, data: s.data.filter(function (d) { return isFinite(chartsPoint(d.x)) && isFinite(d.y); }) };
    });
    var fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
    var isDate = series.length > 0 && series[0].data.length > 0 && typeof series[0].data[0].x === 'string';
    var xs = [], seen = {};
    series.forEach(function (s) { s.data.forEach(function (d) { var t = chartsPoint(d.x); if (!seen[t]) { seen[t] = true; xs.push(t); } }); });
    xs.sort(function (a, b) { return a - b; });
    var n = xs.length;
    var lookup = series.map(function (s) {
      var m = {};
      s.data.forEach(function (d) { m[chartsPoint(d.x)] = d.y; });
      return m;
    });
    var ys = [];
    series.forEach(function (s) { s.data.forEach(function (d) { ys.push(d.y); }); });
    (p.thresholds || []).forEach(function (t) { ys.push(t.value); });
    if (p.yMin != null) ys.push(p.yMin);
    if (p.yMax != null) ys.push(p.yMax);
    var mt = 10, mr = 16, mb = 26;
    var tk = chartsTicks(Math.min.apply(null, ys), Math.max.apply(null, ys), Math.max(3, Math.min(6, Math.floor((height - mt - mb) / 44) + 1)));
    var tickW = 0;
    tk.ticks.forEach(function (t) { tickW = Math.max(tickW, afmt(t).length); });
    var x0 = tickW * 7.2 + 14, x1 = w - mr, y0 = mt, y1 = height - mb;
    var xlo = xs[0], xhi = xs[n - 1], xspan = xhi - xlo || 1;
    var px = function (t) { return n < 2 ? (x0 + x1) / 2 : x0 + (t - xlo) / xspan * (x1 - x0); };
    var py = function (v) { return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0); };
    var xfmt = p.xFormat || function (t, full) {
      if (isDate) return new Date(t).toLocaleDateString(locale, full ? { day: 'numeric', month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' });
      return Number(t).toLocaleString(locale);
    };
    var act = closed ? null : hov !== null ? hov : foc;
    var title = p.label || t('charts.line');
    var summary = t(series.length === 1 ? 'charts.lineSummary' : 'charts.lineSummaryMulti', {
      label: title, count: series.length, names: series.map(function (s) { return s.name; }).join(', '),
      n: n, from: n ? xfmt(xlo, true) : '', to: n ? xfmt(xhi, true) : ''
    });
    var tabI = foc !== null ? foc : 0;

    function onKey(e, i) {
      if (e.key === 'Escape') { setClosed(true); setHov(null); return; }
      var j = chartsKey(e, i, n);
      if (j !== null && j !== i) { setClosed(false); if (refs.current[j]) refs.current[j].focus(); }
    }

    var body = null;
    if (w > 0 && n > 0) {
      var xt;
      if (isDate) {
        xt = chartsDateTicks(xlo, xhi, Math.max(2, Math.floor((x1 - x0) / 88)), locale);
      } else {
        var t2 = chartsTicks(xlo, xhi, Math.max(2, Math.min(8, Math.floor((x1 - x0) / 72))));
        xt = t2.ticks.filter(function (t) { return t >= xlo && t <= xhi; }).map(function (t) { return { t: t, label: xfmt(t) }; });
      }
      var grid = tk.ticks.map(function (t) {
        var q = py(t);
        return h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'g-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'g-chart-tick' }, afmt(t)));
      });
      var xl = xt.map(function (t, i) {
        var q = px(t.t), anchor = i === 0 && q - t.label.length * 3.6 < x0 - 8 ? 'start' : q + t.label.length * 3.6 > w + 8 ? 'end' : 'middle';
        return h('text', { key: 'x' + i, x: q, y: y1 + 16, textAnchor: anchor, className: 'g-chart-tick' }, t.label);
      });
      var many = n > 16;
      var lines = series.map(function (s, si) {
        var st = chartsStyle(si);
        var pts = s.data.slice().sort(function (a, b) { return chartsPoint(a.x) - chartsPoint(b.x); });
        var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + px(chartsPoint(q.x)).toFixed(1) + ' ' + py(q.y).toFixed(1); }).join('');
        return h('g', { key: 's' + si },
          h('path', { d: d, className: 'g-chart-line', stroke: st.c, strokeDasharray: st.d || undefined }),
          !many && pts.map(function (q, i) { return h('rect', { key: i, x: px(chartsPoint(q.x)) - 2, y: py(q.y) - 2, width: 4, height: 4, fill: st.c }); }));
      });
      var cross = act !== null && h('g', { key: 'cross' },
        h('line', { x1: px(xs[act]), x2: px(xs[act]), y1: y0, y2: y1, className: 'g-chart-cross' }),
        series.map(function (s, si) {
          var v = lookup[si][xs[act]];
          return v == null ? null : h('rect', { key: si, x: px(xs[act]) - 4, y: py(v) - 4, width: 8, height: 8, fill: 'var(--bg)', stroke: chartsStyle(si).c, strokeWidth: 2 });
        }));
      var svg = h('svg', { className: 'g-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
        grid, xl,
        h('line', { x1: x0, x2: x1, y1: y1, y2: y1, className: 'g-chart-axis' }),
        chartsThresholds(p.thresholds, py, false, x0, x1, y0, y1, fmt),
        lines, cross);
      var tip = null;
      if (act !== null) {
        var rows = series.map(function (s, si) {
          var v = lookup[si][xs[act]];
          return { i: si, name: s.name, value: v == null ? '-' : fmt(v) };
        });
        tip = chartsTip(xfmt(xs[act], true), rows, px(xs[act]), y0, w, 'line');
      }
      var bw = n < 2 ? x1 - x0 : (x1 - x0) / (n - 1);
      body = h(React.Fragment, null, svg,
        h('div', { className: 'g-chart-hit', role: 'group', 'aria-label': t('charts.linePoints', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
          xs.map(function (t, i) {
            var left = Math.max(x0 - 4, px(t) - bw / 2), right = Math.min(x1 + 4, px(t) + bw / 2);
            return h('div', {
              key: i, ref: function (el) { refs.current[i] = el; },
              className: 'g-chart-focus g-chart-focus--col', role: 'img', tabIndex: i === tabI ? 0 : -1,
              'aria-label': xfmt(t, true) + ': ' + series.map(function (s, si) { var v = lookup[si][t]; return s.name + ' ' + (v == null ? '-' : fmt(v)); }).join(', '),
              style: { left: left, top: y0, width: right - left, height: y1 - y0 },
              onPointerMove: function () { setClosed(false); setHov(i); },
              onPointerDown: function () { setClosed(false); setHov(i); },
              onFocus: function () { setClosed(false); setFoc(i); },
              onBlur: function () { setFoc(null); },
              onKeyDown: function (e) { onKey(e, i); }
            });
          })),
        tip);
    }

    var head = [t('charts.point')].concat(series.map(function (s) { return s.name; }));
    return h('div', { className: cx('g-chart', p.className) },
      series.length > 1 && chartsLegend(series, 'line'),
      h('div', { ref: ref, className: 'g-chart-plot', style: { height: height } }, body),
      chartsTable(title, head, xs.map(function (t, i) {
        return [xfmt(t, true)].concat(series.map(function (s, si) { var v = lookup[si][t]; return v == null ? '-' : fmt(v); }));
      })));
  }

  // part: dates
  // @exports DateRangePicker, Stepper
  function datesMonthIndex(d) { return d.getFullYear() * 12 + d.getMonth(); }
  function datesFirst(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }

  function datesPresets(t) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return [
      { label: t('dateRange.today'), value: { start: toISO(today), end: toISO(today) } },
      { label: t('dateRange.last7'), value: { start: toISO(addDays(today, -6)), end: toISO(today) } },
      { label: t('dateRange.last30'), value: { start: toISO(addDays(today, -29)), end: toISO(today) } },
      { label: t('dateRange.thisMonth'), value: { start: toISO(datesFirst(today)), end: toISO(new Date(today.getFullYear(), today.getMonth() + 1, 0)) } },
      { label: t('dateRange.lastMonth'), value: { start: toISO(new Date(today.getFullYear(), today.getMonth() - 1, 1)), end: toISO(new Date(today.getFullYear(), today.getMonth(), 0)) } }
    ];
  }

  function datesWide() {
    return typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(min-width: 640px)').matches;
  }

  function DateRangeMonth(p) {
    var t = useT();
    var y = p.month.getFullYear(), m = p.month.getMonth();
    var first = new Date(y, m, 1), ws = p.weekStart || 0;
    var lead = (first.getDay() - ws + 7) % 7;
    var wd = new Intl.DateTimeFormat(p.locale, { weekday: 'short' });
    var full = new Intl.DateTimeFormat(p.locale, { dateStyle: 'full' });
    var title = new Intl.DateTimeFormat(p.locale, { month: 'long', year: 'numeric' }).format(first);
    var today = new Date(), cells = [];
    for (var i = 0; i < 42; i++) cells.push(addDays(first, i - lead));
    function nav(dir, label, icon) {
      return h('button', { type: 'button', className: 'g-btn g-btn--ghost g-cal-nav', 'aria-label': label, onClick: function () { p.onNav(dir); } }, h(Icon, { name: icon }));
    }
    var spacer = h('span', { className: 'g-cal-nav', 'aria-hidden': true });
    return h('div', { className: 'g-drp-month' },
      h('div', { className: 'g-cal-head' },
        p.showPrev ? nav(-1, t('calendar.previous'), 'left') : spacer,
        h('div', { className: 'g-cal-title', 'aria-live': 'polite' }, title),
        p.showNext ? nav(1, t('calendar.next'), 'right') : spacer),
      h('div', { className: 'g-cal-grid' },
        cells.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'g-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
        cells.map(function (d) {
          if (d.getMonth() !== m) return h('div', { key: toISO(d), className: 'g-drp-pad', 'aria-hidden': true });
          var isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
          var inside = p.lo && p.hi && d > p.lo && d < p.hi;
          var isToday = sameDay(d, today);
          return h('button', {
            key: toISO(d), type: 'button',
            tabIndex: sameDay(d, p.focus) ? 0 : -1,
            className: cx('g-day', inside && 'is-range', isToday && 'is-today'),
            'aria-pressed': isStart || isEnd,
            'aria-current': isToday ? 'date' : undefined,
            'aria-label': full.format(d),
            disabled: (p.min && d < p.min) || (p.max && d > p.max),
            onClick: function () { p.onPick(d); },
            onPointerEnter: function () { p.onHover(d); },
            onPointerLeave: function () { p.onHover(null); }
          }, d.getDate());
        })));
  }

  function DateRangePicker(p) {
    var t = useT(), locale = useLocale(p.locale);
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.value, p.defaultValue || null), value = vs[0], setValue = vs[1];
    var start = value && fromISO(value.start), end = value && fromISO(value.end);
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var ws = useState(datesWide), wide = ws[0], setWide = ws[1];
    var vw = useState(datesFirst(start || new Date())), view = vw[0], setView = vw[1];
    var fs = useState(start || new Date()), focus = fs[0], setFocusRaw = fs[1];
    var as = useState(null), anchor = as[0], setAnchor = as[1];
    var hs = useState(null), hover = hs[0], setHover = hs[1];
    var wrap = useRef(null), btn = useRef(null), months = useRef(null), userOpen = useRef(false);
    var min = fromISO(p.min), max = fromISO(p.max);
    var presets = p.presets === false ? [] : (p.presets || datesPresets(t));
    var span = wide ? 1 : 0;
    var fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });
    useDismiss(wrap, open, function () { setOpen(false); setAnchor(null); });

    useEffect(function () {
      if (!window.matchMedia) return;
      var mq = window.matchMedia('(min-width: 640px)');
      function on() { setWide(mq.matches); }
      mq.addEventListener('change', on);
      return function () { mq.removeEventListener('change', on); };
    }, []);

    useEffect(function () {
      var box = months.current; if (!open || !box) return;
      if (!userOpen.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains('g-day'))) return;
      var b = box.querySelector('.g-day[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
    }, [focus.getTime(), open]);

    function reveal(d, v) {
      var i = datesMonthIndex(d), lo = datesMonthIndex(v);
      if (i < lo) return datesFirst(d);
      if (i > lo + span) return datesFirst(addMonths(d, -span));
      return v;
    }
    function setFocus(d) {
      if (min && d < min) d = min;
      if (max && d > max) d = max;
      setFocusRaw(d); setView(reveal(d, view));
    }
    function close() { setOpen(false); setAnchor(null); setHover(null); if (btn.current) btn.current.focus(); }
    function toggle() {
      if (open) { setOpen(false); setAnchor(null); return; }
      userOpen.current = true;
      var f = start || new Date();
      setFocusRaw(f); setView(datesFirst(f)); setAnchor(null); setOpen(true);
    }
    function commit(v) {
      setValue(v);
      if (p.onChange) p.onChange(v);
      close();
    }
    function pick(d) {
      setFocusRaw(d);
      if (!anchor) { setAnchor(d); return; }
      var a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
      commit({ start: toISO(a), end: toISO(b) });
    }
    function nav(dir) {
      setView(addMonths(view, dir));
      var f = addMonths(focus, dir);
      if ((min && f < min) || (max && f > max)) f = focus;
      setFocusRaw(f);
    }
    function onKey(e) {
      var steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      var wk = p.weekStart || 0, dow = (focus.getDay() - wk + 7) % 7, d = null;
      if (steps[e.key] !== undefined) d = addDays(focus, steps[e.key]);
      else if (e.key === 'PageUp') d = addMonths(focus, -1);
      else if (e.key === 'PageDown') d = addMonths(focus, 1);
      else if (e.key === 'Home') d = addDays(focus, -dow);
      else if (e.key === 'End') d = addDays(focus, 6 - dow);
      if (d && e.target.classList && e.target.classList.contains('g-day')) { e.preventDefault(); setFocus(d); }
    }

    var shown = anchor ? (hover || focus) : null;
    var lo = start, hi = end;
    if (anchor) { lo = shown < anchor ? shown : anchor; hi = shown < anchor ? anchor : shown; }
    var label = start && end ? t('dateRange.to', { start: fmt.format(start), end: fmt.format(end) }) : null;
    var panels = [view];
    if (wide) panels.push(addMonths(datesFirst(view), 1));

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', {
        className: 'g-pop-wrap', ref: wrap,
        onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } }
      },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'g-input g-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: toggle,
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
        },
          h('span', { className: label ? 'g-value g-tnum' : 'g-placeholder' }, label || (p.placeholder || t('dateRange.placeholder'))),
          h(Icon, { name: 'calendar' })),
        open && h('div', { className: 'g-pop g-pop--fit g-drp', role: 'dialog', 'aria-label': p.label || t('dateRange.label'), onKeyDown: onKey },
          presets.length > 0 && h('div', { className: 'g-drp-presets' },
            presets.map(function (pr) {
              var v = typeof pr.value === 'function' ? pr.value() : pr.value;
              var off = (min && fromISO(v.end) < min) || (max && fromISO(v.start) > max);
              var on = !!value && value.start === v.start && value.end === v.end;
              return h('button', { key: pr.label, type: 'button', className: 'g-drp-preset', 'aria-pressed': on, disabled: off, onClick: function () { commit(v); } }, pr.label);
            })),
          h('div', { className: 'g-drp-months', ref: months, onPointerLeave: function () { setHover(null); } },
            panels.map(function (mo, i) {
              return h(DateRangeMonth, {
                key: i, month: mo, focus: focus, lo: lo, hi: hi, min: min, max: max,
                locale: locale, weekStart: p.weekStart,
                showPrev: i === 0, showNext: i === panels.length - 1,
                onNav: nav, onPick: pick, onHover: setHover
              });
            })))));
  }

  function Stepper(p) {
    var t = useT();
    var steps = p.steps || [], cur = p.current || 0;
    var vertical = p.orientation === 'vertical';
    return h('ol', { className: cx('g-stepper', vertical && 'g-stepper--v', p.className), 'aria-label': p.label },
      steps.map(function (s, i) {
        var state = s.error ? 'error' : i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        var clickable = !!p.onStepClick && i < cur;
        var icon = state === 'complete' ? h(Icon, { name: 'check' }) : state === 'error' ? h(Icon, { name: 'danger' }) : i + 1;
        var body = [
          h('span', { key: 'i', className: 'g-step-mark g-tnum' }, icon),
          h('span', { key: 't', className: 'g-step-text' },
            h('span', { className: 'g-step-label' }, s.label),
            s.description && h('span', { className: 'g-step-desc' }, s.description),
            (state === 'complete' || state === 'error') && h('span', { className: 'g-sr' }, t(state === 'error' ? 'stepper.error' : 'stepper.complete')))
        ];
        return h('li', { key: i, className: cx('g-step', 'is-' + state, state === 'error' && i === cur && 'is-current'), 'aria-current': i === cur ? 'step' : undefined },
          clickable
            ? h('button', { type: 'button', className: 'g-step-in', onClick: function () { p.onStepClick(i); } }, body)
            : h('div', { className: 'g-step-in' }, body));
      }));
  }

  // part: extras
  // @exports AlertDialog, HoverCard, Stat, Timeline, ChatThread, ChatMessage, ChatComposer, CodeBlock, Banner

    function AlertDialog(p) {
      var t = useT();
      var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
      var bs = useState(false), busy = bs[0], setBusy = bs[1];
      var es = useState(null), err = es[0], setErr = es[1];
      var busyRef = useRef(false), auto = useId();

      function change(v) {
        if (busyRef.current && !v) return;
        setOpen(v);
        if (!v) setErr(null);
        if (p.onOpenChange) p.onOpenChange(v);
      }
      function fail(e) {
        busyRef.current = false; setBusy(false);
        setErr((e && e.message) || t('extras.alertDialog.error', 'Something went wrong. Try again.'));
      }
      function run() {
        var r;
        setErr(null);
        try { r = p.onAction ? p.onAction() : undefined; } catch (e) { fail(e); return; }
        if (r && typeof r.then === 'function') {
          busyRef.current = true; setBusy(true);
          r.then(function () { busyRef.current = false; setBusy(false); change(false); }, fail);
        } else change(false);
      }
      useEffect(function () {
        var c = err && document.getElementById(auto + 'c');
        if (c) c.focus();
      }, [err]);

      return h(Dialog, {
        alert: true, open: open, onOpenChange: change, trigger: p.trigger, title: p.title, description: p.description, width: p.width,
        footer: h(React.Fragment, null,
          h(Button, { id: auto + 'c', 'data-autofocus': true, disabled: busy, onClick: function () { change(false); } }, p.cancelLabel || t('extras.alertDialog.cancel', 'Cancel')),
          h(Button, { variant: p.destructive ? 'danger' : 'primary', loading: busy, onClick: run }, p.actionLabel || t('extras.alertDialog.confirm', 'Confirm')))
      }, p.children, err && h(Alert, { tone: 'danger', className: 'g-ad-error' }, err));
    }

    function HoverCard(p) {
      var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpen = vs[1];
      var wrap = useRef(null), timer = useRef(0), auto = useId();
      useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
      function set(v) { setOpen(v); if (p.onOpenChange) p.onOpenChange(v); }
      function later(v, ms) {
        clearTimeout(timer.current);
        timer.current = setTimeout(function () { set(v); }, ms);
      }
      var openDelay = p.openDelay == null ? 700 : p.openDelay, closeDelay = p.closeDelay == null ? 300 : p.closeDelay;
      function mouse(e, v) { if (e.pointerType !== 'touch') later(v, v ? openDelay : closeDelay); }
      return h('span', {
        ref: wrap, className: 'g-pop-wrap g-inline',
        onPointerEnter: function (e) { mouse(e, true); },
        onPointerLeave: function (e) { mouse(e, false); },
        onFocus: function () { later(true, openDelay); },
        onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) later(false, closeDelay); },
        onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); clearTimeout(timer.current); set(false); } }
      },
        React.cloneElement(p.trigger, { 'aria-describedby': open ? auto : undefined }),
        open && h('div', {
          id: auto, className: cx('g-pop g-hovercard', p.align === 'end' && 'is-end', p.className),
          style: p.width ? { width: p.width } : undefined
        }, p.children));
    }

    var STAT_ICON = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' };

    function Stat(p) {
      var t = useT();
      var trend = p.trend || 'flat', good = p.good || 'up';
      var tone = p.tone || (trend === 'flat' ? 'neutral' : trend === good ? 'success' : 'danger');
      var dir = trend === 'up' ? t('extras.stat.up', 'Up') : trend === 'down' ? t('extras.stat.down', 'Down') : t('extras.stat.flat', 'No change');
      return h('div', { className: cx('g-card g-stat', p.className) },
        h('p', { className: 'g-stat-label' }, p.label),
        h('div', { className: 'g-stat-value' }, p.value),
        (p.delta || p.caption) && h('div', { className: 'g-stat-meta' },
          p.delta && h(Badge, { tone: tone }, h(Icon, { name: STAT_ICON[trend], size: 12 }), h('span', { className: 'g-sr' }, dir + ' '), p.delta),
          p.caption && h('span', { className: 'g-stat-caption' }, p.caption)),
        p.sparkline && h('div', { className: 'g-stat-spark' }, p.sparkline));
    }

    function Timeline(p) {
      var t = useT();
      var items = p.items || [];
      var es = useState(false), expanded = es[0], setExpanded = es[1];
      var cut = p.limit && items.length > p.limit && !expanded;
      var shown = cut ? items.slice(0, p.limit) : items;
      var label = { success: t('extras.timeline.status.success', 'Completed'), warning: t('extras.timeline.status.warning', 'Needs attention'), danger: t('extras.timeline.status.danger', 'Failed'), current: t('extras.timeline.status.current', 'Current') };
      return h('div', { className: cx('g-tl', p.compact && 'is-compact', p.className) },
        h('ol', { className: 'g-tl-list', 'aria-label': p.label }, shown.map(function (it, i) {
          return h('li', { key: it.id == null ? i : it.id, className: cx('g-tl-item', it.status && 'is-' + it.status) },
            h('span', { className: 'g-tl-mark', 'aria-hidden': true }, it.icon && h(Icon, { name: it.icon, size: 12 })),
            h('div', { className: 'g-tl-body' },
              h('div', { className: 'g-tl-head' },
                h('strong', { className: 'g-tl-title' }, it.title),
                it.status && label[it.status] && h('span', { className: 'g-sr' }, ' (' + label[it.status] + ')'),
                it.time && h('time', { className: 'g-tl-time', dateTime: it.dateTime }, it.time)),
              it.description && h('div', { className: 'g-tl-desc' }, it.description)));
        })),
        p.limit && items.length > p.limit && h(Button, {
          variant: 'ghost', size: 'sm', className: 'g-tl-more', 'aria-expanded': expanded,
          onClick: function () { setExpanded(!expanded); }
        }, expanded ? t('extras.timeline.showLess', 'Show less') : t('extras.timeline.showMore', 'Show more')));
    }

    var CHAT_STATE = { sent: 'check', delivered: 'done_all', read: 'done_all' };

    function chatTime(d, locale) { return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); }

    function ChatMessage(p) {
      var t = useT(), locale = useLocale(p.locale);
      var d = p.time == null ? null : new Date(p.time);
      var stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
      return h('div', { className: cx('g-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
        !p.grouped && h('div', { className: 'g-chat-meta' },
          !p.own && p.author && h('strong', { className: 'g-chat-author' }, p.author),
          d && h('time', { className: 'g-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
        h('div', { className: 'g-chat-bubble' },
          p.children && h('div', { className: 'g-chat-text' }, p.children),
          p.attachments && p.attachments.length > 0 && h('ul', { className: 'g-chat-files' }, p.attachments.map(function (a, i) {
            var inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'g-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'g-chat-file-size' }, a.size)];
            return h('li', { key: i }, a.href ? h('a', { className: 'g-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'g-chat-file' }, inner));
          })),
          p.own && p.status && h('span', { className: cx('g-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))));
    }

    function ChatThread(p) {
      var t = useT(), locale = useLocale(p.locale);
      var msgs = p.messages || [];
      var box = useRef(null), seen = useRef(null), near = useRef(true);
      var as = useState(''), said = as[0], setSaid = as[1];
      var last = msgs[msgs.length - 1];
      var lastId = last && last.id;

      React.useLayoutEffect(function () {
        var el = box.current;
        if (el && (near.current || (last && last.own))) el.scrollTop = el.scrollHeight;
      }, [msgs.length]);
      useEffect(function () {
        if (seen.current !== null && lastId !== seen.current && last && !last.own) {
          setSaid(t('extras.chat.newMessage', 'New message from {author}').replace('{author}', last.author || '') + ': ' + last.text);
        }
        seen.current = lastId == null ? '' : lastId;
      }, [lastId]);

      function dayLabel(d) {
        var now = new Date();
        if (sameDay(d, now)) return t('extras.chat.today', 'Today');
        if (sameDay(d, addDays(now, -1))) return t('extras.chat.yesterday', 'Yesterday');
        return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' });
      }
      var prev = null, rows = [];
      msgs.forEach(function (m) {
        var d = new Date(m.time), newDay = !prev || !sameDay(prev.d, d);
        if (newDay) rows.push(h('div', { key: 'day' + m.id, role: 'separator', className: 'g-chat-day' }, h('span', null, dayLabel(d))));
        var grouped = !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d - prev.d < 5 * 60000;
        rows.push(h(ChatMessage, {
          key: m.id, author: m.author, own: m.own, time: m.time, status: m.status, attachments: m.attachments, grouped: grouped, locale: locale
        }, m.text));
        prev = { m: m, d: d };
      });

      return h('div', { className: cx('g-chat', p.className) },
        h('div', {
          ref: box, role: 'log', 'aria-live': 'off', 'aria-label': p.label || t('extras.chat.messages', 'Messages'), tabIndex: 0, className: 'g-chat-list g-scroll',
          style: p.height ? { height: p.height } : undefined,
          onScroll: function (e) { var el = e.currentTarget; near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }
        }, rows),
        h('div', { className: 'g-sr', 'aria-live': 'polite', role: 'status' }, said));
    }

    function ChatComposer(p) {
      var t = useT();
      var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
      var ref = useRef(null);
      var empty = !value.trim();

      React.useLayoutEffect(function () {
        var el = ref.current, cs = getComputedStyle(el);
        var frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        var max = (parseFloat(cs.lineHeight) || 20) * (p.maxRows || 6) + frame;
        el.style.height = 'auto';
        var full = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        el.style.height = Math.min(full, max) + 'px';
        el.style.overflowY = full > max ? 'auto' : 'hidden';
      }, [value]);

      function send() {
        var text = value.trim();
        if (!text || p.disabled) return;
        if (p.onSend) p.onSend(text);
        setValue('');
      }
      return h('div', { className: cx('g-chat-composer', p.className) },
        p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
        h('textarea', {
          ref: ref, rows: 1, value: value, disabled: p.disabled, className: 'g-input g-textarea g-chat-input',
          placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
          onChange: function (e) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
          onKeyDown: function (e) {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
          }
        }),
        h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: p.disabled || empty, onClick: send }));
    }

    function codeCopy(text) {
      function legacy() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
      }
      return Promise.resolve(legacy());
    }

    function CodeBlock(p) {
      var t = useT();
      var cs = useState(false), copied = cs[0], setCopied = cs[1];
      var timer = useRef(0);
      useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
      var code = p.code || '';
      var lines = code.replace(/\n$/, '').split('\n');
      function copy() {
        codeCopy(code).then(function (ok) {
          if (!ok) return;
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(function () { setCopied(false); }, 1500);
        });
      }
      var copyOn = p.copy !== false;
      return h('figure', { className: cx('g-cb', p.lineNumbers && 'has-lines', p.className) },
        (p.title || copyOn) && h('figcaption', { className: 'g-cb-head' },
          h('span', { className: 'g-cb-title' }, p.title),
          copyOn && h(Button, { size: 'sm', variant: 'ghost', icon: copied ? 'check' : 'content_copy', onClick: copy }, copied ? t('extras.code.copied', 'Copied') : t('extras.code.copy', 'Copy')),
          h('span', { className: 'g-sr', role: 'status' }, copied ? t('extras.code.copied', 'Copied') : '')),
        h('div', { className: 'g-cb-scroll g-scroll', tabIndex: 0, role: 'region', 'aria-label': p.title || t('extras.code.label', 'Code') },
          h('pre', { className: 'g-cb-pre', style: { '--g-ln': String(lines.length).length } },
            h('code', { className: p.language ? 'language-' + p.language : undefined }, lines.map(function (l, i) {
              return h('span', { key: i, className: 'g-cb-line' }, l || ' ');
            })))));
    }

    var BANNER_ICON = { neutral: 'info', info: 'info', warning: 'warning', danger: 'danger' };

    function Banner(p) {
      var t = useT();
      var hs = useState(false), hidden = hs[0], setHidden = hs[1];
      var tone = p.tone || 'neutral';
      if (hidden) return null;
      return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('g-banner', 'g-banner--' + tone, p.sticky && 'is-sticky', p.className) },
        h(Icon, { name: p.icon || BANNER_ICON[tone] }),
        h('div', { className: 'g-banner-text' }, p.title && h('strong', { className: 'g-banner-title' }, p.title), p.children),
        p.action && h('div', { className: 'g-banner-action' }, p.action),
        p.dismissible && h(IconButton, {
          icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': t('extras.banner.dismiss', 'Dismiss'),
          onClick: function () { setHidden(true); if (p.onDismiss) p.onDismiss(); }
        }));
    }

  // part: flow
  // @exports FlowGraph
  function flowTrace(edges, from, dir) {
    var seen = {}, hit = {}, stack = [from], a = dir === 'down' ? 'from' : 'to', b = dir === 'down' ? 'to' : 'from';
    seen[from] = true;
    while (stack.length) {
      var cur = stack.pop();
      edges.forEach(function (e, i) {
        if (e[a] !== cur) return;
        hit[i] = true;
        if (!seen[e[b]]) { seen[e[b]] = true; stack.push(e[b]); }
      });
    }
    return { nodes: seen, edges: hit };
  }

  function flowPath(x1, y1, x2, y2) {
    var dx = Math.max(24, Math.abs(x2 - x1) / 2);
    return 'M' + x1 + ',' + y1 + 'C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
  }

  function flowEdgeClass(style, tone) {
    return 'g-flow-edge g-flow-edge--' + (style || 'solid') + ' g-flow-tone--' + (tone || 'ink');
  }

  function FlowGraph(p) {
    var t = useT();
    var columns = p.columns || [], nodes = p.nodes || [], edges = p.edges || [];
    var sv = useControlled(p.selected, p.defaultSelected), sel = sv[0] == null ? null : sv[0], setSel = sv[1];
    var curS = useState(null), cur = curS[0], setCur = curS[1];
    var geoS = useState(null), geo = geoS[0], setGeo = geoS[1];
    var msgS = useState(''), msg = msgS[0], setMsg = msgS[1];
    var inner = useRef(null), els = useRef({}), lastKey = useRef(''), prevSel = useRef(null);
    var uid = useId();
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var colNodes = columns.map(function (c) { return nodes.filter(function (n) { return n.column === c.id; }); });
    var nodeKey = nodes.map(function (n) { return n.id; }).join('|');

    function select(id) {
      setSel(id);
      if (p.onSelect) p.onSelect(id);
    }

    function measure() {
      var root = inner.current;
      if (!root) return;
      var r = root.getBoundingClientRect(), pos = {};
      Object.keys(els.current).forEach(function (id) {
        var el = els.current[id];
        if (!el) return;
        var b = el.getBoundingClientRect();
        pos[id] = { x1: Math.round((b.left - r.left) * 10) / 10, x2: Math.round((b.right - r.left) * 10) / 10, y: Math.round(((b.top + b.bottom) / 2 - r.top) * 10) / 10 };
      });
      var next = { w: root.offsetWidth, h: root.offsetHeight, pos: pos }, key = JSON.stringify(next);
      if (key === lastKey.current) return;
      lastKey.current = key;
      setGeo(next);
    }

    React.useLayoutEffect(measure);

    useEffect(function () {
      if (typeof ResizeObserver === 'undefined') return;
      var ro = new ResizeObserver(measure);
      ro.observe(inner.current);
      Object.keys(els.current).forEach(function (id) { if (els.current[id]) ro.observe(els.current[id]); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      return function () { ro.disconnect(); };
    }, [nodeKey]);

    var path = null;
    if (sel != null && byId[sel]) {
      var up = flowTrace(edges, sel, 'up'), down = flowTrace(edges, sel, 'down');
      path = { nodes: Object.assign({}, up.nodes, down.nodes), edges: Object.assign({}, up.edges, down.edges) };
    }

    useEffect(function () {
      if (sel === prevSel.current) return;
      prevSel.current = sel;
      var n = sel != null ? byId[sel] : null;
      if (!n) { setMsg(t('flow.cleared')); return; }
      var col = columns.filter(function (c) { return c.id === n.column; })[0];
      var fed = [], feeds = [];
      edges.forEach(function (e) {
        if (e.to === n.id && byId[e.from]) fed.push(byId[e.from].title);
        if (e.from === n.id && byId[e.to]) feeds.push(byId[e.to].title);
      });
      setMsg(t(col ? 'flow.selectedIn' : 'flow.selected', { title: n.title, column: col && col.label }) + ' ' +
        (fed.length ? t('flow.fedBy', { list: fed.join(', ') }) : t('flow.noInputs')) + ' ' +
        (feeds.length ? t('flow.feeds', { list: feeds.join(', ') }) : t('flow.noOutputs')));
    }, [sel]);

    var tabId = cur != null && byId[cur] ? cur : sel != null && byId[sel] ? sel : nodes[0] && nodes[0].id;

    function focusNode(id) {
      if (els.current[id]) els.current[id].focus();
    }

    function onKeyDown(e) {
      if (e.key === 'Escape') {
        if (sel != null) { e.preventDefault(); select(null); }
        return;
      }
      var t = e.target.closest && e.target.closest('[data-flow-node]');
      if (!t) return;
      var id = t.getAttribute('data-flow-node'), n = byId[id];
      if (!n) return;
      var ci = columns.map(function (c) { return c.id; }).indexOf(n.column);
      var next = null;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        var list = colNodes[ci], i = list.indexOf(n) + (e.key === 'ArrowDown' ? 1 : -1);
        next = list[Math.max(0, Math.min(list.length - 1, i))];
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        var step = e.key === 'ArrowRight' ? 1 : -1, j = ci + step;
        while (j >= 0 && j < columns.length && !colNodes[j].length) j += step;
        if (j < 0 || j >= columns.length) { e.preventDefault(); return; }
        var linked = {};
        edges.forEach(function (ed) {
          if (ed.from === id) linked[ed.to] = true;
          if (ed.to === id) linked[ed.from] = true;
        });
        var near = colNodes[j].filter(function (c) { return linked[c.id]; });
        var pool = near.length ? near : colNodes[j];
        var y = geo && geo.pos[id] ? geo.pos[id].y : 0;
        next = pool.slice().sort(function (a, b) {
          var ya = geo && geo.pos[a.id] ? geo.pos[a.id].y : 0, yb = geo && geo.pos[b.id] ? geo.pos[b.id].y : 0;
          return Math.abs(ya - y) - Math.abs(yb - y);
        })[0];
      } else if (e.key === 'Home' || e.key === 'End') {
        var l2 = colNodes[ci];
        next = e.key === 'Home' ? l2[0] : l2[l2.length - 1];
      }
      if (!next) return;
      e.preventDefault();
      focusNode(next.id);
    }

    function onRootClick(e) {
      if (sel != null && !(e.target.closest && e.target.closest('[data-flow-node]'))) select(null);
    }

    var minW = columns.length * 160 + Math.max(0, columns.length - 1) * 40;
    var head = (p.title || p.description || p.actions) && h('header', { className: 'g-flow-head' },
      h('div', { className: 'g-flow-headtext' },
        p.title && h('h3', { className: 'g-card-title', id: uid + '-t' }, p.title),
        p.description && h('p', { className: 'g-card-desc' }, p.description)),
      p.actions);

    return h('section', { className: cx('g-flow', p.className), 'aria-labelledby': p.title ? uid + '-t' : undefined, 'aria-label': p.title ? undefined : p.label || t('flow.label') },
      head,
      h('div', { className: 'g-flow-scroll g-scroll' },
        h('div', { ref: inner, className: 'g-flow-inner', style: { minWidth: minW }, onClick: onRootClick, onKeyDown: onKeyDown },
          geo && h('svg', { className: 'g-flow-svg', width: geo.w, height: geo.h, viewBox: '0 0 ' + geo.w + ' ' + geo.h, 'aria-hidden': true, focusable: 'false' },
            edges.map(function (e, i) {
              var a = geo.pos[e.from], b = geo.pos[e.to];
              if (!a || !b) return null;
              var d = flowPath(a.x2, a.y, b.x1, b.y), solid = (e.style || 'solid') === 'solid';
              return h('g', { key: i, className: cx('g-flow-edgeg', path && !path.edges[i] && 'is-dim') },
                h('path', { d: d, className: flowEdgeClass(e.style, e.tone) }),
                e.animated && solid && h('path', { d: d, className: 'g-flow-flow g-flow-tone--' + (e.tone || 'ink') }));
            })),
          h('div', { className: 'g-flow-cols' },
            columns.map(function (c, ci) {
              return h('div', { key: c.id, role: 'group', 'aria-label': c.label, className: 'g-flow-col' },
                h('div', { className: 'g-flow-colhead' }, c.icon && h(Icon, { name: c.icon }), h('span', null, c.label)),
                h('div', { className: cx('g-flow-colbody', c.align === 'start' && 'is-start') },
                  colNodes[ci].map(function (n) {
                    var on = sel === n.id;
                    return h('button', {
                      key: n.id, type: 'button', ref: function (el) { els.current[n.id] = el; },
                      'data-flow-node': n.id, tabIndex: n.id === tabId ? 0 : -1, 'aria-pressed': on,
                      className: cx('g-flow-node', 'g-flow-tone--' + (n.tone || 'ink'), on && 'is-on', path && !path.nodes[n.id] && 'is-dim'),
                      onFocus: function () { setCur(n.id); },
                      onClick: function () { select(on ? null : n.id); }
                    },
                      n.icon && h(Icon, { name: n.icon, className: 'g-flow-nodeicon' }),
                      h('span', { className: 'g-flow-nodetext' },
                        h('span', { className: 'g-flow-nodetitle' }, n.title),
                        n.subtitle && h('span', { className: 'g-flow-nodesub' }, n.subtitle)));
                  })));
            })))),
      p.legend && p.legend.length > 0 && h('ul', { className: 'g-flow-legend' },
        p.legend.map(function (l, i) {
          return h('li', { key: i, className: 'g-flow-legenditem' },
            h('svg', { width: 28, height: 8, viewBox: '0 0 28 8', 'aria-hidden': true, focusable: 'false' },
              h('path', { d: 'M0,4H28', className: flowEdgeClass(l.style, l.tone) })),
            h('span', null, l.label));
        })),
      h('div', { className: 'g-sr', role: 'status', 'aria-live': 'polite' }, msg));
  }

  // part: inputs
  // @exports FileInput, DownloadButton, NumberInput, MultiSelect

  function inputsSize(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }

  function inputsAccepts(file, accept) {
    if (!accept) return true;
    var name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
    return accept.split(',').some(function (t) {
      t = t.trim().toLowerCase();
      if (!t) return false;
      if (t.charAt(0) === '.') return name.slice(-t.length) === t;
      if (t.slice(-2) === '/*') return type.indexOf(t.slice(0, -1)) === 0;
      return type === t;
    });
  }

  function inputsSameFile(a, b) { return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified; }

  function FileInput(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var fs = useControlled(p.files, p.defaultFiles || []), files = fs[0], setFiles = fs[1];
    var rs = useState([]), rejected = rs[0], setRejected = rs[1];
    var os = useState(false), over = os[0], setOver = os[1];
    var input = useRef(null);
    var compact = p.variant === 'button';
    var prog = p.progress || {};
    var desc = (p.error || p.hint) ? id + '-d' : undefined;

    function commit(next) { setFiles(next); if (p.onChange) p.onChange(next); }

    function add(list) {
      if (p.disabled) return;
      var base = p.multiple ? files.slice() : [];
      var limit = p.multiple ? p.maxFiles : 1;
      var bad = [], added = 0;
      Array.prototype.slice.call(list).forEach(function (f) {
        if (!inputsAccepts(f, p.accept)) bad.push(t('fileInput.rejectType', { name: f.name }));
        else if (p.maxSize != null && f.size > p.maxSize) bad.push(t('fileInput.rejectSize', { name: f.name, size: inputsSize(p.maxSize) }));
        else if (base.some(function (x) { return inputsSameFile(x, f); })) return;
        else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t('fileInput.rejectOne', { name: f.name }) : t('fileInput.rejectLimit', { name: f.name, n: limit }));
        else { base.push(f); added++; }
      });
      setRejected(bad);
      if (added) commit(base);
    }
    function removeAt(i) {
      setRejected([]);
      commit(files.filter(function (f, k) { return k !== i; }));
    }
    function browse() { if (input.current) input.current.click(); }
    function hasFiles(e) { return Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }

    var native = h('input', {
      type: 'file', ref: input, className: 'g-file-native', tabIndex: -1, 'aria-hidden': true,
      accept: p.accept, multiple: p.multiple, disabled: p.disabled,
      onChange: function (e) { var l = Array.prototype.slice.call(e.target.files); e.target.value = ''; add(l); }
    });

    var top;
    if (compact) {
      var label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
      top = h('div', { className: 'g-file-btn' },
        native,
        h(Button, { id: id, icon: 'upload', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t(p.multiple ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
        h('span', { className: cx('g-file-btn-name', !files.length && 'is-empty'), title: label }, label),
        files.length > 0 && h(IconButton, {
          icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
          'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
          onClick: function () { setRejected([]); commit([]); }
        }));
    } else {
      top = h('div', {
        className: cx('g-drop', over && 'is-over', p.disabled && 'is-disabled'),
        onDragEnter: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); setOver(true); },
        onDragOver: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setOver(true); },
        onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
        onDrop: function (e) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
      },
        native,
        h(Icon, { name: 'upload', className: 'g-drop-icon' }),
        h('div', { className: 'g-drop-text' }, t('fileInput.drop') + ' ',
          h('button', { type: 'button', id: id, className: 'g-drop-browse', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t('fileInput.browse'))));
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      top,
      rejected.length > 0 && h('div', { className: 'g-file-rejected g-error', role: 'alert' },
        rejected.map(function (m, i) { return h('p', { key: i }, m); })),
      !compact && files.length > 0 && h('ul', { className: 'g-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
        var st = prog[f.name], busy = st && (st.status === 'uploading' || (!st.status && st.value != null));
        return h('li', { key: f.name + i, className: 'g-file' },
          h(Icon, { name: 'description', className: 'g-file-icon' }),
          h('span', { className: 'g-file-name', title: f.name }, f.name),
          h('span', { className: 'g-file-size g-mono' }, inputsSize(f.size)),
          st && h('span', { className: cx('g-file-status', st.status === 'done' && 'is-done', st.status === 'error' && 'is-error') },
            busy && st.value != null && h('span', { className: 'g-mono g-tnum' }, Math.round(st.value) + '%'),
            st.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), st.message || t('fileInput.uploaded')],
            st.status === 'error' && (st.message || t('fileInput.failed'))),
          h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
          busy && h(Progress, { className: 'g-file-bar', value: st.value, label: t('fileInput.uploading', { name: f.name }) }));
      })));
  }

  function inputsSave(data, filename) {
    var url = typeof data === 'string' ? data : URL.createObjectURL(data);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename || '';
    a.rel = 'noopener';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (typeof data !== 'string') setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function DownloadButton(p) {
    var t = useT();
    var auto = useId();
    var ss = useState('idle'), status = ss[0], setStatus = ss[1];
    var alive = useRef(true), timer = useRef(0);
    useEffect(function () {
      alive.current = true;
      return function () { alive.current = false; clearTimeout(timer.current); };
    }, []);

    function finish() {
      setStatus('done');
      clearTimeout(timer.current);
      timer.current = setTimeout(function () { if (alive.current) setStatus('idle'); }, 2000);
    }
    function run() {
      if (status === 'working') return;
      if (p.onDownload) {
        setStatus('working');
        Promise.resolve().then(p.onDownload).then(function (data) {
          if (data != null) inputsSave(data, p.filename);
          if (alive.current) finish();
        }, function () { if (alive.current) setStatus('error'); });
      } else if (p.href) {
        inputsSave(p.href, p.filename);
        finish();
      }
    }

    var working = status === 'working', pr = p.progress;
    var label = status === 'done' ? t('download.done') : status === 'error' ? t('download.retry') : working && pr != null ? t('download.progress', { n: Math.round(pr) }) : (p.children || t('download.label'));
    return h('span', { className: cx('g-dl', p.className) },
      h(Button, {
        variant: p.variant, size: p.size, disabled: p.disabled, loading: working, onClick: run,
        icon: status === 'done' ? 'check' : status === 'error' ? 'refresh' : 'download',
        className: 'g-dl-btn', 'aria-describedby': status === 'error' ? auto + '-e' : undefined
      },
        h('span', null, label),
        status === 'idle' && p.sizeLabel && h('span', { className: 'g-dl-size g-mono' }, p.sizeLabel),
        working && pr != null && h('span', { className: 'g-dl-bar', 'aria-hidden': true, style: { width: Math.max(0, Math.min(100, pr)) + '%' } })),
      status === 'error' && h('span', { id: auto + '-e', className: 'g-error', role: 'alert' }, p.errorText || t('download.failed')),
      h('span', { className: 'g-sr', 'aria-live': 'polite' }, status === 'done' ? t('download.done') : ''));
  }

  function inputsDecimals(n) {
    var m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
    return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
  }

  function inputsSeps(locale) {
    var seps = { dec: '.', group: ',' };
    new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach(function (x) {
      if (x.type === 'decimal') seps.dec = x.value;
      else if (x.type === 'group') seps.group = x.value;
    });
    return seps;
  }

  function inputsParse(text, seps) {
    var s = text.replace(/[\s  ]/g, '');
    if (!s) return null;
    if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join('').replace(seps.dec, '.');
    else if (seps.group === '.') { if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split('.').join(''); }
    else s = s.split(seps.group).join('');
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
  }

  function NumberInput(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var step = p.step || 1, locale = useLocale(p.locale) || 'en-US';
    var digits = p.precision != null ? p.precision : inputsDecimals(step);
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var seps = inputsSeps(locale);
    function fmt(n) {
      if (n == null) return '';
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: p.precision != null ? p.precision : 0,
        maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
      }).format(n);
    }
    var ts = useState(function () { return fmt(value); }), text = ts[0], setText = ts[1];
    var editing = useRef(false), cur = useRef(value), input = useRef(null), delay = useRef(0), tick = useRef(0);
    cur.current = value;
    useEffect(function () { if (!editing.current) setText(fmt(value)); }, [value, locale, p.precision, step]);
    useEffect(function () { return stop; }, []);

    function clampv(n) {
      if (p.min != null) n = Math.max(p.min, n);
      if (p.max != null) n = Math.min(p.max, n);
      return n;
    }
    function snap(n) { return +n.toFixed(digits); }
    function emit(n) {
      if (n === cur.current) return false;
      cur.current = n;
      setValue(n);
      if (p.onChange) p.onChange(n);
      return true;
    }
    function stepBy(k) {
      var n = clampv(snap((cur.current == null ? 0 : cur.current) + k * step));
      var changed = emit(n);
      setText(fmt(n));
      return changed;
    }
    function stop() { clearTimeout(delay.current); clearInterval(tick.current); }
    function start(dir, e) {
      if (e.button !== 0 || p.disabled || p.readOnly) return;
      if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
      if (input.current) input.current.focus();
      stop();
      stepBy(dir);
      delay.current = setTimeout(function () {
        tick.current = setInterval(function () { if (!stepBy(dir)) stop(); }, 60);
      }, 400);
    }
    function onText(e) {
      var t = e.target.value, n = inputsParse(t, seps);
      setText(t);
      if (n === null) emit(null);
      else if (!isNaN(n)) emit(n);
    }
    function onBlur() {
      editing.current = false;
      var n = inputsParse(text, seps);
      if (n === null) { emit(null); setText(''); }
      else if (isNaN(n)) setText(fmt(cur.current));
      else {
        n = clampv(p.precision != null ? snap(n) : n);
        emit(n);
        setText(fmt(n));
      }
    }
    function onKey(e) {
      if (p.readOnly || e.altKey || e.ctrlKey || e.metaKey) return;
      var k = e.key;
      if (k === 'ArrowUp' || k === 'ArrowDown' || k === 'PageUp' || k === 'PageDown') {
        e.preventDefault();
        stepBy((k === 'ArrowUp' || k === 'PageUp' ? 1 : -1) * (k.charAt(0) === 'P' ? 10 : 1));
      } else if ((k === 'Home' && p.min != null) || (k === 'End' && p.max != null)) {
        e.preventDefault();
        var n = k === 'Home' ? p.min : p.max;
        emit(n);
        setText(fmt(n));
      }
    }

    var atMin = value != null && p.min != null && value <= p.min;
    var atMax = value != null && p.max != null && value >= p.max;
    function stepper(dir, icon, label, off) {
      return h(IconButton, {
        icon: icon, 'aria-label': label, className: 'g-num-btn', tabIndex: -1, disabled: p.disabled,
        'aria-disabled': off || p.readOnly || undefined,
        onMouseDown: function (e) { e.preventDefault(); },
        onPointerDown: function (e) { start(dir, e); },
        onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
        onClick: function (e) { if (e.detail === 0 && !off && !p.readOnly) stepBy(dir); }
      });
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'g-num' },
        stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
        p.prefix && h('span', { className: 'g-addon' }, p.prefix),
        h('input', {
          id: id, ref: input, className: 'g-input g-num-input', type: 'text', role: 'spinbutton', inputMode: 'decimal', autoComplete: 'off',
          name: p.name, placeholder: p.placeholder, disabled: p.disabled, readOnly: p.readOnly, value: text,
          'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
          'aria-valuetext': value == null ? undefined : fmt(value),
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onFocus: function () { editing.current = true; }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
        }),
        p.suffix && h('span', { className: 'g-addon' }, p.suffix),
        stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax)));
  }

  function MultiSelect(p) {
    var t = useT();
    var auto = useId(), id = p.id || auto;
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
    var qs = useState(''), query = qs[0], setQuery = qs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var ms = useState(''), msg = ms[0], setMsg = ms[1];
    var wrap = useRef(null), list = useRef(null), input = useRef(null);
    useDismiss(wrap, open, function () { setOpen(false); });

    function labelOf(v) {
      var o = opts.find(function (x) { return x.value === v; });
      return o ? o.label : v;
    }
    var raw = query.trim(), q = norm(raw);
    var full = p.max != null && value.length >= p.max;
    var items = opts.filter(function (o) {
      return value.indexOf(o.value) < 0 && (!q || norm(o.label).indexOf(q) >= 0);
    });
    if (p.creatable && raw) {
      var exists = opts.some(function (o) { return norm(o.label) === q || norm(o.value) === q; })
        || value.some(function (v) { return norm(labelOf(v)) === q; });
      if (!exists) items = items.concat([{ value: raw, label: raw, create: true }]);
    }
    var act = Math.min(active, items.length - 1);
    var show = open && !full && !p.disabled;

    useEffect(function () {
      var l = list.current; if (!show || !l) return;
      var el = l.children[act]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [act, show]);

    function change(next) { setValue(next); if (p.onChange) p.onChange(next); }
    function add(it) {
      if (!it || it.disabled || full) return;
      change(value.concat([it.value]));
      setMsg(t('multiSelect.added', { name: it.label }));
      setQuery('');
      setActive(0);
    }
    function remove(v) {
      change(value.filter(function (x) { return x !== v; }));
      setMsg(t('multiSelect.removed', { name: labelOf(v) }));
      if (input.current) input.current.focus();
    }
    function onKey(e) {
      var k = e.key;
      if (k === 'ArrowDown') { e.preventDefault(); if (!show) { setOpen(true); setActive(0); } else setActive(Math.min(act + 1, items.length - 1)); }
      else if (k === 'ArrowUp') { e.preventDefault(); setActive(Math.max(act - 1, 0)); }
      else if (k === 'Enter') {
        if (show && items[act]) { e.preventDefault(); add(items[act]); }
        else if (raw) e.preventDefault();
      }
      else if (k === ',' && p.creatable && raw) {
        e.preventDefault();
        add(items.filter(function (i) { return i.create; })[0]);
      }
      else if (k === 'Backspace' && !query && value.length && !p.disabled) remove(value[value.length - 1]);
      else if (k === 'Escape') { if (open) { e.preventDefault(); setOpen(false); } else if (query) setQuery(''); }
    }
    function mark(o) {
      var i = q ? norm(o.label).indexOf(q) : -1;
      if (i < 0) return o.label;
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'g-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', {
        className: 'g-pop-wrap', ref: wrap,
        onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) setOpen(false); }
      },
        h('div', {
          className: cx('g-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
          onClick: function (e) { if (p.disabled) return; if (e.target.tagName !== 'BUTTON' && input.current) { input.current.focus(); setOpen(true); } }
        },
          value.map(function (v) {
            var label = labelOf(v);
            return h('span', { key: v, className: 'g-tag' },
              h('span', { className: 'g-tag-label', title: label }, label),
              h('button', { type: 'button', className: 'g-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
          }),
          h('input', {
            id: id, ref: input, className: 'g-ms-input', role: 'combobox', autoComplete: 'off',
            'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
            'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
            'aria-invalid': p.error ? true : undefined,
            'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
            placeholder: value.length ? undefined : p.placeholder, value: query, disabled: p.disabled,
            onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
            onKeyDown: onKey
          })),
        show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p.label, ref: list, className: 'g-pop g-list' },
          items.length ? items.map(function (o, i) {
            return h('li', {
              key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
              className: cx('g-option', i === act && 'is-active'),
              onPointerMove: function () { if (!o.disabled) setActive(i); },
              onPointerDown: function (e) { e.preventDefault(); },
              onClick: function () { add(o); }
            }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
          }) : h('li', { className: 'g-option g-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
        h('div', { className: 'g-sr', 'aria-live': 'polite' }, msg)));
  }

  // part: kanban
  // @exports Kanban
    function kanbanView(cols, d) {
      if (!d) return cols.map(function (c) { return c.items; });
      var item = cols[d.fromCol].items[d.fromIdx];
      return cols.map(function (c, ci) {
        var a = c.items.filter(function (x) { return x.id !== d.id; });
        if (ci === d.col) a.splice(d.over, 0, item);
        return a;
      });
    }

    var KANBAN_ZONE = 48;
    function kanbanRamp(depth) { return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE)); }

    function Kanban(p) {
      var t = useT();
      var vs = useControlled(p.columns, p.defaultColumns || []), cols = vs[0], setCols = vs[1];
      var ds = useState(null), drag = ds[0], setDrag = ds[1];
      var ms = useState(''), msg = ms[0], setMsg = ms[1];
      var auto = useId();
      var boardRef = useRef(null), colEls = useRef([]), listEls = useRef([]);
      var els = useRef({}), prev = useRef({}), latest = useRef(null), focusId = useRef(null);
      useHoldGuard(boardRef);
      var name = p.cardLabel || function (it) { return String(it.title || it.label || it.id); };
      var view = kanbanView(cols, drag);

      // FLIP: cards that changed slot start at their old position and slide to the new one.
      React.useLayoutEffect(function () {
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var next = {}, board = boardRef.current, br = board.getBoundingClientRect(), sy = window.scrollY;
        Object.keys(els.current).forEach(function (id) {
          var el = els.current[id];
          var r = el.getBoundingClientRect();
          next[id] = { x: r.left - br.left + board.scrollLeft, y: r.top + sy };
          var o = prev.current[id];
          if (!o || reduce || (drag && !drag.kb && String(drag.id) === id)) return;
          var dx = o.x - next[id].x, dy = o.y - next[id].y;
          if (!dx && !dy) return;
          el.style.transition = 'none';
          el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          el.getBoundingClientRect();
          el.style.transition = 'transform 150ms cubic-bezier(.2,0,0,1)';
          el.style.transform = '';
        });
        prev.current = next;
        if (focusId.current != null) {
          var f = els.current[String(focusId.current)], t = f && (f.querySelector('.g-sort-handle') || f);
          focusId.current = null;
          if (t && document.activeElement !== t) t.focus({ preventScroll: true });
        }
      });

      function locate(id, px, py) {
        var col = 0, bd = Infinity;
        colEls.current.forEach(function (el, i) {
          var r = el.getBoundingClientRect();
          var d = px < r.left ? r.left - px : px > r.right ? px - r.right : 0;
          if (d < bd) { bd = d; col = i; }
        });
        var ul = listEls.current[col], y = py - ul.getBoundingClientRect().top, over = 0;
        Array.prototype.forEach.call(ul.children, function (li) {
          if (li.getAttribute('data-id') === String(id)) return;
          if (li.offsetTop + li.offsetHeight / 2 < y) over++;
        });
        return { col: col, over: over };
      }

      function commit(d, item) {
        var from = { column: cols[d.fromCol].id, index: d.fromIdx }, to = { column: cols[d.col].id, index: d.over };
        if (d.fromCol === d.col && d.fromIdx === d.over) { setMsg(t('sortable.dropped', { name: name(item) })); return; }
        var items = kanbanView(cols, d);
        var next = cols.map(function (c, ci) { return Object.assign({}, c, { items: items[ci] }); });
        setCols(next);
        if (p.onChange) p.onChange(next, { itemId: item.id, from: from, to: to });
        setMsg(t('kanban.moved', { name: name(item), column: cols[d.col].title, pos: d.over + 1, n: items[d.col].length }));
      }

      function onPointerDown(e, item, ci, idx) {
        if (e.button !== 0 || p.disabled) return;
        if (!p.handle && e.target.closest('button, a, input, select, textarea, [data-no-drag]')) return;
        var startX = e.clientX, startY = e.clientY, pid = e.pointerId, started = false, raf = 0, last = null;
        var r = els.current[String(item.id)].getBoundingClientRect();
        var hold = dragHold(e, els.current[String(item.id)], !!p.handle);
        function update(x, y) {
          var loc = locate(item.id, x, y);
          var d = { id: item.id, fromCol: ci, fromIdx: idx, col: loc.col, over: loc.over, x: x, y: y, offX: startX - r.left, offY: startY - r.top, w: r.width, h: r.height };
          latest.current = d;
          setDrag(d);
        }
        function tick() {
          raf = 0;
          if (!started || !last) return;
          var board = boardRef.current, br = board.getBoundingClientRect(), moved = false;
          if (last.y < KANBAN_ZONE) { window.scrollBy(0, -kanbanRamp(KANBAN_ZONE - last.y)); moved = true; }
          else if (last.y > window.innerHeight - KANBAN_ZONE) { window.scrollBy(0, kanbanRamp(last.y - window.innerHeight + KANBAN_ZONE)); moved = true; }
          var sl = board.scrollLeft;
          if (last.x < br.left + KANBAN_ZONE) board.scrollLeft -= kanbanRamp(br.left + KANBAN_ZONE - last.x);
          else if (last.x > br.right - KANBAN_ZONE) board.scrollLeft += kanbanRamp(last.x - br.right + KANBAN_ZONE);
          if (board.scrollLeft !== sl) moved = true;
          if (moved) update(last.x, last.y);
          raf = requestAnimationFrame(tick);
        }
        function move(ev) {
          if (ev.pointerId !== pid) return;
          if (!hold.armed) {
            if (hold.slipped(ev)) stop();
            return;
          }
          if (!started) {
            if (Math.abs(ev.clientX - startX) + Math.abs(ev.clientY - startY) < 5) return;
            started = true;
            // A card that changes column is remounted; capture on the board so touch keeps sending events.
            if (boardRef.current.setPointerCapture) boardRef.current.setPointerCapture(pid);
            document.body.classList.add('g-dragging');
            setMsg(t('sortable.picked', { name: name(item) }));
          }
          ev.preventDefault();
          last = { x: ev.clientX, y: ev.clientY };
          update(last.x, last.y);
          if (!raf) raf = requestAnimationFrame(tick);
        }
        function stop() {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          hold.end();
          if (raf) cancelAnimationFrame(raf);
        }
        function up(ev) {
          if (ev.pointerId !== pid) return;
          stop();
          document.body.classList.remove('g-dragging');
          if (!started) return;
          var d = latest.current;
          if (d) commit(ev.type === 'pointercancel' ? Object.assign({}, d, { col: d.fromCol, over: d.fromIdx }) : d, item);
          setDrag(null);
        }
        window.addEventListener('pointermove', move, { passive: false });
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      }

      function onKey(e, item, ci, idx) {
        var d = drag;
        if (e.key === ' ' || e.key === 'Enter') {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          focusId.current = item.id;
          if (d && d.kb) { commit(d, item); setDrag(null); }
          else {
            setDrag({ id: item.id, fromCol: ci, fromIdx: idx, col: ci, over: idx, kb: true });
            setMsg(t('kanban.pickedKeyboard', { name: name(item), column: cols[ci].title, pos: idx + 1, n: cols[ci].items.length }));
          }
          return;
        }
        if (!d || !d.kb) return;
        if (e.key === 'Escape' || e.key === 'Tab') {
          if (e.key === 'Escape') { e.preventDefault(); focusId.current = item.id; }
          setDrag(null);
          setMsg(t('sortable.cancelled'));
          return;
        }
        var dc = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
        var dr = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
        if (!dc && !dr) return;
        e.preventDefault();
        var col = Math.max(0, Math.min(cols.length - 1, d.col + dc));
        var size = view[col].length - (col === d.col ? 1 : 0);
        var over = col === d.col ? d.over + dr : Math.min(d.over, size);
        over = Math.max(0, Math.min(size, over));
        if (col === d.col && over === d.over) return;
        focusId.current = item.id;
        setDrag(Object.assign({}, d, { col: col, over: over }));
        setMsg(t('kanban.position', { name: name(item), column: cols[col].title, pos: over + 1, n: size + 1 }));
      }

      function content(it) {
        return h('div', { className: 'g-kanban-content' }, p.renderCard ? p.renderCard(it) : name(it));
      }
      var ghostItem = drag && !drag.kb ? cols[drag.fromCol].items[drag.fromIdx] : null;

      return h('div', { className: cx('g-kanban', p.className) },
        h('p', { id: auto + 'help', className: 'g-sr' }, t('kanban.help')),
        h('div', { className: 'g-kanban-board', ref: boardRef },
          cols.map(function (col, ci) {
            var items = view[ci], n = items.length, over = col.limit != null && n > col.limit;
            return h('section', {
              key: col.id, className: 'g-kanban-col', 'aria-label': col.title,
              ref: function (el) { if (el) colEls.current[ci] = el; }
            },
              h('header', { className: 'g-kanban-head' },
                h('h3', { className: 'g-kanban-title' }, col.title),
                over
                  ? h(Badge, { tone: 'warning', dot: true }, n + ' / ' + col.limit, h('span', { className: 'g-sr' }, t('kanban.overLimit')))
                  : h('span', { className: 'g-kanban-count' }, n, col.limit != null && ' / ' + col.limit)),
              h('ul', {
                className: 'g-kanban-list', 'aria-label': t('kanban.cards', { title: col.title }),
                ref: function (el) { if (el) listEls.current[ci] = el; }
              }, items.map(function (it) {
                var id = String(it.id);
                var idx = col.items.findIndex(function (x) { return x.id === it.id; });
                var isDrag = drag && drag.id === it.id;
                var fromIdx = isDrag ? drag.fromIdx : idx, fromCol = isDrag ? drag.fromCol : ci;
                var handlers = {
                  tabIndex: p.disabled ? -1 : 0,
                  'aria-roledescription': t('kanban.card'),
                  'aria-describedby': auto + 'help',
                  'aria-pressed': isDrag && drag.kb ? true : undefined,
                  onPointerDown: function (e) { onPointerDown(e, it, fromCol, fromIdx); },
                  onKeyDown: function (e) { onKey(e, it, fromCol, fromIdx); }
                };
                return h('li', Object.assign({
                  key: id, 'data-id': id,
                  ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; },
                  className: cx('g-kanban-card', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && !p.disabled && 'g-kanban-grab')
                }, p.handle ? {} : handlers),
                  p.handle && h('button', Object.assign({ type: 'button', className: 'g-sort-handle', 'aria-label': t('kanban.move', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
                  content(it));
              })),
              n === 0 && h('div', { className: 'g-kanban-empty' }, t('kanban.empty')),
              p.footer && h('div', { className: 'g-kanban-foot' }, p.footer(col)));
          })),
        ghostItem && h('div', {
          className: 'g-sort-ghost', 'aria-hidden': true,
          style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
        }, h('div', { className: 'g-kanban-card' },
          p.handle && h('span', { className: 'g-sort-handle' }, h(Icon, { name: 'grip' })),
          content(ghostItem))),
        h('div', { className: 'g-sr', 'aria-live': 'assertive' }, msg));
    }

  // part: mobile
  // @exports TabBar, AppBar, BottomSheet, ActionSheet
  // @previews TabBar, AppBar, BottomSheet, ActionSheet, TemplateMobile
    function mobileCount(n) { return n > 99 ? '99+' : String(n); }

    function TabBar(p) {
      var t = useT();
      var items = p.items || [];
      var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value), value = vs[0], setValue = vs[1];
      function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
      function onKey(e) {
        var els = Array.prototype.slice.call(e.currentTarget.querySelectorAll('.g-mob-tab:not(:disabled)'));
        var i = els.indexOf(document.activeElement), n = null;
        if (e.key === 'ArrowRight') n = els[(i + 1) % els.length];
        else if (e.key === 'ArrowLeft') n = els[(i - 1 + els.length) % els.length];
        else if (e.key === 'Home') n = els[0];
        else if (e.key === 'End') n = els[els.length - 1];
        if (!n) return;
        e.preventDefault();
        n.focus();
      }
      return h('nav', {
        'aria-label': p.label || t('mobile.tabbar.label', 'Main navigation'),
        className: cx('g-mob-tabbar', p.fixed === false && 'is-static', p.className), onKeyDown: onKey
      },
        h('ul', { className: 'g-mob-tabs' }, items.slice(0, 5).map(function (it) {
          var on = it.value === value;
          var count = it.badge > 0 ? it.badge : 0;
          var props = {
            className: cx('g-mob-tab', on && 'is-on'), disabled: it.disabled,
            'aria-current': on ? 'page' : undefined, tabIndex: on || (value == null && it === items[0]) ? 0 : -1,
            'aria-label': count ? it.label + ', ' + count + ' ' + t('mobile.tabbar.unread', 'unread') : undefined,
            onClick: function (e) { pick(it.value); if (it.onClick) it.onClick(e); }
          };
          var inner = [
            h('span', { key: 'i', className: 'g-mob-tab-icon' }, h(Icon, { name: it.icon, size: 24 }), count > 0 && h('span', { className: 'g-mob-tab-badge', 'aria-hidden': true }, mobileCount(count))),
            h('span', { key: 'l', className: 'g-mob-tab-label' }, it.label)
          ];
          return h('li', { key: it.value, className: 'g-mob-tabs-item' },
            it.href ? h('a', Object.assign({ href: it.href }, props), inner) : h('button', Object.assign({ type: 'button' }, props), inner));
        })));
    }

    function AppBar(p) {
      var t = useT();
      var bar = useRef(null), large = useRef(null);
      var cs = useState(false), collapsed = cs[0], setCollapsed = cs[1];
      var actions = (p.actions || []).slice(0, 2);
      var isLarge = !!p.large;
      useEffect(function () {
        if (!isLarge) { setCollapsed(false); return; }
        var target = (p.scrollRef && p.scrollRef.current) || window;
        function update() {
          if (!large.current || !bar.current) return;
          setCollapsed(large.current.getBoundingClientRect().bottom <= bar.current.getBoundingClientRect().bottom + 8);
        }
        update();
        target.addEventListener('scroll', update, { passive: true });
        return function () { target.removeEventListener('scroll', update); };
      }, [isLarge, p.scrollRef]);
      return h(React.Fragment, null,
        h('header', { ref: bar, className: cx('g-mob-appbar', isLarge && 'has-large', collapsed && 'is-collapsed', p.className) },
          h('div', { className: 'g-mob-appbar-row' },
            p.onBack && h(IconButton, { icon: 'arrow_back', variant: 'ghost', className: 'g-mob-act g-mob-back', 'aria-label': p.backLabel || t('mobile.back', 'Back'), onClick: p.onBack }),
            isLarge
              ? h('span', { className: 'g-mob-appbar-title', 'aria-hidden': true }, p.title)
              : h('h1', { className: 'g-mob-appbar-title' }, p.title),
            h('div', { className: 'g-mob-appbar-actions' }, actions.map(function (a, i) {
              return h(IconButton, { key: i, icon: a.icon, variant: 'ghost', className: 'g-mob-act', 'aria-label': a.label, onClick: a.onClick });
            })))),
        isLarge && h('div', { ref: large, className: 'g-mob-large' }, h('h1', { className: 'g-mob-large-title' }, p.title)));
    }

    function mobileSnapPx(s, H, auto) {
      var px = s === 'auto' ? auto : typeof s === 'number' ? s : /%$/.test(s) ? H * parseFloat(s) / 100 : parseFloat(s);
      return Math.max(0, Math.min(H, px));
    }

    function BottomSheet(p) {
      var t = useT();
      var vs = useControlled(p.open, !!p.defaultOpen), open = vs[0], setOpenRaw = vs[1];
      var ss = useControlled(p.snap, p.defaultSnap || 0), snap = ss[0], setSnapRaw = ss[1];
      var ds = useState(null), dragH = ds[0], setDragH = ds[1];
      var overlay = useRef(null), panel = useRef(null), back = useRef(null), drag = useRef(null), moved = useRef(false), dragEnd = useRef(0), auto = useId();
      var snaps = p.snapPoints && p.snapPoints.length ? p.snapPoints : ['50%'];
      var idx = Math.max(0, Math.min(snaps.length - 1, snap));
      function setOpen(v) { setOpenRaw(v); if (p.onOpenChange) p.onOpenChange(v); }
      function setSnap(i) { setSnapRaw(i); if (p.onSnapChange) p.onSnapChange(i); }
      function close() { setOpen(false); }

      useEffect(function () {
        if (!open) return;
        back.current = document.activeElement;
        var f = panel.current.querySelector('[data-autofocus]');
        (f || panel.current).focus({ preventScroll: true });
        var root = document.documentElement, prev = root.style.overflow;
        if (!p.contained) root.style.overflow = 'hidden';
        return function () { root.style.overflow = prev; if (back.current && back.current.focus) back.current.focus(); };
      }, [open]);

      function onKey(e) {
        if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
        if (e.key !== 'Tab') return;
        var f = panel.current.querySelectorAll('button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex="0"]');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }

      function px() {
        var H = overlay.current.clientHeight, nat = panel.current.offsetHeight;
        return { H: H, h: panel.current.offsetHeight, list: snaps.map(function (s) { return mobileSnapPx(s, H, nat); }) };
      }
      function onDown(e) {
        if (e.button > 0 || (e.target.closest('button') && !e.target.closest('[data-handle]'))) return;
        var m = px();
        drag.current = { y0: e.clientY, h0: m.h, list: m.list, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
        moved.current = false;
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
      }
      function onMove(e) {
        var d = drag.current;
        if (!d) return;
        var dy = e.clientY - d.y0;
        if (Math.abs(dy) >= 4) moved.current = true;
        if (!moved.current) return;
        var dt = Math.max(e.timeStamp - d.lastT, 1);
        d.v = Math.max(-3, Math.min(3, (e.clientY - d.lastY) / dt));
        d.lastY = e.clientY; d.lastT = e.timeStamp;
        setDragH(Math.max(0, Math.min(Math.max.apply(null, d.list), d.h0 - dy)));
      }
      function onUp(e) {
        var d = drag.current;
        drag.current = null;
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
        if (!d || !moved.current) { setDragH(null); return; }
        dragEnd.current = performance.now();
        var cur = Math.max(0, Math.min(Math.max.apply(null, d.list), d.h0 - (e.clientY - d.y0)));
        var fin = cur - d.v * 120, best = -1, bd = Math.abs(fin);
        d.list.forEach(function (s, i) { if (Math.abs(fin - s) < bd) { bd = Math.abs(fin - s); best = i; } });
        setDragH(null);
        if (best < 0) { close(); return; }
        if (best !== idx) setSnap(best);
      }
      function onCancel() { drag.current = null; setDragH(null); }
      function stepSnap(dir) {
        var n = Math.max(0, Math.min(snaps.length - 1, idx + dir));
        if (n !== idx) setSnap(n);
      }
      function onHandleKey(e) {
        if (e.key === 'ArrowUp') { e.preventDefault(); stepSnap(1); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); stepSnap(-1); }
      }
      function onHandleClick() {
        if (performance.now() - dragEnd.current < 100) return;
        setSnap((idx + 1) % snaps.length);
      }

      var snapCss = snaps[idx];
      var height = dragH != null ? dragH + 'px' : snapCss === 'auto' ? 'auto' : typeof snapCss === 'number' ? snapCss + 'px' : snapCss;
      var resizable = snaps.length > 1;

      return h(React.Fragment, null,
        p.trigger && React.cloneElement(p.trigger, { onClick: function () { setOpen(true); }, 'aria-haspopup': 'dialog' }),
        open && h('div', {
          ref: overlay, className: cx('g-mob-scrim', p.contained && 'is-contained'),
          onPointerDown: function (e) { if (e.target === e.currentTarget) close(); }
        },
          h('div', {
            ref: panel, role: 'dialog', 'aria-modal': true, 'aria-labelledby': p.title ? auto + 't' : undefined, 'aria-label': p.title ? undefined : p.label,
            tabIndex: -1, className: cx('g-mob-sheet', dragH != null && 'is-drag', p.className), style: { height: height }, onKeyDown: onKey
          },
            h('div', { className: 'g-mob-sheet-head', onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onCancel },
              resizable
                ? h('button', {
                  type: 'button', className: 'g-mob-grab', 'data-handle': true, 'aria-label': t('mobile.sheet.resize', 'Resize sheet'),
                  onClick: onHandleClick, onKeyDown: onHandleKey
                }, h('span', { className: 'g-mob-grab-bar' }))
                : h('div', { className: 'g-mob-grab', 'data-handle': true, 'aria-hidden': true }, h('span', { className: 'g-mob-grab-bar' })),
              (p.title || p.hideClose !== true) && h('div', { className: 'g-mob-sheet-bar' },
                p.title ? h('h2', { id: auto + 't', className: 'g-mob-sheet-title' }, p.title) : h('span', { className: 'g-mob-sheet-title' }),
                p.hideClose !== true && h(IconButton, { icon: 'close', variant: 'ghost', className: 'g-mob-act', 'aria-label': t('mobile.sheet.close', 'Close'), onClick: close }))),
            h('div', { className: 'g-mob-sheet-body' }, typeof p.children === 'function' ? p.children(close) : p.children),
            p.footer && h('footer', { className: 'g-mob-sheet-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
    }

    function ActionSheet(p) {
      var t = useT();
      var actions = p.actions || [];
      var first = actions.findIndex(function (a) { return !a.disabled; });
      return h(BottomSheet, {
        open: p.open, defaultOpen: p.defaultOpen, onOpenChange: p.onOpenChange, trigger: p.trigger, contained: p.contained,
        title: p.title, label: p.label, snapPoints: ['auto'], hideClose: true, className: cx('g-mob-actions', p.className)
      }, function (close) {
        return [
          p.description && h('p', { key: 'd', className: 'g-mob-actions-desc' }, p.description),
          h('ul', { key: 'a', className: 'g-mob-actions-list' }, actions.map(function (a, i) {
            return h('li', { key: i }, h('button', {
              type: 'button', disabled: a.disabled, 'data-autofocus': i === first ? true : undefined,
              className: cx('g-mob-action', a.tone === 'danger' && 'is-danger'),
              onClick: function () { close(); if (a.onSelect) a.onSelect(); else if (p.onSelect) p.onSelect(a); }
            }, a.icon && h(Icon, { name: a.icon, size: 20 }), a.label));
          })),
          h('button', { key: 'c', type: 'button', className: 'g-mob-action g-mob-cancel', onClick: close }, p.cancelLabel || t('mobile.action.cancel', 'Cancel'))
        ];
      });
    }

  // part: structure
  // @exports Resizable, ResizablePanel, Tree, Menubar, NavigationMenu, Toolbar
    function ResizablePanel(p) {
      return h(React.Fragment, null, p.children);
    }

    function resizableInit(panels, given) {
      var free = 0, fixed = 0;
      var sizes = panels.map(function (c, i) {
        var v = given && given[i] != null ? given[i] : c.props.defaultSize;
        if (v == null) free++; else fixed += v;
        return v == null ? null : v;
      });
      var each = free ? Math.max(0, 100 - fixed) / free : 0;
      sizes = sizes.map(function (v) { return v == null ? each : v; });
      var sum = sizes.reduce(function (a, b) { return a + b; }, 0) || 1;
      return sizes.map(function (v) { return v * 100 / sum; });
    }

    function resizableRange(base, lims, i) {
      var sum = base[i] + base[i + 1];
      var lo = Math.max(lims[i].min, sum - lims[i + 1].max), hi = Math.min(lims[i].max, sum - lims[i + 1].min);
      return hi < lo ? { lo: base[i], hi: base[i] } : { lo: lo, hi: hi };
    }

    function resizableSplit(base, lims, i, want) {
      var r = resizableRange(base, lims, i), sum = base[i] + base[i + 1];
      var a = Math.max(r.lo, Math.min(r.hi, want)), next = base.slice();
      next[i] = a;
      next[i + 1] = sum - a;
      return next;
    }

    function Resizable(p) {
      var t = useT();
      var panels = React.Children.toArray(p.children).filter(React.isValidElement);
      var vertical = p.direction === 'vertical', auto = useId();
      var vs = useControlled(p.sizes, null), setSizes = vs[1];
      var sizes = vs[0] && vs[0].length === panels.length ? vs[0] : resizableInit(panels, p.defaultSizes);
      var ds = useState(-1), dragging = ds[0], setDragging = ds[1];
      var root = useRef(null), drag = useRef(null);
      var step = p.step || 5;
      var lims = panels.map(function (c) {
        return { min: c.props.minSize == null ? 10 : c.props.minSize, max: c.props.maxSize == null ? 100 : c.props.maxSize };
      });

      function commit(next) {
        setSizes(next);
        if (p.onLayout) p.onLayout(next.map(function (v) { return Math.round(v * 100) / 100; }));
      }
      function onDown(i, e) {
        if (e.button !== 0) return;
        var r = root.current.getBoundingClientRect();
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or finished pointer */ }
        e.currentTarget.focus();
        drag.current = {
          i: i, base: sizes.slice(), from: vertical ? e.clientY : e.clientX,
          avail: Math.max(1, (vertical ? r.height : r.width) - 2 - (panels.length - 1))
        };
        setDragging(i);
      }
      function onMove(e) {
        var d = drag.current;
        if (!d) return;
        var delta = ((vertical ? e.clientY : e.clientX) - d.from) / d.avail * 100;
        commit(resizableSplit(d.base, lims, d.i, d.base[d.i] + delta));
      }
      function onUp(e) {
        if (!drag.current) return;
        drag.current = null;
        setDragging(-1);
        try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) { /* already released */ }
      }
      function onKey(i, e) {
        var dec = vertical ? 'ArrowUp' : 'ArrowLeft', inc = vertical ? 'ArrowDown' : 'ArrowRight';
        var r = resizableRange(sizes, lims, i), want;
        if (e.key === dec) want = sizes[i] - step;
        else if (e.key === inc) want = sizes[i] + step;
        else if (e.key === 'Home') want = r.lo;
        else if (e.key === 'End') want = r.hi;
        else return;
        e.preventDefault();
        commit(resizableSplit(sizes, lims, i, want));
      }

      var kids = [];
      panels.forEach(function (c, i) {
        if (i) {
          var j = i - 1, r = resizableRange(sizes, lims, j);
          kids.push(h('div', {
            key: 'h' + j, role: 'separator', tabIndex: 0,
            'aria-orientation': vertical ? 'horizontal' : 'vertical',
            'aria-label': panels[j].props.label ? t('resizable.resize', { name: panels[j].props.label }) : t('resizable.resizePanels'),
            'aria-controls': auto + 'p' + j,
            'aria-valuenow': Math.round(sizes[j]), 'aria-valuemin': Math.round(r.lo), 'aria-valuemax': Math.round(r.hi),
            className: cx('g-resize-handle', dragging === j && 'is-drag'),
            onPointerDown: function (e) { onDown(j, e); }, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp,
            onKeyDown: function (e) { onKey(j, e); }
          }));
        }
        kids.push(h('div', {
          key: 'p' + i, id: auto + 'p' + i, className: cx('g-resize-panel', c.props.className),
          style: { flex: sizes[i] + ' 1 0px' }
        }, c.props.children));
      });

      return h('div', {
        ref: root, className: cx('g-resize', vertical ? 'g-resize--v' : 'g-resize--h', dragging >= 0 && 'is-drag', p.className), style: p.style
      }, kids);
    }

    function treeFlat(nodes, open, level, parentId, out) {
      nodes.forEach(function (n, i) {
        var folder = Array.isArray(n.children), on = folder && open.indexOf(n.id) >= 0;
        out.push({ node: n, level: level, parentId: parentId, pos: i + 1, size: nodes.length, folder: folder, open: on });
        if (on) treeFlat(n.children, open, level + 1, n.id, out);
      });
      return out;
    }

    function Tree(p) {
      var es = useControlled(p.expanded, p.defaultExpanded || []), expanded = es[0], setExpanded = es[1];
      var ss = useControlled(p.selected, p.defaultSelected != null ? p.defaultSelected : null), selected = ss[0], setSelected = ss[1];
      var fs = useState(null), fid = fs[0], setFid = fs[1];
      var els = useRef({}), ahead = useRef({ text: '', at: 0 });
      var rows = treeFlat(p.items || [], expanded, 0, null, []);
      var has = function (id) { return id != null && rows.some(function (r) { return r.node.id === id; }); };
      var tabbable = has(fid) ? fid : has(selected) ? selected : rows[0] && rows[0].node.id;
      var folderIcon = p.folderIcon || 'folder', openIcon = p.openIcon || (p.folderIcon ? folderIcon : 'folder_open'), fileIcon = p.fileIcon || 'description';

      function setOpen(id, want) {
        if ((expanded.indexOf(id) >= 0) === want) return;
        var next = want ? expanded.concat(id) : expanded.filter(function (x) { return x !== id; });
        setExpanded(next);
        if (p.onExpandedChange) p.onExpandedChange(next);
      }
      function pick(r) {
        if (r.node.disabled) return;
        setSelected(r.node.id);
        if (p.onSelect) p.onSelect(r.node.id, r.node);
      }
      function activate(r) {
        pick(r);
        if (r.folder && !r.node.disabled) setOpen(r.node.id, !r.open);
      }
      function focusRow(r) {
        if (!r) return;
        setFid(r.node.id);
        if (els.current[r.node.id]) els.current[r.node.id].focus();
      }
      function onKeyDown(e) {
        var row = e.target.closest && e.target.closest('[role="treeitem"]');
        if (!row) return;
        var i = +row.getAttribute('data-i'), r = rows[i], k = e.key;
        if (!r) return;
        if (k === 'ArrowDown') focusRow(rows[Math.min(rows.length - 1, i + 1)]);
        else if (k === 'ArrowUp') focusRow(rows[Math.max(0, i - 1)]);
        else if (k === 'Home') focusRow(rows[0]);
        else if (k === 'End') focusRow(rows[rows.length - 1]);
        else if (k === 'ArrowRight') {
          if (!r.folder) return;
          if (!r.open) setOpen(r.node.id, true);
          else if (rows[i + 1] && rows[i + 1].parentId === r.node.id) focusRow(rows[i + 1]);
        } else if (k === 'ArrowLeft') {
          if (r.folder && r.open) setOpen(r.node.id, false);
          else if (r.level > 0) focusRow(rows.filter(function (x) { return x.node.id === r.parentId; })[0]);
        } else if (k === 'Enter' || k === ' ') activate(r);
        else if (k === '*') {
          var next = expanded.slice();
          rows.forEach(function (x) { if (x.folder && x.level === r.level && x.parentId === r.parentId && next.indexOf(x.node.id) < 0) next.push(x.node.id); });
          setExpanded(next);
          if (p.onExpandedChange) p.onExpandedChange(next);
        } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          var now = Date.now(), a = ahead.current;
          a.text = now - a.at > 600 ? k : a.text + k;
          a.at = now;
          var q = norm(a.text), start = a.text.length === 1 ? i + 1 : i, hit = null;
          for (var s = 0; s < rows.length && !hit; s++) {
            var c = rows[(start + s) % rows.length];
            if (norm(c.node.label).indexOf(q) === 0) hit = c;
          }
          focusRow(hit);
        } else return;
        e.preventDefault();
      }

      return h('div', { role: 'tree', 'aria-label': p.label, className: cx('g-tree', p.className), onKeyDown: onKeyDown },
        rows.map(function (r, i) {
          var n = r.node, sel = n.id === selected;
          return h('div', {
            key: n.id, role: 'treeitem', 'data-i': i, tabIndex: n.id === tabbable ? 0 : -1,
            'aria-level': r.level + 1, 'aria-posinset': r.pos, 'aria-setsize': r.size,
            'aria-expanded': r.folder ? r.open : undefined, 'aria-selected': sel, 'aria-disabled': n.disabled || undefined,
            className: cx('g-tree-item', sel && 'is-selected'), style: { '--lvl': r.level },
            ref: function (el) { if (el) els.current[n.id] = el; else delete els.current[n.id]; },
            onFocus: function (e) { if (e.target === e.currentTarget) setFid(n.id); },
            onClick: function () { activate(r); }
          },
            r.folder
              ? h('span', {
                className: 'g-tree-caret',
                onClick: function (e) { e.stopPropagation(); setFid(n.id); if (els.current[n.id]) els.current[n.id].focus(); setOpen(n.id, !r.open); }
              }, h(Icon, { name: r.open ? 'arrow_drop_down' : 'arrow_right', size: 20 }))
              : h('span', { className: 'g-tree-caret' }),
            h(Icon, { name: n.icon || (r.folder ? (r.open ? openIcon : folderIcon) : fileIcon), className: 'g-tree-icon' }),
            h('span', { className: 'g-tree-label' }, p.renderLabel ? p.renderLabel(n) : n.label));
        }));
    }

    function Menubar(p) {
      var menus = p.menus || [];
      var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
      var cs = useState(0), cur = cs[0], setCur = cs[1];
      var root = useRef(null), btns = useRef([]), viaKey = useRef(false);
      useDismiss(root, open >= 0, function () { setOpen(-1); });

      function show(i, kb) { viaKey.current = !!kb; setCur(i); setOpen(i); }
      function onBlur(e) {
        if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(-1);
      }
      function onKeyDown(e) {
        var k = e.key;
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(k) < 0) return;
        var inMenu = !!(e.target.closest && e.target.closest('[role="menu"]'));
        if (inMenu && (k === 'Home' || k === 'End')) return;
        var i = inMenu ? open : btns.current.indexOf(e.target), n = menus.length;
        if (i < 0) return;
        var to = k === 'ArrowRight' ? (i + 1) % n : k === 'ArrowLeft' ? (i - 1 + n) % n : k === 'Home' ? 0 : n - 1;
        e.preventDefault();
        if (open >= 0) show(to, true);
        else { setCur(to); btns.current[to].focus(); }
      }

      return h('div', { role: 'menubar', 'aria-label': p.label, className: cx('g-menubar', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
        menus.map(function (m, i) {
          return h('div', { key: i, className: 'g-pop-wrap g-menubar-menu' },
            h('button', {
              type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i,
              tabIndex: cur === i ? 0 : -1, className: 'g-menubar-trigger',
              ref: function (el) { btns.current[i] = el; },
              onFocus: function () { setCur(i); },
              onClick: function () { if (open === i) setOpen(-1); else show(i, false); },
              onPointerEnter: function (e) { if (open >= 0 && open !== i && e.pointerType === 'mouse') show(i, false); },
              onKeyDown: function (e) {
                if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) < 0) return;
                e.preventDefault();
                if (open !== i) { show(i, true); return; }
                var list = e.currentTarget.parentNode.querySelectorAll('[role="menu"] [role="menuitem"]:not([aria-disabled="true"])');
                var t = list[e.key === 'ArrowUp' ? list.length - 1 : 0];
                if (t) t.focus();
              }
            }, m.label),
            open === i && h(Menu, {
              items: m.items, label: m.label, autoFocus: viaKey.current, className: 'g-menubar-pop',
              onClose: function (refocus) { setOpen(-1); if (refocus && btns.current[i]) btns.current[i].focus(); }
            }));
        }));
    }

    function NavigationMenu(p) {
      var t = useT();
      var items = p.items || [];
      var auto = useId();
      var os = useState(p.defaultOpen != null ? p.defaultOpen : -1), open = os[0], setOpen = os[1];
      var root = useRef(null), timer = useRef(0), pinned = useRef(false), wantFocus = useRef(false);

      function stop() { clearTimeout(timer.current); }
      function close() { stop(); pinned.current = false; setOpen(-1); }
      function later(v, ms) {
        stop();
        timer.current = setTimeout(function () { if (v < 0) pinned.current = false; wantFocus.current = false; setOpen(v); }, ms);
      }
      useDismiss(root, open >= 0, close);
      useEffect(function () { return stop; }, []);
      function focusPanel() {
        var a = root.current.querySelector('.g-navmenu-panel a');
        if (a) a.focus();
      }
      useEffect(function () {
        if (!wantFocus.current) return;
        wantFocus.current = false;
        focusPanel();
      }, [open]);

      function tops() { return Array.prototype.slice.call(root.current.querySelectorAll('[data-top]')); }
      function onKeyDown(e) {
        var k = e.key, t = e.target;
        if (k === 'Escape' && open >= 0) {
          e.preventDefault();
          var back = root.current.querySelector('[data-top="' + open + '"]');
          close();
          if (back) back.focus();
          return;
        }
        var panel = t.closest && t.closest('.g-navmenu-panel');
        if (panel) {
          var links = Array.prototype.slice.call(panel.querySelectorAll('a')), i = links.indexOf(t), to = null;
          if (k === 'ArrowDown' || k === 'ArrowRight') to = links[(i + 1) % links.length];
          else if (k === 'ArrowUp' || k === 'ArrowLeft') to = links[(i - 1 + links.length) % links.length];
          else if (k === 'Home') to = links[0];
          else if (k === 'End') to = links[links.length - 1];
          if (to) { e.preventDefault(); to.focus(); }
          return;
        }
        var all = tops(), at = all.indexOf(t), n = all.length;
        if (at < 0) return;
        var next = k === 'ArrowRight' ? (at + 1) % n : k === 'ArrowLeft' ? (at - 1 + n) % n : k === 'Home' ? 0 : k === 'End' ? n - 1 : -1;
        if (next >= 0) {
          e.preventDefault();
          all[next].focus();
          if (open >= 0) { var ni = +all[next].getAttribute('data-top'); if (items[ni].links) setOpen(ni); else close(); }
        } else if (k === 'ArrowDown' && items[+t.getAttribute('data-top')].links) {
          e.preventDefault();
          pinned.current = true;
          var ti = +t.getAttribute('data-top');
          if (open === ti) focusPanel();
          else { wantFocus.current = true; setOpen(ti); }
        }
      }
      function onBlur(e) {
        if (open >= 0 && e.relatedTarget && !root.current.contains(e.relatedTarget)) close();
      }

      return h('nav', { 'aria-label': p.label || t('navigationMenu.label'), className: cx('g-navmenu', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
        h('ul', { className: 'g-navmenu-list' }, items.map(function (it, i) {
          var links = it.links, on = open === i, pid = auto + 'p' + i;
          var cols = links && (it.columns || (links.length > 3 ? 2 : 1));
          return h('li', {
            key: i, className: 'g-navmenu-item',
            onPointerEnter: function (e) {
              if (e.pointerType !== 'mouse') return;
              if (links) { if (open >= 0 && !on) { stop(); wantFocus.current = false; setOpen(i); } else if (!on) later(i, 100); else stop(); }
              else if (open >= 0 && !pinned.current) later(-1, 150);
            },
            onPointerLeave: function (e) { if (e.pointerType === 'mouse' && links && !pinned.current) later(-1, 150); }
          },
            links
              ? h('button', {
                type: 'button', 'data-top': i, className: 'g-navmenu-top', 'aria-expanded': on, 'aria-controls': on ? pid : undefined,
                onClick: function (e) {
                  stop();
                  if (on && pinned.current) { close(); return; }
                  pinned.current = true;
                  if (e.detail === 0 && on) { focusPanel(); return; }
                  wantFocus.current = e.detail === 0;
                  setOpen(i);
                }
              }, it.label, h(Icon, { name: 'caret' }))
              : h('a', { href: it.href, 'data-top': i, className: 'g-navmenu-top', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick }, it.label),
            on && links && h('div', { id: pid, className: cx('g-pop g-navmenu-panel', it.align === 'end' && 'is-end'), 'data-cols': cols, style: { '--cols': cols } },
              h('ul', { className: 'g-navmenu-links' }, links.map(function (l, j) {
                return h('li', { key: j },
                  h('a', { href: l.href, className: 'g-navmenu-link', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick },
                    l.icon && h(Icon, { name: l.icon }),
                    h('span', { className: 'g-navmenu-link-text' },
                      h('span', { className: 'g-navmenu-link-title' }, l.label),
                      l.description && h('span', { className: 'g-navmenu-link-desc' }, l.description))));
              }))));
        })));
    }

    function Toolbar(p) {
      var ref = useRef(null), cur = useRef(0);
      var vertical = p.orientation === 'vertical';
      function controls() {
        return Array.prototype.slice.call(ref.current.querySelectorAll('button:not(:disabled):not([role="menuitem"]), a[href], [role="button"]:not([aria-disabled="true"])'));
      }
      function apply() {
        var list = controls();
        if (cur.current > list.length - 1) cur.current = Math.max(0, list.length - 1);
        list.forEach(function (el, i) {
          el.setAttribute('data-v', i);
          el.tabIndex = i === cur.current ? 0 : -1;
        });
      }
      useEffect(apply);

      function onKeyDown(e) {
        if (e.defaultPrevented || e.target.closest('[role="menu"], input, textarea, select, [contenteditable]')) return;
        var prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
        if ([prev, next, 'Home', 'End'].indexOf(e.key) < 0) return;
        var items = controls().map(function (el, i) { return { value: i }; });
        useRoving(items, cur.current, function (v) { cur.current = v; apply(); })(e);
      }
      function onFocus(e) {
        var i = controls().indexOf(e.target);
        if (i >= 0 && i !== cur.current) { cur.current = i; apply(); }
      }

      var kids = React.Children.map(p.children, function (c) {
        return c && c.type === Separator && !c.props.orientation
          ? React.cloneElement(c, { orientation: vertical ? 'horizontal' : 'vertical' })
          : c;
      });
      return h('div', {
        role: 'toolbar', 'aria-label': p.label, 'aria-orientation': vertical ? 'vertical' : 'horizontal',
        className: cx('g-toolbar', vertical && 'g-toolbar--v', p.className), ref: ref, onKeyDown: onKeyDown, onFocus: onFocus
      }, kids);
    }

  // part: templates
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

  window.Grid = Object.assign(window.Grid || {}, {
    Meter: Meter, Knob: Knob, Fader: Fader, ChannelStrip: ChannelStrip, Spectrum: Spectrum, Waveform: Waveform, Transport: Transport, XYPad: XYPad, MaskedInput: MaskedInput, CpfInput: CpfInput, CnpjInput: CnpjInput, PhoneInput: PhoneInput, CepInput: CepInput, isCpf: isCpf, isCnpj: isCnpj, formatCpf: formatCpf, formatCnpj: formatCnpj, formatPhone: formatPhone, formatCep: formatCep, Sparkline: Sparkline, BarChart: BarChart, LineChart: LineChart, DateRangePicker: DateRangePicker, Stepper: Stepper, AlertDialog: AlertDialog, HoverCard: HoverCard, Stat: Stat, Timeline: Timeline, ChatThread: ChatThread, ChatMessage: ChatMessage, ChatComposer: ChatComposer, CodeBlock: CodeBlock, Banner: Banner, FlowGraph: FlowGraph, FileInput: FileInput, DownloadButton: DownloadButton, NumberInput: NumberInput, MultiSelect: MultiSelect, Kanban: Kanban, TabBar: TabBar, AppBar: AppBar, BottomSheet: BottomSheet, ActionSheet: ActionSheet, Resizable: Resizable, ResizablePanel: ResizablePanel, Tree: Tree, Menubar: Menubar, NavigationMenu: NavigationMenu, Toolbar: Toolbar, AppShell: AppShell, PageHeader: PageHeader,
    GridProvider: GridProvider, fmt: gridFmt,
    strings: gridStrings,
    Sortable: Sortable, Accordion: Accordion, Breadcrumb: Breadcrumb, Calendar: CalendarBox, Command: Command, CommandDialog: CommandDialog,
    Sheet: Sheet, Toaster: Toaster, toast: toast, Toggle: Toggle, ToggleGroup: ToggleGroup, Pagination: Pagination,
    EmptyState: EmptyState, InputOTP: InputOTP, Sidebar: Sidebar, NativeSelect: NativeSelect, List: List, Carousel: Carousel,
    Button: Button, IconButton: IconButton, Group: Group, SegmentedControl: SegmentedControl,
    DropdownMenu: DropdownMenu, ContextMenu: ContextMenu, Input: Input, Textarea: Textarea, Select: Select,
    Combobox: Combobox, Checkbox: Checkbox, RadioGroup: RadioGroup, ChoiceCards: ChoiceCards, Switch: Switch,
    Slider: Slider, DatePicker: DatePicker, TimePicker: TimePicker, ColorPicker: ColorPicker, Dialog: Dialog,
    Popover: Popover, Tooltip: Tooltip, Tabs: Tabs, Spinner: Spinner, Progress: Progress, Skeleton: Skeleton,
    Badge: Badge, Alert: Alert, Table: Table, TableToolbar: TableToolbar, DataList: DataList, Avatar: Avatar, Card: Card, CardGrid: CardGrid,
    Separator: Separator
  });
})();
