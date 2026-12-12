/* @ds-bundle: {"format":4,"namespace":"Grid","components":[{"name":"Button"},{"name":"IconButton"},{"name":"Toggle"},{"name":"Group"},{"name":"ToggleGroup"},{"name":"SegmentedControl"},{"name":"DropdownMenu"},{"name":"ContextMenu"},{"name":"Command"},{"name":"CommandDialog"},{"name":"Input"},{"name":"InputOTP"},{"name":"Textarea"},{"name":"Select"},{"name":"NativeSelect"},{"name":"Combobox"},{"name":"Checkbox"},{"name":"RadioGroup"},{"name":"ChoiceCards"},{"name":"Switch"},{"name":"Slider"},{"name":"DatePicker"},{"name":"Calendar"},{"name":"TimePicker"},{"name":"ColorPicker"},{"name":"Dialog"},{"name":"Sheet"},{"name":"Popover"},{"name":"Tooltip"},{"name":"Tabs"},{"name":"Breadcrumb"},{"name":"Pagination"},{"name":"Sidebar"},{"name":"Spinner"},{"name":"Progress"},{"name":"Skeleton"},{"name":"Badge"},{"name":"Alert"},{"name":"Toaster"},{"name":"EmptyState"},{"name":"Table"},{"name":"TableToolbar"},{"name":"DataList"},{"name":"List"},{"name":"Avatar"},{"name":"Card"},{"name":"CardGrid"},{"name":"Sortable"},{"name":"Accordion"},{"name":"Carousel"},{"name":"Separator"}]} */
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
    ['sortable.locked', 'Locked', 'Bloqueado'],
    ['pad.help', 'Press Enter to trigger. Press Shift+Enter or right-click to select without triggering.', 'Pressione Enter para acionar. Pressione Shift+Enter ou clique com o botão direito para selecionar sem acionar.'],
    ['pad.progress', '{name} progress', 'Progresso de {name}'],
    ['hold.help', 'Tap to latch on or off. Hold to keep it on while pressed.', 'Toque para ligar ou desligar. Segure para manter ligado enquanto pressionado.'],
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
    ['smx.send', '{row} to {column}', '{row} para {column}'],
    ['smx.hide', 'Hide {column}', 'Ocultar {column}'],
    ['smx.show', 'Show {column}', 'Mostrar {column}'],
    ['smx.master', 'Master', 'Master'],
    ['smx.masterOf', '{column} {master}', '{master} de {column}'],
    ['smx.source', 'Source', 'Origem'],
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
    ['extras.banner.dismiss', 'Dismiss', 'Dispensar'],
    ['pix.qr.label', 'QR code', 'QR Code do Pix'],
    ['pix.qr.error', 'Could not draw the QR code', 'Não foi possível desenhar o QR Code'],
    ['pix.title', 'Pay with Pix', 'Pagar com Pix'],
    ['pix.amount', 'Amount to pay', 'Valor a pagar'],
    ['pix.expiresIn', 'Expires in', 'Expira em'],
    ['pix.waiting', 'Waiting for payment', 'Aguardando o pagamento'],
    ['pix.paid', 'Payment received', 'Pagamento recebido'],
    ['pix.paidHint', 'Your Pix payment was confirmed.', 'Seu pagamento via Pix foi confirmado.'],
    ['pix.expired', 'This code expired', 'Este código expirou'],
    ['pix.expiredHint', 'Generate a new code to pay with Pix.', 'Gere um novo código para pagar com Pix.'],
    ['pix.regenerate', 'Generate new code', 'Gerar novo código'],
    ['pix.code.label', 'Pix copy and paste code', 'Pix copia e cola'],
    ['pix.copy', 'Copy', 'Copiar'],
    ['pix.copied', 'Copied', 'Copiado'],
    ['pix.steps.title', 'How to pay', 'Como pagar'],
    ['pix.step1', 'Open your bank app and choose Pix.', 'Abra o app do seu banco e escolha Pix.'],
    ['pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.', 'Escaneie o QR Code ou escolha Pix copia e cola e cole o código.'],
    ['pix.step3', 'Check the amount and confirm the payment.', 'Confira o valor e confirme o pagamento.'],
    ['pix.error', 'Could not build the Pix code', 'Não foi possível gerar o código Pix'],
    ['pwa.install.title', 'Install the app', 'Instalar o app'],
    ['pwa.install.titleNamed', 'Install {name}', 'Instalar {name}'],
    ['pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.', 'Adicione à tela inicial para abrir mais rápido e em tela cheia.'],
    ['pwa.install.button', 'Install', 'Instalar'],
    ['pwa.install.dismiss', 'Dismiss', 'Dispensar'],
    ['pwa.install.ios.title', 'Install on your iPhone', 'Instalar no iPhone'],
    ['pwa.install.ios.step1', 'Tap the Share button in the browser bar.', 'Toque no botão Compartilhar na barra do navegador.'],
    ['pwa.install.ios.step2', 'Choose Add to Home Screen.', 'Escolha Adicionar à Tela de Início.'],
    ['pwa.install.ios.step3', 'Tap Add.', 'Toque em Adicionar.'],
    ['pwa.notify.title', 'Stay up to date', 'Fique por dentro'],
    ['pwa.notify.body', 'Get a notice when something needs your attention. You can turn it off at any time.', 'Receba um aviso quando algo precisar da sua atenção. Você pode desativar quando quiser.'],
    ['pwa.notify.enable', 'Turn on', 'Ativar'],
    ['pwa.notify.later', 'Not now', 'Agora não'],
    ['pwa.notify.error', 'Could not turn on notifications. Try again.', 'Não foi possível ativar as notificações. Tente de novo.'],
    ['pwa.notify.granted.title', 'Notifications are on', 'Notificações ativadas'],
    ['pwa.notify.granted.body', 'You will get notices on this device.', 'Você receberá avisos neste aparelho.'],
    ['pwa.notify.denied.title', 'Notifications are blocked', 'Notificações bloqueadas'],
    ['pwa.notify.denied.body', 'To turn them back on, change the permission in your settings.', 'Para ativar de novo, altere a permissão nos ajustes.'],
    ['pwa.notify.denied.ios', 'Open Settings, find this app, tap Notifications and allow them.', 'Abra Ajustes, encontre este app, toque em Notificações e permita.'],
    ['pwa.notify.denied.android', 'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.', 'Abra Ajustes do Android, Apps, este app, Notificações, e permita. No navegador, use o cadeado ao lado do endereço.'],
    ['pwa.notify.denied.desktop', 'Click the lock icon next to the address and set Notifications to Allow.', 'Clique no cadeado ao lado do endereço e defina Notificações como Permitir.'],
    ['pwa.notify.unsupported.title', 'Notifications are not available', 'Notificações indisponíveis'],
    ['pwa.notify.unsupported.body', 'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.', 'Este navegador não consegue exibir notificações. Tente Chrome, Edge, Firefox ou Safari.'],
    ['pwa.notify.install.title', 'Install the app first', 'Instale o app primeiro'],
    ['pwa.notify.install.body', 'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.', 'No iPhone e no iPad, as notificações só funcionam depois de adicionar o app à tela de início. Toque em Compartilhar, depois em Adicionar à Tela de Início, e abra por lá.'],
    ['notify.title', 'Notifications', 'Notificações'],
    ['notify.bell.unread', 'Notifications, {n} unread', 'Notificações, {n} não lidas'],
    ['notify.bell.unread.one', 'Notifications, 1 unread', 'Notificações, 1 não lida'],
    ['notify.unread', '{n} unread', '{n} não lidas'],
    ['notify.unread.one', '1 unread', '1 não lida'],
    ['notify.markAll', 'Mark all as read', 'Marcar todas como lidas'],
    ['notify.filter.label', 'Filter notifications', 'Filtrar notificações'],
    ['notify.filter.all', 'All', 'Todas'],
    ['notify.filter.unread', 'Unread', 'Não lidas'],
    ['notify.today', 'Today', 'Hoje'],
    ['notify.yesterday', 'Yesterday', 'Ontem'],
    ['notify.markRead', 'Mark as read', 'Marcar como lida'],
    ['notify.markUnread', 'Mark as unread', 'Marcar como não lida'],
    ['notify.unreadItem', 'Unread', 'Não lida'],
    ['notify.empty.title', 'You are all caught up', 'Tudo em dia'],
    ['notify.empty.desc', 'New notifications will show up here.', 'As novas notificações aparecerão aqui.'],
    ['notify.emptyUnread.title', 'No unread notifications', 'Nenhuma notificação não lida'],
    ['notify.emptyUnread.desc', 'Switch to All to see earlier ones.', 'Mude para Todas para ver as anteriores.'],
    ['notify.loadMore', 'Load more', 'Carregar mais'],
    ['notify.loading', 'Loading notifications', 'Carregando notificações'],
    ['notify.new', '{n} new notifications', '{n} novas notificações'],
    ['notify.new.one', '1 new notification', '1 nova notificação'],
    ['form.required', 'This field is required', 'Este campo é obrigatório'],
    ['form.minLength', 'Enter at least {n} characters', 'Digite pelo menos {n} caracteres'],
    ['form.maxLength', 'Enter at most {n} characters', 'Digite no máximo {n} caracteres'],
    ['form.min', 'Enter {n} or more', 'Digite {n} ou mais'],
    ['form.max', 'Enter {n} or less', 'Digite {n} ou menos'],
    ['form.pattern', 'Invalid format', 'Formato inválido'],
    ['form.email', 'Enter a valid email address', 'Digite um e-mail válido'],
    ['form.invalid', 'Invalid value', 'Valor inválido'],
    ['form.checking', 'Checking...', 'Verificando...'],
    ['form.summary.title', 'Fix {n} errors to continue', 'Corrija {n} erros para continuar'],
    ['form.summary.title.one', 'Fix 1 error to continue', 'Corrija 1 erro para continuar'],
    ['form.error.generic', 'Could not send the form. Try again.', 'Não foi possível enviar o formulário. Tente novamente.'],
    ['form.submit', 'Submit', 'Enviar'],
    ['form.reset', 'Reset', 'Limpar'],
    ['schedule.today', 'Today', 'Hoje'],
    ['schedule.previous', 'Previous', 'Anterior'],
    ['schedule.next', 'Next', 'Próximo'],
    ['schedule.day', 'Day', 'Dia'],
    ['schedule.week', 'Week', 'Semana'],
    ['schedule.month', 'Month', 'Mês'],
    ['schedule.agenda', 'Agenda', 'Agenda'],
    ['schedule.view', 'View', 'Visualização'],
    ['schedule.toolbar', 'Calendar navigation', 'Navegação do calendário'],
    ['schedule.allDay', 'All day', 'Dia inteiro'],
    ['schedule.pending', 'Pending', 'Pendente'],
    ['schedule.confirmed', 'Confirmed', 'Confirmado'],
    ['schedule.cancelled', 'Cancelled', 'Cancelado'],
    ['schedule.more', '+{n} more', '+{n} mais'],
    ['schedule.loadMore', 'Load more', 'Carregar mais'],
    ['schedule.empty', 'No events', 'Nenhum compromisso'],
    ['schedule.help', 'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.', 'Use as setas para mover entre os eventos e Enter para abrir um. Alt e setas movem o evento; Shift, Alt e setas para cima ou para baixo mudam o fim.'],
    ['schedule.changed', '{title} changed to {when}', '{title} alterado para {when}'],
    ['schedule.events', '{n} events', '{n} compromissos'],
    ['schedule.events.one', '1 event', '1 compromisso'],
    ['schedule.weekLabel', 'Week schedule', 'Agenda da semana'],
    ['schedule.dayLabel', 'Day schedule', 'Agenda do dia'],
    ['schedule.monthLabel', 'Month calendar', 'Calendário do mês'],
    ['schedule.agendaLabel', 'Agenda', 'Compromissos'],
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
    return h('span', { className: cx('gds-icon', p.className), 'aria-hidden': true, style: p.size ? { fontSize: p.size } : undefined }, ICONS[p.name] || p.name);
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
    return h('div', { className: cx('gds-field', p.error && 'is-invalid') },
      p.label && h('label', { className: 'gds-label', htmlFor: p.id }, p.label),
      p.children,
      desc && h('div', { className: p.error ? 'gds-error' : 'gds-hint', id: p.id + '-d' }, desc));
  }

  function Spinner(p) {
    var t = useT();
    var label = p.label === undefined ? t('spinner.loading') : p.label;
    return h('span', {
      className: cx('gds-spinner', 'gds-spinner--' + (p.size || 'md'), p.className),
      role: label ? 'status' : undefined,
      'aria-label': label || undefined,
      'aria-hidden': label ? undefined : true
    }, h('i'), h('i'), h('i'), h('i'));
  }

  function Button(p) {
    var rest = omit(p, ['variant', 'size', 'loading', 'icon', 'className', 'children', 'disabled']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.loading && 'is-loading', p.className),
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
      className: cx('gds-group', p.orientation === 'vertical' && 'gds-group--v', p.className)
    }, p.children);
  }

  function Input(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'prefix', 'suffix']);
    var input = h('input', Object.assign({}, rest, {
      id: id,
      className: cx('gds-input', p.className),
      'aria-invalid': p.error ? true : undefined,
      'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
    }));
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      p.prefix || p.suffix
        ? h('div', { className: 'gds-affix' },
          p.prefix && h('span', { className: 'gds-addon' }, p.prefix),
          input,
          p.suffix && h('span', { className: 'gds-addon' }, p.suffix))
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
      h('div', { className: 'gds-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'gds-input gds-trigger',
          'aria-haspopup': 'listbox', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: function () { if (open) setOpen(false); else openList(); },
          onKeyDown: onTrigKey
        },
          h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
          h(Icon, { name: 'caret' })),
        open && h('ul', {
          className: 'gds-pop gds-list', role: 'listbox', ref: list, tabIndex: -1,
          'aria-labelledby': id, 'aria-activedescendant': id + '-o' + active,
          onKeyDown: onListKey
        }, opts.map(function (o, i) {
          return h('li', {
            key: o.value, id: id + '-o' + i, role: 'option',
            'aria-selected': o.value === value,
            'aria-disabled': o.disabled || undefined,
            className: cx('gds-option', i === active && 'is-active'),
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
    return h('label', { className: cx('gds-check', p.disabled && 'is-disabled', p.className), htmlFor: id },
      h('input', Object.assign({ type: 'checkbox' }, rest, { id: id, ref: ref, className: 'gds-check-input' })),
      h('span', { className: 'gds-check-box', 'aria-hidden': true },
        h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
        h('span', { className: 'gds-check-dash' })),
      p.label && h('span', { className: 'gds-check-label' }, p.label));
  }

  function RadioGroup(p) {
    var auto = useId(), name = p.name || auto;
    var vs = useControlled(p.value, p.defaultValue), value = vs[0], setValue = vs[1];
    return h('fieldset', { className: cx('gds-radios', p.orientation === 'horizontal' && 'is-row', p.className), disabled: p.disabled },
      p.label && h('legend', { className: 'gds-label' }, p.label),
      (p.options || []).map(function (o) {
        return h('label', { key: o.value, className: cx('gds-check', (o.disabled || p.disabled) && 'is-disabled') },
          h('input', {
            type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled,
            className: 'gds-check-input',
            onChange: function () { setValue(o.value); if (p.onChange) p.onChange(o.value); }
          }),
          h('span', { className: 'gds-radio-dot', 'aria-hidden': true }),
          h('span', { className: 'gds-check-label' }, o.label));
      }));
  }

  function Switch(p) {
    var auto = useId(), id = p.id || auto;
    var vs = useControlled(p.checked, !!p.defaultChecked), on = vs[0], setOn = vs[1];
    return h('div', { className: cx('gds-switch-row', p.disabled && 'is-disabled', p.className) },
      h('button', {
        type: 'button', role: 'switch', id: id, disabled: p.disabled,
        'aria-checked': on, 'aria-label': p['aria-label'], 'aria-labelledby': p['aria-labelledby'], className: 'gds-switch',
        onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
      }, h('span', { className: 'gds-switch-thumb' })),
      p.label && h('label', { htmlFor: id, className: 'gds-check-label' }, p.label));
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

    return h('div', { className: 'gds-cal' },
      h('div', { className: 'gds-cal-head' },
        h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.previous'), onClick: function () { p.setFocus(addMonths(focus, -1)); } }, h(Icon, { name: 'left' })),
        h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
        h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': t('calendar.next'), onClick: function () { p.setFocus(addMonths(focus, 1)); } }, h(Icon, { name: 'right' }))),
      h('div', { className: 'gds-cal-grid', ref: grid, onKeyDown: onKey },
        days.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
        days.map(function (d) {
          var isToday = sameDay(d, today);
          return h('button', {
            key: toISO(d), type: 'button',
            tabIndex: sameDay(d, focus) ? 0 : -1,
            className: cx('gds-day', d.getMonth() !== m && 'is-out', isToday && 'is-today'),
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
      h('div', { className: 'gds-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'gds-input gds-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: toggle,
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
        },
          h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))),
          h(Icon, { name: 'calendar' })),
        open && h('div', { className: 'gds-pop gds-pop--fit', role: 'dialog', 'aria-label': p.label || t('datePicker.label') },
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
      pop.current.querySelectorAll('.gds-time-col').forEach(function (col) {
        var s = col.querySelector('[aria-pressed="true"]');
        if (!s) return;
        var head = col.querySelector('.gds-time-head').offsetHeight, row = s.offsetHeight;
        var rows = Math.floor((col.clientHeight - head) / row);
        col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
      });
      if (userOpen.current) {
        var f = pop.current.querySelector('[aria-pressed="true"]') || pop.current.querySelector('.gds-time-opt');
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
      if (t.classList.contains('gds-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        var n = e.key === 'ArrowDown' ? t.nextElementSibling : t.previousElementSibling;
        if (n && n.classList.contains('gds-time-opt')) n.focus();
      }
    }
    function column(label, items, current, pick) {
      return h('div', { className: 'gds-time-col', role: 'group', 'aria-label': label },
        h('div', { className: 'gds-time-head', 'aria-hidden': true }, label),
        items.map(function (x) {
          return h('button', { key: x, type: 'button', className: 'gds-time-opt', 'aria-pressed': x === current, onClick: function () { pick(x); } }, x);
        }));
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'gds-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'gds-input gds-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: function () { if (open) setOpen(false); else { userOpen.current = true; setOpen(true); } },
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); userOpen.current = true; setOpen(true); } }
        },
          h('span', { className: value ? 'gds-value gds-mono' : 'gds-placeholder' }, value || (p.placeholder || '--:--')),
          h(Icon, { name: 'clock' })),
        open && h('div', { className: 'gds-pop gds-time', ref: pop, role: 'dialog', 'aria-label': p.label || t('timePicker.label'), onKeyDown: onKey },
          column(p.hourLabel || t('timePicker.hour'), hours, hh, function (x) { set(x, mm || mins[0], false); }),
          column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { set(hh || '09', x, true); }))));
  }

  function Badge(p) {
    return h('span', { className: cx('gds-badge', 'gds-badge--' + (p.tone || 'neutral'), p.className) },
      p.dot && h('span', { className: 'gds-badge-dot', 'aria-hidden': true }),
      p.children);
  }

  var ALERT_ICON = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

  function Alert(p) {
    var tone = p.tone || 'neutral';
    return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-alert', 'gds-alert--' + tone, p.className) },
      h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'gds-alert-body' },
        p.title && h('strong', { className: 'gds-alert-title' }, p.title),
        p.children && h('div', { className: 'gds-alert-text' }, p.children)),
      p.action && h('div', { className: 'gds-alert-action' }, p.action));
  }

  function Card(p) {
    return h('section', { className: cx('gds-card', p.className) },
      (p.title || p.actions) && h('header', { className: 'gds-card-head' },
        h('div', null,
          p.title && h('h' + (p.headingLevel || 3), { className: 'gds-card-title' }, p.title),
          p.description && h('p', { className: 'gds-card-desc' }, p.description)),
        p.actions),
      h('div', { className: 'gds-card-body' }, p.children),
      p.footer && h('footer', { className: 'gds-card-foot' }, p.footer));
  }

  function CardGrid(p) {
    return h('div', { className: cx('gds-cardgrid', p.className), style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined }, p.children);
  }

  function clamp(n) { return Math.max(0, Math.min(1, n)); }
  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  function IconButton(p) {
    var rest = omit(p, ['icon']);
    return h(Button, Object.assign({}, rest, { className: cx('gds-btn--icon', p.className) }), h(Icon, { name: p.icon }));
  }

  function Textarea(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id']);
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('textarea', Object.assign({ rows: 4 }, rest, {
        id: id,
        className: cx('gds-input gds-textarea', p.className),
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
    return h('div', { role: 'radiogroup', 'aria-label': p.label, className: cx('gds-seg', p.className), onKeyDown: useRoving(items, value, pick) },
      items.map(function (t) {
        var on = t.value === value;
        return h('button', {
          key: t.value, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1,
          'data-v': t.value, disabled: t.disabled, className: 'gds-seg-item',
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
    return h('div', { className: cx('gds-pop gds-menu', p.className), role: 'menu', ref: ref, style: p.style, 'aria-label': p.label, onKeyDown: onKey },
      p.items.map(function (it, i) {
        if (it.type === 'separator') return h('div', { key: i, role: 'separator', className: 'gds-menu-sep' });
        if (it.type === 'label') return h('div', { key: i, className: 'gds-menu-label' }, it.label);
        return h('button', {
          key: i, type: 'button', role: 'menuitem', tabIndex: -1,
          'aria-disabled': it.disabled || undefined,
          className: cx('gds-menu-item', it.danger && 'is-danger'),
          onClick: function () { if (it.disabled) return; if (it.onSelect) it.onSelect(); p.onClose(true); }
        },
          it.icon && h(Icon, { name: it.icon }),
          h('span', { className: 'gds-menu-text' }, it.label),
          it.shortcut && h('kbd', { className: 'gds-menu-kbd' }, it.shortcut));
      }));
  }

  function DropdownMenu(p) {
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
    useDismiss(wrap, open, function () { setOpen(false); });
    function close(refocus) { setOpen(false); if (refocus && btn.current) btn.current.focus(); }
    function show() { userOpen.current = true; setOpen(true); }
    return h('div', { className: 'gds-pop-wrap gds-inline', ref: wrap },
      h('button', {
        type: 'button', ref: btn,
        className: cx('gds-btn', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), !p.label && 'gds-btn--icon'),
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
      className: cx('gds-context', p.className), ref: area,
      onContextMenu: function (e) {
        e.preventDefault();
        var r = area.current.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top, user: true });
      }
    },
      p.children,
      pos && h('div', { className: 'gds-context-anchor', ref: anchor, style: { left: pos.x, top: pos.y } },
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
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'gds-pop-wrap', ref: wrap },
        h('div', { className: 'gds-combo' },
          h(Icon, { name: 'search', className: 'gds-combo-icon' }),
          h('input', {
            id: id, className: 'gds-input gds-combo-input', role: 'combobox', autoComplete: 'off',
            'aria-autocomplete': 'list', 'aria-expanded': open, 'aria-controls': id + '-l',
            'aria-activedescendant': open && shown[active] ? id + '-o' + active : undefined,
            'aria-invalid': p.error ? true : undefined,
            'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
            placeholder: p.placeholder, value: query, disabled: p.disabled,
            onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
            onClick: function () { setOpen(true); },
            onKeyDown: onKey
          })),
        open && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'gds-pop gds-list' },
          shown.length ? shown.map(function (o, i) {
            return h('li', {
              key: o.value, id: id + '-o' + i, role: 'option',
              'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
              className: cx('gds-option', i === active && 'is-active'),
              onPointerMove: function () { if (!o.disabled) setActive(i); },
              onPointerDown: function (e) { e.preventDefault(); },
              onClick: function () { choose(o); }
            }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
          }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('combobox.empty')))));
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
      h('div', { className: 'gds-pop-wrap', ref: wrap },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'gds-input gds-trigger', 'aria-haspopup': 'dialog', 'aria-expanded': open,
          onClick: function () { setOpen(!open); }
        },
          h('span', { className: 'gds-color-val' }, h('span', { className: 'gds-swatch', style: { background: value } }), h('span', { className: 'gds-mono' }, value.toLowerCase())),
          h(Icon, { name: 'caret' })),
        open && h('div', {
          className: 'gds-pop gds-color', role: 'dialog', 'aria-label': p.label || t('colorPicker.label'),
          onKeyDown: function (e) { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); if (btn.current) btn.current.focus(); } }
        },
          h('div', Object.assign({
            ref: area, className: 'gds-color-area', role: 'slider', tabIndex: 0,
            'aria-label': t('colorPicker.area'),
            'aria-valuetext': t('colorPicker.areaValue', { s: Math.round(hsv.s * 100), v: Math.round(hsv.v * 100) }),
            style: { backgroundColor: pure }, onKeyDown: areaKey
          }, drag(area, onArea)),
            h('span', { className: 'gds-color-thumb', style: { left: hsv.s * 100 + '%', top: (1 - hsv.v) * 100 + '%', background: value } })),
          h('div', Object.assign({
            ref: hue, className: 'gds-color-hue', role: 'slider', tabIndex: 0,
            'aria-label': t('colorPicker.hue'), 'aria-valuemin': 0, 'aria-valuemax': 360, 'aria-valuenow': Math.round(hsv.h),
            onKeyDown: hueKey
          }, drag(hue, onHue)),
            h('span', { className: 'gds-color-thumb gds-color-thumb--bar', style: { left: hsv.h / 360 * 100 + '%', background: pure } })),
          h('div', { className: 'gds-color-presets' }, (p.presets || PRESETS).map(function (c) {
            return h('button', {
              key: c, type: 'button', className: 'gds-color-preset', 'aria-label': c,
              'aria-pressed': c.toLowerCase() === value.toLowerCase(), style: { background: c },
              onClick: function () { commit(hexToHsv(c)); }
            });
          })),
          h('input', {
            className: 'gds-input gds-mono', 'aria-label': t('colorPicker.hex'), value: text, spellCheck: false,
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
    return h('fieldset', { className: cx('gds-choices', p.className), style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined },
      p.label && h('legend', { className: 'gds-label' }, p.label),
      h('div', { className: 'gds-choices-grid' }, (p.options || []).map(function (o) {
        return h('label', { key: o.value, className: cx('gds-choice', o.disabled && 'is-disabled') },
          h('input', {
            type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: o.disabled,
            className: 'gds-check-input', onChange: function () { toggle(o.value); }
          }),
          h('span', { className: multi ? 'gds-check-box' : 'gds-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 })),
          h('span', { className: 'gds-choice-text' },
            h('span', { className: 'gds-choice-title' }, o.label),
            o.description && h('span', { className: 'gds-choice-desc' }, o.description)));
      })));
  }

  function Slider(p) {
    var auto = useId(), id = p.id || auto;
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
    var vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
    var pct = (value - min) / (max - min) * 100;
    return h('div', { className: cx('gds-field', p.className) },
      (p.label || p.showValue !== false) && h('div', { className: 'gds-slider-head' },
        p.label && h('label', { className: 'gds-label', htmlFor: id }, p.label),
        p.showValue !== false && h('output', { className: 'gds-slider-val', htmlFor: id }, p.format ? p.format(value) : value)),
      h('input', {
        type: 'range', id: id, min: min, max: max, step: p.step || 1, value: value, disabled: p.disabled,
        className: 'gds-slider', style: { '--p': pct + '%' },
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
      var f = panel.current.querySelector('[data-autofocus], input, select, textarea, .gds-dialog-foot button');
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
      open && h('div', { className: cx('gds-overlay', p.side && 'gds-overlay--' + p.side), onPointerDown: function (e) { if (e.target === e.currentTarget && !p.alert) close(); } },
        h('div', {
          ref: panel, role: p.alert ? 'alertdialog' : 'dialog', 'aria-modal': true,
          'aria-labelledby': auto + 't', 'aria-describedby': p.description ? auto + 'd' : undefined,
          tabIndex: -1, className: cx('gds-dialog', p.side && 'gds-sheet gds-sheet--' + p.side), style: p.width ? { width: p.width } : undefined, onKeyDown: onKey
        },
          h('header', { className: 'gds-dialog-head' },
            h('h2', { id: auto + 't', className: 'gds-dialog-title' }, p.title),
            !p.alert && h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x', 'aria-label': t('dialog.close'), onClick: close }, h(Icon, { name: 'close' }))),
          (p.description || p.children) && h('div', { className: 'gds-dialog-body' },
            p.description && h('p', { id: auto + 'd', className: 'gds-dialog-desc' }, p.description),
            p.children),
          p.footer && h('footer', { className: 'gds-dialog-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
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
      className: 'gds-pop-wrap gds-inline', ref: wrap,
      onMouseEnter: hover ? function () { later(true, 300); } : undefined,
      onMouseLeave: hover ? function () { later(false, 150); } : undefined,
      onFocus: hover ? function () { later(true, 0); } : undefined,
      onBlur: hover ? function () { later(false, 0); } : undefined,
      onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); setOpen(false); } }
    },
      trigger,
      open && h('div', {
        id: auto, role: hover ? undefined : 'dialog', 'aria-label': hover ? undefined : p.label,
        className: cx('gds-pop gds-popover', p.align === 'end' && 'is-end'),
        style: p.width ? { width: p.width } : undefined
      }, p.children));
  }

  function Tooltip(p) {
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var timer = useRef(0), auto = useId();
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function show() { clearTimeout(timer.current); timer.current = setTimeout(function () { setOpen(true); }, p.delay == null ? 400 : p.delay); }
    function hide() { clearTimeout(timer.current); setOpen(false); }
    return h('span', { className: 'gds-tip-wrap', onMouseEnter: show, onMouseLeave: hide, onFocus: show, onBlur: hide, onKeyDown: function (e) { if (e.key === 'Escape') hide(); } },
      React.cloneElement(p.children, { 'aria-describedby': open ? auto : undefined }),
      open && h('span', { id: auto, role: 'tooltip', className: cx('gds-tip', p.side === 'bottom' && 'is-bottom') }, p.content));
  }

  function Tabs(p) {
    var items = p.items || [];
    var vs = useControlled(p.value, p.defaultValue || (items[0] && items[0].value)), value = vs[0], setValue = vs[1];
    var auto = useId();
    function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
    var current = items.find(function (t) { return t.value === value; });
    return h('div', { className: cx('gds-tabs', p.className) },
      h('div', { role: 'tablist', 'aria-label': p.label, className: 'gds-tablist', onKeyDown: useRoving(items, value, pick) },
        items.map(function (t) {
          var on = t.value === value;
          return h('button', {
            key: t.value, type: 'button', role: 'tab', id: auto + 't' + t.value, 'data-v': t.value,
            'aria-selected': on, 'aria-controls': on && current && current.content !== undefined ? auto + 'p' : undefined, tabIndex: on ? 0 : -1, disabled: t.disabled,
            className: 'gds-tab', onClick: function () { pick(t.value); }
          }, t.label, t.count != null && h('span', { className: 'gds-tab-count' }, t.count));
        })),
      current && current.content !== undefined && h('div', { role: 'tabpanel', id: auto + 'p', 'aria-labelledby': auto + 't' + value, tabIndex: 0, className: 'gds-tabpanel' }, current.content));
  }

  function Progress(p) {
    var ind = p.value == null;
    return h('div', {
      className: cx('gds-progress', ind && 'is-indeterminate', p.tone && 'gds-progress--' + p.tone, p.className),
      role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': ind ? undefined : p.value
    }, h('div', { className: 'gds-progress-bar', style: ind ? undefined : { width: Math.max(0, Math.min(100, p.value)) + '%' } }));
  }

  function Skeleton(p) {
    return h('span', { className: cx('gds-skeleton', p.className), style: { width: p.width, height: p.height }, 'aria-hidden': true });
  }

  function checkBox() {
    return h('span', { className: 'gds-check-box', 'aria-hidden': true },
      h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
      h('span', { className: 'gds-check-dash' }));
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
        p.selectable && h('td', { className: 'gds-table-check' },
          h('label', { className: 'gds-check' },
            h('input', { type: 'checkbox', className: 'gds-check-input', checked: isSel, tabIndex: virtual ? -1 : undefined, 'aria-label': t('table.selectRow'), onChange: function () { toggleRow(x.id); } }),
            checkBox())),
        cols.map(function (c) {
          return h('td', { key: c.key, className: c.numeric ? 'gds-tnum' : undefined, style: { textAlign: c.align } }, c.render ? c.render(x.r) : x.r[c.key]);
        }));
    }
    function spacer(key, px) {
      return h('tr', { key: key, className: 'gds-table-spacer', 'aria-hidden': true, style: { height: px } }, h('td', { colSpan: span, style: { height: px } }));
    }
    var body = [];
    if (n) {
      if (a > 0) body.push(spacer('sp-top', a * rh));
      for (var i = a; i < b; i++) body.push(renderRow(shown[i], i));
      if (b < n) body.push(spacer('sp-bottom', (n - b) * rh));
    } else body = h('tr', null, h('td', { colSpan: span, className: 'gds-table-empty' }, p.empty || t('table.empty')));

    var total = null;
    if (resizable && cols.length && cols.every(function (c) { return widths[c.key] != null; })) {
      total = cols.reduce(function (s, c) { return s + widths[c.key]; }, p.selectable ? 40 : 0);
    }
    var maxHeight = p.maxHeight != null ? p.maxHeight : virtual ? 400 : undefined;
    var ctx = { selected: selected, clear: function () { setSelected([]); } };
    var tb = typeof p.toolbar === 'function' ? p.toolbar(ctx) : p.toolbar;

    var grid = h('div', {
      ref: wrap, className: cx('gds-table-wrap', sticky && 'gds-scroll', !tb && p.className), style: maxHeight != null ? { maxHeight: maxHeight } : undefined, onScroll: virtual ? onScroll : undefined,
      tabIndex: sticky && !virtual ? 0 : undefined, role: sticky && !virtual && p.caption ? 'region' : undefined, 'aria-label': sticky && !virtual && p.caption ? p.caption : undefined
    },
      h('table', { className: cx('gds-table', sticky && 'gds-table--sticky', virtual && 'gds-table--virtual', resizable && 'gds-table--fixed'), style: total != null ? { width: total } : undefined, 'aria-rowcount': virtual && n ? n + 1 : undefined },
        p.caption && h('caption', { className: 'gds-sr' }, p.caption),
        h('thead', null, h('tr', { 'aria-rowindex': virtual ? 1 : undefined },
          p.selectable && h('th', { scope: 'col', className: 'gds-table-check' },
            h('label', { className: 'gds-check' },
              h('input', { type: 'checkbox', ref: head, className: 'gds-check-input', checked: all, 'aria-label': t('table.selectAll'), onChange: function () { setSelected(all ? [] : ids); } }),
              checkBox())),
          cols.map(function (c) {
            var on = sort && sort.key === c.key;
            var name = typeof c.label === 'string' ? c.label : c.key;
            return h('th', {
              key: c.key, scope: 'col', 'data-col': c.key, style: { width: widths[c.key] != null ? widths[c.key] : c.width, textAlign: c.align },
              'aria-sort': on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined
            }, c.sortable
              ? h('button', { type: 'button', className: 'gds-sort', onClick: function () { sortBy(c.key); } },
                c.label, h(Icon, { name: 'caret', className: cx('gds-sort-icon', on && 'is-' + sort.dir) }))
              : c.label,
              resizable && c.resizable !== false && h('span', {
                role: 'separator', 'aria-orientation': 'vertical', 'aria-label': t('table.resize', { name: name }), tabIndex: 0, className: 'gds-col-resize',
                'aria-valuenow': widths[c.key] != null ? Math.round(widths[c.key]) : autoW[c.key], 'aria-valuemin': minOf(c), 'aria-valuemax': maxOf(c) === Infinity ? undefined : maxOf(c),
                onFocus: function () { if (widths[c.key] == null) setWidths(measure()); },
                onPointerDown: function (e) { dragStart(e, c); }, onPointerMove: function (e) { dragMove(e, c); },
                onPointerUp: dragEnd, onPointerCancel: dragEnd, onLostPointerCapture: dragEnd,
                onKeyDown: function (e) { resizeKey(e, c); }
              }));
          }))),
        h('tbody', null, body)));

    return tb
      ? h(TableCtx.Provider, { value: ctx }, h('div', { className: cx('gds-table-box', p.className) }, tb, grid))
      : grid;
  }

  function TableToolbar(p) {
    var t = useT();
    var ctx = React.useContext(TableCtx);
    var qs = useControlled(p.search, p.defaultSearch || ''), q = qs[0], setQ = qs[1];
    var selCount = p.selectedCount != null ? p.selectedCount : ctx ? ctx.selected.length : 0;
    var clear = p.onClearSelection || (ctx && ctx.clear);
    return h('div', { className: cx('gds-table-toolbar', selCount > 0 && 'is-selecting', p.className) },
      h('div', { className: 'gds-table-tools' },
        p.onSearchChange && h('div', { className: 'gds-table-search' },
          h(Input, {
            type: 'search', value: q, placeholder: p.searchPlaceholder || t('table.search'), 'aria-label': p.searchLabel || t('table.search'), prefix: h(Icon, { name: 'search' }),
            onChange: function (e) { setQ(e.target.value); p.onSearchChange(e.target.value); }
          })),
        p.filters && h(ToggleGroup, {
          items: p.filters, type: p.filterType, label: p.filterLabel || t('table.filters'), value: p.filterValue, defaultValue: p.defaultFilterValue, onChange: p.onFilterChange
        })),
      h('div', { className: 'gds-table-tools' },
        h('span', { className: 'gds-table-count', role: 'status' }, selCount > 0 ? t('table.selected', { n: selCount }) : null),
        selCount > 0 ? p.bulkActions : p.children,
        selCount > 0 && clear && h(Button, { variant: 'ghost', onClick: clear }, t('table.clear'))));
  }

  function DataList(p) {
    return h('dl', { className: cx('gds-datalist', p.className) }, (p.items || []).map(function (it, i) {
      return h('div', { key: i, className: 'gds-datalist-row' }, h('dt', null, it.label), h('dd', null, it.value));
    }));
  }

  function Avatar(p) {
    var t = useT();
    var fs = useState(false), failed = fs[0], setFailed = fs[1];
    var initials = (p.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
    return h('span', { className: cx('gds-avatar', 'gds-avatar--' + (p.size || 'md'), p.className), role: 'img', 'aria-label': p.name || t('avatar.label') },
      p.src && !failed ? h('img', { src: p.src, alt: '', onError: function () { setFailed(true); } }) : (initials || h(Icon, { name: 'user' })));
  }

  function Separator(p) {
    var v = p.orientation === 'vertical';
    return h(v ? 'span' : 'hr', { className: cx('gds-sep', v && 'gds-sep--v', p.className), role: v ? 'separator' : undefined, 'aria-orientation': v ? 'vertical' : undefined });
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
    return h('div', { className: cx('gds-accordion', p.className) }, (p.items || []).map(function (it) {
      var open = isOpen(it.value), id = auto + it.value;
      return h('div', { key: it.value, className: cx('gds-acc-item', open && 'is-open') },
        h('h3', { className: 'gds-acc-h' },
          h('button', { type: 'button', id: id + 'b', className: 'gds-acc-trigger', 'aria-expanded': open, 'aria-controls': id + 'p', disabled: it.disabled, onClick: function () { toggle(it.value); } },
            h('span', null, it.title), h(Icon, { name: 'caret', className: 'gds-acc-icon' }))),
        h('div', { id: id + 'p', role: 'region', 'aria-labelledby': id + 'b', className: 'gds-acc-panel', inert: open ? undefined : '' },
          h('div', { className: 'gds-acc-inner' }, h('div', { className: 'gds-acc-content' }, it.content))));
    }));
  }

  function Breadcrumb(p) {
    var t = useT();
    var items = p.items || [];
    return h('nav', { 'aria-label': p.label || t('breadcrumb.label'), className: cx('gds-crumbs', p.className) },
      h('ol', null, items.map(function (it, i) {
        var last = i === items.length - 1;
        return h('li', { key: i },
          last ? h('span', { 'aria-current': 'page' }, it.label) : h('a', { href: it.href, onClick: it.onClick, className: 'gds-crumb-link' }, it.label),
          !last && h('span', { className: 'gds-crumb-sep', 'aria-hidden': true }, '/'));
      })));
  }

  function CalendarBox(p) {
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var selected = fromISO(value);
    var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
    return h('div', { className: cx('gds-cal-box', p.className) },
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

    return h('div', { className: cx('gds-command', p.className) },
      h('div', { className: 'gds-command-search' },
        h(Icon, { name: 'search' }),
        h('input', {
          ref: input, className: 'gds-command-input', role: 'combobox', 'aria-expanded': true,
          'aria-controls': auto + 'l', 'aria-activedescendant': flat[active] ? auto + 'o' + active : undefined,
          'aria-label': p.label || t('command.search'), placeholder: p.placeholder || t('command.placeholder'),
          value: query, onChange: function (e) { setQuery(e.target.value); setActive(0); }, onKeyDown: onKey
        })),
      h('div', { id: auto + 'l', role: 'listbox', ref: list, className: 'gds-command-list', 'aria-label': p.label || t('command.list') },
        groups.length ? groups.map(function (g, gi) {
          return h('div', { key: gi, role: 'group', 'aria-label': g.label, className: 'gds-command-group' },
            g.label && h('div', { className: 'gds-menu-label', 'aria-hidden': true }, g.label),
            g.items.map(function (x) {
              return h('div', {
                key: x.i, id: auto + 'o' + x.i, 'data-i': x.i, role: 'option',
                'aria-selected': x.i === active, 'aria-disabled': x.it.disabled || undefined,
                className: cx('gds-menu-item', x.i === active && 'is-active'),
                onPointerMove: function () { setActive(x.i); },
                onClick: function () { run(x.it); }
              },
                x.it.icon && h(Icon, { name: x.it.icon }),
                h('span', { className: 'gds-menu-text' }, x.it.label),
                x.it.shortcut && h('kbd', { className: 'gds-menu-kbd' }, x.it.shortcut));
            }));
        }) : h('div', { className: 'gds-command-empty' }, p.emptyText || t('command.empty'))));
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
    return h('div', { className: 'gds-overlay gds-overlay--top', onPointerDown: function (e) { if (e.target === e.currentTarget) setOpen(false); } },
      h('div', { role: 'dialog', 'aria-modal': true, 'aria-label': p.label || t('command.dialog'), className: 'gds-dialog gds-command-dialog' },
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
    return h('div', { className: 'gds-toaster', role: 'region', 'aria-label': t('toast.region') }, items.map(function (x) {
      return h('div', { key: x.id, role: x.tone === 'danger' ? 'alert' : 'status', className: cx('gds-toast', 'gds-toast--' + x.tone) },
        x.tone !== 'neutral' && h(Icon, { name: ALERT_ICON[x.tone] }),
        h('div', { className: 'gds-toast-body' },
          h('strong', { className: 'gds-toast-title' }, x.title),
          x.description && h('div', { className: 'gds-toast-desc' }, x.description)),
        x.action && h(Button, { size: 'sm', onClick: function () { x.action.onClick(); dismissToast(x.id); } }, x.action.label),
        h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon', 'aria-label': t('toast.dismiss'), onClick: function () { dismissToast(x.id); } }, h(Icon, { name: 'close' })));
    }));
  }

  function Toggle(p) {
    var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
    var rest = omit(p, ['pressed', 'defaultPressed', 'onChange', 'icon', 'className', 'children', 'size']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      'aria-pressed': on,
      className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !p.children && 'gds-btn--icon', p.className),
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
    return h('div', { role: 'group', 'aria-label': p.label, className: cx('gds-group', p.className) }, (p.items || []).map(function (it) {
      return h('button', {
        key: it.value, type: 'button', 'aria-pressed': isOn(it.value), disabled: it.disabled,
        'aria-label': it.label ? undefined : it['aria-label'],
        className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !it.label && 'gds-btn--icon'),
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
    return h('nav', { 'aria-label': p.label || t('pagination.label'), className: cx('gds-pagination', p.className) },
      h('div', { className: 'gds-group' },
        h('button', { type: 'button', className: 'gds-btn gds-btn--md gds-btn--icon', 'aria-label': p.previousLabel || t('pagination.previous'), disabled: page <= 1, onClick: function () { go(page - 1); } }, h(Icon, { name: 'left' })),
        pageList(page, count).map(function (n) {
          if (typeof n === 'string') return h('span', { key: n, className: 'gds-btn gds-btn--md gds-page gds-page-gap', 'aria-hidden': true }, '…');
          return h('button', {
            key: n, type: 'button', 'aria-current': n === page ? 'page' : undefined,
            className: cx('gds-btn gds-btn--md gds-page gds-tnum', n === page && 'gds-btn--primary'),
            onClick: function () { go(n); }
          }, n);
        }),
        h('button', { type: 'button', className: 'gds-btn gds-btn--md gds-btn--icon', 'aria-label': p.nextLabel || t('pagination.next'), disabled: page >= count, onClick: function () { go(page + 1); } }, h(Icon, { name: 'right' }))));
  }

  function EmptyState(p) {
    return h('div', { className: cx('gds-empty-state', p.className) },
      h('span', { className: 'gds-empty-icon', 'aria-hidden': true }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
      h('p', { className: 'gds-empty-title' }, p.title),
      p.description && h('p', { className: 'gds-empty-desc' }, p.description),
      p.action && h('div', { className: 'gds-empty-action' }, p.action));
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
      h('div', { className: 'gds-otp', role: 'group', 'aria-label': p.label ? undefined : t('otp.label') },
        groups.map(function (cellsOf, gi) {
          return h(React.Fragment, { key: gi },
            gi > 0 && h('span', { className: 'gds-otp-sep', 'aria-hidden': true }),
            h('div', { className: 'gds-otp-group' }, cellsOf.map(function (ci) {
              return h('input', {
                key: ci, id: ci === 0 ? id : undefined, ref: function (el) { refs.current[ci] = el; },
                className: 'gds-input gds-otp-cell', value: value.charAt(ci), disabled: p.disabled,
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
    return h('nav', { 'aria-label': p.label || t('sidebar.label'), className: cx('gds-sidebar', p.className) },
      p.header && h('div', { className: 'gds-sidebar-head' }, p.header),
      h('div', { className: 'gds-sidebar-body gds-scroll' }, (p.sections || []).map(function (s, si) {
        return h('div', { key: si, className: 'gds-sidebar-section' },
          s.label && h('div', { className: 'gds-menu-label' }, s.label),
          h('ul', null, s.items.map(function (it, i) {
            return h('li', { key: i },
              h(it.href ? 'a' : 'button', {
                type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick,
                'aria-current': it.active ? 'page' : undefined, className: 'gds-side-item'
              },
                it.icon && h(Icon, { name: it.icon }),
                h('span', { className: 'gds-menu-text' }, it.label),
                it.badge != null && h('span', { className: 'gds-side-badge' }, it.badge),
                it.shortcut && h('kbd', { className: 'gds-kbd gds-side-kbd' }, it.shortcut)));
          })));
      })),
      p.footer && h('div', { className: 'gds-sidebar-foot' }, p.footer));
  }

  function NativeSelect(p) {
    var auto = useId(), id = p.id || auto;
    var rest = omit(p, ['label', 'hint', 'error', 'className', 'id', 'options', 'placeholder']);
    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'gds-native' },
        h('select', Object.assign({}, rest, {
          id: id, className: cx('gds-input gds-native-select', p.className),
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined
        }),
          p.placeholder && h('option', { value: '', disabled: true }, p.placeholder),
          (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); })),
        h(Icon, { name: 'caret', className: 'gds-native-icon' })));
  }

  function List(p) {
    return h('ul', { className: cx('gds-listview', p.className), 'aria-label': p.label }, (p.items || []).map(function (it, i) {
      var inner = [
        it.leading && h('span', { key: 'l', className: 'gds-li-lead' }, it.leading),
        h('span', { key: 't', className: 'gds-li-text' },
          h('span', { className: 'gds-li-title' }, it.title),
          it.description && h('span', { className: 'gds-li-desc' }, it.description)),
        it.trailing && h('span', { key: 'r', className: 'gds-li-trail' }, it.trailing)
      ];
      return h('li', { key: it.id != null ? it.id : i },
        it.onClick || it.href
          ? h(it.href ? 'a' : 'button', { type: it.href ? undefined : 'button', href: it.href, onClick: it.onClick, className: 'gds-li gds-li--action' }, inner)
          : h('div', { className: 'gds-li' }, inner));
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
      className: cx('gds-carousel', p.className), 'aria-roledescription': 'carousel', 'aria-label': p.label,
      onKeyDown: function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      }
    },
      h('div', { className: 'gds-carousel-track', ref: track, tabIndex: 0, style: { '--gds-slide': p.slideWidth || '80%' } },
        kids.map(function (k, i) {
          return h('div', { key: i, className: 'gds-carousel-slide', role: 'group', 'aria-roledescription': 'slide', 'aria-label': t('carousel.slide', { i: i + 1, n: kids.length }) }, k);
        })),
      h('div', { className: 'gds-carousel-nav gds-group' },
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
    var isLocked = p.locked || function () { return false; };
    var firstLocked = list.findIndex(isLocked), maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1;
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
        var f = els.current[String(drag.id)], t = f && (f.querySelector('.gds-sort-handle') || f);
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
      return Math.min(best, maxOver);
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
          document.body.classList.add('gds-dragging');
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
        document.body.classList.remove('gds-dragging');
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
      var over = Math.max(0, Math.min(maxOver, d.over + step));
      setDrag(Object.assign({}, d, { over: over }));
      setMsg(t('sortable.position', { name: name(item), pos: over + 1, n: list.length }));
    }

    function content(it) {
      return h('div', { className: 'gds-sortable-content' }, p.renderItem ? p.renderItem(it) : name(it));
    }
    var ghostItem = drag && !drag.kb ? list[drag.from] : null;

    return h('div', { ref: rootRef, className: cx('gds-sortable', 'gds-sortable--' + layout, p.className), style: layout === 'grid' ? { '--gds-min': (p.minWidth || 160) + 'px' } : undefined },
      h('p', { id: auto + 'help', className: 'gds-sr' }, t('sortable.help')),
      h('ul', { className: 'gds-sortable-list', 'aria-label': p.label }, order.map(function (it) {
        var id = String(it.id);
        var idx = list.findIndex(function (x) { return x.id === it.id; });
        var isDrag = drag && drag.id === it.id;
        if (isLocked(it)) return h('li', { key: id, ref: function (el) { if (el) els.current[id] = el; else delete els.current[id]; }, className: 'gds-sortable-item is-locked' },
          p.handle && h('span', { className: 'gds-sort-handle', role: 'img', 'aria-label': t('sortable.locked') }, h(Icon, { name: 'lock' })),
          content(it));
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
          className: cx('gds-sortable-item', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && 'gds-sortable-grab')
        }, p.handle ? {} : handlers),
          p.handle && h('button', Object.assign({ type: 'button', className: 'gds-sort-handle', 'aria-label': t('sortable.reorder', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
          content(it));
      })),
      ghostItem && h('div', {
        className: 'gds-sort-ghost', 'aria-hidden': true,
        style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
      }, h('div', { className: 'gds-sortable-item' },
        p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
        content(ghostItem))),
      h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
  }

  window.Grid = Object.assign(window.Grid || {}, {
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
