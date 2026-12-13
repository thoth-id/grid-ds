/* @ds-bundle: {"format":4,"namespace":"Grid","components":[{"name":"Accordion"},{"name":"ActionSheet"},{"name":"Agenda"},{"name":"Alert"},{"name":"AlertDialog"},{"name":"AppBar"},{"name":"AppShell"},{"name":"Avatar"},{"name":"Badge"},{"name":"Banner"},{"name":"BarChart"},{"name":"BottomSheet"},{"name":"Breadcrumb"},{"name":"Button"},{"name":"Calendar"},{"name":"Card"},{"name":"CardGrid"},{"name":"Carousel"},{"name":"CepInput"},{"name":"ChannelStrip"},{"name":"ChatComposer"},{"name":"ChatMessage"},{"name":"ChatThread"},{"name":"Checkbox"},{"name":"ChoiceCards"},{"name":"CnpjInput"},{"name":"CodeBlock"},{"name":"ColorPicker"},{"name":"Combobox"},{"name":"Command"},{"name":"CommandDialog"},{"name":"ContextMenu"},{"name":"CpfInput"},{"name":"DataList"},{"name":"DatePicker"},{"name":"DateRangePicker"},{"name":"DayView"},{"name":"Dialog"},{"name":"DownloadButton"},{"name":"DropdownMenu"},{"name":"EmptyState"},{"name":"Fader"},{"name":"FileInput"},{"name":"FlowGraph"},{"name":"Form"},{"name":"Group"},{"name":"HoldButton"},{"name":"HoverCard"},{"name":"IconButton"},{"name":"Input"},{"name":"InputCheckbox"},{"name":"InputChoice"},{"name":"InputColor"},{"name":"InputCombobox"},{"name":"InputDate"},{"name":"InputDateRange"},{"name":"InputEmail"},{"name":"InputFile"},{"name":"InputMask"},{"name":"InputMultiSelect"},{"name":"InputNumber"},{"name":"InputOTP"},{"name":"InputPassword"},{"name":"InputPhoto"},{"name":"InputRadio"},{"name":"InputSearch"},{"name":"InputSelect"},{"name":"InputSlider"},{"name":"InputSwitch"},{"name":"InputTel"},{"name":"InputTextArea"},{"name":"InputTime"},{"name":"InputUrl"},{"name":"InstallPrompt"},{"name":"Kanban"},{"name":"Knob"},{"name":"LineChart"},{"name":"List"},{"name":"MaskedInput"},{"name":"Menubar"},{"name":"Meter"},{"name":"MonthView"},{"name":"MultiSelect"},{"name":"NativeSelect"},{"name":"NavigationMenu"},{"name":"NotificationBell"},{"name":"NotificationCenter"},{"name":"NotificationPrompt"},{"name":"NumberInput"},{"name":"Pad"},{"name":"PadGrid"},{"name":"PageHeader"},{"name":"Pagination"},{"name":"PhoneInput"},{"name":"PixPayment"},{"name":"Popover"},{"name":"Progress"},{"name":"QrCode"},{"name":"RadioGroup"},{"name":"Resizable"},{"name":"ResizablePanel"},{"name":"ScheduleToolbar"},{"name":"SegmentedControl"},{"name":"Select"},{"name":"SendMatrix"},{"name":"Separator"},{"name":"Sheet"},{"name":"Sidebar"},{"name":"Skeleton"},{"name":"Slider"},{"name":"Sortable"},{"name":"Sparkline"},{"name":"Spectrum"},{"name":"Spinner"},{"name":"Stat"},{"name":"Stepper"},{"name":"Switch"},{"name":"TabBar"},{"name":"Table"},{"name":"TableToolbar"},{"name":"Tabs"},{"name":"Textarea"},{"name":"TilePicker"},{"name":"TimePicker"},{"name":"Timeline"},{"name":"Toaster"},{"name":"Toggle"},{"name":"ToggleGroup"},{"name":"Toolbar"},{"name":"Tooltip"},{"name":"Transport"},{"name":"Tree"},{"name":"Waveform"},{"name":"WeekView"},{"name":"XYPad"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef, useEffect = React.useEffect, useId = React.useId;

  // react/shared/i18n.js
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
    ['inputPicker.clear', 'Clear', 'Limpar'],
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
    ['photo.take', 'Take photo', 'Tirar foto'],
    ['photo.capture', 'Capture', 'Capturar'],
    ['photo.use', 'Use photo', 'Usar foto'],
    ['photo.retake', 'Retake', 'Tirar outra'],
    ['photo.remove', 'Remove photo', 'Remover foto'],
    ['photo.cancel', 'Cancel', 'Cancelar'],
    ['photo.switch', 'Camera', 'Câmera'],
    ['photo.camera', 'Camera {n}', 'Câmera {n}'],
    ['photo.alt', 'Photo taken', 'Foto tirada'],
    ['photo.preview', 'Camera preview', 'Prévia da câmera'],
    ['photo.starting', 'Starting camera', 'Iniciando a câmera'],
    ['photo.denied', 'Camera access is blocked. Allow it in the browser settings and try again.', 'O acesso à câmera está bloqueado. Permita nas configurações do navegador e tente de novo.'],
    ['photo.busy', 'The camera is in use by another app. Close it and try again.', 'A câmera está em uso por outro aplicativo. Feche-o e tente de novo.'],
    ['photo.noCamera', 'No camera was found on this device.', 'Nenhuma câmera foi encontrada neste dispositivo.'],
    ['photo.insecure', 'The camera needs a secure connection (HTTPS).', 'A câmera precisa de uma conexão segura (HTTPS).'],
    ['photo.gone', 'That camera is not available.', 'Essa câmera não está disponível.'],
    ['photo.failed', 'Could not take the photo. Try again.', 'Não foi possível tirar a foto. Tente de novo.'],
    ['download.label', 'Download', 'Baixar'],
    ['download.progress', 'Downloading {n}%', 'Baixando {n}%'],
    ['download.done', 'Downloaded', 'Baixado'],
    ['download.retry', 'Retry', 'Tentar de novo'],
    ['download.failed', 'Download failed', 'Falha no download'],
    ['numberInput.decrease', 'Decrease', 'Diminuir'],
    ['numberInput.increase', 'Increase', 'Aumentar'],
    ['input.showPassword', 'Show password', 'Mostrar senha'],
    ['input.clearSearch', 'Clear search', 'Limpar busca'],
    ['input.invalidEmail', 'Enter a valid email address.', 'Informe um e-mail válido.'],
    ['input.invalidUrl', 'Enter a valid URL, such as https://example.com.', 'Informe uma URL válida, como https://exemplo.com.'],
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
    ['br.phone.invalid', 'Invalid phone number', 'Telefone inválido'],
    ['br.cep.invalid', 'Invalid CEP', 'CEP inválido'],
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

  // react/shared/utils.js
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

  function clamp(n) { return Math.max(0, Math.min(1, n)); }

  function norm(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }

  // react/shared/icon.js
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

  // react/shared/hooks.js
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

  // react/shared/field.js
  function Field(p) {
    var desc = p.error || p.hint;
    return h('div', { className: cx('gds-field', p.error && 'is-invalid', p.className), style: p.style },
      p.label && h('label', { className: 'gds-label', id: p.id && p.id + '-label', htmlFor: p.id }, p.label),
      p.children,
      desc && h('div', { className: p.error ? 'gds-error' : 'gds-hint', id: p.id + '-d' }, desc));
  }

  // react/shared/input.js
  var INPUT_TOP = ['label', 'hint', 'error', 'prefix', 'suffix', 'size', 'className', 'style', 'id', 'name', 'value', 'defaultValue', 'onValueChange', 'onChange', 'onBlur', 'onFocus', 'onKeyDown', 'placeholder', 'required', 'disabled', 'locked', 'autoFocus', 'autoComplete', 'aria-label', 'data-testid', 'nativeProps'];

  // Splits props into the shared top-level set and the rest, which becomes native attributes. For wrappers of the old components.
  function inputSplit(p) {
    var top = {}, native = {};
    for (var k in p) { if (INPUT_TOP.indexOf(k) >= 0) top[k] = p[k]; else native[k] = p[k]; }
    top.nativeProps = Object.assign(native, p.nativeProps);
    return top;
  }

  function inputId(p) {
    var auto = useId();
    return p.id || auto;
  }

  function inputDefined(o) {
    var r = {};
    for (var k in o) { if (o[k] !== undefined) r[k] = o[k]; }
    return r;
  }

  // Calls the nativeProps handler, then the top-level one, for components that own the event.
  function inputCall(p, name, e) {
    var n = p.nativeProps && p.nativeProps[name];
    if (n) n(e);
    if (p[name]) p[name](e);
  }

  function inputBoth(p, name) {
    if (!p[name] && !(p.nativeProps && p.nativeProps[name])) return undefined;
    return function (e) { inputCall(p, name, e); };
  }

  // Handler that runs the nativeProps one first and skips fn when it called preventDefault.
  function inputChain(p, name, fn) {
    return function (e) {
      var n = p.nativeProps && p.nativeProps[name];
      if (n) n(e);
      if (!e.defaultPrevented) fn(e);
    };
  }

  var INPUT_KEYS_MOVE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', ' '];

  // Blocks the keys that change the value of a locked control, and nothing else (copy, find, reload, Tab, Escape and Enter go through).
  function inputLockKeys(e, typeahead) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (INPUT_KEYS_MOVE.indexOf(e.key) >= 0 || (typeahead && e.key.length === 1)) e.preventDefault();
  }

  // Native attributes of the field element. Later sources win: defaults, then nativeProps, then the top-level props.
  function inputAttrs(p, id, defaults) {
    return Object.assign({}, defaults, p.nativeProps, inputDefined({
      id: id, name: p.name, placeholder: p.placeholder, autoFocus: p.autoFocus, autoComplete: p.autoComplete,
      maxLength: p.maxLength, minLength: p.minLength,
      required: p.required || undefined,
      disabled: p.disabled || undefined,
      readOnly: p.locked || undefined, 'aria-readonly': p.locked || undefined,
      'aria-label': p['aria-label'], 'data-testid': p['data-testid'],
      'aria-invalid': p.error ? true : undefined,
      'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
      onBlur: inputBoth(p, 'onBlur'), onFocus: inputBoth(p, 'onFocus'), onKeyDown: inputBoth(p, 'onKeyDown')
    }));
  }

  // Attributes of a fieldset that holds native inputs (radio, choice cards). The inputs take the focus, so autoFocus and the text-only attributes stay off it.
  function inputGroupAttrs(p, id) {
    return Object.assign(inputAttrs(p, id), {
      name: undefined, placeholder: undefined, autoComplete: undefined, autoFocus: undefined, required: undefined, readOnly: undefined,
      'aria-readonly': undefined
    });
  }

  // Index of the option that takes the tab stop: the selected one, else the first enabled one.
  function inputGroupStop(opts, isOn) {
    var first = -1;
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].disabled) continue;
      if (isOn(opts[i].value)) return i;
      if (first < 0) first = i;
    }
    return first;
  }

  // Label, hint and error around a control, with className and style on the outer wrapper.
  function inputWrap(p, id, body, cls) {
    return h(Field, {
      id: id, label: p.label, hint: p.hint, error: p.error, style: p.style,
      className: cx(cls, p.size === 'sm' && 'gds-size-sm', p.size === 'lg' && 'gds-size-lg', p.locked && 'is-locked', p.className)
    }, body);
  }

  function inputAddon(node) { return h('span', { className: 'gds-addon' }, node); }

  // Joins prefix, suffix and extra nodes to a control.
  function inputBox(p, control, lead, trail) {
    var l = p.prefix ? inputAddon(p.prefix) : lead, r = p.suffix ? inputAddon(p.suffix) : null;
    if (!l && !r && !trail) return control;
    return h('div', { className: 'gds-affix' }, l, control, r, trail);
  }

  // Hidden native input so a plain HTML form submits the value of a custom widget (an array makes one input per item).
  function inputHidden(name, value, disabled) {
    if (!name) return null;
    return (Array.isArray(value) ? value : [value]).map(function (v, i) {
      return h('input', { key: i, type: 'hidden', name: name, value: v == null ? '' : String(v), disabled: disabled || undefined });
    });
  }

  // One stable ref callback that fills both the forwarded ref and an internal one.
  function inputRef(ref, own) {
    return React.useCallback(function (el) {
      own.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    }, [ref]);
  }

  // Shared body of the text variations. cfg: tag, attrs (defaults), cls, wrap, check + message, lead(ctx), trail(ctx), keydown(e, ctx).
  function inputText(p, ref, cfg) {
    var id = inputId(p);
    var vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), value = vs[0], setValue = vs[1];
    var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
    var own = useRef(null), setRef = inputRef(ref, own);
    var bad = cfg.check && value && !p.locked && !cfg.check(value) ? cfg.message : '';
    inputReport(p, bad);
    var q = bad && blurred && !p.error ? Object.assign({}, p, { error: bad }) : p;
    var ctx = {
      value: value,
      set: function (v) { setValue(v); if (p.onValueChange) p.onValueChange(v); },
      focus: function () { if (own.current) own.current.focus(); }
    };
    var el = h(cfg.tag || 'input', Object.assign(inputAttrs(q, id, cfg.attrs), {
      ref: setRef, value: value, className: cx('gds-input', cfg.cls),
      onChange: function (e) {
        if (p.locked) return;
        setValue(e.target.value);
        inputCall(p, 'onChange', e);
        if (p.onValueChange) p.onValueChange(e.target.value);
      },
      onBlur: function (e) { setBlurred(true); inputCall(p, 'onBlur', e); },
      onKeyDown: function (e) {
        inputCall(p, 'onKeyDown', e);
        if (cfg.keydown && !p.locked && !p.disabled) cfg.keydown(e, ctx);
      }
    }));
    var body = cfg.tag === 'textarea' ? el : inputBox(q, el, cfg.lead && cfg.lead(ctx), cfg.trail && cfg.trail(ctx));
    return inputWrap(q, id, body, cfg.wrap);
  }

  // Field rules a variation exposes through its own props.
  function inputRules(p) {
    var r = {};
    ['required', 'minLength', 'maxLength', 'min', 'max', 'validate'].forEach(function (k) { if (p[k] != null && p[k] !== false) r[k] = p[k]; });
    return r;
  }

  // A variation tells the Form about its own format check (email, url, mask) so submit can stop on it.
  function inputReport(p, message) {
    if (p.formEntry) p.formEntry.builtin = message || '';
  }

  // Wraps the render function of a variation so that, inside a Form, a field with a `name` registers itself by name.
  // cfg.empty: the empty value (or a function of the props); cfg.pick: a control without typing, whose error shows on change.
  // Outside a Form, or without a name, the variation renders as it is.
  function inputField(render, cfg) {
    var o = cfg || {};
    var Plain = React.forwardRef(render);
    var Bound = React.forwardRef(function InputBound(p, ref) {
      var t = useT();
      var f = useFormField({
        name: p.name, id: p.id, value: p.value, defaultValue: p.defaultValue, rules: inputRules(p), label: p.label, pick: o.pick,
        empty: typeof o.empty === 'function' ? function () { return o.empty(p); } : o.empty
      });
      var q = Object.assign({}, p, {
        id: f.id, name: f.name, value: f.value, defaultValue: undefined, validate: undefined, formEntry: f.entry,
        error: f.error || p.error,
        hint: f.checking ? t('form.checking', 'Checking...') : p.hint,
        disabled: f.disabled || p.disabled,
        onValueChange: function (v) { f.setValue(v); if (p.onValueChange) p.onValueChange(v); },
        onBlur: function (e) { f.onBlur(); if (p.onBlur) p.onBlur(e); }
      });
      return render(q, ref);
    });
    return React.forwardRef(function InputField(p, ref) {
      var bound = !!React.useContext(FormCtx) && !!p.name;
      return h(bound ? Bound : Plain, Object.assign({}, p, { ref: ref }));
    });
  }

  // react/shared/menu.js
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

  // react/shared/hold.js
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

  // react/shared/actions.js
  function controlsMove(root, selector, e, wrap) {
    var els = Array.prototype.slice.call(root.querySelectorAll(selector)).filter(function (x) { return !x.disabled; });
    var i = els.indexOf(document.activeElement), n = null;
    if (i < 0 || !els.length) return null;
    var k = e.key;
    if (k === 'ArrowRight') n = els[wrap ? (i + 1) % els.length : Math.min(i + 1, els.length - 1)];
    else if (k === 'ArrowLeft') n = els[wrap ? (i - 1 + els.length) % els.length : Math.max(i - 1, 0)];
    else if (k === 'Home') n = els[0];
    else if (k === 'End') n = els[els.length - 1];
    else if (k === 'ArrowDown' || k === 'ArrowUp') {
      var cur = els[i].getBoundingClientRect(), best = null, bd = Infinity, dir = k === 'ArrowDown' ? 1 : -1;
      els.forEach(function (x) {
        var r = x.getBoundingClientRect(), dy = (r.top - cur.top) * dir;
        if (dy < 2) return;
        var d = dy * 1000 + Math.abs(r.left - cur.left);
        if (d < bd) { bd = d; best = x; }
      });
      n = best;
    }
    if (!n) return null;
    e.preventDefault();
    n.focus();
    return n;
  }

  function controlsRove(root, selector, active) {
    var els = Array.prototype.slice.call(root.querySelectorAll(selector));
    var cur = active && els.indexOf(active) >= 0 ? active : null;
    if (!cur) cur = els.filter(function (x) { return !x.disabled && x.getAttribute('aria-checked') === 'true'; })[0] || els.filter(function (x) { return !x.disabled; })[0];
    els.forEach(function (x) { x.tabIndex = x === cur ? 0 : -1; });
  }

  // react/shared/forms.js
  var FormCtx = React.createContext(null);
  var FormScopeCtx = React.createContext(null);

  var FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var FORM_FOCUSABLE = 'input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex="-1"])';

  var FORM_RULE_KEYS = ['required', 'min', 'max', 'minLength', 'maxLength', 'pattern', 'email', 'validate'];

  var FORM_NONE = { error: '', checking: false, submitting: false };

  function formHas(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function formEmpty(v) {
    return v == null || v === false || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);
  }

  // Development builds of React freeze every element's props. `window.__GRID_DEV` forces the answer, for tests.
  function formDev() {
    if (typeof window !== 'undefined' && window.__GRID_DEV !== undefined) return !!window.__GRID_DEV;
    return Object.isFrozen(React.createElement('i', null).props);
  }

  function formWarn(s, key, text) {
    if (!formDev() || s.warned[key]) return;
    s.warned[key] = true;
    if (typeof console !== 'undefined') console.warn('Grid Form: ' + text);
  }

  function formJoin(prefix, name) {
    return prefix ? prefix + (name.charAt(0) === '[' ? '' : '.') + name : name;
  }

  // 'telefones[0].numero' -> ['telefones', 0, 'numero']
  function formParts(path) {
    return String(path).replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean).map(function (k) { return /^\d+$/.test(k) ? Number(k) : k; });
  }

  function formGet(obj, path) {
    var parts = formParts(path);
    for (var i = 0; i < parts.length; i++) {
      if (obj == null || typeof obj !== 'object') return undefined;
      obj = obj[parts[i]];
    }
    return obj;
  }

  function formPut(obj, path, value) {
    var parts = formParts(path), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null) cur[parts[i]] = typeof parts[i + 1] === 'number' ? [] : {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }

  function formRegExp(src) {
    if (src instanceof RegExp) return src;
    try { return new RegExp(src); } catch (x) { return null; }
  }

  // Rule config: `true`, a message, a bare value or {value, message}. A string is the message for required and email, the value for the others.
  function formRule(key, cfg) {
    if (cfg == null || cfg === false) return null;
    if (cfg === true) return {};
    if (key === 'pattern') {
      var re = formRegExp(cfg && typeof cfg === 'object' && !(cfg instanceof RegExp) ? cfg.value : cfg);
      return re ? { value: re, message: cfg && cfg.message } : null;
    }
    if (typeof cfg === 'string') return key === 'required' || key === 'email' ? { message: cfg } : { value: cfg };
    if (typeof cfg === 'number' || cfg instanceof RegExp) return { value: cfg };
    return cfg;
  }

  // Numbers compare as numbers, ISO dates and other strings as text. NaN never fails a bound.
  function formCompare(v, bound) {
    if (typeof bound === 'string') return String(v) < bound ? -1 : String(v) > bound ? 1 : 0;
    var n = Number(v);
    return isNaN(n) ? 0 : n < bound ? -1 : n > bound ? 1 : 0;
  }

  function formSync(r, v, t) {
    if (!r) return '';
    var c = formRule('required', r.required);
    if (c && formEmpty(v)) return c.message || t('form.required', 'This field is required');
    if (formEmpty(v)) return '';
    var len = Array.isArray(v) ? v.length : String(v).length;
    c = formRule('minLength', r.minLength);
    if (c && len < c.value) return c.message || gridFmt(t('form.minLength', 'Enter at least {n} characters'), { n: c.value });
    c = formRule('maxLength', r.maxLength);
    if (c && len > c.value) return c.message || gridFmt(t('form.maxLength', 'Enter at most {n} characters'), { n: c.value });
    c = formRule('min', r.min);
    if (c && formCompare(v, c.value) < 0) return c.message || gridFmt(t('form.min', 'Enter {n} or more'), { n: c.value });
    c = formRule('max', r.max);
    if (c && formCompare(v, c.value) > 0) return c.message || gridFmt(t('form.max', 'Enter {n} or less'), { n: c.value });
    c = formRule('pattern', r.pattern);
    if (c && !c.value.test(String(v))) return c.message || t('form.pattern', 'Invalid format');
    c = formRule('email', r.email);
    if (c && !FORM_EMAIL.test(String(v).trim())) return c.message || t('form.email', 'Enter a valid email address');
    return '';
  }

  function formAsyncMsg(r, t) {
    if (typeof r === 'string' && r) return r;
    return r === false ? t('form.invalid', 'Invalid value') : '';
  }

  function formMergeRules(a, b) {
    var out = Object.assign({}, a);
    FORM_RULE_KEYS.forEach(function (k) { if (b && b[k] !== undefined) out[k] = b[k]; });
    return out;
  }

  function formIsLeaf(node) {
    return typeof node === 'string' || (!!node && typeof node === 'object' && !Array.isArray(node) && typeof node.type === 'string');
  }

  // The schema node of a field path ('telefones[0].numero' finds the item of the list 'telefones').
  function formShapeAt(shape, path) {
    var node = shape, parts = formParts(path);
    for (var i = 0; i < parts.length && node != null; i++) {
      if (Array.isArray(node)) node = typeof parts[i] === 'number' ? node[0] : undefined;
      else if (typeof node === 'object' && !formIsLeaf(node) && formHas(node, parts[i])) node = node[parts[i]];
      else return undefined;
    }
    return node;
  }

  // Rules of a schema leaf, built once per node (the pattern becomes a RegExp; an invalid one is dropped).
  function formLeafRules(s, path, node) {
    if (!node || typeof node !== 'object') return {};
    var hit = s.ruleCache[path];
    if (hit && hit.node === node) return hit.rules;
    var out = {};
    FORM_RULE_KEYS.forEach(function (k) {
      if (node[k] === undefined) return;
      if (k !== 'pattern') { out[k] = node[k]; return; }
      var c = formRule('pattern', node[k]);
      if (c) out[k] = c;
      else formWarn(s, 'pattern:' + path, 'the pattern of "' + path + '" is not a valid regular expression.');
    });
    s.ruleCache[path] = { node: node, rules: out };
    return out;
  }

  function formTypeEmpty(type) {
    if (type === 'string') return '';
    if (type === 'boolean') return false;
    if (type === 'files' || type === 'strings') return [];
    return null;
  }

  function formLeafType(node) { return typeof node === 'string' ? node : node.type; }

  function formEntry() {
    return {
      path: '', id: '', label: '', value: undefined, rules: {}, builtin: '', seenBuiltin: '', pick: false,
      dirty: false, touched: false, revealed: false, serverErr: '', asyncErr: null, validating: false, token: 0, timer: 0, set: null
    };
  }

  function formStore() {
    return {
      fields: {}, lists: {}, ruleCache: {}, dead: false, structured: false, extraErr: null, schemaFailed: false, listeners: [], props: {}, t: null, shape: null, std: null, form: null, onReset: null, warned: {},
      submitting: false, submitCount: 0, formError: '', slots: 0, busy: false, gen: 0, version: 0,
      extra: null, extraV: -1, schemaErr: {}, schemaAsync: false, schemaTok: 0, schemaTimer: 0, focus: null, helpers: null
    };
  }

  function formEntries(s) { return Object.keys(s.fields).map(function (k) { return s.fields[k]; }); }

  function formEl(s, e) { return s.form ? s.form.ownerDocument.getElementById(e.id) : null; }

  function formByDom(s, list) {
    return list.slice().sort(function (a, b) {
      var x = formEl(s, a), y = formEl(s, b);
      if (!x || !y || x === y) return 0;
      return x.compareDocumentPosition(y) & 4 ? -1 : 1;
    });
  }

  // Values of the mounted fields, shaped like the paths: nested objects and lists.
  function formValues(s) {
    var out = {};
    Object.keys(s.lists).sort(function (a, b) { return a.length - b.length; }).forEach(function (p) {
      if (!Array.isArray(formGet(out, p))) formPut(out, p, []);
    });
    formEntries(s).forEach(function (e) { formPut(out, e.path, e.value); });
    return out;
  }

  function formNotify(s, e) {
    s.listeners.slice().forEach(function (l) { if (!e || l.key === '*' || l.key === e) l.fn(); });
  }

  function formClearTimers(s) {
    clearTimeout(s.schemaTimer);
    s.schemaTimer = 0;
    formEntries(s).forEach(function (e) { clearTimeout(e.timer); e.timer = 0; e.token++; });
    s.schemaTok++;
  }

  // Form-level validate(values), computed once per change.
  function formExtra(s) {
    if (!s.props.validate) return {};
    if (s.extraV !== s.version) {
      s.extraErr = null;
      try { s.extra = s.props.validate(formValues(s)) || {}; } catch (x) {
        s.extra = {};
        s.extraErr = x;
        if (typeof console !== 'undefined') console.error(x);
      }
      s.extraV = s.version;
    }
    return s.extra;
  }

  function formRuleError(s, e) {
    var extra = formExtra(s);
    return formSync(e.rules, e.value, s.t) || e.builtin || (typeof extra[e.path] === 'string' ? extra[e.path] : '');
  }

  function formMessage(s, e) {
    if (e.serverErr) return e.serverErr;
    var m = formRuleError(s, e) || s.schemaErr[e.path] || '';
    if (m) return m;
    return e.asyncErr && e.asyncErr.value === e.value ? e.asyncErr.msg : '';
  }

  function formView(s, e) {
    var m = formMessage(s, e), open = s.submitCount > 0 || e.revealed;
    var show = !!m && (open || !!e.serverErr);
    return { error: show ? m : '', checking: !!e.validating && open && !show, submitting: s.submitting };
  }

  function formShallow(a, b) {
    for (var k in a) if (a[k] !== b[k]) return false;
    for (k in b) if (!(k in a)) return false;
    return true;
  }

  // Re-renders the component only when the selected slice changes. key: an entry, or '*' for every change.
  function formUse(s, select, key) {
    var st = useState(0), bump = st[1];
    var last = useRef(null), sel = useRef(select);
    sel.current = select;
    var now = select();
    last.current = now;
    useEffect(function () {
      if (!s) return;
      function fn() {
        var n = sel.current();
        if (!formShallow(last.current, n)) { last.current = n; bump(function (x) { return x + 1; }); }
      }
      var l = { key: key, fn: fn };
      s.listeners.push(l);
      fn();
      return function () { s.listeners.splice(s.listeners.indexOf(l), 1); };
    }, [s, key]);
    return now;
  }

  function formHasAsync(e) { return typeof e.rules.validate === 'function'; }

  function formRunAsync(s, e) {
    var v = e.value, tok = ++e.token;
    function done(msg) {
      if (e.token === tok) {
        e.asyncErr = { value: v, msg: msg };
        e.validating = false;
        formNotify(s, e);
      }
      return msg;
    }
    return Promise.resolve().then(function () { return e.rules.validate(v, formValues(s)); }).then(
      function (r) { return done(formAsyncMsg(r, s.t)); },
      function (x) { return done((x && x.message) || s.t('form.invalid', 'Invalid value')); });
  }

  // Later calls win: every call bumps the token, so slower earlier answers are dropped.
  function formSchedule(s, e, now) {
    clearTimeout(e.timer);
    e.timer = 0;
    if (!formHasAsync(e)) return;
    e.token++;
    if (formSync(e.rules, e.value, s.t)) { e.validating = false; return; }
    e.validating = true;
    function fire() {
      if (formSync(e.rules, e.value, s.t) || e.builtin) { e.validating = false; formNotify(s, e); return; }
      formRunAsync(s, e);
    }
    if (now) fire();
    else {
      var wait = s.props.validateDelay != null ? s.props.validateDelay : 300;
      e.timer = setTimeout(function () { e.timer = 0; fire(); }, wait);
    }
  }

  // 'telefones[0].numero' from a Standard Schema issue path
  function formIssueMap(issues) {
    var out = {};
    (issues || []).forEach(function (i) {
      var path = '';
      (i.path || []).forEach(function (seg) {
        var k = seg && typeof seg === 'object' ? seg.key : seg;
        path += typeof k === 'number' ? '[' + k + ']' : (path ? '.' : '') + String(k);
      });
      if (!formHas(out, path)) out[path] = i.message;
    });
    return out;
  }

  // A validator that throws or rejects must not leave the form locked: report it and show the generic message.
  function formCrash(s, x) {
    s.busy = false;
    s.submitting = false;
    s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
    if (typeof console !== 'undefined') console.error(x);
    formNotify(s, null);
  }

  function formStdRun(s, values) {
    return new Promise(function (resolve) { resolve(s.std.validate(values)); });
  }

  // Standard Schema check while editing. A synchronous schema runs at once; an async one waits like an async rule.
  function formSchemaCheck(s, now) {
    if (!s.std) return;
    clearTimeout(s.schemaTimer);
    s.schemaTimer = 0;
    var tok = ++s.schemaTok;
    function fail(x) {
      if (!s.schemaFailed) {
        s.schemaFailed = true;
        if (typeof console !== 'undefined') console.error(x);
      }
      s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
      formNotify(s, null);
    }
    function apply(res) {
      s.schemaFailed = false;
      s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
      formNotify(s, null);
    }
    function run() {
      s.schemaTimer = 0;
      var r;
      try { r = s.std.validate(formValues(s)); } catch (x) { fail(x); return; }
      if (r && typeof r.then === 'function') {
        s.schemaAsync = true;
        r.then(function (res) { if (tok === s.schemaTok) apply(res); }, function (x) { if (tok === s.schemaTok) fail(x); });
      } else apply(r);
    }
    if (s.schemaAsync && !now) s.schemaTimer = setTimeout(run, s.props.validateDelay != null ? s.props.validateDelay : 300);
    else run();
  }

  // A field or list item appeared, left or moved: values and form-level errors change with it.
  function formStructure(s) {
    s.version++;
    if (s.structured) return;
    s.structured = true;
    Promise.resolve().then(function () {
      s.structured = false;
      if (s.dead) return;
      formSchemaCheck(s, true);
      formNotify(s, null);
    });
  }

  function formChanged(s, e, reveal) {
    s.version++;
    e.dirty = true;
    e.serverErr = '';
    if (reveal) e.revealed = true;
    formSchedule(s, e, false);
    formSchemaCheck(s, false);
    formNotify(s, s.props.validate || s.std ? null : e);
  }

  function formBlur(s, e) {
    e.touched = true;
    if (e.dirty) e.revealed = true;
    if (e.timer) formSchedule(s, e, true);
    if (s.schemaTimer) formSchemaCheck(s, true);
    formNotify(s, e);
  }

  function formFocus(s, e) {
    var el = formEl(s, e);
    if (el && !el.matches(FORM_FOCUSABLE)) el = el.querySelector(FORM_FOCUSABLE);
    if (el && el.focus) el.focus();
  }

  function formSetFieldError(s, path, msg) {
    var e = s.fields[path];
    if (!e) return;
    e.serverErr = msg || '';
    formNotify(s, e);
  }

  function formSetValue(s, path, v) {
    var e = s.fields[path];
    if (!e || !e.set) return;
    e.set(v);
    formChanged(s, e, false);
  }

  function formReset(s) {
    formClearTimers(s);
    s.gen++;
    s.busy = false;
    s.fields = {};
    s.submitting = false; s.submitCount = 0; s.formError = ''; s.schemaErr = {}; s.version++; s.focus = null;
    if (s.onReset) s.onReset();
    formNotify(s, null);
  }

  function formHelpers(s) {
    if (!s.helpers) {
      s.helpers = {
        setFieldError: function (path, msg) { formSetFieldError(s, path, msg); },
        setFormError: function (msg) { s.formError = msg || ''; formNotify(s, null); },
        setValue: function (path, v) { formSetValue(s, path, v); },
        getValues: function () { return formValues(s); },
        reset: function () { formReset(s); }
      };
    }
    return s.helpers;
  }

  function formFinish(s, r, thrown, g) {
    if (s.gen !== g) return;
    s.busy = false;
    s.submitting = false;
    var obj = r && typeof r === 'object' ? r : null;
    var fe = obj && obj.fieldErrors, ge = obj && typeof obj.formError === 'string' ? obj.formError : '';
    if (fe || ge) {
      var known = [], rest = [];
      Object.keys(fe || {}).forEach(function (p) {
        if (s.fields[p]) { s.fields[p].serverErr = fe[p]; known.push(s.fields[p]); } else rest.push(fe[p]);
      });
      s.formError = ge || rest.join(' ');
      s.focus = formByDom(s, known)[0] || null;
    } else if (thrown) s.formError = s.t('form.error.generic', 'Could not send the form. Try again.');
    formNotify(s, null);
  }

  function formSend(s, values, g) {
    return new Promise(function (resolve) { resolve(s.props.onSubmit && s.props.onSubmit(values, formHelpers(s))); })
      .then(function (r) { formFinish(s, r, false, g); }, function (x) { formFinish(s, x, true, g); });
  }

  function formSubmit(s, ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (s.busy) return Promise.resolve();
    s.busy = true;
    var g = s.gen;
    function crash(x) { if (s.gen === g) formCrash(s, x); }
    try {
      formClearTimers(s);
      s.submitCount++; s.formError = ''; s.submitting = true;
      s.extraV = -1;
      var entries = formEntries(s), snap = formValues(s), sync = {};
      entries.forEach(function (e) {
        e.serverErr = '';
        var m = formRuleError(s, e);
        if (m) sync[e.path] = m;
      });
      if (s.extraErr) throw s.extraErr;
      formNotify(s, null);
      var jobs = entries.filter(function (e) { return !sync[e.path] && formHasAsync(e); }).map(function (e) {
        return formRunAsync(s, e).then(function (msg) { return { e: e, msg: msg }; });
      });
      var schema = s.std ? formStdRun(s, snap) : Promise.resolve(null);
      return Promise.all([Promise.all(jobs), schema]).then(function (r) {
        if (s.gen !== g) return;
        var bad = Object.assign({}, sync), rest = [], res = r[1];
        r[0].forEach(function (x) { if (x.msg) bad[x.e.path] = x.msg; });
        s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
        Object.keys(s.schemaErr).forEach(function (p) {
          if (!s.fields[p]) rest.push(s.schemaErr[p]);
          else if (!bad[p]) bad[p] = s.schemaErr[p];
        });
        var list = Object.keys(bad).map(function (p) { return s.fields[p]; }).filter(Boolean);
        if (list.length || rest.length) {
          s.busy = false;
          s.submitting = false;
          if (rest.length) s.formError = rest.join(' ');
          s.focus = formByDom(s, list)[0] || null;
          formNotify(s, null);
          return;
        }
        return formSend(s, res && res.issues === undefined && 'value' in res ? res.value : snap, g);
      }).then(undefined, crash);
    } catch (x) {
      crash(x);
      return Promise.resolve();
    }
  }

  // Fields with a visible error, in document order.
  function formErrorList(s) {
    var out = [];
    formByDom(s, formEntries(s)).forEach(function (e) {
      var v = formView(s, e);
      if (v.error) out.push({ e: e, msg: v.error });
    });
    return out;
  }

  // One hook behind every bound field: registers the entry by name, keeps the value in this component and
  // re-renders only for its own error, checking and submitting state.
  function useFormField(o) {
    var s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx);
    var auto = useId(), id = o.id || auto;
    var path = s && sc ? formJoin(sc.prefix, o.name) : o.name;
    var box = useRef(null);
    if (!box.current) box.current = formEntry();
    var e = box.current;
    var vs = useState(function () {
      var init = s && sc ? formGet(sc.initial, o.name) : undefined;
      if (init === undefined) init = o.defaultValue;
      if (init === undefined && o.empty !== undefined) init = typeof o.empty === 'function' ? o.empty() : o.empty;
      if (init === undefined && s && s.shape) {
        var node = formShapeAt(s.shape, path);
        if (formIsLeaf(node)) init = formTypeEmpty(formLeafType(node));
      }
      return init;
    });
    var controlled = o.value !== undefined;
    var value = controlled ? o.value : vs[0];
    var node = s && s.shape ? formShapeAt(s.shape, path) : undefined;
    e.path = path; e.id = id; e.value = value; e.pick = !!o.pick;
    e.label = typeof o.label === 'string' ? o.label : o.name;
    e.rules = formMergeRules(s ? formLeafRules(s, path, formIsLeaf(node) ? node : null) : {}, o.rules);
    e.set = function (v) { e.value = v; vs[1](v); };

    useEffect(function () {
      if (!s) return;
      s.fields[path] = e;
      if (s.shape && !formIsLeaf(formShapeAt(s.shape, path))) {
        formWarn(s, path, 'the field "' + o.name + '" is not in the schema at "' + path + '". Check the name and the Scope or List around it.');
      }
      formStructure(s);
      formNotify(s, null);
      return function () {
        if (s.fields[path] === e) delete s.fields[path];
        formStructure(s);
        formNotify(s, null);
      };
    }, [s, path]);
    useEffect(function () { return function () { clearTimeout(e.timer); e.token++; }; }, []);

    var view = formUse(s, function () { return s ? formView(s, e) : FORM_NONE; }, e);
    useEffect(function () {
      if (s && s.focus === e && !s.submitting) { s.focus = null; formFocus(s, e); }
      if (s && e.seenBuiltin !== e.builtin) { e.seenBuiltin = e.builtin; formNotify(s, e); }
    });

    return {
      id: id, name: path, value: value, error: view.error || undefined, checking: view.checking, disabled: view.submitting,
      invalid: !!view.error, entry: e,
      setValue: function (v) {
        if (!controlled) e.set(v); else e.value = v;
        if (s) formChanged(s, e, e.pick);
      },
      onBlur: function () { if (s) formBlur(s, e); }
    };
  }

  // Binds a custom widget to the enclosing Form by name; it works alone outside a Form.
  function useField(name, options) {
    var o = options || {};
    var f = useFormField({ name: name, id: o.id, defaultValue: o.defaultValue, rules: o.rules, label: o.label, pick: o.pick });
    return { id: f.id, name: f.name, value: f.value, setValue: f.setValue, onBlur: f.onBlur, error: f.error, checking: f.checking, disabled: f.disabled, invalid: f.invalid };
  }

  function useForm() {
    var s = React.useContext(FormCtx);
    if (!s) throw new Error('useForm must be used inside Form');
    var v = formUse(s, function () { return { submitting: s.submitting, submitCount: s.submitCount, formError: s.formError }; }, '*');
    var api = formHelpers(s);
    return Object.assign({ submit: function () { return formSubmit(s); } }, api, v);
  }

  // react/shared/dates.js
  var SCHED_SLOT_PX = { 15: 18, 30: 28, 60: 44 };

  var SCHED_MIN = 15;

  var NUDGE_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  var SCHED_ICON = { warning: 'schedule', danger: 'cancel' };

  // Dates come in as Date or 'YYYY-MM-DD' / 'YYYY-MM-DDTHH:mm' (local time) and go out as 'YYYY-MM-DDTHH:mm'.
  function schedDate(v) {
    if (!v) return null;
    if (v instanceof Date) return new Date(v.getTime());
    var m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(v);
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
  }

  function schedStr(d) { return toISO(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  function schedDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

  function schedAt(day, min) { return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min); }

  function schedWall(d) { return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()); }

  // Wall-clock minutes, so a day with a DST change still has 24h on the clock.
  function schedDiff(a, b) { return Math.round((schedWall(a) - schedWall(b)) / 60000); }

  function schedMin(d, day) { return Math.round((schedWall(d) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 60000); }

  function schedAdd(d, min) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes() + min); }

  function schedKey(id, col) { return id + '@' + col.key; }

  function schedNorm(events) {
    return (events || []).map(function (ev) {
      var s = schedDate(ev.start), e = schedDate(ev.end) || s;
      return s && { ev: ev, id: String(ev.id), s: s, e: e < s ? s : e, allDay: !!ev.allDay, rid: ev.resourceId };
    }).filter(Boolean);
  }

  function schedCmp(a, b) { return (+b.allDay) - (+a.allDay) || a.s - b.s || a.e - b.e; }

  // The last day an event touches: one that ends at midnight sharp does not reach the next day.
  function schedLast(it) {
    var d = schedDay(it.e);
    return !it.allDay && it.e > it.s && it.e.getTime() === d.getTime() ? addDays(d, -1) : d;
  }

  function schedOn(it, day) { return schedDay(it.s) <= day && day <= schedLast(it); }

  function schedStatus(t, ev, neutral) {
    var tone = ev.tone || 'neutral';
    if (ev.status) return ev.status;
    if (tone === 'warning') return t('schedule.pending', 'Pending');
    if (tone === 'danger') return t('schedule.cancelled', 'Cancelled');
    return neutral ? t('schedule.confirmed', 'Confirmed') : '';
  }

  function schedRange(tf, it) {
    if (it.allDay) return '';
    return it.e > it.s ? tf.format(it.s) + ' - ' + tf.format(it.e) : tf.format(it.s);
  }

  // Splits events that overlap in time into side-by-side columns. Sets col and cols on each segment.
  function schedLayout(segs) {
    var list = segs.slice().sort(function (a, b) { return a.s - b.s || b.e - a.e; });
    var cluster = [], ends = [], clusterEnd = 0;
    function flush() {
      cluster.forEach(function (x) { x.cols = ends.length; });
      cluster = [];
      ends = [];
    }
    list.forEach(function (x) {
      if (cluster.length && x.s >= clusterEnd) flush();
      var c = 0;
      while (c < ends.length && ends[c] > x.s) c++;
      ends[c] = x.e;
      x.col = c;
      cluster.push(x);
      clusterEnd = cluster.length === 1 ? x.e : Math.max(clusterEnd, x.e);
    });
    flush();
  }

  // Timed events of one column as minutes inside the visible range [r0, r1].
  function schedSegs(items, col, r0, r1) {
    var out = [];
    items.forEach(function (it) {
      if (it.allDay || (col.rid !== undefined && it.rid !== col.rid)) return;
      var s = schedMin(it.s, col.date), e = Math.max(schedMin(it.e, col.date), s + SCHED_MIN);
      if (e <= r0 || s >= r1) return;
      out.push({ it: it, s: Math.max(s, r0), e: Math.min(e, r1), bot: e > r1 });
    });
    return out;
  }

  function schedOff(col, p, r0, r1) {
    var out = [];
    function pct(m) { return Math.max(0, Math.min(100, (m - r0) / (r1 - r0) * 100)); }
    if (p.workDays && p.workDays.indexOf(col.date.getDay()) < 0) return [[0, 100]];
    if (p.workStart != null && p.workStart * 60 > r0) out.push([0, pct(p.workStart * 60)]);
    if (p.workEnd != null && p.workEnd * 60 < r1) out.push([pct(p.workEnd * 60), 100]);
    return out;
  }

  function useSchedNow(prop) {
    var cs = useState(function () { return new Date(); }), clock = cs[0], setClock = cs[1], fixed = !!prop;
    useEffect(function () {
      if (fixed) return;
      var id = setInterval(function () { setClock(new Date()); }, 60000);
      return function () { clearInterval(id); };
    }, [fixed]);
    return schedDate(prop) || clock;
  }

  function SchedGrid(p) {
    var t = useT(), locale = useLocale(p.locale), auto = useId();
    var slot = p.slot || 30, canEdit = !p.readOnly;
    var r0 = (p.startHour == null ? 8 : p.startHour) * 60, r1 = Math.min(24, p.endHour == null ? 18 : p.endHour) * 60, range = r1 - r0;
    var slotPx = SCHED_SLOT_PX[slot] || 28, hourPx = slotPx * 60 / slot;
    var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
    var df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
    var cols = p.cols, now = p.now;
    var ds = useState(null), drag = ds[0], setDrag = ds[1];
    var as = useState(null), active = as[0], setActive = as[1];
    var ms = useState(''), msg = ms[0], setMsg = ms[1];
    var rootRef = useRef(null), colEls = useRef([]), els = useRef({}), nav = useRef([]);
    var focusId = useRef(null), dragged = useRef(false), latest = useRef(null), stopDrag = useRef(null);
    useHoldGuard(rootRef);
  useEffect(function () { return function () { if (stopDrag.current) stopDrag.current(); }; }, []);

    React.useLayoutEffect(function () {
      var id = focusId.current;
      if (id == null) return;
      focusId.current = null;
      var k = Object.keys(els.current).find(function (x) { return els.current[x].getAttribute('data-eid') === id; });
      if (k) els.current[k].focus({ preventScroll: true });
    });

    var shown = drag && drag.kind !== 'create' ? p.items.map(function (it) {
      return it.id === drag.id ? Object.assign({}, it, { s: drag.s, e: drag.e, rid: drag.rid }) : it;
    }) : p.items;
    var data = cols.map(function (col) {
      var segs = schedSegs(shown, col, r0, r1);
      schedLayout(segs);
      var all = shown.filter(function (it) { return it.allDay && schedOn(it, col.date) && (col.rid === undefined || it.rid === col.rid); }).sort(schedCmp);
      return { col: col, segs: segs, all: all, off: schedOff(col, p, r0, r1) };
    });
    var hasAll = p.allDayRow || data.some(function (c) { return c.all.length; });

    nav.current = data.map(function (c) {
      var timed = c.segs.slice().sort(function (a, b) { return a.s - b.s || a.e - b.e; });
      return c.all.map(function (it) { return { key: schedKey(it.id, c.col), s: -1 }; })
        .concat(timed.map(function (sg) { return { key: schedKey(sg.it.id, c.col), s: sg.s }; }));
    });
    var activeKey = '';
    if (nav.current.some(function (l) { return l.some(function (x) { return x.key === active; }); })) activeKey = active;
    else nav.current.some(function (l) { if (l.length) { activeKey = l[0].key; return true; } });

    function openEv(ev) { if (p.onOpen) p.onOpen(ev); }
    function rect(ci) { return colEls.current[ci].getBoundingClientRect(); }
    function rawAt(ci, y) { var r = rect(ci); return r0 + clamp((y - r.top) / r.height) * range; }
    function snap(m) { return Math.round(m / slot) * slot; }
    function floorSlot(m) { return Math.min(Math.floor(m / slot) * slot, r1 - slot); }
    function nearest(x) {
      var ci = 0, best = Infinity;
      colEls.current.forEach(function (el, i) {
        var r = el.getBoundingClientRect(), d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
        if (d < best) { best = d; ci = i; }
      });
      return ci;
    }

    // Shared pointer flow: a mouse or pen drags after 5px, touch after a 300ms hold. handlers.end gets (cancelled, started).
    function track(e, el, handlers) {
      var pid = e.pointerId, sx = e.clientX, sy = e.clientY, started = false;
      var hold = dragHold(e, el, false);
      dragged.current = false;
      function stop() {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        window.removeEventListener('keydown', key);
        hold.end();
        document.body.classList.remove('gds-dragging');
        stopDrag.current = null;
      }
      function move(ev) {
        if (ev.pointerId !== pid) return;
        if (!hold.armed) {
          if (hold.slipped(ev)) stop();
          return;
        }
        if (!started) {
          if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
          started = true;
          dragged.current = true;
          // Capture can fail for a pointer that is not really down; the window listeners still work.
          try { rootRef.current.setPointerCapture(pid); } catch (err) { }
          document.body.classList.add('gds-dragging');
        }
        ev.preventDefault();
        handlers.move(ev.clientX, ev.clientY);
      }
      function up(ev) {
        if (ev.pointerId !== pid) return;
        stop();
        handlers.end(ev.type === 'pointercancel', started);
      }
      function key(ev) {
        if (ev.key !== 'Escape') return;
        stop();
        handlers.end(true, started);
      }
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);
      window.addEventListener('keydown', key);
      stopDrag.current = stop;
    }

    function onColDown(e, ci) {
      if (e.button !== 0 || !canEdit || e.target.closest('.gds-sched-ev, .gds-sched-chip')) return;
      var col = cols[ci], a = floorSlot(rawAt(ci, e.clientY));
      track(e, colEls.current[ci], {
        move: function (x, y) {
          var b = floorSlot(rawAt(ci, y));
          latest.current = { kind: 'create', ci: ci, s: Math.min(a, b), e: Math.min(Math.max(a, b) + slot, r1) };
          setDrag(latest.current);
        },
        end: function (cancelled, started) {
          var l = latest.current;
          latest.current = null;
          setDrag(null);
          if (cancelled) return;
          if (!started || !l) { if (p.onSlotClick) p.onSlotClick(schedStr(schedAt(col.date, a)), col.rid); return; }
          if (p.onCreate) p.onCreate(schedStr(schedAt(col.date, l.s)), schedStr(schedAt(col.date, l.e)), col.rid);
        }
      });
    }

    function onEvDown(e, sg, ci, kind) {
      dragged.current = false;
      if (e.button !== 0 || !canEdit) return;
      var it = sg.it, col = cols[ci], el = e.currentTarget.closest('.gds-sched-ev');
      var dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN), startMin = schedMin(it.s, col.date);
      var grab = rawAt(ci, e.clientY) - startMin;
      track(e, el, {
        move: function (x, y) {
          var l;
          if (kind === 'move') {
            var k = nearest(x), m = Math.max(r0, Math.min(r1 - slot, snap(rawAt(k, y) - grab))), s = schedAt(cols[k].date, m);
            l = { kind: 'move', id: it.id, s: s, e: schedAdd(s, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
          } else {
            var em = Math.max(startMin + slot, Math.min(r1, snap(rawAt(ci, y))));
            l = { kind: 'resize', id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
          }
          latest.current = l;
          setDrag(l);
        },
        end: function (cancelled, started) {
          var l = latest.current;
          latest.current = null;
          setDrag(null);
          if (cancelled || !started || !l) return;
          commit(it, l);
        }
      });
    }

    function commit(it, l) {
      if (l.s.getTime() === it.s.getTime() && l.e.getTime() === it.e.getTime() && l.rid === it.rid) return;
      focusId.current = it.id;
      if (p.onChange) p.onChange(it.ev, { start: schedStr(l.s), end: schedStr(l.e), resourceId: l.rid });
      setMsg(gridFmt(t('schedule.changed', '{title} changed to {when}'), {
        title: it.ev.title, when: df.format(l.s) + ', ' + tf.format(l.s) + ' - ' + tf.format(l.e)
      }));
    }

    // Alt+arrows move the event by a slot or to the next column; Shift+Alt+up/down changes its end.
    function nudge(e, sg, ci) {
      var it = sg.it, col = cols[ci], startMin = schedMin(it.s, col.date), dur = Math.max(schedDiff(it.e, it.s), SCHED_MIN);
      var up = e.key === 'ArrowUp', down = e.key === 'ArrowDown', l = null;
      if (e.shiftKey) {
        if (!up && !down) return;
        var em = Math.max(startMin + slot, Math.min(r1, (down ? Math.floor(schedMin(it.e, col.date) / slot) + 1 : Math.ceil(schedMin(it.e, col.date) / slot) - 1) * slot));
        l = { id: it.id, s: it.s, e: schedAt(col.date, em), rid: it.rid };
      } else if (up || down) {
        var sm = Math.max(r0, Math.min(r1 - slot, (down ? Math.floor(startMin / slot) + 1 : Math.ceil(startMin / slot) - 1) * slot)), s = schedAt(col.date, sm);
        l = { id: it.id, s: s, e: schedAdd(s, dur), rid: it.rid };
      } else {
        var k = ci + (e.key === 'ArrowRight' ? 1 : -1);
        if (k < 0 || k >= cols.length) return;
        var s2 = schedAt(cols[k].date, startMin);
        l = { id: it.id, s: s2, e: schedAdd(s2, dur), rid: cols[k].rid !== undefined ? cols[k].rid : it.rid };
      }
      commit(it, l);
    }

    function onEvKey(e, key, ev, sg, ci) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEv(ev); return; }
      if (e.altKey && !e.ctrlKey && !e.metaKey && sg && NUDGE_KEYS.indexOf(e.key) >= 0) {
        e.preventDefault();
        if (canEdit) nudge(e, sg, ci);
        return;
      }
      var dir = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowRight: [1, 0], ArrowLeft: [-1, 0] }[e.key];
      if (!dir) return;
      var ci = -1, i = -1;
      nav.current.forEach(function (l, c) { l.forEach(function (x, j) { if (x.key === key) { ci = c; i = j; } }); });
      if (ci < 0) return;
      var target = null;
      if (dir[1]) target = nav.current[ci][i + dir[1]];
      else {
        var c = ci + dir[0], from = nav.current[ci][i].s;
        while (c >= 0 && c < nav.current.length && !nav.current[c].length) c += dir[0];
        if (c >= 0 && c < nav.current.length) {
          target = nav.current[c].reduce(function (b, x) { return !b || Math.abs(x.s - from) < Math.abs(b.s - from) ? x : b; }, null);
        }
      }
      if (!target) return;
      e.preventDefault();
      els.current[target.key].focus();
    }

    function ref(key) {
      return function (el) { if (el) els.current[key] = el; else delete els.current[key]; };
    }

    function renderSeg(sg, ci) {
      var it = sg.it, ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]);
      var mins = sg.e - sg.s, status = schedStatus(t, ev), time = schedRange(tf, it);
      var isDrag = drag && drag.kind !== 'create' && drag.id === it.id;
      return h('div', {
        key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
        'aria-label': [ev.title, time, status].filter(Boolean).join(', '),
        className: cx('gds-sched-ev', 'gds-sched-ev--' + tone, mins <= 30 && 'is-short', mins >= 60 && 'is-tall', sg.col > 0 && 'is-sub', isDrag && 'is-dragging', canEdit && 'gds-sched-grab'),
        style: { top: (sg.s - r0) / range * 100 + '%', height: mins / range * 100 + '%', left: sg.col / sg.cols * 100 + '%', width: 100 / sg.cols + '%' },
        onFocus: function () { setActive(key); },
        onPointerDown: function (e) { onEvDown(e, sg, ci, 'move'); },
        onClick: function () { if (dragged.current) dragged.current = false; else openEv(ev); },
        onKeyDown: function (e) { onEvKey(e, key, ev, sg, ci); }
      },
        p.renderEvent ? p.renderEvent(ev) : h(React.Fragment, null,
          h('span', { className: 'gds-sched-ev-main' },
            SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }),
            h('span', { className: 'gds-sched-ev-title' }, ev.title)),
          h('span', { className: 'gds-sched-ev-time' }, time),
          ev.location && h('span', { className: 'gds-sched-ev-loc' }, ev.location)),
        status && h('span', { className: 'gds-sr' }, ', ' + status),
        canEdit && !sg.bot && h('span', {
          className: 'gds-sched-resize', 'aria-hidden': true,
          onPointerDown: function (e) { e.stopPropagation(); onEvDown(e, sg, ci, 'resize'); }
        }));
    }

    function renderAll(it, ci) {
      var ev = it.ev, tone = ev.tone || 'neutral', key = schedKey(it.id, cols[ci]), status = schedStatus(t, ev);
      return h('div', {
        key: key, ref: ref(key), role: 'button', tabIndex: key === activeKey ? 0 : -1, 'data-eid': it.id,
        'aria-label': [ev.title, t('schedule.allDay', 'All day'), status].filter(Boolean).join(', '),
        className: cx('gds-sched-chip', 'gds-sched-chip--' + tone),
        onFocus: function () { setActive(key); },
        onClick: function () { openEv(ev); },
        onKeyDown: function (e) { onEvKey(e, key, ev); }
      }, SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }), h('span', { className: 'gds-sched-chip-title' }, ev.title));
    }

    var hours = [], rules = [], hourRules = [];
    for (var hr = Math.ceil(r0 / 60); hr * 60 < r1; hr++) hours.push(hr);
    for (var rm = r0; rm < r1; rm += slot) {
      var isHour = (rm - r0) % 60 === 0, ln = h('div', { key: rm, className: cx('gds-sched-ln', isHour && 'is-hour'), style: { top: (rm - r0) / range * 100 + '%' } });
      rules.push(ln);
      if (isHour) hourRules.push(ln);
    }
    var colRules = h('div', { className: 'gds-sched-lines', 'aria-hidden': true }, rules), gutterRules = h('div', { className: 'gds-sched-lines' }, hourRules);

    return h(React.Fragment, null, h('div', {
      ref: rootRef, role: 'grid', 'aria-label': p.label, 'aria-describedby': auto + 'h', 'aria-readonly': p.readOnly || undefined,
      className: cx('gds-sched', p.className),
      style: { '--sched-n': cols.length, '--sched-hours': range / 60, '--sched-hour': hourPx + 'px', '--sched-slot': slotPx + 'px', maxHeight: p.height }
    },
      h('p', { id: auto + 'h', className: 'gds-sr', 'aria-hidden': true }, t('schedule.help', 'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.')),
      h('div', { className: 'gds-sched-inner', role: 'presentation' },
        h('div', { role: 'row', className: 'gds-sched-row gds-sched-head' },
          h('div', { className: 'gds-sched-gutter', 'aria-hidden': true }),
          cols.map(function (col) {
            return h('div', { key: col.key, role: 'columnheader', 'aria-current': col.today ? 'date' : undefined, className: cx('gds-sched-colhead', col.today && 'is-today') }, col.head);
          })),
        hasAll && h('div', { role: 'row', className: 'gds-sched-row gds-sched-allday' },
          h('div', { role: 'rowheader', className: 'gds-sched-gutter gds-sched-alldaylabel' }, t('schedule.allDay', 'All day')),
          data.map(function (c, ci) {
            return h('div', { key: c.col.key, role: 'gridcell', 'aria-label': c.col.aria, className: 'gds-sched-adcell' }, c.all.map(function (it) { return renderAll(it, ci); }));
          })),
        h('div', { role: 'row', className: 'gds-sched-row gds-sched-body' },
          h('div', { className: 'gds-sched-gutter gds-sched-hours', 'aria-hidden': true },
            gutterRules,
            hours.map(function (hrs) {
              return h('span', { key: hrs, className: 'gds-sched-hr', style: { top: (hrs * 60 - r0) / range * 100 + '%' } }, tf.format(new Date(2000, 0, 1, hrs)));
            })),
          data.map(function (c, ci) {
            var nm = now && sameDay(now, c.col.date) ? schedMin(now, c.col.date) : -1;
            return h('div', {
              key: c.col.key, role: 'gridcell', 'aria-label': c.col.aria, 'data-col': ci,
              ref: function (el) { if (el) colEls.current[ci] = el; },
              className: cx('gds-sched-col', canEdit && 'gds-sched-grab'),
              onPointerDown: function (e) { onColDown(e, ci); }
            },
              colRules,
              c.off.map(function (o, i) { return h('div', { key: 'o' + i, className: 'gds-sched-off', style: { top: o[0] + '%', height: o[1] - o[0] + '%' } }); }),
              c.segs.map(function (sg) { return renderSeg(sg, ci); }),
              nm >= r0 && nm <= r1 && h('div', { className: 'gds-sched-now', style: { top: (nm - r0) / range * 100 + '%' } }),
              drag && drag.kind === 'create' && drag.ci === ci && h('div', {
                className: 'gds-sched-ghost', 'aria-hidden': true,
                style: { top: (drag.s - r0) / range * 100 + '%', height: (drag.e - drag.s) / range * 100 + '%' }
              }, tf.format(schedAt(c.col.date, drag.s)) + ' - ' + tf.format(schedAt(c.col.date, drag.e))));
          })))),
      h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg));
  }

  // react/shared/feedback.js
  var ALERT_ICON = { neutral: 'info', info: 'info', success: 'success', warning: 'warning', danger: 'danger' };

  function notifyPlural(t, key, n, one, other) {
    return gridFmt(n === 1 ? t(key + '.one', one) : t(key, other), { n: n });
  }

  // react/shared/charts.js
  var CHARTS_SERIES = [
    { c: 'var(--gds-ink)', d: null },
    { c: 'var(--gds-ink-muted)', d: '5 3' },
    { c: 'var(--gds-ink-subtle)', d: '1.5 3' }
  ];

  var CHARTS_TONE = { danger: 'var(--gds-danger)', warning: 'var(--gds-warning)', success: 'var(--gds-success)' };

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

  function chartsSwatch(i, kind) {
    var s = chartsStyle(i);
    return kind === 'bar'
      ? h('svg', { width: 8, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('rect', { width: 8, height: 8, fill: s.c }))
      : h('svg', { width: 16, height: 8, 'aria-hidden': true, className: 'gds-chart-sw' }, h('line', { x1: 0, x2: 16, y1: 4, y2: 4, stroke: s.c, strokeWidth: 2, strokeDasharray: s.d || undefined }));
  }

  function chartsLegend(series, kind) {
    return h('ul', { className: 'gds-chart-legend' }, series.map(function (s, i) {
      return h('li', { key: i }, chartsSwatch(i, kind), s.name);
    }));
  }

  function chartsTip(title, rows, x, y, w, kind) {
    var flip = x > w / 2;
    return h('div', { className: 'gds-chart-tip', 'aria-hidden': true, style: { left: flip ? x - 10 : x + 10, top: Math.max(0, y), transform: flip ? 'translateX(-100%)' : undefined } },
      h('div', { className: 'gds-chart-tip-t' }, title),
      rows.map(function (r, i) {
        return h('div', { className: 'gds-chart-tip-r', key: i }, chartsSwatch(r.i, kind), h('span', { className: 'gds-chart-tip-n' }, r.name), h('span', { className: 'gds-chart-tip-v' }, r.value));
      }));
  }

  function chartsTable(label, head, rows) {
    return h('table', { className: 'gds-sr' },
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
        return h('g', { key: 't' + i, className: 'gds-chart-thr' },
          h('line', { x1: p, x2: p, y1: y0, y2: y1, stroke: col, strokeDasharray: '4 3' }),
          h('text', { x: end ? p - 4 : p + 4, y: y0 - 6, textAnchor: end ? 'end' : 'start', fill: col }, txt));
      }
      var below = p < y0 + 14;
      return h('g', { key: 't' + i, className: 'gds-chart-thr' },
        h('line', { x1: x0, x2: x1, y1: p, y2: p, stroke: col, strokeDasharray: '4 3' }),
        h('text', { x: x1 - 4, y: below ? p + 13 : p - 5, textAnchor: 'end', fill: col }, txt));
    });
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

  // react/shared/audio.js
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

  function audioPan(v, t) { return v === 0 ? t('audio.center') : t(v < 0 ? 'audio.left' : 'audio.right') + Math.abs(v); }

  function audioTime(t, ms, total) {
    t = Math.max(0, t || 0);
    var m = Math.floor(t / 60), sec = t - m * 60, hr = 0, s;
    if ((total != null ? total : t) >= 3600) { hr = Math.floor(m / 60); m -= hr * 60; }
    s = (hr ? hr + ':' + pad(m) : pad(m)) + ':' + (ms ? pad(Math.floor(sec)) + '.' + String(Math.floor((sec % 1) * 1000 + 1e-6)).padStart(3, '0') : pad(Math.floor(sec + 1e-6)));
    return s;
  }

  // react/shared/brazil.js
  var BR_TOKENS = { '0': /[0-9]/, 'A': /[A-Za-z]/, '*': /[0-9A-Za-z]/ };

  var MasksCtx = React.createContext(null);

  function brToken(tokens, c) {
    if (tokens && Object.prototype.hasOwnProperty.call(tokens, c)) return tokens[c];
    return BR_TOKENS[c];
  }

  function brIsSlot(c, tokens) { return !!brToken(tokens, c); }

  function brAccepts(slot, ch, tokens) { return brToken(tokens, slot).test(ch); }

  function brResolve(mask, s) { return typeof mask === 'function' ? mask(s) : mask; }

  function brSlots(m, tokens) { return m.split('').filter(function (c) { return brIsSlot(c, tokens); }); }

  // Greedy: each typed character fills the next slot if it fits, otherwise it is dropped (separators, typos).
  function brCleanWith(m, text, upper, tokens) {
    var slots = brSlots(m, tokens), raw = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (raw.length < slots.length && brAccepts(slots[raw.length], ch, tokens)) raw += upper ? ch.toUpperCase() : ch;
    }
    return raw;
  }

  function brClean(mask, text, upper, tokens) {
    var m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ''));
    var raw = brCleanWith(m, text, upper, tokens);
    var m2 = brResolve(mask, raw);
    return m2 === m ? raw : brCleanWith(m2, text, upper, tokens);
  }

  // A separator is written only when a character follows it, so "123" stays "123" and not "123.".
  function brFormat(mask, text, upper, tokens) {
    var raw = brClean(mask, text, upper, tokens), m = brResolve(mask, raw), out = '', k = 0;
    for (var i = 0; i < m.length && k < raw.length; i++) {
      var c = m.charAt(i);
      if (brIsSlot(c, tokens)) out += raw.charAt(k++); else out += c;
    }
    return out;
  }

  function brDigits(s) { return String(s == null ? '' : s).replace(/\D/g, ''); }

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

  // react/shared/pwa.js
  var pwaDeferred = null, pwaListening = false, pwaSubs = [];

  function pwaWin() { return typeof window !== 'undefined' ? window : null; }

  function pwaEmit() { pwaSubs.slice().forEach(function (f) { f(); }); }

  function pwaB64(key) {
    var pad = '='.repeat((4 - key.length % 4) % 4);
    var raw = atob((key + pad).replace(/-/g, '+').replace(/_/g, '/'));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }

  function pwaWhenReady(url) {
    var sw = navigator.serviceWorker;
    return sw.getRegistration().then(function (r) { return r || pwa.registerServiceWorker(url); }).then(function () { return sw.ready; });
  }

  var pwa = {
    // Call once at app start: the browser fires beforeinstallprompt early and only once.
    init: function () {
      var w = pwaWin();
      if (!w || pwaListening) return;
      pwaListening = true;
      w.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        pwaDeferred = e;
        pwaEmit();
      });
      w.addEventListener('appinstalled', function () { pwaDeferred = null; pwaEmit(); });
    },
    isStandalone: function () {
      var w = pwaWin();
      if (!w) return false;
      var mq = function (q) { return !!(w.matchMedia && w.matchMedia(q).matches); };
      return mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || w.navigator.standalone === true;
    },
    platform: function () {
      var w = pwaWin();
      if (!w) return 'desktop';
      var n = w.navigator, ua = n.userAgent || '';
      if (/iPhone|iPad|iPod/.test(ua) || (n.platform === 'MacIntel' && n.maxTouchPoints > 1)) return 'ios';
      if (/Android/i.test(ua)) return 'android';
      return 'desktop';
    },
    canPromptInstall: function () { return !!pwaDeferred; },
    // Resolves 'accepted', 'dismissed' or 'unavailable'. The event works once, so it is dropped after use.
    promptInstall: function () {
      var e = pwaDeferred;
      if (!e) return Promise.resolve('unavailable');
      pwaDeferred = null;
      pwaEmit();
      return Promise.resolve(e.prompt()).then(function () { return e.userChoice; }).then(function (c) { return (c && c.outcome) || 'dismissed'; });
    },
    notificationsSupported: function () {
      var w = pwaWin();
      return !!w && 'Notification' in w;
    },
    notificationPermission: function () {
      var w = pwaWin();
      return w && 'Notification' in w ? w.Notification.permission : 'unsupported';
    },
    // Call it straight from a click handler: browsers ignore the request without a user gesture.
    requestNotifications: function () {
      var w = pwaWin();
      if (!w || !('Notification' in w)) return Promise.resolve('unsupported');
      return new Promise(function (resolve) {
        var r = w.Notification.requestPermission(resolve);
        if (r && typeof r.then === 'function') r.then(resolve);
      });
    },
    registerServiceWorker: function (url, options) {
      var w = pwaWin();
      if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
      return w.navigator.serviceWorker.register(url || '/sw.js', options);
    },
    subscribePush: function (opts) {
      var w = pwaWin();
      if (!w || !w.navigator.serviceWorker || !('PushManager' in w)) return Promise.reject(new Error('Push is not supported in this browser'));
      if (!opts || !opts.vapidPublicKey) return Promise.reject(new Error('vapidPublicKey is required'));
      return pwaWhenReady(opts.serviceWorkerUrl).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          return sub || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: pwaB64(opts.vapidPublicKey) });
        });
      }).then(function (sub) { return sub.toJSON(); });
    },
    // Resolves the removed subscription (so the app can delete it on the server) or null.
    unsubscribePush: function () {
      var w = pwaWin();
      if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
      return w.navigator.serviceWorker.getRegistration().then(function (reg) {
        return reg ? reg.pushManager.getSubscription() : null;
      }).then(function (sub) {
        if (!sub) return null;
        var json = sub.toJSON();
        return sub.unsubscribe().then(function () { return json; });
      });
    },
    showNotification: function (title, options) {
      var w = pwaWin();
      if (!w || !('Notification' in w) || w.Notification.permission !== 'granted') return Promise.resolve(false);
      var sw = w.navigator.serviceWorker;
      var viaWorker = sw ? sw.getRegistration() : Promise.resolve(null);
      return viaWorker.then(function (reg) {
        if (reg) return reg.showNotification(title, options).then(function () { return true; });
        new w.Notification(title, options);
        return true;
      });
    }
  };

  function pwaRecall(key, days) {
    try {
      var at = +localStorage.getItem(key);
      return !!at && Date.now() - at < days * 864e5;
    } catch (e) { return false; }
  }

  function pwaRemember(key) {
    try { localStorage.setItem(key, String(Date.now())); } catch (e) { /* storage blocked: shown again next visit */ }
  }

  function PwaCard(p) {
    return h('div', { role: 'region', 'aria-label': p.title, className: cx('gds-pwa', p.sheet && 'is-sheet', p.className) },
      h(Icon, { name: p.icon, className: 'gds-pwa-icon' }),
      h('div', { className: 'gds-pwa-text' },
        h('strong', { className: 'gds-pwa-title' }, p.title),
        h('div', { className: 'gds-pwa-body' }, p.children),
        p.action && h('div', { className: 'gds-pwa-action' }, p.action)),
      p.onDismiss && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': p.dismissLabel, onClick: p.onDismiss }));
  }

  // react/shared/pickers.js
  // State of a picker with a popover. onShow and onShut run when it opens and closes (to set up and reset what the popover keeps).
  function pickerState(p, ref, onShow, onShut) {
    var frozen = !!(p.locked || p.disabled);
    var os = useState(!!p.defaultOpen && !frozen), raw = os[0], setOpen = os[1];
    var wrap = useRef(null), btn = useRef(null), user = useRef(false), setRef = inputRef(ref, btn);
    var open = raw && !frozen;
    function shut() { setOpen(false); if (onShut) onShut(); }
    useDismiss(wrap, open, shut);
    useEffect(function () { if (frozen && raw) shut(); }, [frozen]);
    var st = {
      open: open, frozen: frozen, wrap: wrap, btn: btn, setRef: setRef, user: user, shut: shut,
      show: function () { if (frozen) return; user.current = true; if (onShow) onShow(); setOpen(true); },
      close: function () { shut(); if (btn.current) btn.current.focus(); }
    };
    st.toggle = function () { if (open) shut(); else st.show(); };
    return st;
  }

  // Native attributes of a button that stands in for an input (the trigger of a picker, the browse button of a file field).
  function pickerAttrs(p, id) {
    return Object.assign(inputAttrs(p, id, {}), {
      required: undefined, 'aria-required': p.required || undefined, name: undefined, placeholder: undefined, autoComplete: undefined, readOnly: undefined, maxLength: undefined, minLength: undefined
    });
  }

  // The button that opens the popover. clear, when given, runs on Delete and Backspace.
  function pickerTrigger(p, id, st, body, icon, clear) {
    return h('button', Object.assign(pickerAttrs(p, id), {
      ref: st.setRef, type: 'button', className: 'gds-input gds-trigger',
      role: 'combobox', 'aria-haspopup': 'dialog', 'aria-expanded': st.open, 'aria-controls': st.open ? id + '-pop' : undefined,
      onClick: inputChain(p, 'onClick', st.toggle),
      onKeyDown: function (e) {
        inputCall(p, 'onKeyDown', e);
        if (e.defaultPrevented || st.frozen) return;
        if (e.key === 'ArrowDown' && !st.open) { e.preventDefault(); st.show(); }
        else if (clear && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); clear(); }
      }
    }), body, h(Icon, { name: icon }));
  }

  // Trigger and popover in one box, with prefix, suffix, a clear button and the hidden inputs around it.
  // The affix is always there so the trigger is not remounted when the clear button comes and goes.
  function pickerShell(p, id, st, trigger, pop, trail, hidden) {
    var box = h('div', {
      className: 'gds-pop-wrap', ref: st.wrap,
      onKeyDown: function (e) { if (e.key === 'Escape' && st.open) { e.preventDefault(); e.stopPropagation(); st.close(); } }
    }, trigger, pop);
    var affix = h('div', { className: 'gds-affix' }, p.prefix ? inputAddon(p.prefix) : null, box, p.suffix ? inputAddon(p.suffix) : null, trail);
    return inputWrap(p, id, h(React.Fragment, null, affix, hidden));
  }

  // Accessible name of a popover: aria-label, else the field label by id (a ReactNode label cannot go in aria-label), else the fallback text.
  function pickerName(p, id, fallback) {
    if (p['aria-label']) return { 'aria-label': p['aria-label'] };
    return p.label ? { 'aria-labelledby': id + '-label' } : { 'aria-label': fallback };
  }

  function pickerClear(label, on) {
    return h(IconButton, { icon: 'close', 'aria-label': label, onClick: on });
  }

  // react/components/Accordion/Accordion.js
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

  // react/components/ActionSheet/ActionSheet.js
  function ActionSheet(p) {
    var t = useT();
    var actions = p.actions || [];
    var first = actions.findIndex(function (a) { return !a.disabled; });
    return h(BottomSheet, {
      open: p.open, defaultOpen: p.defaultOpen, onOpenChange: p.onOpenChange, trigger: p.trigger, contained: p.contained,
      title: p.title, label: p.label, snapPoints: ['auto'], hideClose: true, className: cx('gds-mob-actions', p.className)
    }, function (close) {
      return [
        p.description && h('p', { key: 'd', className: 'gds-mob-actions-desc' }, p.description),
        h('ul', { key: 'a', className: 'gds-mob-actions-list' }, actions.map(function (a, i) {
          return h('li', { key: i }, h('button', {
            type: 'button', disabled: a.disabled, 'data-autofocus': i === first ? true : undefined,
            className: cx('gds-mob-action', a.tone === 'danger' && 'is-danger'),
            onClick: function () { close(); if (a.onSelect) a.onSelect(); else if (p.onSelect) p.onSelect(a); }
          }, a.icon && h(Icon, { name: a.icon, size: 20 }), a.label));
        })),
        h('button', { key: 'c', type: 'button', className: 'gds-mob-action gds-mob-cancel', onClick: close }, p.cancelLabel || t('mobile.action.cancel', 'Cancel'))
      ];
    });
  }

  // react/components/Agenda/Agenda.js
  function Agenda(p) {
    var t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
    var step = p.pageSize || 8;
    var ls = useState(step), limit = ls[0], setLimit = ls[1];
    var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
    var df = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' });
    var from = schedDate(p.date) && schedDay(schedDate(p.date)), to = from && p.days ? addDays(from, p.days) : null;
    var names = {};
    (p.resources || []).forEach(function (r) { names[r.id] = r.name; });
    var items = schedNorm(p.events).filter(function (it) {
      var d = schedDay(it.s);
      return !from || (d >= from && (!to || d < to));
    }).sort(function (a, b) { return schedDay(a.s) - schedDay(b.s) || schedCmp(a, b); });
    var shown = items.slice(0, limit), groups = [];
    shown.forEach(function (it) {
      var day = schedDay(it.s), g = groups[groups.length - 1];
      if (!g || g.day.getTime() !== day.getTime()) groups.push(g = { day: day, items: [] });
      g.items.push(it);
    });
    var Row = p.onOpen ? 'button' : 'div';

    return h('section', { 'aria-label': p.label || t('schedule.agendaLabel', 'Agenda'), className: cx('gds-agenda', p.className) },
      groups.map(function (g) {
        return h('div', { key: toISO(g.day), className: 'gds-agenda-day' },
          h('h3', { className: 'gds-agenda-head', 'aria-current': sameDay(g.day, now) ? 'date' : undefined }, df.format(g.day)),
          h('ul', { className: 'gds-agenda-list' }, g.items.map(function (it) {
            var ev = it.ev, tone = ev.tone || 'neutral';
            var sub = [ev.location, names[it.rid]].filter(Boolean).join(', ');
            return h('li', { key: it.id },
              h(Row, Object.assign({ className: 'gds-agenda-row' }, p.onOpen ? { type: 'button', onClick: function () { p.onOpen(ev); } } : {}),
                h('span', { className: 'gds-agenda-time' }, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it)),
                h('span', { className: 'gds-agenda-main' },
                  h('span', { className: cx('gds-agenda-title', tone === 'danger' && 'is-cancelled') }, ev.title),
                  sub && h('span', { className: 'gds-agenda-sub' }, sub)),
                h(Badge, { tone: tone }, schedStatus(t, ev, true))));
          })));
      }),
      !items.length && h('div', { className: 'gds-agenda-empty' }, t('schedule.empty', 'No events')),
      items.length > shown.length && h('div', { className: 'gds-agenda-foot' },
        h(Button, { onClick: function () { setLimit(limit + step); if (p.onLoadMore) p.onLoadMore(); } }, t('schedule.loadMore', 'Load more'))));
  }

  // react/components/Alert/Alert.js
  function Alert(p) {
    var tone = p.tone || 'neutral';
    return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-alert', 'gds-alert--' + tone, p.className) },
      h(Icon, { name: ALERT_ICON[tone] }),
      h('div', { className: 'gds-alert-body' },
        p.title && h('strong', { className: 'gds-alert-title' }, p.title),
        p.children && h('div', { className: 'gds-alert-text' }, p.children)),
      p.action && h('div', { className: 'gds-alert-action' }, p.action));
  }

  // react/components/AlertDialog/AlertDialog.js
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
    }, p.children, err && h(Alert, { tone: 'danger', className: 'gds-ad-error' }, err));
  }

  // react/components/AppBar/AppBar.js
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
      h('header', { ref: bar, className: cx('gds-mob-appbar', isLarge && 'has-large', collapsed && 'is-collapsed', p.className) },
        h('div', { className: 'gds-mob-appbar-row' },
          p.onBack && h(IconButton, { icon: 'arrow_back', variant: 'ghost', className: 'gds-mob-act gds-mob-back', 'aria-label': p.backLabel || t('mobile.back', 'Back'), onClick: p.onBack }),
          isLarge
            ? h('span', { className: 'gds-mob-appbar-title', 'aria-hidden': true }, p.title)
            : h('h1', { className: 'gds-mob-appbar-title' }, p.title),
          h('div', { className: 'gds-mob-appbar-actions' }, actions.map(function (a, i) {
            return h(IconButton, { key: i, icon: a.icon, variant: 'ghost', className: 'gds-mob-act', 'aria-label': a.label, onClick: a.onClick });
          })))),
      isLarge && h('div', { ref: large, className: 'gds-mob-large' }, h('h1', { className: 'gds-mob-large-title' }, p.title)));
  }

  // react/components/AppShell/AppShell.js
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

  // react/components/Avatar/Avatar.js
  function Avatar(p) {
    var t = useT();
    var fs = useState(false), failed = fs[0], setFailed = fs[1];
    var initials = (p.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toUpperCase();
    return h('span', { className: cx('gds-avatar', 'gds-avatar--' + (p.size || 'md'), p.className), role: 'img', 'aria-label': p.name || t('avatar.label') },
      p.src && !failed ? h('img', { src: p.src, alt: '', onError: function () { setFailed(true); } }) : (initials || h(Icon, { name: 'user' })));
  }

  // react/components/Badge/Badge.js
  function Badge(p) {
    return h('span', { className: cx('gds-badge', 'gds-badge--' + (p.tone || 'neutral'), p.className) },
      p.dot && h('span', { className: 'gds-badge-dot', 'aria-hidden': true }),
      p.children);
  }

  // react/components/Banner/Banner.js
  var BANNER_ICON = { neutral: 'info', info: 'info', warning: 'warning', danger: 'danger' };

  function Banner(p) {
    var t = useT();
    var hs = useState(false), hidden = hs[0], setHidden = hs[1];
    var tone = p.tone || 'neutral';
    if (hidden) return null;
    return h('div', { role: tone === 'danger' || tone === 'warning' ? 'alert' : 'status', className: cx('gds-banner', 'gds-banner--' + tone, p.sticky && 'is-sticky', p.className) },
      h(Icon, { name: p.icon || BANNER_ICON[tone] }),
      h('div', { className: 'gds-banner-text' }, p.title && h('strong', { className: 'gds-banner-title' }, p.title), p.children),
      p.action && h('div', { className: 'gds-banner-action' }, p.action),
      p.dismissible && h(IconButton, {
        icon: 'close', variant: 'ghost', size: 'sm', 'aria-label': t('extras.banner.dismiss', 'Dismiss'),
        onClick: function () { setHidden(true); if (p.onDismiss) p.onDismiss(); }
      }));
  }

  // react/components/BarChart/BarChart.js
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
          ? h('g', { key: 'g' + t }, h('line', { x1: q, x2: q, y1: y0, y2: y1, className: 'gds-chart-grid' }), h('text', { x: q, y: y1 + 16, textAnchor: 'middle', className: 'gds-chart-tick' }, afmt(t)))
          : h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'gds-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'gds-chart-tick' }, afmt(t)));
      });
      var labels = cats.map(function (c, ci) {
        if (ci % step) return null;
        var m = (horiz ? y0 : x0) + band * (ci + 0.5);
        var txt = String(c);
        if (horiz && txt.length * 6.6 > ml - 16) txt = txt.slice(0, Math.floor((ml - 16) / 6.6) - 1) + '…';
        return horiz
          ? h('text', { key: 'c' + ci, x: x0 - 8, y: m + 4, textAnchor: 'end', className: 'gds-chart-cat' }, txt)
          : h('text', { key: 'c' + ci, x: m, y: y1 + 16, textAnchor: 'middle', className: 'gds-chart-cat' }, txt);
      });
      var hl = act !== null && (horiz
        ? h('rect', { x: x0, y: y0 + band * act, width: x1 - x0, height: band, className: 'gds-chart-hl' })
        : h('rect', { x: x0 + band * act, y: y0, width: band, height: y1 - y0, className: 'gds-chart-hl' }));
      var z = sc(0);
      var svg = h('svg', { className: 'gds-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
        hl, grid,
        horiz ? h('line', { x1: z, x2: z, y1: y0, y2: y1, className: 'gds-chart-axis' }) : h('line', { x1: x0, x2: x1, y1: z, y2: z, className: 'gds-chart-axis' }),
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
        h('div', { className: 'gds-chart-hit', role: 'group', 'aria-label': t('charts.barValues', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
          cats.map(function (c, ci) {
            return h('div', {
              key: 'b' + ci, className: 'gds-chart-band',
              style: horiz ? { left: x0, top: y0 + band * ci, width: x1 - x0, height: band } : { left: x0 + band * ci, top: y0, width: band, height: y1 - y0 },
              onPointerMove: function () { setClosed(false); setHov(ci); },
              onPointerDown: function () { setClosed(false); setHov(ci); }
            });
          }),
          rects.map(function (r, i) {
            return h('div', {
              key: 'f' + i, ref: function (el) { refs.current[i] = el; },
              className: 'gds-chart-focus', role: 'img', tabIndex: i === focI ? 0 : -1,
              'aria-label': cats[r.c] + (ns > 1 ? ', ' + series[r.s].name : '') + ': ' + fmt(series[r.s].data[r.c]),
              style: { left: r.x - 2, top: r.y - 2, width: Math.max(r.w, 1) + 4, height: Math.max(r.h, 1) + 4 },
              onFocus: function () { setClosed(false); setFoc({ c: r.c, s: r.s }); },
              onBlur: function () { setFoc(null); },
              onKeyDown: function (e) { onKey(e, i); }
            });
          })),
        tip);
    }

    return h('div', { className: cx('gds-chart', p.className) },
      ns > 1 && chartsLegend(series, 'bar'),
      h('div', { ref: ref, className: 'gds-chart-plot', style: { height: height } }, body),
      chartsTable(title, [t('charts.category')].concat(series.map(function (s) { return s.name; })),
        cats.map(function (c, ci) { return [String(c)].concat(series.map(function (s) { return fmt(s.data[ci]); })); })));
  }

  // react/components/BottomSheet/BottomSheet.js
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
        ref: overlay, className: cx('gds-mob-scrim', p.contained && 'is-contained'),
        onPointerDown: function (e) { if (e.target === e.currentTarget) close(); }
      },
        h('div', {
          ref: panel, role: 'dialog', 'aria-modal': true, 'aria-labelledby': p.title ? auto + 't' : undefined, 'aria-label': p.title ? undefined : p.label,
          tabIndex: -1, className: cx('gds-mob-sheet', dragH != null && 'is-drag', p.className), style: { height: height }, onKeyDown: onKey
        },
          h('div', { className: 'gds-mob-sheet-head', onPointerDown: onDown, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onCancel },
            resizable
              ? h('button', {
                type: 'button', className: 'gds-mob-grab', 'data-handle': true, 'aria-label': t('mobile.sheet.resize', 'Resize sheet'),
                onClick: onHandleClick, onKeyDown: onHandleKey
              }, h('span', { className: 'gds-mob-grab-bar' }))
              : h('div', { className: 'gds-mob-grab', 'data-handle': true, 'aria-hidden': true }, h('span', { className: 'gds-mob-grab-bar' })),
            (p.title || p.hideClose !== true) && h('div', { className: 'gds-mob-sheet-bar' },
              p.title ? h('h2', { id: auto + 't', className: 'gds-mob-sheet-title' }, p.title) : h('span', { className: 'gds-mob-sheet-title' }),
              p.hideClose !== true && h(IconButton, { icon: 'close', variant: 'ghost', className: 'gds-mob-act', 'aria-label': t('mobile.sheet.close', 'Close'), onClick: close }))),
          h('div', { className: 'gds-mob-sheet-body' }, typeof p.children === 'function' ? p.children(close) : p.children),
          p.footer && h('footer', { className: 'gds-mob-sheet-foot' }, typeof p.footer === 'function' ? p.footer(close) : p.footer))));
  }

  // react/components/Breadcrumb/Breadcrumb.js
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

  // react/components/Button/Button.js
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

  // react/components/Calendar/Calendar.js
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

  // react/components/Card/Card.js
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

  // react/components/CardGrid/CardGrid.js
  function CardGrid(p) {
    return h('div', { className: cx('gds-cardgrid', p.className), style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined }, p.children);
  }

  // react/components/Carousel/Carousel.js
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

  // react/components/CepInput/CepInput.js
  var BR_CEP_MASK = '00000-000';

  function formatCep(value) { return brFormat(BR_CEP_MASK, String(value == null ? '' : value)); }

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

  // react/components/ChannelStrip/ChannelStrip.js
  function ChannelStrip(p) {
    var t = useT();
    var vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
    var pan = useControlled(p.pan, p.defaultPan || 0);
    var mute = useControlled(p.muted, !!p.defaultMuted);
    var solo = useControlled(p.solo, !!p.defaultSolo);
    var name = p.label;
    return h('div', { role: 'group', 'aria-label': name, className: cx('gds-strip', mute[0] && 'is-muted', p.className) },
      h('div', { className: 'gds-strip-name', title: name }, name),
      h('div', { className: 'gds-strip-pan' },
        h(Knob, {
          size: 'sm', label: t('strip.pan'), 'aria-label': t('strip.panOf', { name: name }), min: -100, max: 100, bipolar: true, disabled: p.disabled,
          value: pan[0], format: function (v) { return audioPan(v, t); },
          onChange: function (v) { pan[1](v); if (p.onPanChange) p.onPanChange(v); }
        })),
      h('div', { className: 'gds-strip-fader' },
        h(Fader, {
          label: t('strip.volume', { name: name }), length: p.length || 160, meter: p.level, disabled: p.disabled,
          meterProps: { thickness: 8, label: t('strip.level', { name: name }) },
          value: vol[0], onChange: function (v) { vol[1](v); if (p.onVolumeChange) p.onVolumeChange(v); }
        })),
      h(Group, { label: t('strip.switches', { name: name }), className: 'gds-strip-btns' },
        h(Toggle, {
          size: 'sm', disabled: p.disabled, 'aria-label': t('strip.mute', { name: name }), pressed: mute[0],
          onChange: function (v) { mute[1](v); if (p.onMutedChange) p.onMutedChange(v); }
        }, t('strip.muteShort')),
        h(Toggle, {
          size: 'sm', disabled: p.disabled, 'aria-label': t('strip.solo', { name: name }), pressed: solo[0],
          onChange: function (v) { solo[1](v); if (p.onSoloChange) p.onSoloChange(v); }
        }, t('strip.soloShort'))));
  }

  // react/components/ChatComposer/ChatComposer.js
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
    return h('div', { className: cx('gds-chat-composer', p.className) },
      p.onAttach && h(IconButton, { icon: 'attach_file', 'aria-label': t('extras.chat.attach', 'Attach file'), disabled: p.disabled, onClick: p.onAttach }),
      h('textarea', {
        ref: ref, rows: 1, value: value, disabled: p.disabled, className: 'gds-input gds-textarea gds-chat-input',
        placeholder: p.placeholder || t('extras.chat.placeholder', 'Write a message'), 'aria-label': p.label || t('extras.chat.message', 'Message'),
        onChange: function (e) { setValue(e.target.value); if (p.onChange) p.onChange(e.target.value); },
        onKeyDown: function (e) {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
        }
      }),
      h(IconButton, { icon: 'send', variant: 'primary', 'aria-label': t('extras.chat.send', 'Send'), disabled: p.disabled || empty, onClick: send }));
  }

  // react/components/ChatMessage/ChatMessage.js
  var CHAT_STATE = { sent: 'check', delivered: 'done_all', read: 'done_all' };

  function chatTime(d, locale) { return d.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }); }

  function ChatMessage(p) {
    var t = useT(), locale = useLocale(p.locale);
    var d = p.time == null ? null : new Date(p.time);
    var stateLabel = { sent: t('extras.chat.sent', 'Sent'), delivered: t('extras.chat.delivered', 'Delivered'), read: t('extras.chat.read', 'Read') };
    return h('div', { className: cx('gds-chat-msg', p.own && 'is-own', p.grouped && 'is-grouped', p.className) },
      !p.grouped && h('div', { className: 'gds-chat-meta' },
        !p.own && p.author && h('strong', { className: 'gds-chat-author' }, p.author),
        d && h('time', { className: 'gds-chat-time', dateTime: d.toISOString() }, chatTime(d, locale))),
      h('div', { className: 'gds-chat-bubble' },
        p.children && h('div', { className: 'gds-chat-text' }, p.children),
        p.attachments && p.attachments.length > 0 && h('ul', { className: 'gds-chat-files' }, p.attachments.map(function (a, i) {
          var inner = [h(Icon, { key: 'i', name: 'description' }), h('span', { key: 'n', className: 'gds-chat-file-name' }, a.name), a.size && h('span', { key: 's', className: 'gds-chat-file-size' }, a.size)];
          return h('li', { key: i }, a.href ? h('a', { className: 'gds-chat-file', href: a.href, download: a.name }, inner) : h('span', { className: 'gds-chat-file' }, inner));
        })),
        p.own && p.status && h('span', { className: cx('gds-chat-state', 'is-' + p.status), role: 'img', 'aria-label': stateLabel[p.status] }, h(Icon, { name: CHAT_STATE[p.status], size: 14 }))));
  }

  // react/components/ChatThread/ChatThread.js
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
      if (newDay) rows.push(h('div', { key: 'day' + m.id, role: 'separator', className: 'gds-chat-day' }, h('span', null, dayLabel(d))));
      var grouped = !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d - prev.d < 5 * 60000;
      rows.push(h(ChatMessage, {
        key: m.id, author: m.author, own: m.own, time: m.time, status: m.status, attachments: m.attachments, grouped: grouped, locale: locale
      }, m.text));
      prev = { m: m, d: d };
    });

    return h('div', { className: cx('gds-chat', p.className) },
      h('div', {
        ref: box, role: 'log', 'aria-live': 'off', 'aria-label': p.label || t('extras.chat.messages', 'Messages'), tabIndex: 0, className: 'gds-chat-list gds-scroll',
        style: p.height ? { height: p.height } : undefined,
        onScroll: function (e) { var el = e.currentTarget; near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48; }
      }, rows),
      h('div', { className: 'gds-sr', 'aria-live': 'polite', role: 'status' }, said));
  }

  // react/components/Checkbox/Checkbox.js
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

  // react/components/ChoiceCards/ChoiceCards.js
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

  // react/components/CnpjInput/CnpjInput.js
  var BR_CNPJ_MASK = '**.***.***/****-00';

  var BR_CNPJ_W1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  var BR_CNPJ_W2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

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

  function formatCnpj(value) { return brFormat(BR_CNPJ_MASK, String(value == null ? '' : value), true); }

  function CnpjInput(p) {
    return brDocInput(p, { mask: BR_CNPJ_MASK, length: 14, test: isCnpj, upper: true, key: 'br.cnpj.invalid', fallback: 'Invalid CNPJ' });
  }

  // react/components/CodeBlock/CodeBlock.js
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
    return h('figure', { className: cx('gds-cb', p.lineNumbers && 'has-lines', p.className) },
      (p.title || copyOn) && h('figcaption', { className: 'gds-cb-head' },
        h('span', { className: 'gds-cb-title' }, p.title),
        copyOn && h(Button, { size: 'sm', variant: 'ghost', icon: copied ? 'check' : 'content_copy', onClick: copy }, copied ? t('extras.code.copied', 'Copied') : t('extras.code.copy', 'Copy')),
        h('span', { className: 'gds-sr', role: 'status' }, copied ? t('extras.code.copied', 'Copied') : '')),
      h('div', { className: 'gds-cb-scroll gds-scroll', tabIndex: 0, role: 'region', 'aria-label': p.title || t('extras.code.label', 'Code') },
        h('pre', { className: 'gds-cb-pre', style: { '--gds-ln': String(lines.length).length } },
          h('code', { className: p.language ? 'language-' + p.language : undefined }, lines.map(function (l, i) {
            return h('span', { key: i, className: 'gds-cb-line' }, l || ' ');
          })))));
  }

  // react/components/ColorPicker/ColorPicker.js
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

  // react/components/Combobox/Combobox.js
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

  // react/components/Command/Command.js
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

  // react/components/ContextMenu/ContextMenu.js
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

  // react/components/CpfInput/CpfInput.js
  var BR_CPF_MASK = '000.000.000-00';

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

  function formatCpf(value) { return brFormat(BR_CPF_MASK, String(value == null ? '' : value)); }

  function CpfInput(p) {
    return brDocInput(p, { mask: BR_CPF_MASK, length: 11, test: isCpf, key: 'br.cpf.invalid', fallback: 'Invalid CPF' });
  }

  // react/components/DataList/DataList.js
  function DataList(p) {
    return h('dl', { className: cx('gds-datalist', p.className) }, (p.items || []).map(function (it, i) {
      return h('div', { key: i, className: 'gds-datalist-row' }, h('dt', null, it.label), h('dd', null, it.value));
    }));
  }

  // react/components/DatePicker/DatePicker.js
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

  // react/components/DateRangePicker/DateRangePicker.js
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
      return h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': label, onClick: function () { p.onNav(dir); } }, h(Icon, { name: icon }));
    }
    var spacer = h('span', { className: 'gds-cal-nav', 'aria-hidden': true });
    return h('div', { className: 'gds-drp-month' },
      h('div', { className: 'gds-cal-head' },
        p.showPrev ? nav(-1, t('calendar.previous'), 'left') : spacer,
        h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
        p.showNext ? nav(1, t('calendar.next'), 'right') : spacer),
      h('div', { className: 'gds-cal-grid' },
        cells.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
        cells.map(function (d) {
          if (d.getMonth() !== m) return h('div', { key: toISO(d), className: 'gds-drp-pad', 'aria-hidden': true });
          var isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
          var inside = p.lo && p.hi && d > p.lo && d < p.hi;
          var isToday = sameDay(d, today);
          return h('button', {
            key: toISO(d), type: 'button',
            tabIndex: sameDay(d, p.focus) ? 0 : -1,
            className: cx('gds-day', inside && 'is-range', isToday && 'is-today'),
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
      if (!userOpen.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains('gds-day'))) return;
      var b = box.querySelector('.gds-day[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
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
      if (d && e.target.classList && e.target.classList.contains('gds-day')) { e.preventDefault(); setFocus(d); }
    }

    var shown = anchor ? (hover || focus) : null;
    var lo = start, hi = end;
    if (anchor) { lo = shown < anchor ? shown : anchor; hi = shown < anchor ? anchor : shown; }
    var label = start && end ? t('dateRange.to', { start: fmt.format(start), end: fmt.format(end) }) : null;
    var panels = [view];
    if (wide) panels.push(addMonths(datesFirst(view), 1));

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', {
        className: 'gds-pop-wrap', ref: wrap,
        onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.preventDefault(); e.stopPropagation(); close(); } }
      },
        h('button', {
          type: 'button', id: id, ref: btn, disabled: p.disabled,
          className: 'gds-input gds-trigger',
          'aria-haspopup': 'dialog', 'aria-expanded': open,
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onClick: toggle,
          onKeyDown: function (e) { if (e.key === 'ArrowDown' && !open) { e.preventDefault(); toggle(); } }
        },
          h('span', { className: label ? 'gds-value gds-tnum' : 'gds-placeholder' }, label || (p.placeholder || t('dateRange.placeholder'))),
          h(Icon, { name: 'calendar' })),
        open && h('div', { className: 'gds-pop gds-pop--fit gds-drp', role: 'dialog', 'aria-label': p.label || t('dateRange.label'), onKeyDown: onKey },
          presets.length > 0 && h('div', { className: 'gds-drp-presets' },
            presets.map(function (pr) {
              var v = typeof pr.value === 'function' ? pr.value() : pr.value;
              var off = (min && fromISO(v.end) < min) || (max && fromISO(v.start) > max);
              var on = !!value && value.start === v.start && value.end === v.end;
              return h('button', { key: pr.label, type: 'button', className: 'gds-drp-preset', 'aria-pressed': on, disabled: off, onClick: function () { commit(v); } }, pr.label);
            })),
          h('div', { className: 'gds-drp-months', ref: months, onPointerLeave: function () { setHover(null); } },
            panels.map(function (mo, i) {
              return h(DateRangeMonth, {
                key: i, month: mo, focus: focus, lo: lo, hi: hi, min: min, max: max,
                locale: locale, weekStart: p.weekStart,
                showPrev: i === 0, showNext: i === panels.length - 1,
                onNav: nav, onPick: pick, onHover: setHover
              });
            })))));
  }

  // react/components/DayView/DayView.js
  function DayView(p) {
    var t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
    var d = schedDay(schedDate(p.date) || new Date());
    var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
    var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    var today = sameDay(d, now), resources = p.resources;
    var cols = resources && resources.length ? resources.map(function (r) {
      return {
        key: String(r.id), date: d, rid: r.id, today: today, aria: r.name + ', ' + full,
        head: h('span', { className: 'gds-sched-res' }, h('span', { className: 'gds-sched-res-name' }, r.name), r.sub && h('span', { className: 'gds-sched-res-sub' }, r.sub))
      };
    }) : [{
      key: toISO(d), date: d, today: today, aria: full,
      head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
    }];
    return h(SchedGrid, Object.assign({}, p, { cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.dayLabel', 'Day schedule') }));
  }

  // react/components/Dialog/Dialog.js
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

  // react/components/DownloadButton/DownloadButton.js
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
    return h('span', { className: cx('gds-dl', p.className) },
      h(Button, {
        variant: p.variant, size: p.size, disabled: p.disabled, loading: working, onClick: run,
        icon: status === 'done' ? 'check' : status === 'error' ? 'refresh' : 'download',
        className: 'gds-dl-btn', 'aria-describedby': status === 'error' ? auto + '-e' : undefined
      },
        h('span', null, label),
        status === 'idle' && p.sizeLabel && h('span', { className: 'gds-dl-size gds-mono' }, p.sizeLabel),
        working && pr != null && h('span', { className: 'gds-dl-bar', 'aria-hidden': true, style: { width: Math.max(0, Math.min(100, pr)) + '%' } })),
      status === 'error' && h('span', { id: auto + '-e', className: 'gds-error', role: 'alert' }, p.errorText || t('download.failed')),
      h('span', { className: 'gds-sr', 'aria-live': 'polite' }, status === 'done' ? t('download.done') : ''));
  }

  // react/components/DropdownMenu/DropdownMenu.js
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

  // react/components/EmptyState/EmptyState.js
  function EmptyState(p) {
    return h('div', { className: cx('gds-empty-state', p.className) },
      h('span', { className: 'gds-empty-icon', 'aria-hidden': true }, h(Icon, { name: p.icon || 'inbox', size: 20 })),
      h('p', { className: 'gds-empty-title' }, p.title),
      p.description && h('p', { className: 'gds-empty-desc' }, p.description),
      p.action && h('div', { className: 'gds-empty-action' }, p.action));
  }

  // react/components/Fader/Fader.js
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
    var pct = p.unit === 'percent';
    var min = p.min == null ? (pct ? 0 : -60) : p.min, max = p.max == null ? (pct ? 100 : 6) : p.max, step = p.step || (pct ? 1 : 0.5);
    var def = p.defaultValue != null ? p.defaultValue : audioClamp(0, min, max);
    var vs = useControlled(p.value, def), value = vs[0], setValue = vs[1];
    var stops = audioStops(min, max, p.ticks || (pct ? [0, 25, 50, 75, 100] : [0, -6, -12, -24, -40]));
    var len = p.length || (vert ? 200 : 240);
    var track = useRef(null), drag = useRef(null);
    var fmt = p.format || function (v) { return pct ? v + '%' : audioDb(v, min); };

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

    return h('div', { className: cx('gds-fader', vert ? 'gds-fader--v' : 'gds-fader--h', p.disabled && 'is-disabled', p.className) },
      h('div', { className: 'gds-fader-body', style: { '--len': len + 'px' } },
        h('div', { className: 'gds-fader-scale', 'aria-hidden': true }, stops.map(function (t, i) {
          return h('span', { key: i, className: cx('gds-fader-tick', !pct && t === 0 && 'is-zero'), style: { '--p': audioToFrac(t, stops) * 100 + '%' } },
            h('span', null, pct ? t + '%' : t <= min ? '-inf' : t > 0 ? '+' + t : String(t)), h('i'));
        })),
        h('div', {
          ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-fader-track',
          id: p.id, 'aria-label': p.label || t('fader.volume'), 'aria-orientation': vert ? 'vertical' : 'horizontal',
          'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': value, 'aria-valuetext': String(fmt(value)),
          'aria-disabled': p.disabled || undefined,
          style: { '--p': fr * 100 + '%' },
          onPointerDown: function (e) {
            if (p.disabled || e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            var onCap = e.target.classList.contains('gds-fader-cap');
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
        }, h('span', { className: 'gds-fader-cap' })),
        meter),
      p.showValue !== false && h('output', { className: 'gds-fader-val' }, fmt(value)));
  }

  // react/components/FileInput/FileInput.js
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
      type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true,
      accept: p.accept, multiple: p.multiple, disabled: p.disabled,
      onChange: function (e) { var l = Array.prototype.slice.call(e.target.files); e.target.value = ''; add(l); }
    });

    var top;
    if (compact) {
      var label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
      top = h('div', { className: 'gds-file-btn' },
        native,
        h(Button, { id: id, icon: 'upload', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t(p.multiple ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
        h('span', { className: cx('gds-file-btn-name', !files.length && 'is-empty'), title: label }, label),
        files.length > 0 && h(IconButton, {
          icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
          'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
          onClick: function () { setRejected([]); commit([]); }
        }));
    } else {
      top = h('div', {
        className: cx('gds-drop', over && 'is-over', p.disabled && 'is-disabled'),
        onDragEnter: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); setOver(true); },
        onDragOver: function (e) { if (p.disabled || !hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; setOver(true); },
        onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
        onDrop: function (e) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
      },
        native,
        h(Icon, { name: 'upload', className: 'gds-drop-icon' }),
        h('div', { className: 'gds-drop-text' }, t('fileInput.drop') + ' ',
          h('button', { type: 'button', id: id, className: 'gds-drop-browse', disabled: p.disabled, onClick: browse, 'aria-describedby': desc }, t('fileInput.browse'))));
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      top,
      rejected.length > 0 && h('div', { className: 'gds-file-rejected gds-error', role: 'alert' },
        rejected.map(function (m, i) { return h('p', { key: i }, m); })),
      !compact && files.length > 0 && h('ul', { className: 'gds-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
        var st = prog[f.name], busy = st && (st.status === 'uploading' || (!st.status && st.value != null));
        return h('li', { key: f.name + i, className: 'gds-file' },
          h(Icon, { name: 'description', className: 'gds-file-icon' }),
          h('span', { className: 'gds-file-name', title: f.name }, f.name),
          h('span', { className: 'gds-file-size gds-mono' }, inputsSize(f.size)),
          st && h('span', { className: cx('gds-file-status', st.status === 'done' && 'is-done', st.status === 'error' && 'is-error') },
            busy && st.value != null && h('span', { className: 'gds-mono gds-tnum' }, Math.round(st.value) + '%'),
            st.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), st.message || t('fileInput.uploaded')],
            st.status === 'error' && (st.message || t('fileInput.failed'))),
          h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
          busy && h(Progress, { className: 'gds-file-bar', value: st.value, label: t('fileInput.uploading', { name: f.name }) }));
      })));
  }

  // react/components/FlowGraph/FlowGraph.js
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
    return 'gds-flow-edge gds-flow-edge--' + (style || 'solid') + ' gds-flow-tone--' + (tone || 'ink');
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
    var head = (p.title || p.description || p.actions) && h('header', { className: 'gds-flow-head' },
      h('div', { className: 'gds-flow-headtext' },
        p.title && h('h3', { className: 'gds-card-title', id: uid + '-t' }, p.title),
        p.description && h('p', { className: 'gds-card-desc' }, p.description)),
      p.actions);

    return h('section', { className: cx('gds-flow', p.className), 'aria-labelledby': p.title ? uid + '-t' : undefined, 'aria-label': p.title ? undefined : p.label || t('flow.label') },
      head,
      h('div', { className: 'gds-flow-scroll gds-scroll' },
        h('div', { ref: inner, className: 'gds-flow-inner', style: { minWidth: minW }, onClick: onRootClick, onKeyDown: onKeyDown },
          geo && h('svg', { className: 'gds-flow-svg', width: geo.w, height: geo.h, viewBox: '0 0 ' + geo.w + ' ' + geo.h, 'aria-hidden': true, focusable: 'false' },
            edges.map(function (e, i) {
              var a = geo.pos[e.from], b = geo.pos[e.to];
              if (!a || !b) return null;
              var d = flowPath(a.x2, a.y, b.x1, b.y), solid = (e.style || 'solid') === 'solid';
              return h('g', { key: i, className: cx('gds-flow-edgeg', path && !path.edges[i] && 'is-dim') },
                h('path', { d: d, className: flowEdgeClass(e.style, e.tone) }),
                e.animated && solid && h('path', { d: d, className: 'gds-flow-flow gds-flow-tone--' + (e.tone || 'ink') }));
            })),
          h('div', { className: 'gds-flow-cols' },
            columns.map(function (c, ci) {
              return h('div', { key: c.id, role: 'group', 'aria-label': c.label, className: 'gds-flow-col' },
                h('div', { className: 'gds-flow-colhead' }, c.icon && h(Icon, { name: c.icon }), h('span', null, c.label)),
                h('div', { className: cx('gds-flow-colbody', c.align === 'start' && 'is-start') },
                  colNodes[ci].map(function (n) {
                    var on = sel === n.id;
                    return h('button', {
                      key: n.id, type: 'button', ref: function (el) { els.current[n.id] = el; },
                      'data-flow-node': n.id, tabIndex: n.id === tabId ? 0 : -1, 'aria-pressed': on,
                      className: cx('gds-flow-node', 'gds-flow-tone--' + (n.tone || 'ink'), on && 'is-on', path && !path.nodes[n.id] && 'is-dim'),
                      onFocus: function () { setCur(n.id); },
                      onClick: function () { select(on ? null : n.id); }
                    },
                      n.icon && h(Icon, { name: n.icon, className: 'gds-flow-nodeicon' }),
                      h('span', { className: 'gds-flow-nodetext' },
                        h('span', { className: 'gds-flow-nodetitle' }, n.title),
                        n.subtitle && h('span', { className: 'gds-flow-nodesub' }, n.subtitle)));
                  })));
            })))),
      p.legend && p.legend.length > 0 && h('ul', { className: 'gds-flow-legend' },
        p.legend.map(function (l, i) {
          return h('li', { key: i, className: 'gds-flow-legenditem' },
            h('svg', { width: 28, height: 8, viewBox: '0 0 28 8', 'aria-hidden': true, focusable: 'false' },
              h('path', { d: 'M0,4H28', className: flowEdgeClass(l.style, l.tone) })),
            h('span', null, l.label));
        })),
      h('div', { className: 'gds-sr', role: 'status', 'aria-live': 'polite' }, msg));
  }

  // react/components/Form/Form.js
  function formNeed(name) {
    var s = React.useContext(FormCtx);
    if (!s) throw new Error(name + ' must be used inside Form');
    return s;
  }

  function formKit() {
    return { Input: Input, Scope: FormScope, List: FormList, useField: useField };
  }

  function FormSummary(p) {
    var s = p.s, t = useT();
    formUse(s, function () {
      var l = formErrorList(s);
      return { n: l.length, key: l.map(function (x) { return x.e.path + x.msg; }).join('|'), formError: s.formError, slots: s.slots, submitCount: s.submitCount };
    }, '*');
    var list = formErrorList(s);
    var showList = s.submitCount > 0 && list.length >= 3;
    var show = showList || (!!s.formError && s.slots === 0);
    if (!show) return null;
    return h(Alert, { tone: 'danger', className: 'gds-form-summary', title: showList ? gridFmt(t('form.summary.title', 'Fix {n} errors to continue'), { n: list.length }) : undefined },
      showList && s.formError && s.slots === 0 && h('p', { className: 'gds-form-summary-msg' }, s.formError),
      showList && h('ul', { className: 'gds-form-summary-list' }, list.map(function (x) {
        return h('li', { key: x.e.path }, h('a', {
          className: 'gds-link', href: '#' + x.e.id,
          onClick: function (ev) { ev.preventDefault(); formFocus(s, x.e); }
        }, x.e.label + ': ' + x.msg));
      })),
      !showList && s.formError);
  }

  function Form(p) {
    var t = useT();
    var box = useRef(null);
    if (!box.current) box.current = formStore();
    var s = box.current;
    var ks = useState(0), key = ks[0], setKey = ks[1];
    if (!s.setForm) s.setForm = function (el) { s.form = el; };
    s.props = p; s.t = t;
    s.shape = p.schema ? p.schema.shape : null;
    s.std = p.schema ? p.schema.std : null;
    s.onReset = function () { setKey(function (n) { return n + 1; }); };
    useEffect(function () {
      s.dead = false;
      return function () { s.dead = true; formClearTimers(s); s.gen++; };
    }, []);

    var rest = omit(p, ['initialValues', 'validate', 'onSubmit', 'validateDelay', 'children', 'className', 'schema']);
    return h(FormCtx.Provider, { value: s },
      h(FormScopeCtx.Provider, { value: { prefix: '', initial: p.initialValues || {} } },
        h('form', Object.assign({ noValidate: true }, rest, {
          className: cx('gds-form', p.className), onSubmit: function (e) { formSubmit(s, e); },
          ref: s.setForm
        }),
          h(FormSummary, { s: s }),
          h(React.Fragment, { key: key }, p.children))));
  }

  function FormSubmit(p) {
    var s = formNeed('Form.Submit'), t = useT();
    var st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
    return h(Button, Object.assign({ type: 'submit', variant: 'primary' }, omit(p, ['children', 'disabled']), {
      loading: st.submitting || p.loading,
      disabled: p.disabled
    }), p.children == null ? t('form.submit', 'Submit') : p.children);
  }

  function FormResetButton(p) {
    var s = formNeed('Form.Reset'), t = useT();
    var st = formUse(s, function () { return { submitting: s.submitting }; }, '*');
    return h(Button, Object.assign({ type: 'button' }, omit(p, ['children', 'onClick', 'disabled']), {
      disabled: st.submitting || p.disabled,
      onClick: function (e) { if (p.onClick) p.onClick(e); formReset(s); }
    }), p.children == null ? t('form.reset', 'Reset') : p.children);
  }

  function FormError(p) {
    var s = formNeed('Form.Error');
    var st = formUse(s, function () { return { formError: s.formError }; }, '*');
    useEffect(function () {
      s.slots++;
      formNotify(s, null);
      return function () { s.slots--; formNotify(s, null); };
    }, []);
    return st.formError ? h(Alert, { tone: 'danger', className: cx('gds-form-error', p.className) }, st.formError) : null;
  }

  function FormScope(p) {
    var sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
    var inner = { prefix: formJoin(sc.prefix, p.name), initial: formGet(sc.initial, p.name) || {} };
    return h(FormScopeCtx.Provider, { value: inner }, typeof p.children === 'function' ? p.children(formKit()) : p.children);
  }

  function FormList(p) {
    var s = React.useContext(FormCtx), sc = React.useContext(FormScopeCtx) || { prefix: '', initial: {} };
    var path = formJoin(sc.prefix, p.name);
    var seq = useRef(0);
    var ls = useState(function () {
      var arr = formGet(sc.initial, p.name);
      return (Array.isArray(arr) ? arr : []).map(function (item) { return { key: ++seq.current, initial: item || {} }; });
    }), items = ls[0], setItems = ls[1];

    useEffect(function () {
      if (!s) return;
      s.lists[path] = true;
      if (s.shape) {
        var node = formShapeAt(s.shape, path);
        if (!Array.isArray(node)) formWarn(s, 'list:' + path, 'the list "' + p.name + '" is not in the schema at "' + path + '".');
      }
      formStructure(s);
      return function () { delete s.lists[path]; formStructure(s); };
    }, [s, path]);

    function add(initial) {
      if (p.max != null && items.length >= p.max) return;
      setItems(function (a) { return a.concat([{ key: ++seq.current, initial: initial || {} }]); });
    }
    function removeKey(key) {
      if (s) { s.schemaErr = {}; }
      setItems(function (a) { return a.filter(function (x) { return x.key !== key; }); });
    }
    function moveKey(key, to) {
      if (s) { s.schemaErr = {}; }
      setItems(function (a) {
        var i = a.findIndex(function (x) { return x.key === key; });
        if (i < 0 || to < 0 || to >= a.length) return a;
        var b = a.slice(), x = b.splice(i, 1)[0];
        b.splice(to, 0, x);
        return b;
      });
    }
    var full = p.max != null && items.length >= p.max;
    var control = typeof p.add === 'function' ? p.add(add, { count: items.length, full: full })
      : p.add ? h(Button, { type: 'button', variant: 'secondary', disabled: full, onClick: function () { add(); } }, p.add) : null;

    return h(React.Fragment, null,
      items.map(function (item, i) {
        var helpers = { index: i, count: items.length, remove: function () { removeKey(item.key); }, move: function (to) { moveKey(item.key, to); } };
        return h(FormScopeCtx.Provider, { key: item.key, value: { prefix: path + '[' + i + ']', initial: item.initial } },
          typeof p.children === 'function' ? p.children(formKit(), helpers) : p.children);
      }),
      control);
  }

  // Rules and shape of one schema source: an object (in code or from JSON) or a Standard Schema.
  function formSource(src) {
    if (src && src['~standard'] && typeof src['~standard'].validate === 'function') return { std: src['~standard'], shape: null };
    return { std: null, shape: src };
  }

  function createForm(source) {
    var schema = formSource(source);
    function SchemaForm(p) { return h(Form, Object.assign({}, p, { schema: schema })); }
    SchemaForm.Submit = FormSubmit; SchemaForm.Reset = FormResetButton; SchemaForm.Error = FormError;
    SchemaForm.Scope = FormScope; SchemaForm.List = FormList;
    return {
      Form: SchemaForm, Input: Input, Scope: FormScope, List: FormList,
      Submit: FormSubmit, Reset: FormResetButton, Error: FormError, useField: useField
    };
  }

  Form.Submit = FormSubmit;
  Form.Reset = FormResetButton;
  Form.Error = FormError;
  Form.Scope = FormScope;
  Form.List = FormList;

  // react/components/GridProvider/GridProvider.js
  function GridProvider(p) {
    var value = React.useMemo(function () { return { strings: p.strings || null, locale: p.locale }; }, [p.strings, p.locale]);
    var parent = React.useContext(MasksCtx);
    var masks = React.useMemo(function () { return p.masks ? Object.assign({}, parent, p.masks) : parent; }, [p.masks, parent]);
    return h(MasksCtx.Provider, { value: masks }, h(StringsCtx.Provider, { value: value }, p.children));
  }

  // react/components/Group/Group.js
  function Group(p) {
    return h('div', {
      role: 'group',
      'aria-label': p.label,
      className: cx('gds-group', p.orientation === 'vertical' && 'gds-group--v', p.className)
    }, p.children);
  }

  // react/components/HoldButton/HoldButton.js
  function HoldButton(p) {
    var t = useT(), auto = useId();
    var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
    var st = useRef({ on: on, down: false, was: false, at: 0, skip: false, rel: 0 });
    var s = st.current;
    s.on = on;
    var threshold = p.holdThreshold != null ? p.holdThreshold : 300, delay = p.releaseDelay || 0;
    function set(v, how) {
      s.on = v;
      setOn(v);
      if (p.onPressedChange) p.onPressedChange(v, how);
    }
    function start() {
      if (s.down) return;
      clearTimeout(s.rel);
      s.down = true; s.was = s.on; s.at = Date.now();
      if (!s.on) set(true, 'press');
    }
    function end(cancel) {
      if (!s.down) return;
      s.down = false;
      if (s.was) { if (!cancel) set(false, 'latch'); return; }
      if (!cancel && Date.now() - s.at < threshold) { if (p.onPressedChange) p.onPressedChange(true, 'latch'); return; }
      if (delay > 0) s.rel = setTimeout(function () { set(false, 'hold'); }, delay);
      else set(false, 'hold');
    }
    useEffect(function () { return function () { clearTimeout(s.rel); }; }, []);
    var rest = omit(p, ['pressed', 'defaultPressed', 'onPressedChange', 'holdThreshold', 'releaseDelay', 'icon', 'variant', 'size', 'className', 'children', 'disabled']);
    return h(React.Fragment, null,
      h('button', Object.assign({ type: 'button' }, rest, {
        className: cx('gds-btn gds-hold', 'gds-btn--' + (p.variant || 'secondary'), 'gds-btn--' + (p.size || 'md'), p.className),
        disabled: p.disabled, 'aria-pressed': on, 'aria-describedby': auto,
        onPointerDown: function (e) {
          if (e.button !== 0 || p.disabled) return;
          if (e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} }
          start();
        },
        onPointerUp: function () { if (s.down) { s.skip = true; setTimeout(function () { s.skip = false; }, 0); } end(false); },
        onPointerCancel: function () { end(true); },
        onKeyDown: function (e) {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          if (!e.repeat && !p.disabled) start();
        },
        onKeyUp: function (e) {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          end(false);
        },
        onBlur: function () { if (s.down) end(true); },
        onClick: function () {
          if (s.skip) { s.skip = false; return; }
          if (!p.disabled) set(!s.on, 'latch');
        }
      }),
        p.icon && h(Icon, { name: p.icon }),
        p.children),
      h('span', { id: auto, className: 'gds-sr' }, t('hold.help')));
  }

  // react/components/HoverCard/HoverCard.js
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
      ref: wrap, className: 'gds-pop-wrap gds-inline',
      onPointerEnter: function (e) { mouse(e, true); },
      onPointerLeave: function (e) { mouse(e, false); },
      onFocus: function () { later(true, openDelay); },
      onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) later(false, closeDelay); },
      onKeyDown: function (e) { if (e.key === 'Escape' && open) { e.stopPropagation(); clearTimeout(timer.current); set(false); } }
    },
      React.cloneElement(p.trigger, { 'aria-describedby': open ? auto : undefined }),
      open && h('div', {
        id: auto, className: cx('gds-pop gds-hovercard', p.align === 'end' && 'is-end', p.className),
        style: p.width ? { width: p.width } : undefined
      }, p.children));
  }

  // react/components/IconButton/IconButton.js
  function IconButton(p) {
    var rest = omit(p, ['icon']);
    return h(Button, Object.assign({}, rest, { className: cx('gds-btn--icon', p.className) }), h(Icon, { name: p.icon }));
  }

  // react/components/Input/Input.js
  var Input = inputField(function Input(p, ref) {
    return inputText(p, ref, { attrs: { type: 'text' } });
  }, { empty: '' });

  // react/components/InputCheckbox/InputCheckbox.js
  var InputCheckbox = inputField(function InputCheckbox(p, ref) {
    var id = inputId(p);
    var vs = useControlled(p.value, p.defaultValue === undefined ? false : p.defaultValue), value = vs[0], setValue = vs[1];
    var own = useRef(null), setRef = inputRef(ref, own);
    useEffect(function () { if (own.current) own.current.indeterminate = value == null; });
    var frozen = p.locked || p.disabled;
    var box = h('label', { className: cx('gds-check', p.disabled && 'is-disabled'), htmlFor: id },
      h('input', Object.assign(inputAttrs(p, id), {
        type: 'checkbox', ref: setRef, className: 'gds-check-input', checked: value === true, placeholder: undefined, readOnly: undefined,
        'aria-checked': value == null ? 'mixed' : undefined,
        onChange: inputChain(p, 'onChange', function (e) {
          if (frozen) { e.target.indeterminate = value == null; return; }
          var next = value !== true;
          setValue(next);
          if (p.onValueChange) p.onValueChange(next);
        })
      })),
      h('span', { className: 'gds-check-box', 'aria-hidden': true },
        h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 }),
        h('span', { className: 'gds-check-dash' })),
      p.label && h('span', { className: 'gds-check-label' }, p.label));
    return inputWrap(Object.assign({}, p, { label: null }), id, box);
  }, { empty: false, pick: true });
  Input.Checkbox = InputCheckbox;

  // react/components/InputChoice/InputChoice.js
  var InputChoice = inputField(function InputChoice(p, ref) {
    var id = inputId(p), auto = useId(), name = p.name || auto;
    var multi = !!p.multiple, opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : null)), value = vs[0], setValue = vs[1];
    var frozen = p.locked || p.disabled;
    function isOn(v) { return multi ? value.indexOf(v) >= 0 : value === v; }
    var stop = inputGroupStop(opts, isOn);
    function toggle(v) {
      if (frozen) return;
      var next = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : value.concat(v)) : v;
      setValue(next);
      if (p.onValueChange) p.onValueChange(next);
    }
    function onKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e);
    }
    var group = h('fieldset', Object.assign(inputGroupAttrs(p, id), {
      className: 'gds-choices', role: multi ? undefined : 'radiogroup', onKeyDown: onKey,
      'aria-required': !multi && p.required || undefined, 'aria-readonly': !multi && p.locked || undefined
    }),
      p.label && h('legend', { className: 'gds-label' }, p.label),
      h('div', { className: 'gds-choices-grid', style: p.minWidth ? { '--gds-min': p.minWidth + 'px' } : undefined }, opts.map(function (o, i) {
        var off = o.disabled || p.disabled;
        return h('label', { key: o.value, className: cx('gds-choice', off && 'is-disabled') },
          h('input', {
            type: multi ? 'checkbox' : 'radio', name: name, value: o.value, checked: isOn(o.value), disabled: off || undefined,
            ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined,
            'aria-readonly': multi && p.locked || undefined, className: 'gds-check-input', onChange: function () { toggle(o.value); }
          }),
          h('span', { className: multi ? 'gds-check-box' : 'gds-radio-dot', 'aria-hidden': true }, multi && h(Icon, { name: 'check', className: 'gds-check-mark', size: 12 })),
          h('span', { className: 'gds-choice-text' },
            h('span', { className: 'gds-choice-title' }, o.label),
            o.description && h('span', { className: 'gds-choice-desc' }, o.description)));
      })));
    return inputWrap(Object.assign({}, p, { label: null }), id, group);
  }, { empty: function (p) { return p.multiple ? [] : null; }, pick: true });
  Input.Choice = InputChoice;

  // react/components/InputColor/InputColor.js
  function inputColorHsv(x) {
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

  function inputColorHex(c) {
    function f(n) { var k = (n + c.h / 60) % 6; return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1)); }
    return '#' + [f(5), f(3), f(1)].map(function (v) { var s = Math.round(v * 255).toString(16); return s.length < 2 ? '0' + s : s; }).join('');
  }

  var INPUT_COLOR_HEX = /^#[0-9a-f]{6}$/i;

  // Lowercase #rrggbb from #rgb or #rrggbb, or the fallback when the text is not a colour.
  function inputColorNorm(v, fallback) {
    var s = typeof v === 'string' ? v.trim().toLowerCase() : '';
    if (/^#[0-9a-f]{3}$/.test(s)) s = '#' + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
    return INPUT_COLOR_HEX.test(s) ? s : fallback;
  }

  var INPUT_COLOR_PRESETS = ['#111111', '#5e5e5e', '#c62828', '#9a4a00', '#157030', '#1f5fbf', '#6b3fa0', '#ffffff'];

  var InputColor = inputField(function InputColor(p, ref) {
    var t = useT();
    var id = inputId(p);
    var vs = useControlled(p.value, inputColorNorm(p.defaultValue, '#111111')), value = inputColorNorm(vs[0], '#111111'), setValue = vs[1];
    var hs = useState(function () { return inputColorHsv(value); }), hsv = hs[0], setHsv = hs[1];
    var ts = useState(value), text = ts[0], setText = ts[1];
    var st = pickerState(p, ref);
    var area = useRef(null), hue = useRef(null);

    useEffect(function () {
      if (value !== inputColorHex(hsv)) setHsv(inputColorHsv(value));
      setText(value);
    }, [value]);

    function commit(c) {
      if (p.locked) return;
      var x = inputColorHex(c);
      setHsv(c);
      setValue(x);
      setText(x);
      if (p.onValueChange) p.onValueChange(x);
    }
    function drag(r, fn) {
      return {
        onPointerDown: function (e) { r.current.setPointerCapture(e.pointerId); fn(e, r.current.getBoundingClientRect()); },
        onPointerMove: function (e) { if (e.buttons & 1) fn(e, r.current.getBoundingClientRect()); }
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
    var pure = inputColorHex({ h: hsv.h, s: 1, v: 1 });

    var trigger = pickerTrigger(p, id, st,
      h('span', { className: 'gds-color-val' }, h('span', { className: 'gds-swatch', style: { background: value } }), h('span', { className: 'gds-mono' }, value)),
      'caret');
    var pop = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-color', role: 'dialog' }, pickerName(p, id, t('colorPicker.label'))),
      h('div', Object.assign({
        ref: area, className: 'gds-color-area', role: 'slider', tabIndex: 0,
        'aria-label': t('colorPicker.area'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(hsv.s * 100),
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
      h('div', { className: 'gds-color-presets' }, (p.presets || INPUT_COLOR_PRESETS).map(function (c) {
        return h('button', {
          key: c, type: 'button', className: 'gds-color-preset', 'aria-label': c,
          'aria-pressed': inputColorNorm(c, '') === value, style: { background: c },
          onClick: function () { commit(inputColorHsv(c)); }
        });
      })),
      h('input', {
        className: 'gds-input gds-mono', 'aria-label': t('colorPicker.hex'), value: text, spellCheck: false,
        onChange: function (e) {
          var s = e.target.value, x = s.charAt(0) === '#' ? s : '#' + s;
          setText(s);
          if (INPUT_COLOR_HEX.test(x)) commit(inputColorHsv(x));
        },
        onBlur: function () { setText(value); }
      }));
    return pickerShell(p, id, st, trigger, pop, null, inputHidden(p.name, value, p.disabled));
  }, { empty: '#111111', pick: true });
  Input.Color = InputColor;

  // react/components/InputCombobox/InputCombobox.js
  var InputCombobox = inputField(function InputCombobox(p, ref) {
    var t = useT();
    var id = inputId(p);
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var selected = opts.find(function (o) { return o.value === value; });
    var qs = useState(p.defaultQuery != null ? p.defaultQuery : (selected ? selected.label : '')), query = qs[0], setQuery = qs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var wrap = useRef(null), list = useRef(null), prev = useRef(value);
    var frozen = p.locked || p.disabled, show = open && !frozen;
    useDismiss(wrap, show, function () { setOpen(false); });
    useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
    var q = norm(query.trim());
    var shown = !q || (selected && query === selected.label) ? opts : opts.filter(function (o) { return norm(o.label).indexOf(q) >= 0; });

    useEffect(function () {
      if (prev.current === value) return;
      prev.current = value;
      setQuery(selected ? selected.label : '');
    }, [value]);
    useEffect(function () {
      if (selected && !query && value === prev.current) setQuery(selected.label);
    }, [selected ? selected.label : null]);
    useEffect(function () {
      var l = list.current; if (!show || !l) return;
      var el = l.children[active]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [active, show]);

    function change(v) { setValue(v); if (p.onValueChange) p.onValueChange(v); }
    function choose(o) {
      if (!o || o.disabled) return;
      prev.current = o.value;
      if (o.value !== value) change(o.value);
      setQuery(o.label);
      setOpen(false);
    }
    function onKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked || p.disabled) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) { setOpen(true); setActive(0); } else setActive(Math.min(active + 1, shown.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(active - 1, 0)); }
      else if (e.key === 'Enter') { if (open && shown[active]) { e.preventDefault(); choose(shown[active]); } }
      else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else setQuery(''); }
    }
    function mark(o) {
      var i = q ? norm(o.label).indexOf(q) : -1;
      if (i < 0) return o.label;
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    var input = h('input', Object.assign(inputAttrs(p, id, { type: 'text', autoComplete: 'off' }), {
      ref: ref, name: undefined, className: 'gds-input gds-combo-input', role: 'combobox',
      'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
      'aria-activedescendant': show && shown[active] ? id + '-o' + active : undefined,
      value: query,
      onChange: inputChain(p, 'onChange', function (e) {
        if (p.locked) return;
        setQuery(e.target.value);
        setOpen(true);
        setActive(0);
        if (!e.target.value && value != null) { prev.current = null; change(null); }
      }),
      onClick: inputChain(p, 'onClick', function () { if (!frozen) setOpen(true); }),
      onBlur: function (e) {
        setQuery(selected ? selected.label : '');
        if (!wrap.current || !wrap.current.contains(e.relatedTarget)) setOpen(false);
        inputCall(p, 'onBlur', e);
      },
      onKeyDown: onKey
    }));

    return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
      inputBox(p, h('div', { className: 'gds-combo' }, h(Icon, { name: 'search', className: 'gds-combo-icon' }), input)),
      show && h('ul', { id: id + '-l', role: shown.length ? 'listbox' : 'presentation', ref: list, className: 'gds-pop gds-list' },
        shown.length ? shown.map(function (o, i) {
          return h('li', {
            key: o.value, id: id + '-o' + i, role: 'option',
            'aria-selected': o.value === value, 'aria-disabled': o.disabled || undefined,
            className: cx('gds-option', i === active && 'is-active'),
            onPointerMove: function () { if (!o.disabled) setActive(i); },
            onPointerDown: function (e) { e.preventDefault(); },
            onClick: function () { choose(o); }
          }, h('span', null, mark(o)), o.value === value && h(Icon, { name: 'check' }));
        }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('combobox.empty'))),
      inputHidden(p.name, value, p.disabled)));
  }, { empty: null, pick: true });
  Input.Combobox = InputCombobox;

  // react/components/InputDate/InputDate.js
  var InputDate = inputField(function InputDate(p, ref) {
    var t = useT();
    var id = inputId(p), locale = useLocale(p.locale);
    var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var selected = fromISO(value);
    var fs = useState(selected || new Date()), focus = fs[0], setFocus = fs[1];
    var st = pickerState(p, ref, function () { setFocus(selected || new Date()); });
    var fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });

    function commit(v) {
      if (p.locked) return;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }
    function clear() { commit(null); }

    var trigger = pickerTrigger(p, id, st, h('span', { className: selected ? 'gds-value gds-tnum' : 'gds-placeholder' }, selected ? fmt.format(selected) : (p.placeholder || t('datePicker.placeholder'))), 'calendar', clear);
    var pop = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-pop--fit', role: 'dialog' }, pickerName(p, id, t('datePicker.label'))),
      h(Calendar, {
        value: selected, focus: focus, setFocus: setFocus, locale: p.locale, weekStart: p.weekStart,
        min: fromISO(p.min), max: fromISO(p.max), autoFocus: st.user.current, onClose: st.close,
        onSelect: function (d) { commit(toISO(d)); st.close(); }
      }));
    var trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { clear(); st.btn.current.focus(); }) : null;
    return pickerShell(p, id, st, trigger, pop, trail, inputHidden(p.name, value, p.disabled));
  }, { empty: null, pick: true });
  Input.Date = InputDate;

  // react/components/InputDateRange/InputDateRange.js
  function inputRangeIndex(d) { return d.getFullYear() * 12 + d.getMonth(); }

  function inputRangeFirst(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }

  function inputRangePresets(t) {
    var now = new Date();
    var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return [
      { label: t('dateRange.today'), value: { start: toISO(today), end: toISO(today) } },
      { label: t('dateRange.last7'), value: { start: toISO(addDays(today, -6)), end: toISO(today) } },
      { label: t('dateRange.last30'), value: { start: toISO(addDays(today, -29)), end: toISO(today) } },
      { label: t('dateRange.thisMonth'), value: { start: toISO(inputRangeFirst(today)), end: toISO(new Date(today.getFullYear(), today.getMonth() + 1, 0)) } },
      { label: t('dateRange.lastMonth'), value: { start: toISO(new Date(today.getFullYear(), today.getMonth() - 1, 1)), end: toISO(new Date(today.getFullYear(), today.getMonth(), 0)) } }
    ];
  }

  function inputRangeWide() {
    return typeof window === 'undefined' || !window.matchMedia || window.matchMedia('(min-width: 640px)').matches;
  }

  function InputDateRangeMonth(p) {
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
      return h('button', { type: 'button', className: 'gds-btn gds-btn--ghost gds-cal-nav', 'aria-label': label, onClick: function () { p.onNav(dir); } }, h(Icon, { name: icon }));
    }
    var spacer = h('span', { className: 'gds-cal-nav', 'aria-hidden': true });
    return h('div', { className: 'gds-drp-month' },
      h('div', { className: 'gds-cal-head' },
        p.showPrev ? nav(-1, t('calendar.previous'), 'left') : spacer,
        h('div', { className: 'gds-cal-title', 'aria-live': 'polite' }, title),
        p.showNext ? nav(1, t('calendar.next'), 'right') : spacer),
      h('div', { className: 'gds-cal-grid' },
        cells.slice(0, 7).map(function (d, j) { return h('div', { key: 'w' + j, className: 'gds-cal-wd', 'aria-hidden': true }, wd.format(d)); }),
        cells.map(function (d) {
          if (d.getMonth() !== m) return h('div', { key: toISO(d), className: 'gds-drp-pad', 'aria-hidden': true });
          var isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
          var inside = p.lo && p.hi && d > p.lo && d < p.hi;
          var isToday = sameDay(d, today);
          return h('button', {
            key: toISO(d), type: 'button',
            tabIndex: sameDay(d, p.focus) ? 0 : -1,
            className: cx('gds-day', inside && 'is-range', isToday && 'is-today'),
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

  var InputDateRange = inputField(function InputDateRange(p, ref) {
    var t = useT(), locale = useLocale(p.locale);
    var id = inputId(p);
    var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var start = value && fromISO(value.start), end = value && fromISO(value.end);
    var ws = useState(inputRangeWide), wide = ws[0], setWide = ws[1];
    var vw = useState(inputRangeFirst(start || new Date())), view = vw[0], setView = vw[1];
    var fs = useState(start || new Date()), focus = fs[0], setFocusRaw = fs[1];
    var as = useState(null), anchor = as[0], setAnchor = as[1];
    var hs = useState(null), hover = hs[0], setHover = hs[1];
    var months = useRef(null);
    var st = pickerState(p, ref, function () {
      var f = start || new Date();
      setFocusRaw(f); setView(inputRangeFirst(f)); setAnchor(null);
    }, function () { setAnchor(null); setHover(null); });
    var min = fromISO(p.min), max = fromISO(p.max);
    var presets = p.presets === false ? [] : (p.presets || inputRangePresets(t));
    var span = wide ? 1 : 0;
    var fmt = new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' });

    useEffect(function () {
      if (!window.matchMedia) return;
      var mq = window.matchMedia('(min-width: 640px)');
      function on() { setWide(mq.matches); }
      mq.addEventListener('change', on);
      return function () { mq.removeEventListener('change', on); };
    }, []);

    useEffect(function () {
      var box = months.current; if (!st.open || !box) return;
      if (!st.user.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains('gds-day'))) return;
      var b = box.querySelector('.gds-day[tabindex="0"]'); if (b) b.focus({ preventScroll: true });
    }, [focus.getTime(), st.open]);

    function reveal(d, v) {
      var i = inputRangeIndex(d), lo = inputRangeIndex(v);
      if (i < lo) return inputRangeFirst(d);
      if (i > lo + span) return inputRangeFirst(addMonths(d, -span));
      return v;
    }
    function setFocus(d) {
      if (min && d < min) d = min;
      if (max && d > max) d = max;
      setFocusRaw(d); setView(reveal(d, view));
    }
    function commit(v) {
      if (p.locked) return;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }
    function pick(d) {
      setFocusRaw(d);
      if (!anchor) { setAnchor(d); return; }
      var a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
      commit({ start: toISO(a), end: toISO(b) });
      st.close();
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
      if (d && e.target.classList && e.target.classList.contains('gds-day')) { e.preventDefault(); setFocus(d); }
    }

    var shown = anchor ? (hover || focus) : null;
    var lo = start, hi = end;
    if (anchor) { lo = shown < anchor ? shown : anchor; hi = shown < anchor ? anchor : shown; }
    var label = start && end ? t('dateRange.to', { start: fmt.format(start), end: fmt.format(end) }) : null;
    var panels = [view];
    if (wide) panels.push(addMonths(inputRangeFirst(view), 1));

    var trigger = pickerTrigger(p, id, st, h('span', { className: label ? 'gds-value gds-tnum' : 'gds-placeholder' }, label || p.placeholder || t('dateRange.placeholder')), 'calendar', function () { commit(null); });
    var pop = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-pop--fit gds-drp', role: 'dialog', onKeyDown: onKey }, pickerName(p, id, t('dateRange.label'))),
      presets.length > 0 && h('div', { className: 'gds-drp-presets' },
        presets.map(function (pr) {
          var v = typeof pr.value === 'function' ? pr.value() : pr.value;
          var off = (min && fromISO(v.end) < min) || (max && fromISO(v.start) > max);
          var on = !!value && value.start === v.start && value.end === v.end;
          return h('button', { key: pr.label, type: 'button', className: 'gds-drp-preset', 'aria-pressed': on, disabled: off, onClick: function () { commit(v); st.close(); } }, pr.label);
        })),
      h('div', { className: 'gds-drp-months', ref: months, onPointerLeave: function () { setHover(null); } },
        panels.map(function (mo, i) {
          return h(InputDateRangeMonth, {
            key: i, month: mo, focus: focus, lo: lo, hi: hi, min: min, max: max,
            locale: locale, weekStart: p.weekStart,
            showPrev: i === 0, showNext: i === panels.length - 1,
            onNav: nav, onPick: pick, onHover: setHover
          });
        })));
    var trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { commit(null); st.btn.current.focus(); }) : null;
    var hidden = p.name ? [
      h('input', { key: 's', type: 'hidden', name: p.name + '.start', value: value ? value.start : '', disabled: p.disabled || undefined }),
      h('input', { key: 'e', type: 'hidden', name: p.name + '.end', value: value ? value.end : '', disabled: p.disabled || undefined })
    ] : null;
    return pickerShell(p, id, st, trigger, pop, trail, hidden);
  }, { empty: null, pick: true });
  Input.DateRange = InputDateRange;

  // react/components/InputEmail/InputEmail.js
  function inputEmailValid(v, multiple) {
    return (multiple ? v.split(',') : [v]).every(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim()); });
  }

  var InputEmail = inputField(function InputEmail(p, ref) {
    var t = useT();
    return inputText(p, ref, {
      attrs: { type: 'email', inputMode: 'email', autoComplete: 'email', multiple: p.multiple || undefined },
      check: function (v) { return inputEmailValid(v, p.multiple); },
      message: t('input.invalidEmail')
    });
  }, { empty: '' });
  Input.Email = InputEmail;

  // react/components/InputFile/InputFile.js
  function inputFileSize(b) {
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB';
    return (b / 1048576).toFixed(1) + ' MB';
  }

  // The only place that reads `accept`: the native attribute and the check of a dropped file.
  function inputFileAccept(accept) {
    var rules = Array.isArray(accept) ? accept.map(function (s) { return String(s).trim().toLowerCase(); }).filter(function (r) { return r && r !== '*' && r !== '*/*'; }) : [];
    return {
      attr: rules.length ? rules.join(',') : undefined,
      allows: function (file) {
        if (!rules.length) return true;
        var name = file.name.toLowerCase(), type = (file.type || '').toLowerCase();
        return rules.some(function (r) {
          if (r.charAt(0) === '.') return name.slice(-r.length) === r;
          if (r.slice(-2) === '/*') return type.indexOf(r.slice(0, -1)) === 0;
          return type === r;
        });
      }
    };
  }

  function inputFileSame(a, b) { return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified; }

  function inputFileList(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }

  var InputFile = inputField(function InputFile(p, ref) {
    var t = useT();
    var id = inputId(p), multi = !!p.multiple;
    var vs = useControlled(p.value, p.defaultValue === undefined ? (multi ? [] : null) : p.defaultValue), setValue = vs[1];
    var files = inputFileList(vs[0]);
    var rs = useState([]), rejected = rs[0], setRejected = rs[1];
    var os = useState(false), over = os[0], setOver = os[1];
    var input = useRef(null);
    var compact = p.variant === 'button';
    var prog = p.progress || {};
    var accept = inputFileAccept(p.accept);
    var frozen = p.locked || p.disabled;

    function mirror(list) {
      var el = input.current;
      if (!el || typeof DataTransfer === 'undefined') return;
      var cur = Array.prototype.slice.call(el.files || []);
      if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
      var dt = new DataTransfer();
      list.forEach(function (f) { dt.items.add(f); });
      el.files = dt.files;
    }
    useEffect(function () { mirror(files); });

    function commit(next) {
      var v = multi ? next : (next[0] || null);
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }
    function add(list) {
      if (frozen) return;
      var base = multi ? files.slice() : [];
      var limit = multi ? p.maxFiles : 1;
      var bad = [], added = 0;
      Array.prototype.slice.call(list).forEach(function (f) {
        if (!accept.allows(f)) bad.push(t('fileInput.rejectType', { name: f.name }));
        else if (p.maxSize != null && f.size > p.maxSize) bad.push(t('fileInput.rejectSize', { name: f.name, size: inputFileSize(p.maxSize) }));
        else if (base.some(function (x) { return inputFileSame(x, f); })) return;
        else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t('fileInput.rejectOne', { name: f.name }) : t('fileInput.rejectLimit', { name: f.name, n: limit }));
        else { base.push(f); added++; }
      });
      setRejected(bad);
      if (added) commit(base);
    }
    function removeAt(i) {
      if (p.locked) return;
      setRejected([]);
      commit(files.filter(function (f, k) { return k !== i; }));
    }
    function browse() { if (!frozen && input.current) input.current.click(); }
    function hasFiles(e) { return Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0; }

    var native = h('input', {
      type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true,
      name: p.name, accept: accept.attr, multiple: multi, required: p.required || undefined, disabled: p.disabled || undefined,
      onChange: function (e) {
        var l = Array.prototype.slice.call(e.target.files);
        e.target.value = '';
        add(l);
        mirror(files);
      }
    });
    var trigger = Object.assign(pickerAttrs(p, id), { ref: ref, 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined, onClick: inputChain(p, 'onClick', browse) });

    var top;
    if (compact) {
      var label = !files.length ? t('fileInput.none') : files.length === 1 ? files[0].name : t('fileInput.count', { n: files.length });
      top = h('div', { className: 'gds-file-btn' },
        native,
        h('button', Object.assign(trigger, { type: 'button', className: 'gds-btn gds-btn--secondary gds-btn--md' }), h(Icon, { name: 'upload' }), t(multi ? 'fileInput.chooseMany' : 'fileInput.chooseOne')),
        h('span', { className: cx('gds-file-btn-name', !files.length && 'is-empty'), title: label }, label),
        files.length > 0 && !p.locked && h(IconButton, {
          icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled,
          'aria-label': files.length === 1 ? t('fileInput.remove', { name: files[0].name }) : t('fileInput.removeAll'),
          onClick: function () { setRejected([]); commit([]); }
        }));
    } else {
      top = h('div', {
        className: cx('gds-drop', over && 'is-over', p.disabled && 'is-disabled'),
        onDragEnter: function (e) { if (!hasFiles(e)) return; e.preventDefault(); if (!frozen) setOver(true); },
        onDragOver: function (e) {
          if (!hasFiles(e)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = frozen ? 'none' : 'copy';
          if (!frozen) setOver(true);
        },
        onDragLeave: function (e) { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); },
        onDrop: function (e) { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }
      },
        native,
        h(Icon, { name: 'upload', className: 'gds-drop-icon' }),
        h('div', { className: 'gds-drop-text' }, t('fileInput.drop') + ' ',
          h('button', Object.assign(trigger, { type: 'button', className: 'gds-drop-browse' }), t('fileInput.browse'))));
    }

    return inputWrap(p, id, h(React.Fragment, null,
      top,
      rejected.length > 0 && h('div', { className: 'gds-file-rejected gds-error', role: 'alert' },
        rejected.map(function (m, i) { return h('p', { key: i }, m); })),
      !compact && files.length > 0 && h('ul', { className: 'gds-files', 'aria-label': t('fileInput.list') }, files.map(function (f, i) {
        var s = prog[f.name], busy = s && (s.status === 'uploading' || (!s.status && s.value != null));
        return h('li', { key: f.name + i, className: 'gds-file' },
          h(Icon, { name: 'description', className: 'gds-file-icon' }),
          h('span', { className: 'gds-file-name', title: f.name }, f.name),
          h('span', { className: 'gds-file-size gds-mono' }, inputFileSize(f.size)),
          s && h('span', { className: cx('gds-file-status', s.status === 'done' && 'is-done', s.status === 'error' && 'is-error') },
            busy && s.value != null && h('span', { className: 'gds-mono gds-tnum' }, Math.round(s.value) + '%'),
            s.status === 'done' && [h(Icon, { key: 'i', name: 'check' }), s.message || t('fileInput.uploaded')],
            s.status === 'error' && (s.message || t('fileInput.failed'))),
          !p.locked && h(IconButton, { icon: 'close', variant: 'ghost', size: 'sm', disabled: p.disabled, 'aria-label': t('fileInput.remove', { name: f.name }), onClick: function () { removeAt(i); } }),
          busy && h(Progress, { className: 'gds-file-bar', value: s.value, label: t('fileInput.uploading', { name: f.name }) }));
      }))));
  }, { empty: function (p) { return p.multiple ? [] : null; }, pick: true });
  Input.File = InputFile;

  // react/components/InputMask/InputMask.js
  function defineMasks(defs) { return defs; }

  function inputMaskPreset(name) {
    if (name === 'phone') {
      return {
        mask: brPhoneMask, sanitize: brPhoneStrip, placeholder: '(00) 00000-0000',
        validate: function (raw, t) { var n = brDigits(raw).length; return n === 10 || n === 11 || t('br.phone.invalid'); }
      };
    }
    if (name === 'cpf') {
      return { mask: '000.000.000-00', placeholder: '000.000.000-00', validate: function (raw, t) { return isCpf(raw) || t('br.cpf.invalid'); } };
    }
    if (name === 'cnpj') {
      return { mask: '**.***.***/****-00', uppercase: true, placeholder: '00.000.000/0000-00', validate: function (raw, t) { return isCnpj(raw) || t('br.cnpj.invalid'); } };
    }
    if (name === 'cep') {
      return { mask: '00000-000', placeholder: '00000-000', validate: function (raw, t) { return raw.length === 8 || t('br.cep.invalid'); } };
    }
    return null;
  }

  // Registered name, then preset name, then a one-off mask string or function.
  function inputMaskDef(mask, registry) {
    if (typeof mask === 'function') return { mask: mask };
    if (registry && Object.prototype.hasOwnProperty.call(registry, mask)) return registry[mask];
    return inputMaskPreset(mask) || { mask: mask };
  }

  // Caret index right after the n-th filled slot.
  function inputMaskCaret(mask, raw, n, tokens) {
    if (n <= 0) return 0;
    var m = brResolve(mask, raw), k = 0;
    for (var i = 0; i < m.length; i++) {
      if (brIsSlot(m.charAt(i), tokens) && ++k === n) return i + 1;
    }
    return brFormat(mask, raw, false, tokens).length;
  }

  var InputMask = inputField(function InputMask(p, ref) {
    var id = inputId(p), t = useT();
    var def = inputMaskDef(p.mask, React.useContext(MasksCtx));
    var mask = def.mask, tokens = def.tokens, upper = p.uppercase != null ? !!p.uppercase : !!def.uppercase;
    var sanitize = p.sanitize || def.sanitize;
    var vs = useControlled(p.value, p.defaultValue == null ? '' : p.defaultValue), setValue = vs[1];
    var ts = useState(0), tick = ts[0], setTick = ts[1];
    var bs = useState(false), blurred = bs[0], setBlurred = bs[1];
    var caret = useRef(null), own = useRef(null), setRef = inputRef(ref, own);
    var raw = brClean(mask, String(vs[0] == null ? '' : vs[0]), upper, tokens);
    var slots = brSlots(brResolve(mask, ''), tokens);
    var digitsOnly = slots.every(function (s) { return brToken(tokens, s) === BR_TOKENS['0']; });
    var full = raw.length >= brSlots(brResolve(mask, raw), tokens).length;
    var found = raw && !p.locked && def.validate ? def.validate(raw, t) : true;
    inputReport(p, typeof found === 'string' ? found : '');
    var error = p.error || (typeof found === 'string' && (blurred || full) ? found : undefined);

    React.useLayoutEffect(function () {
      var el = own.current;
      if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    });

    function onChange(e) {
      if (p.locked) return;
      var el = e.target, text = el.value;
      var type = (e.nativeEvent && e.nativeEvent.inputType) || '';
      var paste = type === 'insertFromPaste' || type === 'insertFromDrop';
      var clean = sanitize ? sanitize(text, paste) : text;
      var next = brClean(mask, clean, upper, tokens), n;
      if (clean !== text) n = next.length;
      else {
        n = brClean(mask, text.slice(0, el.selectionStart), upper, tokens).length;
        // Deleting only a separator leaves the raw value as is: remove the digit next to it instead.
        if (next === raw && type === 'deleteContentBackward' && n > 0) { next = raw.slice(0, n - 1) + raw.slice(n); n--; }
        else if (next === raw && type === 'deleteContentForward' && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
      }
      caret.current = inputMaskCaret(mask, next, n, tokens);
      setTick(tick + 1);
      inputCall(p, 'onChange', e);
      if (next === raw) return;
      setValue(next);
      if (p.onValueChange) p.onValueChange(next);
    }

    var q = Object.assign({}, p, {
      error: error,
      onBlur: function (e) { setBlurred(true); if (p.onBlur) p.onBlur(e); }
    });
    var el = h('input', Object.assign(inputAttrs(q, id, {
      type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined,
      placeholder: def.placeholder
    }), {
      ref: setRef, className: 'gds-input', name: undefined, value: brFormat(mask, raw, upper, tokens), onChange: onChange
    }));
    return inputWrap(q, id, h(React.Fragment, null, inputBox(q, el), inputHidden(p.name, raw, p.disabled)), 'gds-masked');
  }, { empty: '' });
  Input.Mask = InputMask;

  // react/components/InputMultiSelect/InputMultiSelect.js
  var InputMultiSelect = inputField(function InputMultiSelect(p, ref) {
    var t = useT();
    var id = inputId(p);
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
    var qs = useState(''), query = qs[0], setQuery = qs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var ms = useState(''), msg = ms[0], setMsg = ms[1];
    var wrap = useRef(null), list = useRef(null), input = useRef(null), setRef = inputRef(ref, input);
    var frozen = p.locked || p.disabled;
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
    var show = open && !full && !frozen;

    useEffect(function () {
      var l = list.current; if (!show || !l) return;
      var el = l.children[act]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [act, show]);

    function change(next) { setValue(next); if (p.onValueChange) p.onValueChange(next); }
    function add(it) {
      if (!it || it.disabled || full || frozen) return;
      change(value.concat([it.value]));
      setMsg(t('multiSelect.added', { name: it.label }));
      setQuery('');
      setActive(0);
    }
    function remove(v) {
      if (frozen) return;
      change(value.filter(function (x) { return x !== v; }));
      setMsg(t('multiSelect.removed', { name: labelOf(v) }));
      if (input.current) input.current.focus();
    }
    function onKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (frozen) return;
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
      else if (k === 'Backspace' && !query && value.length) remove(value[value.length - 1]);
      else if (k === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } else if (query) setQuery(''); }
    }
    function mark(o) {
      var i = q ? norm(o.label).indexOf(q) : -1;
      if (i < 0) return o.label;
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    return inputWrap(p, id, h('div', {
      className: 'gds-pop-wrap', ref: wrap,
      onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) setOpen(false); }
    },
      h('div', {
        className: cx('gds-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
        onClick: function (e) { if (frozen) return; if (!e.target.closest('button') && input.current) { input.current.focus(); setOpen(true); } }
      },
        value.map(function (v) {
          var label = labelOf(v);
          return h('span', { key: v, className: 'gds-tag' },
            h('span', { className: 'gds-tag-label', title: label }, label),
            !p.locked && h('button', { type: 'button', className: 'gds-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
        }),
        h('input', Object.assign(inputAttrs(p, id, { type: 'text', autoComplete: 'off' }), {
          ref: setRef, name: undefined, required: undefined, className: 'gds-ms-input', role: 'combobox', 'aria-required': p.required || undefined,
          'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
          'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
          placeholder: value.length ? undefined : p.placeholder, value: query,
          onChange: inputChain(p, 'onChange', function (e) { if (frozen) return; setQuery(e.target.value); setOpen(true); setActive(0); }),
          onKeyDown: onKey
        }))),
      show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p['aria-label'], 'aria-labelledby': !p['aria-label'] && p.label ? id + '-label' : undefined, ref: list, className: 'gds-pop gds-list' },
        items.length ? items.map(function (o, i) {
          return h('li', {
            key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
            className: cx('gds-option', i === act && 'is-active'),
            onPointerMove: function () { if (!o.disabled) setActive(i); },
            onPointerDown: function (e) { e.preventDefault(); },
            onClick: function () { add(o); }
          }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
        }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
      h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg),
      inputHidden(p.name, value, p.disabled)));
  }, { empty: [], pick: true });
  Input.MultiSelect = InputMultiSelect;

  // react/components/InputNumber/InputNumber.js
  function inputNumberDecimals(n) {
    var m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
    return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
  }

  function inputNumberSeps(locale) {
    var seps = { dec: '.', group: ',' };
    new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach(function (x) {
      if (x.type === 'decimal') seps.dec = x.value;
      else if (x.type === 'group') seps.group = x.value;
    });
    return seps;
  }

  function inputNumberParse(text, seps) {
    var s = text.replace(/[\s  ]/g, '');
    if (!s) return null;
    if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join('').replace(seps.dec, '.');
    else if (seps.group === '.') { if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split('.').join(''); }
    else s = s.split(seps.group).join('');
    return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
  }

  var InputNumber = inputField(function InputNumber(p, ref) {
    var t = useT();
    var id = inputId(p);
    var step = p.step || 1, locale = useLocale(p.locale) || 'en-US';
    var digits = p.precision != null ? p.precision : inputNumberDecimals(step);
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var seps = inputNumberSeps(locale);
    function fmt(n) {
      if (n == null) return '';
      return new Intl.NumberFormat(locale, {
        minimumFractionDigits: p.precision != null ? p.precision : 0,
        maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
      }).format(n);
    }
    var ts = useState(function () { return fmt(value); }), text = ts[0], setText = ts[1];
    var editing = useRef(false), cur = useRef(value), input = useRef(null), delay = useRef(0), tick = useRef(0);
    var setRef = inputRef(ref, input);
    var frozen = p.locked || p.disabled;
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
      if (p.onValueChange) p.onValueChange(n);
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
      if (e.button !== 0 || frozen) return;
      if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
      if (input.current) input.current.focus();
      stop();
      stepBy(dir);
      delay.current = setTimeout(function () {
        tick.current = setInterval(function () { if (!stepBy(dir)) stop(); }, 60);
      }, 400);
    }
    function onText(e) {
      if (p.locked) return;
      var s = e.target.value, n = inputNumberParse(s, seps);
      setText(s);
      if (n === null) emit(null);
      else if (!isNaN(n)) emit(n);
    }
    function onBlur(e) {
      editing.current = false;
      if (!p.locked) {
        var n = inputNumberParse(text, seps);
        if (n === null) { emit(null); setText(''); }
        else if (isNaN(n)) setText(fmt(cur.current));
        else {
          n = clampv(p.precision != null ? snap(n) : n);
          emit(n);
          setText(fmt(n));
        }
      }
      inputCall(p, 'onBlur', e);
    }
    function onKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked || e.altKey || e.ctrlKey || e.metaKey) return;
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
        icon: icon, 'aria-label': label, className: 'gds-num-btn', tabIndex: -1, disabled: p.disabled,
        'aria-disabled': off || p.locked || undefined,
        onMouseDown: function (e) { e.preventDefault(); },
        onPointerDown: function (e) { start(dir, e); },
        onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
        onClick: function (e) { if (e.detail === 0 && !off && !p.locked) stepBy(dir); }
      });
    }

    return inputWrap(p, id, h('div', { className: 'gds-num' },
      stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
      p.prefix && inputAddon(p.prefix),
      h('input', Object.assign(inputAttrs(p, id, { type: 'text', inputMode: 'decimal', autoComplete: 'off' }), {
        ref: setRef, className: 'gds-input gds-num-input', role: 'spinbutton', name: undefined, value: text,
        'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
        'aria-valuetext': value == null ? undefined : fmt(value),
        onFocus: function (e) { editing.current = true; inputCall(p, 'onFocus', e); }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
      })),
      p.suffix && inputAddon(p.suffix),
      stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax),
      inputHidden(p.name, value, p.disabled)));
  }, { empty: null });
  Input.Number = InputNumber;

  // react/components/InputOTP/InputOTP.js
  var InputOTP = inputField(function InputOTP(p, ref) {
    var t = useT();
    var len = p.length || 6, id = inputId(p);
    var alnum = p.pattern === 'alphanumeric';
    var vs = useControlled(p.value, p.defaultValue || ''), value = vs[0], setValue = vs[1];
    var refs = useRef([]), first = useRef(null), setFirst = inputRef(ref, first), pending = useRef(null);
    useEffect(function () { if (pending.current != null) { focusAt(pending.current); pending.current = null; } }, [value]);
    function clean(s) { return (alnum ? s.replace(/[^0-9a-z]/gi, '').toUpperCase() : s.replace(/\D/g, '')); }
    function update(v) {
      v = v.slice(0, len);
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
      if (v.length === len && p.onComplete) p.onComplete(v);
    }
    function focusAt(i) { var at = Math.max(0, Math.min(len - 1, i)), el = at === 0 ? first.current : refs.current[at]; if (el) { el.focus(); el.select(); } }
    function onChange(i, e) {
      if (p.locked) return;
      var s = clean(e.target.value), old = value.charAt(i);
      if (!s) {
        if (!e.target.value && old) update(value.slice(0, i) + value.slice(i + 1));
        return;
      }
      if (old && s.length > 1 && s.charAt(0) === old) s = s.slice(1);
      var at = Math.min(i, value.length);
      pending.current = at + s.length;
      update(value.slice(0, at) + s + value.slice(at + s.length));
    }
    function onKey(i, e) {
      inputCall(p, 'onKeyDown', e);
      if (e.key === 'Backspace') {
        e.preventDefault();
        if (p.locked) return;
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

    return inputWrap(p, id, h('div', { className: 'gds-otp', role: 'group', 'aria-label': p['aria-label'] || (p.label ? undefined : t('otp.label')), 'aria-labelledby': !p['aria-label'] && p.label ? id + '-label' : undefined, 'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined, 'data-testid': p['data-testid'] },
      groups.map(function (cellsOf, gi) {
        return h(React.Fragment, { key: gi },
          gi > 0 && h('span', { className: 'gds-otp-sep', 'aria-hidden': true }),
          h('div', { className: 'gds-otp-group' }, cellsOf.map(function (ci) {
            return h('input', Object.assign(inputAttrs(p, ci === 0 ? id : undefined, { inputMode: alnum ? 'text' : 'numeric' }), {
              key: ci, ref: ci === 0 ? setFirst : function (el) { refs.current[ci] = el; },
              className: 'gds-input gds-otp-cell', value: value.charAt(ci),
              name: undefined, placeholder: undefined, autoComplete: ci === 0 ? 'one-time-code' : 'off', 'aria-label': t('otp.character', { i: ci + 1, n: len }),
              'data-testid': undefined, 'aria-describedby': undefined,
              onFocus: function (e) {
                if (ci > value.length) focusAt(value.length); else e.target.select();
                inputCall(p, 'onFocus', e);
              },
              onChange: function (e) { onChange(ci, e); },
              onKeyDown: function (e) { onKey(ci, e); }
            }));
          })));
      }),
      inputHidden(p.name, value, p.disabled)));
  }, { empty: '' });
  Input.OTP = InputOTP;

  // react/components/InputPassword/InputPassword.js
  var InputPassword = inputField(function InputPassword(p, ref) {
    var t = useT();
    var ss = useState(false), shown = ss[0], setShown = ss[1];
    return inputText(p, ref, {
      attrs: { type: shown ? 'text' : 'password' },
      trail: function () {
        return h(IconButton, {
          icon: shown ? 'visibility_off' : 'visibility', 'aria-label': t('input.showPassword'),
          'aria-pressed': shown, disabled: p.disabled, onClick: function () { setShown(!shown); }
        });
      }
    });
  }, { empty: '' });
  Input.Password = InputPassword;

  // react/components/InputPhoto/InputPhoto.js
  function inputPhotoConstraints(camera) {
    if (camera === 'front') return { video: { facingMode: { ideal: 'user' } }, audio: false };
    if (camera === 'back' || !camera) return { video: { facingMode: { ideal: 'environment' } }, audio: false };
    return { video: { deviceId: { exact: camera } }, audio: false };
  }

  function inputPhotoError(e, custom) {
    var n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') return 'photo.denied';
    if (n === 'NotReadableError' || n === 'TrackStartError' || n === 'AbortError') return 'photo.busy';
    if (n === 'OverconstrainedError' || n === 'NotFoundError' || n === 'DevicesNotFoundError') return custom ? 'photo.gone' : 'photo.noCamera';
    return 'photo.failed';
  }

  function inputPhotoStop(stream) {
    if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); });
  }

  var InputPhoto = inputField(function InputPhoto(p, ref) {
    var t = useT();
    var id = inputId(p);
    var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), file = vs[0], setValue = vs[1];
    var ss = useState('idle'), stage = ss[0], setStage = ss[1];
    var es = useState(null), err = es[0], setErr = es[1];
    var cs = useState([]), cams = cs[0], setCams = cs[1];
    var as = useState(''), active = as[0], setActive = as[1];
    var shs = useState(null), shot = shs[0], setShot = shs[1];
    var us = useState(null), url = us[0], setUrl = us[1];
    var rs = useState(false), ready = rs[0], setReady = rs[1];
    var ms = useState(false), mirror = ms[0], setMirror = ms[1];
    var frozen = !!(p.locked || p.disabled);
    var input = useRef(null), main = useRef(null), video = useRef(null), stream = useRef(null);
    var run = useRef(0), focusNext = useRef(false), seen = useRef('');
    var cam = useRef(p.camera), running = useRef(null), track = useRef({ id: '', label: '' });
    var setMain = inputRef(ref, main);
    var onCams = useRef(null);
    onCams.current = p.onCamerasChange;

    function stop() {
      run.current++;
      inputPhotoStop(stream.current);
      stream.current = null;
    }
    function reset() {
      stop();
      setStage('idle');
      setShot(null);
    }
    useEffect(function () { return stop; }, []);
    useEffect(function () { if (frozen) reset(); }, [frozen]);

    useEffect(function () {
      if (!file) { setUrl(null); return undefined; }
      var u = URL.createObjectURL(file);
      setUrl(u);
      return function () { URL.revokeObjectURL(u); };
    }, [file]);
    useEffect(function () {
      if (!shot) return undefined;
      return function () { URL.revokeObjectURL(shot.url); };
    }, [shot]);

    useEffect(function () {
      var el = input.current;
      if (!el || typeof DataTransfer === 'undefined') return;
      var cur = Array.prototype.slice.call(el.files || []);
      var list = file ? [file] : [];
      if (cur.length === list.length && cur.every(function (f, i) { return f === list[i]; })) return;
      var dt = new DataTransfer();
      list.forEach(function (f) { dt.items.add(f); });
      el.files = dt.files;
    });

    useEffect(function () {
      if (!focusNext.current) return;
      focusNext.current = false;
      if (main.current) main.current.focus();
    }, [stage, shot, file]);

    function listCameras(mine) {
      var md = navigator.mediaDevices;
      if (!md || !md.enumerateDevices) return;
      md.enumerateDevices().then(function (all) {
        if (mine !== run.current) return;
        var list = all.filter(function (d) { return d.kind === 'videoinput'; }).map(function (d, i) {
          return { id: d.deviceId, label: d.label || t('photo.camera', { n: i + 1 }) };
        });
        setCams(list);
        if (!track.current.id && track.current.label) {
          var hit = list.filter(function (c) { return c.label === track.current.label; })[0];
          if (hit) setActive(hit.id);
        }
        var key = JSON.stringify(list);
        if (key !== seen.current) {
          seen.current = key;
          if (onCams.current) onCams.current(list);
        }
      }, function () {});
    }

    function lost(mine, key) {
      if (mine !== run.current) return;
      stop();
      setShot(null);
      setStage('idle');
      setErr(key);
    }

    function start(camera) {
      if (frozen) return;
      var md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
      stop();
      setShot(null);
      setReady(false);
      if (!md || !md.getUserMedia) {
        setErr(window.isSecureContext === false ? 'photo.insecure' : 'photo.noCamera');
        setStage('idle');
        return;
      }
      var want = camera === undefined ? cam.current : camera;
      var custom = want !== 'front' && want !== 'back' && !!want;
      cam.current = want;
      var mine = ++run.current;
      setErr(null);
      setStage('starting');
      var req;
      try { req = md.getUserMedia(inputPhotoConstraints(want)); } catch (e) { req = Promise.reject(e); }
      req.then(function (s) {
        if (mine !== run.current) { inputPhotoStop(s); return; }
        stream.current = s;
        running.current = want;
        var tr = s.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
        track.current = { id: st.deviceId || '', label: (tr && tr.label) || '' };
        setActive(track.current.id);
        setMirror(st.facingMode === 'user');
        if (tr && tr.addEventListener) tr.addEventListener('ended', function () { lost(mine, 'photo.noCamera'); });
        setStage('live');
        listCameras(mine);
      }, function (e) {
        if (mine !== run.current) return;
        if (custom) cam.current = p.camera;
        setErr(inputPhotoError(e, custom));
        setStage('idle');
      });
    }

    var camProp = useRef(p.camera);
    useEffect(function () {
      if (camProp.current === p.camera) return;
      camProp.current = p.camera;
      cam.current = p.camera;
      if ((stage === 'live' || stage === 'starting') && !shot) start(p.camera);
    }, [p.camera]);

    useEffect(function () {
      var md = typeof navigator !== 'undefined' ? navigator.mediaDevices : null;
      if (stage !== 'live' || !md || !md.addEventListener) return undefined;
      function changed() { listCameras(run.current); }
      md.addEventListener('devicechange', changed);
      return function () { md.removeEventListener('devicechange', changed); };
    }, [stage]);

    function attach(el) {
      video.current = el;
      if (el && stream.current && el.srcObject !== stream.current) {
        el.srcObject = stream.current;
        var pl = el.play && el.play();
        if (pl && pl.catch) pl.catch(function () {});
      }
    }

    function capture() {
      var v = video.current;
      if (frozen || !ready) return;
      if (!v || !v.videoWidth) { setErr('photo.failed'); return; }
      var mine = run.current;
      var cv = document.createElement('canvas');
      cv.width = v.videoWidth;
      cv.height = v.videoHeight;
      cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
      cv.toBlob(function (blob) {
        if (mine !== run.current) return;
        if (!blob) { setErr('photo.failed'); return; }
        var now = Date.now();
        var f = new File([blob], 'photo-' + now + '.jpg', { type: 'image/jpeg', lastModified: now });
        focusNext.current = true;
        setErr(null);
        setShot({ file: f, url: URL.createObjectURL(f) });
      }, 'image/jpeg', 0.92);
    }
    function confirm() {
      if (frozen || !shot) return;
      var f = shot.file;
      stop();
      focusNext.current = true;
      setShot(null);
      setStage('idle');
      setValue(f);
      if (p.onValueChange) p.onValueChange(f);
    }
    function retake() {
      if (frozen) return;
      focusNext.current = true;
      if (!shot) start();
      else if (running.current !== cam.current) start();
      else setShot(null);
    }
    function cancel() {
      focusNext.current = true;
      reset();
    }
    function remove() {
      if (p.locked) return;
      focusNext.current = true;
      setValue(null);
      if (p.onValueChange) p.onValueChange(null);
    }

    var trigger = Object.assign(pickerAttrs(p, id), { ref: setMain, type: 'button', 'aria-readonly': undefined, 'aria-disabled': p.locked || undefined });
    function btn(cls, onClick) {
      return Object.assign({}, trigger, { className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', onClick: inputChain(p, 'onClick', onClick) });
    }
    function plain(cls, label, icon, onClick, extra) {
      return h('button', Object.assign({ type: 'button', className: 'gds-btn gds-btn--' + cls + ' gds-btn--md', disabled: p.disabled || undefined, 'aria-disabled': p.locked || undefined, onClick: function () { if (!frozen) onClick(); } }, extra),
        h(Icon, { name: icon }), label);
    }

    var say = err ? t(err) : (stage !== 'idle' && !ready && !shot) ? t('photo.starting') : shot ? t('photo.alt') : '';
    var frame, bar;
    if (stage === 'live' || stage === 'starting') {
      var review = !!shot;
      frame = [
        h('video', {
          key: 'v', ref: attach, className: cx('gds-photo-media', mirror && 'gds-photo-mirror'), playsInline: true, muted: true, autoPlay: true, 'aria-hidden': true,
          onLoadedMetadata: function () { setReady(true); }, onPlaying: function () { setReady(true); }
        }),
        review && h('img', { key: 'i', className: 'gds-photo-media gds-photo-shot', src: shot.url, alt: t('photo.alt') }),
        !ready && h('div', { key: 's', className: 'gds-photo-status', 'aria-hidden': true }, h(Spinner, { size: 'sm', label: null }), t('photo.starting'))
      ];
      bar = review
        ? [h('button', Object.assign(btn('primary', confirm), { key: 'u' }), h(Icon, { name: 'check' }), t('photo.use')), plain('secondary', t('photo.retake'), 'replay', retake, { key: 'r' })]
        : [
          h('button', Object.assign(btn('primary', capture), { key: 'c', 'aria-disabled': p.locked || !ready || undefined }), h(Icon, { name: 'photo_camera' }), t('photo.capture')),
          cams.length > 1 && h('div', { key: 'w', className: 'gds-native gds-photo-switch' },
            h('select', {
              className: 'gds-input gds-native-select', value: active, 'aria-label': t('photo.switch'),
              onChange: function (e) { start(e.target.value); }
            }, cams.map(function (c) { return h('option', { key: c.id, value: c.id }, c.label); })),
            h(Icon, { name: 'cameraswitch', className: 'gds-native-icon' })),
          plain('ghost', t('photo.cancel'), 'close', cancel, { key: 'x' })
        ];
    } else if (file) {
      frame = url && h('img', { className: 'gds-photo-media', src: url, alt: t('photo.alt') });
      bar = [h('button', Object.assign(btn('secondary', retake), { key: 'r' }), h(Icon, { name: 'replay' }), t('photo.retake')),
        !p.locked && plain('ghost', t('photo.remove'), 'delete', remove, { key: 'd' })];
    } else {
      frame = h('div', { className: 'gds-photo-empty' },
        h(Icon, { name: 'photo_camera', className: 'gds-photo-icon' }),
        h('button', btn('secondary', function () { focusNext.current = true; start(); }), t('photo.take')));
      bar = null;
    }

    return inputWrap(p, id, h('div', { className: cx('gds-photo', p.disabled && 'is-disabled') },
      h('input', { type: 'file', ref: input, className: 'gds-file-native', tabIndex: -1, 'aria-hidden': true, name: p.name, accept: 'image/jpeg', disabled: p.disabled || undefined }),
      h('div', { className: cx('gds-photo-frame', stage !== 'idle' && 'is-live', stage === 'idle' && !file && 'is-empty') }, frame),
      bar && h('div', { className: 'gds-photo-bar' }, bar),
      h('p', { className: cx('gds-photo-msg', err ? 'gds-error' : 'gds-sr'), 'aria-live': 'polite' }, say)));
  }, { empty: null, pick: true });
  Input.Photo = InputPhoto;

  // react/components/InputRadio/InputRadio.js
  var InputRadio = inputField(function InputRadio(p, ref) {
    var id = inputId(p), auto = useId(), name = p.name || auto;
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var stop = inputGroupStop(opts, function (v) { return v === value; });
    var frozen = p.locked || p.disabled;
    function onKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (p.locked) inputLockKeys(e);
    }
    var group = h('fieldset', Object.assign(inputGroupAttrs(p, id), {
      className: cx('gds-radios', p.orientation === 'horizontal' && 'is-row'), role: 'radiogroup',
      'aria-required': p.required || undefined, 'aria-readonly': p.locked || undefined, onKeyDown: onKey
    }),
      p.label && h('legend', { className: 'gds-label' }, p.label),
      opts.map(function (o, i) {
        return h('label', { key: o.value, className: cx('gds-check', (o.disabled || p.disabled) && 'is-disabled') },
          h('input', {
            type: 'radio', name: name, value: o.value, checked: value === o.value, disabled: o.disabled || p.disabled || undefined,
            ref: i === stop ? ref : undefined, autoFocus: i === stop ? p.autoFocus : undefined, className: 'gds-check-input',
            onChange: function () {
              if (frozen) return;
              setValue(o.value);
              if (p.onValueChange) p.onValueChange(o.value);
            }
          }),
          h('span', { className: 'gds-radio-dot', 'aria-hidden': true }),
          h('span', { className: 'gds-check-label' }, o.label));
      }));
    return inputWrap(Object.assign({}, p, { label: null }), id, group);
  }, { empty: null, pick: true });
  Input.Radio = InputRadio;

  // react/components/InputSearch/InputSearch.js
  var InputSearch = inputField(function InputSearch(p, ref) {
    var t = useT();
    return inputText(p, ref, {
      attrs: { type: 'search', inputMode: 'search', enterKeyHint: 'search' },
      cls: 'gds-search',
      lead: function () { return inputAddon(h(Icon, { name: 'search' })); },
      trail: function (c) {
        return c.value && !p.locked && !p.disabled
          ? h(IconButton, { icon: 'close', 'aria-label': t('input.clearSearch'), onClick: function () { c.set(''); c.focus(); } })
          : null;
      },
      keydown: function (e, c) {
        if (e.key === 'Escape' && c.value) { e.preventDefault(); e.stopPropagation(); c.set(''); }
      }
    });
  }, { empty: '' });
  Input.Search = InputSearch;

  // react/components/InputSelect/InputSelect.js
  var InputSelectNative = React.forwardRef(function InputSelectNative(p, ref) {
    var id = inputId(p);
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var el = h('select', Object.assign(inputAttrs(p, id), {
      ref: ref, className: 'gds-input gds-native-select', value: value == null ? '' : value, placeholder: undefined,
      onChange: inputChain(p, 'onChange', function (e) {
        if (p.locked) return;
        var v = e.target.value === '' ? null : e.target.value;
        setValue(v);
        if (p.onValueChange) p.onValueChange(v);
      }),
      onMouseDown: inputChain(p, 'onMouseDown', function (e) { if (p.locked) { e.preventDefault(); e.currentTarget.focus(); } }),
      onKeyDown: function (e) {
        inputCall(p, 'onKeyDown', e);
        if (p.locked) inputLockKeys(e, true);
      }
    }),
      (p.placeholder || value == null) && h('option', { value: '', disabled: !!p.placeholder }, p.placeholder),
      (p.options || []).map(function (o) { return h('option', { key: o.value, value: o.value, disabled: o.disabled }, o.label); }));
    return inputWrap(p, id, inputBox(p, h('div', { className: 'gds-native' }, el, h(Icon, { name: 'caret', className: 'gds-native-icon' }))));
  });

  var InputSelectList = React.forwardRef(function InputSelectList(p, ref) {
    var t = useT();
    var id = inputId(p);
    var opts = p.options || [];
    var vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
    var as = useState(0), active = as[0], setActive = as[1];
    var wrap = useRef(null), btn = useRef(null), list = useRef(null), userOpen = useRef(false);
    var setRef = inputRef(ref, btn);
    var frozen = p.locked || p.disabled, show = open && !frozen;
    useDismiss(wrap, show, function () { setOpen(false); });
    useEffect(function () { if (frozen && open) setOpen(false); }, [frozen]);
    var selected = opts.find(function (o) { return o.value === value; });

    useEffect(function () { if (show && userOpen.current && list.current) list.current.focus({ preventScroll: true }); }, [show]);
    useEffect(function () {
      var l = list.current; if (!show || !l) return;
      var el = l.children[active]; if (!el) return;
      if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
      else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
    }, [active, show]);

    function openList() {
      var i = opts.findIndex(function (o) { return o.value === value; });
      setActive(i < 0 ? 0 : i);
      userOpen.current = true;
      setOpen(true);
    }
    function close() { setOpen(false); if (btn.current) btn.current.focus(); }
    function choose(o) {
      if (!o || o.disabled) return;
      if (o.value !== value) {
        setValue(o.value);
        if (p.onValueChange) p.onValueChange(o.value);
      }
      close();
    }
    function move(dir) {
      var i = active;
      for (var k = 0; k < opts.length; k++) { i = (i + dir + opts.length) % opts.length; if (!opts[i].disabled) break; }
      setActive(i);
    }
    function edge(dir) {
      var i = dir > 0 ? 0 : opts.length - 1;
      while (i >= 0 && i < opts.length && opts[i].disabled) i += dir;
      return i >= 0 && i < opts.length ? i : active;
    }
    function onTrigKey(e) {
      inputCall(p, 'onKeyDown', e);
      if (!frozen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) >= 0) { e.preventDefault(); openList(); }
    }
    function onListKey(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(edge(1)); }
      else if (e.key === 'End') { e.preventDefault(); setActive(edge(-1)); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opts[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') setOpen(false);
    }

    var trigger = h('button', Object.assign(inputAttrs(p, id, { type: 'button' }), {
      ref: setRef, name: undefined, placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
      className: 'gds-input gds-trigger', role: 'combobox', 'aria-required': p.required || undefined,
      'aria-haspopup': 'listbox', 'aria-expanded': show, 'aria-controls': show ? id + '-l' : undefined,
      onClick: inputChain(p, 'onClick', function () { if (frozen) return; if (open) setOpen(false); else openList(); }),
      onKeyDown: onTrigKey
    }),
      h('span', { className: selected ? 'gds-value' : 'gds-placeholder' }, selected ? selected.label : (p.placeholder || t('select.placeholder'))),
      h(Icon, { name: 'caret' }));

    return inputWrap(p, id, h('div', { className: 'gds-pop-wrap', ref: wrap },
      inputBox(p, trigger),
      show && h('ul', {
        className: 'gds-pop gds-list', id: id + '-l', role: 'listbox', ref: list, tabIndex: -1,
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
      })),
      inputHidden(p.name, value, p.disabled)));
  });

  var InputSelect = inputField(function InputSelect(p, ref) {
    return h(p.native ? InputSelectNative : InputSelectList, Object.assign({}, p, { ref: ref }));
  }, { empty: null, pick: true });
  Input.Select = InputSelect;

  // react/components/InputSlider/InputSlider.js
  var InputSlider = inputField(function InputSlider(p, ref) {
    var id = inputId(p);
    var min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
    var vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
    var pct = max > min ? (value - min) / (max - min) * 100 : 0;
    var head = (p.label || p.showValue !== false) && h('div', { className: 'gds-slider-head' },
      p.label && h('label', { className: 'gds-label', htmlFor: id }, p.label),
      p.showValue !== false && h('output', { className: 'gds-slider-val', htmlFor: id }, p.format ? p.format(value) : value));
    var el = h('input', Object.assign(inputAttrs(p, id), {
      type: 'range', ref: ref, min: min, max: max, step: p.step || 1, value: value, className: 'gds-slider', style: { '--p': pct + '%' },
      placeholder: undefined, autoComplete: undefined, required: undefined, readOnly: undefined,
      'aria-valuetext': p.format ? String(p.format(value)) : undefined,
      onChange: inputChain(p, 'onChange', function (e) {
        if (p.locked) return;
        var v = +e.target.value;
        setValue(v);
        if (p.onValueChange) p.onValueChange(v);
      }),
      onMouseDown: inputChain(p, 'onMouseDown', function (e) { if (p.locked) { e.preventDefault(); e.currentTarget.focus(); } }),
      onKeyDown: function (e) {
        inputCall(p, 'onKeyDown', e);
        if (p.locked) inputLockKeys(e);
      }
    }));
    return inputWrap(Object.assign({}, p, { label: null }), id, h(React.Fragment, null, head, el));
  }, { empty: function (p) { return p.min == null ? 0 : p.min; }, pick: true });
  Input.Slider = InputSlider;

  // react/components/InputSwitch/InputSwitch.js
  var InputSwitch = inputField(function InputSwitch(p, ref) {
    var id = inputId(p);
    var vs = useControlled(p.value, !!p.defaultValue), on = vs[0], setOn = vs[1];
    var frozen = p.locked || p.disabled;
    var row = h('div', { className: cx('gds-switch-row', p.disabled && 'is-disabled') },
      h('button', Object.assign(inputAttrs(p, id, { type: 'button' }), {
        ref: ref, role: 'switch', className: 'gds-switch', name: undefined, placeholder: undefined, autoComplete: undefined,
        required: undefined, readOnly: undefined, 'aria-required': p.required || undefined, 'aria-checked': on,
        onClick: inputChain(p, 'onClick', function () {
          if (frozen) return;
          setOn(!on);
          if (p.onValueChange) p.onValueChange(!on);
        })
      }), h('span', { className: 'gds-switch-thumb' })),
      p.label && h('label', { htmlFor: id, className: 'gds-check-label' }, p.label));
    var native = p.nativeProps && p.nativeProps.value;
    return inputWrap(Object.assign({}, p, { label: null }), id, h(React.Fragment, null, row, on && inputHidden(p.name, native || 'on', p.disabled)));
  }, { empty: false, pick: true });
  Input.Switch = InputSwitch;

  // react/components/InputTel/InputTel.js
  var InputTel = React.forwardRef(function InputTel(p, ref) {
    return h(InputMask, Object.assign({ autoComplete: 'tel-national' }, omit(p, ['showCountryCode', 'nativeProps']), {
      ref: ref,
      mask: p.mask || 'phone',
      prefix: p.showCountryCode ? '+55' : p.prefix,
      nativeProps: Object.assign({ type: 'tel', inputMode: 'tel' }, p.nativeProps)
    }));
  });
  Input.Tel = InputTel;

  // react/components/InputTextArea/InputTextArea.js
  var InputTextArea = inputField(function InputTextArea(p, ref) {
    return inputText(p, ref, { tag: 'textarea', attrs: { rows: 4 }, cls: 'gds-textarea' });
  }, { empty: '' });
  Input.TextArea = InputTextArea;

  // react/components/InputTime/InputTime.js
  function inputTimeMinutes(s) {
    var m = /^(\d\d):(\d\d)$/.exec(s || '');
    return m ? +m[1] * 60 + +m[2] : null;
  }

  var InputTime = inputField(function InputTime(p, ref) {
    var t = useT();
    var id = inputId(p);
    var step = p.step || 15;
    var vs = useControlled(p.value, p.defaultValue === undefined ? null : p.defaultValue), value = vs[0], setValue = vs[1];
    var st = pickerState(p, ref);
    var pop = useRef(null);
    var parts = value ? value.split(':') : [], hh = parts[0], mm = parts[1];
    var lo = inputTimeMinutes(p.min), hi = inputTimeMinutes(p.max);
    var hours = [], mins = [];
    for (var i = 0; i < 24; i++) hours.push(pad(i));
    for (var j = 0; j < 60; j += step) mins.push(pad(j));

    function ok(h24, m) {
      var n = +h24 * 60 + +m;
      return (lo == null || n >= lo) && (hi == null || n <= hi);
    }
    function firstMin(h24) { return mins.filter(function (m) { return ok(h24, m); })[0]; }
    function hourOff(x) { return firstMin(x) === undefined; }

    useEffect(function () {
      if (!st.open || !pop.current) return;
      pop.current.querySelectorAll('.gds-time-col').forEach(function (col) {
        var s = col.querySelector('[aria-pressed="true"]');
        if (!s) return;
        var head = col.querySelector('.gds-time-head').offsetHeight, row = s.offsetHeight;
        var rows = Math.floor((col.clientHeight - head) / row);
        col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
      });
      if (st.user.current) {
        var f = pop.current.querySelector('[aria-pressed="true"]') || pop.current.querySelector('.gds-time-opt:not(:disabled)');
        if (f) f.focus({ preventScroll: true });
      }
    }, [st.open]);

    function commit(v) {
      if (p.locked) return;
      setValue(v);
      if (p.onValueChange) p.onValueChange(v);
    }
    function pickHour(x) {
      commit(x + ':' + (mm && ok(x, mm) ? mm : firstMin(x)));
    }
    function pickMinute(x) {
      var h24 = hh || hours.filter(function (k) { return ok(k, x); })[0];
      commit(h24 + ':' + x);
      st.close();
    }
    function onKey(e) {
      var el = e.target;
      if (e.key === 'Escape') { e.preventDefault(); st.close(); return; }
      if (el.classList.contains('gds-time-opt') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        var n = e.key === 'ArrowDown' ? el.nextElementSibling : el.previousElementSibling;
        while (n && n.disabled) n = e.key === 'ArrowDown' ? n.nextElementSibling : n.previousElementSibling;
        if (n && n.classList.contains('gds-time-opt')) n.focus();
      }
    }
    function column(label, items, current, off, pick) {
      return h('div', { className: 'gds-time-col', role: 'group', 'aria-label': label },
        h('div', { className: 'gds-time-head', 'aria-hidden': true }, label),
        items.map(function (x) {
          return h('button', { key: x, type: 'button', className: 'gds-time-opt', 'aria-pressed': x === current, disabled: off(x), onClick: function () { pick(x); } }, x);
        }));
    }

    var trigger = pickerTrigger(p, id, st, h('span', { className: value ? 'gds-value gds-mono' : 'gds-placeholder' }, value || p.placeholder || '--:--'), 'clock', function () { commit(null); });
    var popover = st.open && h('div', Object.assign({ id: id + '-pop', className: 'gds-pop gds-time', ref: pop, role: 'dialog', onKeyDown: onKey }, pickerName(p, id, t('timePicker.label'))),
      column(p.hourLabel || t('timePicker.hour'), hours, hh, hourOff, pickHour),
      column(p.minuteLabel || t('timePicker.minute'), mins, mm, function (x) { return hh ? !ok(hh, x) : hours.every(function (k) { return !ok(k, x); }); }, pickMinute));
    var trail = value != null && !st.frozen ? pickerClear(t('inputPicker.clear'), function () { commit(null); st.btn.current.focus(); }) : null;
    return pickerShell(p, id, st, trigger, popover, trail, inputHidden(p.name, value, p.disabled));
  }, { empty: null, pick: true });
  Input.Time = InputTime;

  // react/components/InputUrl/InputUrl.js
  var InputUrl = inputField(function InputUrl(p, ref) {
    var t = useT();
    return inputText(p, ref, {
      attrs: { type: 'url', inputMode: 'url' },
      check: function (v) { return /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i.test(v.trim()); },
      message: t('input.invalidUrl')
    });
  }, { empty: '' });
  Input.Url = InputUrl;

  // react/components/InstallPrompt/InstallPrompt.js
  function pwaSubscribe(f) {
    pwaSubs.push(f);
    return function () { pwaSubs = pwaSubs.filter(function (x) { return x !== f; }); };
  }

  function pwaUse() {
    var s = useState(0), set = s[1];
    useEffect(function () { return pwaSubscribe(function () { set(function (n) { return n + 1; }); }); }, []);
  }

  function InstallPrompt(p) {
    var t = useT();
    var ms = useState(false), mounted = ms[0], setMounted = ms[1];
    var gone = useState(false), hidden = gone[0], setHidden = gone[1];
    var key = p.storageKey || 'grid-pwa-install-dismissed', days = p.dismissDays == null ? 30 : p.dismissDays;
    pwaUse();
    useEffect(function () { pwa.init(); setMounted(true); }, []);
    if (!mounted || hidden) return null;

    var plat = p.platform || pwa.platform();
    if (!p.demo && (pwa.isStandalone() || pwaRecall(key, days))) return null;
    var ios = plat === 'ios';
    if (!ios && !p.demo && !pwa.canPromptInstall()) return null;

    function close() {
      if (!p.demo) pwaRemember(key);
      setHidden(true);
      if (p.onDismiss) p.onDismiss();
    }
    function install() {
      pwa.promptInstall().then(function (outcome) {
        if (outcome === 'accepted') setHidden(true);
        if (p.onInstall) p.onInstall(outcome);
      });
    }
    var name = p.name ? gridFmt(t('pwa.install.titleNamed', 'Install {name}'), { name: p.name }) : t('pwa.install.title', 'Install the app');

    if (ios) {
      return h(PwaCard, {
        className: p.className, sheet: p.variant === 'sheet', icon: 'add_to_home_screen', title: p.name ? name : t('pwa.install.ios.title', 'Install on your iPhone'),
        onDismiss: close, dismissLabel: t('pwa.install.dismiss', 'Dismiss')
      },
        h('ol', { className: 'gds-pwa-steps' },
          h('li', null, t('pwa.install.ios.step1', 'Tap the Share button in the browser bar.'), ' ', h(Icon, { name: 'ios_share', className: 'gds-pwa-inline' })),
          h('li', null, t('pwa.install.ios.step2', 'Choose Add to Home Screen.'), ' ', h(Icon, { name: 'add_box', className: 'gds-pwa-inline' })),
          h('li', null, t('pwa.install.ios.step3', 'Tap Add.'))));
    }
    return h(PwaCard, {
      className: p.className, sheet: p.variant === 'sheet', icon: 'add_to_home_screen', title: name,
      onDismiss: close, dismissLabel: t('pwa.install.dismiss', 'Dismiss'),
      action: h(Button, { variant: 'primary', size: 'sm', onClick: install }, t('pwa.install.button', 'Install'))
    }, t('pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.'));
  }

  // react/components/Kanban/Kanban.js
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
        var f = els.current[String(focusId.current)], t = f && (f.querySelector('.gds-sort-handle') || f);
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
          document.body.classList.add('gds-dragging');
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
        document.body.classList.remove('gds-dragging');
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
      return h('div', { className: 'gds-kanban-content' }, p.renderCard ? p.renderCard(it) : name(it));
    }
    var ghostItem = drag && !drag.kb ? cols[drag.fromCol].items[drag.fromIdx] : null;

    return h('div', { className: cx('gds-kanban', p.className) },
      h('p', { id: auto + 'help', className: 'gds-sr' }, t('kanban.help')),
      h('div', { className: 'gds-kanban-board', ref: boardRef },
        cols.map(function (col, ci) {
          var items = view[ci], n = items.length, over = col.limit != null && n > col.limit;
          return h('section', {
            key: col.id, className: 'gds-kanban-col', 'aria-label': col.title,
            ref: function (el) { if (el) colEls.current[ci] = el; }
          },
            h('header', { className: 'gds-kanban-head' },
              h('h3', { className: 'gds-kanban-title' }, col.title),
              over
                ? h(Badge, { tone: 'warning', dot: true }, n + ' / ' + col.limit, h('span', { className: 'gds-sr' }, t('kanban.overLimit')))
                : h('span', { className: 'gds-kanban-count' }, n, col.limit != null && ' / ' + col.limit)),
            h('ul', {
              className: 'gds-kanban-list', 'aria-label': t('kanban.cards', { title: col.title }),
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
                className: cx('gds-kanban-card', isDrag && (drag.kb ? 'is-lifted' : 'is-placeholder'), !p.handle && !p.disabled && 'gds-kanban-grab')
              }, p.handle ? {} : handlers),
                p.handle && h('button', Object.assign({ type: 'button', className: 'gds-sort-handle', 'aria-label': t('kanban.move', { name: name(it) }) }, handlers), h(Icon, { name: 'grip' })),
                content(it));
            })),
            n === 0 && h('div', { className: 'gds-kanban-empty' }, t('kanban.empty')),
            p.footer && h('div', { className: 'gds-kanban-foot' }, p.footer(col)));
        })),
      ghostItem && h('div', {
        className: 'gds-sort-ghost', 'aria-hidden': true,
        style: { left: drag.x - drag.offX, top: drag.y - drag.offY, width: drag.w, height: drag.h }
      }, h('div', { className: 'gds-kanban-card' },
        p.handle && h('span', { className: 'gds-sort-handle' }, h(Icon, { name: 'grip' })),
        content(ghostItem))),
      h('div', { className: 'gds-sr', 'aria-live': 'assertive' }, msg));
  }

  // react/components/Knob/Knob.js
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

    return h('div', { className: cx('gds-knob', 'gds-knob--' + (p.size || 'md'), p.layout === 'inline' && 'gds-knob--inline', p.disabled && 'is-disabled', p.className) },
      h('div', {
        ref: dial, id: p.id, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: cx('gds-knob-dial', drag && 'is-drag'),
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
        h('rect', { className: 'gds-knob-body', x: 0.5, y: 0.5, width: 47, height: 47 }),
        h('path', { className: 'gds-knob-track', d: arc(0, 1) }),
        bipolar && h('line', { className: 'gds-knob-mid', x1: 24, y1: 3.5, x2: 24, y2: 8 }),
        arc(c, f) && h('path', { className: 'gds-knob-arc', d: arc(c, f) }),
        h('line', { className: 'gds-knob-ind', x1: root[0], y1: root[1], x2: tip[0], y2: tip[1] }))),
      (p.label || p.showValue !== false) && h('div', { className: 'gds-knob-txt' },
        p.label && h('span', { className: 'gds-knob-lab' }, p.label),
        p.showValue !== false && h('output', { className: 'gds-knob-val' }, shown)));
  }

  // react/components/LineChart/LineChart.js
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
        return h('g', { key: 'g' + t }, h('line', { x1: x0, x2: x1, y1: q, y2: q, className: 'gds-chart-grid' }), h('text', { x: x0 - 8, y: q + 4, textAnchor: 'end', className: 'gds-chart-tick' }, afmt(t)));
      });
      var xl = xt.map(function (t, i) {
        var q = px(t.t), anchor = i === 0 && q - t.label.length * 3.6 < x0 - 8 ? 'start' : q + t.label.length * 3.6 > w + 8 ? 'end' : 'middle';
        return h('text', { key: 'x' + i, x: q, y: y1 + 16, textAnchor: anchor, className: 'gds-chart-tick' }, t.label);
      });
      var many = n > 16;
      var lines = series.map(function (s, si) {
        var st = chartsStyle(si);
        var pts = s.data.slice().sort(function (a, b) { return chartsPoint(a.x) - chartsPoint(b.x); });
        var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + px(chartsPoint(q.x)).toFixed(1) + ' ' + py(q.y).toFixed(1); }).join('');
        return h('g', { key: 's' + si },
          h('path', { d: d, className: 'gds-chart-line', stroke: st.c, strokeDasharray: st.d || undefined }),
          !many && pts.map(function (q, i) { return h('rect', { key: i, x: px(chartsPoint(q.x)) - 2, y: py(q.y) - 2, width: 4, height: 4, fill: st.c }); }));
      });
      var cross = act !== null && h('g', { key: 'cross' },
        h('line', { x1: px(xs[act]), x2: px(xs[act]), y1: y0, y2: y1, className: 'gds-chart-cross' }),
        series.map(function (s, si) {
          var v = lookup[si][xs[act]];
          return v == null ? null : h('rect', { key: si, x: px(xs[act]) - 4, y: py(v) - 4, width: 8, height: 8, fill: 'var(--gds-bg)', stroke: chartsStyle(si).c, strokeWidth: 2 });
        }));
      var svg = h('svg', { className: 'gds-chart-svg', width: w, height: height, role: 'img', 'aria-label': summary },
        grid, xl,
        h('line', { x1: x0, x2: x1, y1: y1, y2: y1, className: 'gds-chart-axis' }),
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
        h('div', { className: 'gds-chart-hit', role: 'group', 'aria-label': t('charts.linePoints', { label: title }), onPointerLeave: function (e) { if (e.pointerType === 'mouse') setHov(null); } },
          xs.map(function (t, i) {
            var left = Math.max(x0 - 4, px(t) - bw / 2), right = Math.min(x1 + 4, px(t) + bw / 2);
            return h('div', {
              key: i, ref: function (el) { refs.current[i] = el; },
              className: 'gds-chart-focus gds-chart-focus--col', role: 'img', tabIndex: i === tabI ? 0 : -1,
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
    return h('div', { className: cx('gds-chart', p.className) },
      series.length > 1 && chartsLegend(series, 'line'),
      h('div', { ref: ref, className: 'gds-chart-plot', style: { height: height } }, body),
      chartsTable(title, head, xs.map(function (t, i) {
        return [xfmt(t, true)].concat(series.map(function (s, si) { var v = lookup[si][t]; return v == null ? '-' : fmt(v); }));
      })));
  }

  // react/components/List/List.js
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

  // react/components/MaskedInput/MaskedInput.js
  // Caret index right after the n-th filled slot.
  function brCaret(mask, raw, n) {
    if (n <= 0) return 0;
    var m = brResolve(mask, raw), k = 0;
    for (var i = 0; i < m.length; i++) {
      if (brIsSlot(m.charAt(i)) && ++k === n) return i + 1;
    }
    return brFormat(mask, raw).length;
  }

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

    var top = inputSplit(omit(p, ['mask', 'value', 'defaultValue', 'onValueChange', 'uppercase', 'sanitize', 'className', 'id']));
    if (top.nativeProps.readOnly) top.locked = true;
    top.nativeProps = Object.assign({ type: 'text', inputMode: digitsOnly ? 'numeric' : undefined, autoCapitalize: upper ? 'characters' : undefined }, omit(top.nativeProps, ['readOnly']));
    return h(Input, Object.assign(top, {
      id: id,
      className: cx('gds-masked', p.className),
      value: brFormat(mask, raw, upper),
      onChange: onChange
    }));
  }

  // react/components/Menubar/Menubar.js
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

    return h('div', { role: 'menubar', 'aria-label': p.label, className: cx('gds-menubar', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
      menus.map(function (m, i) {
        return h('div', { key: i, className: 'gds-pop-wrap gds-menubar-menu' },
          h('button', {
            type: 'button', role: 'menuitem', 'aria-haspopup': 'menu', 'aria-expanded': open === i,
            tabIndex: cur === i ? 0 : -1, className: 'gds-menubar-trigger',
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
            items: m.items, label: m.label, autoFocus: viaKey.current, className: 'gds-menubar-pop',
            onClose: function (refocus) { setOpen(-1); if (refocus && btns.current[i]) btns.current[i].focus(); }
          }));
      }));
  }

  // react/components/Meter/Meter.js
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
      role: 'meter', className: cx('gds-meter', vert ? 'gds-meter--v' : 'gds-meter--h', p.className),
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
      return h('div', { key: c, className: 'gds-meter-c', 'aria-hidden': true },
        p.labels && names[c] && h('span', { className: 'gds-meter-lab' }, names[c]),
        h('span', { className: 'gds-meter-ch' }, cells,
          peakOn && tick && peaks[c] >= 0 && h('b', { className: 'gds-meter-tick', style: { '--pk': peaks[c] } })));
    }));
    if (!p.clip) return meter;
    return h('div', { className: cx('gds-meter-wrap', vert ? 'is-v' : 'is-h') }, meter,
      h('button', {
        type: 'button', className: cx('gds-meter-clip', clipped && 'is-on'),
        'aria-label': t(clipped ? 'meter.clipped' : 'meter.clip', { label: p.label || t('meter.label') }),
        onClick: function () { setClipped(false); if (p.onClipReset) p.onClipReset(); }
      }));
  }

  // react/components/MonthView/MonthView.js
  function schedCount(t, n) {
    return n === 1 ? t('schedule.events.one', '1 event') : gridFmt(t('schedule.events', '{n} events'), { n: n });
  }

  function MonthView(p) {
    var t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now), max = p.maxEvents || 3;
    var base = schedDay(schedDate(p.date) || new Date()), y = base.getFullYear(), m = base.getMonth();
    var first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
    var start = addDays(first, -((first.getDay() - ws + 7) % 7)), end = addDays(last, 6 - ((last.getDay() - ws + 7) % 7));
    var count = Math.round((end - start) / 864e5) + 1, weeks = [];
    for (var i = 0; i < count; i += 7) weeks.push(Array.apply(null, Array(7)).map(function (_, j) { return addDays(start, i + j); }));
    var wdf = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    var tf = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });
    var items = schedNorm(p.events).sort(schedCmp);
    var fs = useState(null), focusIso = fs[0], setFocus = fs[1];
    var rootRef = useRef(null);
    var inGrid = focusIso && focusIso >= toISO(start) && focusIso <= toISO(end);
    var roving = inGrid ? focusIso : toISO(base);

    function onDayKey(e, d) {
      var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (!step) return;
      var n = addDays(d, step);
      if (n < start || n > end) return;
      e.preventDefault();
      var b = rootRef.current.querySelector('[data-iso="' + toISO(n) + '"]');
      if (b) b.focus();
    }

    function chip(it, tab, wide) {
      var ev = it.ev, tone = ev.tone || 'neutral', status = schedStatus(t, ev);
      return h('button', {
        key: it.id, type: 'button', tabIndex: tab ? 0 : -1,
        className: cx('gds-sched-chip', 'gds-sched-chip--' + tone, wide && 'is-wide'),
        'aria-label': [ev.title, it.allDay ? t('schedule.allDay', 'All day') : schedRange(tf, it), status].filter(Boolean).join(', '),
        onClick: function () { if (p.onOpen) p.onOpen(ev); }
      },
        SCHED_ICON[tone] && h(Icon, { name: SCHED_ICON[tone], size: 12 }),
        !it.allDay && h('span', { className: 'gds-sched-chip-time' }, wide ? schedRange(tf, it) : tf.format(it.s)),
        h('span', { className: 'gds-sched-chip-title' }, ev.title));
    }

    return h('div', { ref: rootRef, role: 'grid', 'aria-label': p.label || t('schedule.monthLabel', 'Month calendar'), className: cx('gds-month', p.className) },
      h('div', { role: 'row', className: 'gds-month-row gds-month-head' },
        weeks[0].map(function (d) { return h('div', { key: d.getDay(), role: 'columnheader', className: 'gds-month-wd' }, wdf.format(d)); })),
      weeks.map(function (week) {
        return h('div', { key: toISO(week[0]), role: 'row', className: 'gds-month-row' }, week.map(function (d, col) {
          var iso = toISO(d), evs = items.filter(function (it) { return schedOn(it, d); }), tab = iso === roving, today = sameDay(d, now);
          return h('div', { key: iso, role: 'gridcell', className: cx('gds-month-cell', d.getMonth() !== m && 'is-out') },
            h('button', {
              type: 'button', 'data-iso': iso, tabIndex: tab ? 0 : -1, 'aria-current': today ? 'date' : undefined,
              className: cx('gds-month-day gds-tnum', today && 'is-today'),
              'aria-label': full.format(d) + (evs.length ? ', ' + schedCount(t, evs.length) : ''),
              onFocus: function () { setFocus(iso); },
              onClick: function () { if (p.onDayClick) p.onDayClick(iso); },
              onKeyDown: function (e) { onDayKey(e, d); }
            }, d.getDate()),
            evs.slice(0, max).map(function (it) { return chip(it, tab); }),
            evs.length > max && h(Popover, {
              label: full.format(d), align: col > 3 ? 'end' : undefined, width: 280,
              trigger: h('button', { type: 'button', tabIndex: tab ? 0 : -1, className: 'gds-sched-more' }, gridFmt(t('schedule.more', '+{n} more'), { n: evs.length - max }))
            },
              h('div', { className: 'gds-month-pop' },
                h('strong', { className: 'gds-month-pop-title' }, full.format(d)),
                h('ul', { className: 'gds-month-pop-list' }, evs.map(function (it) { return h('li', { key: it.id }, chip(it, true, true)); })))));
        }));
      }));
  }

  // react/components/MultiSelect/MultiSelect.js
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
      return [o.label.slice(0, i), h('mark', { key: 'm', className: 'gds-match' }, o.label.slice(i, i + q.length)), o.label.slice(i + q.length)];
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', {
        className: 'gds-pop-wrap', ref: wrap,
        onBlur: function (e) { if (!wrap.current.contains(e.relatedTarget)) setOpen(false); }
      },
        h('div', {
          className: cx('gds-ms', p.error && 'is-invalid', p.disabled && 'is-disabled'),
          onClick: function (e) { if (p.disabled) return; if (e.target.tagName !== 'BUTTON' && input.current) { input.current.focus(); setOpen(true); } }
        },
          value.map(function (v) {
            var label = labelOf(v);
            return h('span', { key: v, className: 'gds-tag' },
              h('span', { className: 'gds-tag-label', title: label }, label),
              h('button', { type: 'button', className: 'gds-tag-x', disabled: p.disabled, 'aria-label': t('multiSelect.remove', { name: label }), onClick: function () { remove(v); } }, h(Icon, { name: 'close', size: 12 })));
          }),
          h('input', {
            id: id, ref: input, className: 'gds-ms-input', role: 'combobox', autoComplete: 'off',
            'aria-autocomplete': 'list', 'aria-expanded': show, 'aria-controls': id + '-l',
            'aria-activedescendant': show && items[act] ? id + '-o' + act : undefined,
            'aria-invalid': p.error ? true : undefined,
            'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
            placeholder: value.length ? undefined : p.placeholder, value: query, disabled: p.disabled,
            onChange: function (e) { setQuery(e.target.value); setOpen(true); setActive(0); },
            onKeyDown: onKey
          })),
        show && h('ul', { id: id + '-l', role: 'listbox', 'aria-multiselectable': true, 'aria-label': p.label, ref: list, className: 'gds-pop gds-list' },
          items.length ? items.map(function (o, i) {
            return h('li', {
              key: (o.create ? 'new:' : '') + o.value, id: id + '-o' + i, role: 'option', 'aria-selected': false, 'aria-disabled': o.disabled || undefined,
              className: cx('gds-option', i === act && 'is-active'),
              onPointerMove: function () { if (!o.disabled) setActive(i); },
              onPointerDown: function (e) { e.preventDefault(); },
              onClick: function () { add(o); }
            }, o.create ? h('span', null, t('multiSelect.create', { name: o.label })) : h('span', null, mark(o)), o.create && h(Icon, { name: 'plus' }));
          }) : h('li', { className: 'gds-option gds-empty', role: 'presentation' }, p.emptyText || t('multiSelect.empty'))),
        h('div', { className: 'gds-sr', 'aria-live': 'polite' }, msg)));
  }

  // react/components/NativeSelect/NativeSelect.js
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

  // react/components/NavigationMenu/NavigationMenu.js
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
      var a = root.current.querySelector('.gds-navmenu-panel a');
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
      var panel = t.closest && t.closest('.gds-navmenu-panel');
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

    return h('nav', { 'aria-label': p.label || t('navigationMenu.label'), className: cx('gds-navmenu', p.className), ref: root, onKeyDown: onKeyDown, onBlur: onBlur },
      h('ul', { className: 'gds-navmenu-list' }, items.map(function (it, i) {
        var links = it.links, on = open === i, pid = auto + 'p' + i;
        var cols = links && (it.columns || (links.length > 3 ? 2 : 1));
        return h('li', {
          key: i, className: 'gds-navmenu-item',
          onPointerEnter: function (e) {
            if (e.pointerType !== 'mouse') return;
            if (links) { if (open >= 0 && !on) { stop(); wantFocus.current = false; setOpen(i); } else if (!on) later(i, 100); else stop(); }
            else if (open >= 0 && !pinned.current) later(-1, 150);
          },
          onPointerLeave: function (e) { if (e.pointerType === 'mouse' && links && !pinned.current) later(-1, 150); }
        },
          links
            ? h('button', {
              type: 'button', 'data-top': i, className: 'gds-navmenu-top', 'aria-expanded': on, 'aria-controls': on ? pid : undefined,
              onClick: function (e) {
                stop();
                if (on && pinned.current) { close(); return; }
                pinned.current = true;
                if (e.detail === 0 && on) { focusPanel(); return; }
                wantFocus.current = e.detail === 0;
                setOpen(i);
              }
            }, it.label, h(Icon, { name: 'caret' }))
            : h('a', { href: it.href, 'data-top': i, className: 'gds-navmenu-top', 'aria-current': it.active ? 'page' : undefined, onClick: it.onClick }, it.label),
          on && links && h('div', { id: pid, className: cx('gds-pop gds-navmenu-panel', it.align === 'end' && 'is-end'), 'data-cols': cols, style: { '--cols': cols } },
            h('ul', { className: 'gds-navmenu-links' }, links.map(function (l, j) {
              return h('li', { key: j },
                h('a', { href: l.href, className: 'gds-navmenu-link', 'aria-current': l.active ? 'page' : undefined, onClick: l.onClick },
                  l.icon && h(Icon, { name: l.icon }),
                  h('span', { className: 'gds-navmenu-link-text' },
                    h('span', { className: 'gds-navmenu-link-title' }, l.label),
                    l.description && h('span', { className: 'gds-navmenu-link-desc' }, l.description))));
            }))));
      })));
  }

  // react/components/NotificationBell/NotificationBell.js
  function notifyCount(n) { return n > 99 ? '99+' : String(n); }

  function NotificationBell(p) {
    var t = useT();
    var n = p.count || 0;
    var label = p.label || (n > 0
      ? notifyPlural(t, 'notify.bell.unread', n, 'Notifications, {n} unread', 'Notifications, {n} unread')
      : t('notify.title', 'Notifications'));
    var rest = omit(p, ['count', 'label', 'className']);
    return h(Button, Object.assign({ variant: 'ghost' }, rest, { className: cx('gds-btn--icon gds-nc-bell', p.className), 'aria-label': label }),
      h(Icon, { name: 'notifications' }),
      n > 0 && h('span', { className: 'gds-nc-badge', 'aria-hidden': true }, notifyCount(n)));
  }

  // react/components/NotificationCenter/NotificationCenter.js
  var NOTIFY_KEYS = ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'];

  function notifyDate(v) {
    if (v == null) return null;
    var d = v instanceof Date ? v : new Date(v);
    return isNaN(d.getTime()) ? null : d;
  }

  function notifyAgo(d, now, locale) {
    var rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    var s = (d.getTime() - now.getTime()) / 1000, a = Math.abs(s), sign = s < 0 ? -1 : 1;
    function span(div) { return sign * Math.max(1, Math.floor(a / div)); }
    if (a < 45) return rtf.format(0, 'second');
    if (a < 3600) return rtf.format(span(60), 'minute');
    if (a < 86400) return rtf.format(span(3600), 'hour');
    if (a < 7 * 86400) return rtf.format(span(86400), 'day');
    return d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function notifyGroups(items, now, locale, t) {
    var groups = [];
    items.forEach(function (it) {
      var d = notifyDate(it.time), key = d ? toISO(d) : '';
      var last = groups[groups.length - 1];
      if (!last || last.key !== key) {
        var label = '';
        if (d) {
          label = sameDay(d, now) ? t('notify.today', 'Today')
            : sameDay(d, addDays(now, -1)) ? t('notify.yesterday', 'Yesterday')
            : d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? { day: 'numeric', month: 'long' } : { day: 'numeric', month: 'long', year: 'numeric' });
        }
        last = { key: key, label: label, items: [] };
        groups.push(last);
      }
      last.items.push(it);
    });
    return groups;
  }

  function notifyNarrow() {
    var mq = useRef(null);
    if (!mq.current && typeof window !== 'undefined' && window.matchMedia) mq.current = window.matchMedia('(max-width: 639px)');
    var rerender = useState(0)[1];
    useEffect(function () {
      var q = mq.current;
      if (!q) return;
      function on() { rerender(function (n) { return n + 1; }); }
      q.addEventListener('change', on);
      return function () { q.removeEventListener('change', on); };
    }, []);
    return !!mq.current && mq.current.matches;
  }

  function NotificationCenter(p) {
    var t = useT(), locale = useLocale(p.locale);
    var items = p.items || [];
    var os = useControlled(p.open, !!p.defaultOpen), open = os[0], setOpenRaw = os[1];
    var fs = useControlled(p.filter, p.defaultFilter || 'all'), filter = fs[0], setFilterRaw = fs[1];
    var as = useState(null), activeId = as[0], setActiveId = as[1];
    var ls = useState(''), live = ls[0], setLive = ls[1];
    var narrow = notifyNarrow();
    var wrap = useRef(null), box = useRef(null), sentinel = useRef(null);
    var known = useRef(null), refocus = useRef(null), keepTimer = useRef(0), backToBell = useRef(false), auto = useId();
    var now = p.now != null ? new Date(p.now) : new Date();
    var unread = p.unreadCount != null ? p.unreadCount : items.filter(function (it) { return !it.read; }).length;
    var shown = filter === 'unread' ? items.filter(function (it) { return !it.read; }) : items;
    var tabId = shown.some(function (it) { return it.id === activeId; }) ? activeId : shown[0] && shown[0].id;
    var title = p.label || t('notify.title', 'Notifications');
    var Mobile = narrow && typeof window !== 'undefined' && window.Grid && window.Grid.BottomSheet;

    function setOpen(v, returnFocus) {
      setOpenRaw(v);
      if (!v && returnFocus) backToBell.current = true;
      if (!v) setLive('');
      if (p.onOpenChange) p.onOpenChange(v);
    }
    function setFilter(v) { setFilterRaw(v); if (p.onFilterChange) p.onFilterChange(v); }
    function keep(id, i) {
      refocus.current = { id: id, i: i };
      clearTimeout(keepTimer.current);
      keepTimer.current = setTimeout(function () { refocus.current = null; }, 300);
    }
    useEffect(function () { return function () { clearTimeout(keepTimer.current); }; }, []);

    useDismiss(wrap, open && !narrow, function () { setOpen(false, false); });

    useEffect(function () {
      if (!open && backToBell.current) {
        backToBell.current = false;
        var b = wrap.current && wrap.current.querySelector('.gds-nc-bell');
        if (b) b.focus();
      }
    }, [open]);

    useEffect(function () {
      if (!open || narrow || !box.current) return;
      (box.current.querySelector('.gds-nc-main') || box.current).focus({ preventScroll: true });
    }, [open, narrow]);

    useEffect(function () {
      var ids = items.map(function (it) { return it.id; });
      if (known.current && open) {
        var fresh = ids.filter(function (id) { return known.current.indexOf(id) < 0; }).length;
        if (fresh) setLive(notifyPlural(t, 'notify.new', fresh, '1 new notification', '{n} new notifications'));
      }
      known.current = ids;
      var r = refocus.current;
      if (r && open && box.current) {
        refocus.current = null;
        var el = null;
        if (r.id != null) {
          Array.prototype.forEach.call(box.current.querySelectorAll('.gds-nc-toggle'), function (b) { if (b.dataset.id === String(r.id)) el = b; });
        }
        if (!el) {
          var m = box.current.querySelectorAll('.gds-nc-main');
          el = m[Math.min(r.i, m.length - 1)] || box.current.querySelector('.gds-seg-item[aria-checked=true]');
        }
        if (el) el.focus({ preventScroll: true });
      }
    }, [p.items]);

    useEffect(function () {
      if (!open || !p.infinite || !p.onLoadMore || p.loading || !sentinel.current || typeof IntersectionObserver === 'undefined') return;
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) p.onLoadMore(); });
      io.observe(sentinel.current);
      return function () { io.disconnect(); };
    }, [open, p.infinite, p.onLoadMore, p.loading, shown.length]);

    function openItem(it) {
      if (p.onOpen) p.onOpen(it);
      if (p.closeOnOpen !== false) setOpen(false, true);
    }
    function toggle(it, i) {
      keep(it.id, i);
      if (it.read) { if (p.onUnread) p.onUnread(it.id); }
      else if (p.onRead) p.onRead(it.id);
    }
    function markAll() { keep(null, 0); if (p.onReadAll) p.onReadAll(); }

    function onKey(e) {
      if (NOTIFY_KEYS.indexOf(e.key) < 0) return;
      var li = e.target.closest && e.target.closest('.gds-nc-item');
      if (!li) return;
      var mains = Array.prototype.slice.call(box.current.querySelectorAll('.gds-nc-main'));
      var i = mains.indexOf(li.querySelector('.gds-nc-main')), to = null;
      if (e.key === 'ArrowDown') to = mains[Math.min(i + 1, mains.length - 1)];
      else if (e.key === 'ArrowUp') to = mains[Math.max(i - 1, 0)];
      else if (e.key === 'Home') to = mains[0];
      else if (e.key === 'End') to = mains[mains.length - 1];
      else if (e.key === 'ArrowRight' && e.target.classList.contains('gds-nc-main')) to = li.querySelector('.gds-nc-toggle');
      else if (e.key === 'ArrowLeft' && e.target.classList.contains('gds-nc-toggle')) to = li.querySelector('.gds-nc-main');
      if (!to) return;
      e.preventDefault();
      to.focus();
    }

    function row(it, i, first) {
      var d = notifyDate(it.time), tab = it.id === tabId ? 0 : -1;
      return h('li', { key: it.id, className: cx('gds-nc-item', !it.read && 'is-unread', it.tone && 'is-' + it.tone) },
        h('button', {
          type: 'button', className: 'gds-nc-main', tabIndex: tab, 'data-autofocus': first ? true : undefined,
          onFocus: function () { setActiveId(it.id); }, onClick: function () { openItem(it); }
        },
          h('span', { className: 'gds-nc-icon', 'aria-hidden': true }, h(Icon, { name: it.icon || 'notifications', size: 18 })),
          h('span', { className: 'gds-nc-text' },
            h('span', { className: 'gds-nc-name' }, !it.read && h('span', { className: 'gds-sr' }, t('notify.unreadItem', 'Unread') + ': '), it.title),
            it.body && h('span', { className: 'gds-nc-desc' }, it.body),
            d && h('time', { className: 'gds-nc-time', dateTime: d.toISOString(), title: d.toLocaleString(locale) }, notifyAgo(d, now, locale))),
          !it.read && h('span', { className: 'gds-nc-dot', 'aria-hidden': true })),
        h('button', {
          type: 'button', className: 'gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon gds-nc-toggle', tabIndex: tab, 'data-id': it.id,
          'aria-label': it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
          title: it.read ? t('notify.markUnread', 'Mark as unread') : t('notify.markRead', 'Mark as read'),
          onClick: function () { toggle(it, i); }
        }, h(Icon, { name: it.read ? 'mail' : 'done' })));
    }

    function content(kind) {
      var groups = notifyGroups(shown, now, locale, t), idx = 0;
      return h('div', { ref: box, className: cx('gds-nc', 'is-' + kind), tabIndex: -1, onKeyDown: onKey },
        h('div', { className: 'gds-nc-top' },
          h('div', { className: 'gds-nc-head' },
            kind === 'pop' && h('h2', { className: 'gds-nc-h' }, title),
            h('span', { className: 'gds-nc-count' }, notifyPlural(t, 'notify.unread', unread, '1 unread', '{n} unread')),
            h(Button, { variant: 'ghost', size: 'sm', icon: 'done_all', className: 'gds-nc-all', disabled: unread === 0, onClick: markAll }, t('notify.markAll', 'Mark all as read'))),
          h('div', { className: 'gds-nc-filter' },
            h(SegmentedControl, {
              label: t('notify.filter.label', 'Filter notifications'), value: filter, onChange: setFilter,
              items: [{ value: 'all', label: t('notify.filter.all', 'All') }, { value: 'unread', label: t('notify.filter.unread', 'Unread') }]
            }))),
        h('div', { className: 'gds-nc-scroll gds-scroll', 'aria-busy': p.loading || undefined },
          shown.length === 0 && !p.loading && h(EmptyState, filter === 'unread'
            ? { className: 'gds-nc-empty', icon: 'notifications', title: t('notify.emptyUnread.title', 'No unread notifications'), description: t('notify.emptyUnread.desc', 'Switch to All to see earlier ones.') }
            : { className: 'gds-nc-empty', icon: 'notifications', title: t('notify.empty.title', 'You are all caught up'), description: t('notify.empty.desc', 'New notifications will show up here.') }),
          groups.map(function (g, gi) {
            var hid = auto + 'g' + gi;
            return h('section', { key: g.key || 'none', className: 'gds-nc-group', 'aria-labelledby': g.label ? hid : undefined, 'aria-label': g.label ? undefined : title },
              g.label && h('h3', { id: hid, className: 'gds-nc-day' }, g.label),
              h('ul', { className: 'gds-nc-list' }, g.items.map(function (it) { var n = idx++; return row(it, n, n === 0); })));
          }),
          p.loading && h('div', { className: 'gds-nc-loading' }, h(Spinner, { size: 'sm', label: null }), h('span', null, t('notify.loading', 'Loading notifications'))),
          p.onLoadMore && !p.loading && (p.infinite
            ? h('div', { ref: sentinel, className: 'gds-nc-sentinel', 'aria-hidden': true })
            : h('div', { className: 'gds-nc-more' }, h(Button, { variant: 'ghost', size: 'sm', onClick: p.onLoadMore }, t('notify.loadMore', 'Load more'))))));
    }

    var bell = h(NotificationBell, {
      count: unread, onClick: function () { setOpen(!open, false); }, 'aria-expanded': open, 'aria-haspopup': 'dialog', 'aria-controls': open && !narrow ? auto : undefined
    });
    var layer = null;
    if (open && !narrow) {
      layer = h('div', {
        id: auto, role: 'dialog', 'aria-label': title, className: 'gds-pop gds-popover gds-nc-pop' + (p.align === 'start' ? '' : ' is-end'), style: p.width ? { width: p.width } : undefined,
        onKeyDown: function (e) { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false, true); } }
      }, content('pop'));
    } else if (open && Mobile) {
      layer = h(Mobile, { open: true, title: title, snapPoints: ['85%'], onOpenChange: function (v) { setOpen(v, true); } }, content('mob'));
    } else if (open) {
      layer = h(Sheet, { open: true, side: 'right', title: title, onOpenChange: function (v) { setOpen(v, true); } }, content('sheet'));
    }

    return h('div', { className: cx('gds-pop-wrap gds-inline gds-nc-wrap', p.className), ref: wrap },
      bell,
      h('div', { className: 'gds-sr', role: 'status', 'aria-live': 'polite' }, live),
      layer);
  }

  // react/components/NotificationPrompt/NotificationPrompt.js
  var PWA_NOTIFY_ICON = { 'default': 'notifications', granted: 'notifications_active', denied: 'notifications_off', unsupported: 'block', 'needs-install': 'add_to_home_screen' };

  function NotificationPrompt(p) {
    var t = useT();
    var ms = useState(false), mounted = ms[0], setMounted = ms[1];
    var ps = useState(null), perm = ps[0], setPerm = ps[1];
    var bs = useState(false), busy = bs[0], setBusy = bs[1];
    var es = useState(false), failed = es[0], setFailed = es[1];
    var gone = useState(false), hidden = gone[0], setHidden = gone[1];
    var key = p.storageKey || 'grid-pwa-notify-dismissed', days = p.dismissDays == null ? 14 : p.dismissDays;
    useEffect(function () { setPerm(pwa.notificationPermission()); setMounted(true); }, []);
    if (!mounted || hidden) return null;

    var plat = p.platform || pwa.platform();
    var state = p.state || (plat === 'ios' && !pwa.isStandalone() ? 'needs-install' : perm === 'unsupported' ? 'unsupported' : perm);
    if (state === 'default' && !p.state && pwaRecall(key, days)) return null;

    function enable() {
      setBusy(true); setFailed(false);
      pwa.requestNotifications().then(function (r) {
        setPerm(r);
        if (p.onPermission) p.onPermission(r);
        if (r === 'granted' && p.vapidPublicKey) {
          return pwa.subscribePush({ vapidPublicKey: p.vapidPublicKey, serviceWorkerUrl: p.serviceWorkerUrl }).then(function (sub) {
            if (p.onSubscribe) p.onSubscribe(sub);
          });
        }
      }).catch(function (e) {
        setFailed(true);
        if (p.onError) p.onError(e);
      }).then(function () { setBusy(false); });
    }
    function later() { if (!p.state) pwaRemember(key); setHidden(true); }

    var title, body, action, dismiss;
    if (state === 'granted') {
      title = t('pwa.notify.granted.title', 'Notifications are on');
      body = t('pwa.notify.granted.body', 'You will get notices on this device.');
    } else if (state === 'denied') {
      title = t('pwa.notify.denied.title', 'Notifications are blocked');
      body = [t('pwa.notify.denied.body', 'To turn them back on, change the permission in your settings.'), ' ',
        plat === 'ios' ? t('pwa.notify.denied.ios', 'Open Settings, find this app, tap Notifications and allow them.')
          : plat === 'android' ? t('pwa.notify.denied.android', 'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.')
            : t('pwa.notify.denied.desktop', 'Click the lock icon next to the address and set Notifications to Allow.')].join('');
    } else if (state === 'unsupported') {
      title = t('pwa.notify.unsupported.title', 'Notifications are not available');
      body = t('pwa.notify.unsupported.body', 'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.');
    } else if (state === 'needs-install') {
      title = t('pwa.notify.install.title', 'Install the app first');
      body = t('pwa.notify.install.body', 'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.');
    } else {
      title = p.title || t('pwa.notify.title', 'Stay up to date');
      body = p.description || t('pwa.notify.body', 'Get a notice when something needs your attention. You can turn it off at any time.');
      action = h(Button, { variant: 'primary', size: 'sm', loading: busy, onClick: enable }, t('pwa.notify.enable', 'Turn on'));
      dismiss = later;
    }
    return h(PwaCard, {
      className: p.className, icon: PWA_NOTIFY_ICON[state] || PWA_NOTIFY_ICON['default'], title: title, action: action,
      onDismiss: dismiss, dismissLabel: t('pwa.notify.later', 'Not now')
    }, body, failed && h('div', { role: 'alert', className: 'gds-pwa-error' }, t('pwa.notify.error', 'Could not turn on notifications. Try again.')));
  }

  // react/components/NumberInput/NumberInput.js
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
        icon: icon, 'aria-label': label, className: 'gds-num-btn', tabIndex: -1, disabled: p.disabled,
        'aria-disabled': off || p.readOnly || undefined,
        onMouseDown: function (e) { e.preventDefault(); },
        onPointerDown: function (e) { start(dir, e); },
        onPointerUp: stop, onPointerCancel: stop, onLostPointerCapture: stop,
        onClick: function (e) { if (e.detail === 0 && !off && !p.readOnly) stepBy(dir); }
      });
    }

    return h(Field, { id: id, label: p.label, hint: p.hint, error: p.error },
      h('div', { className: 'gds-num' },
        stepper(-1, 'remove', p.decrementLabel || t('numberInput.decrease'), atMin),
        p.prefix && h('span', { className: 'gds-addon' }, p.prefix),
        h('input', {
          id: id, ref: input, className: 'gds-input gds-num-input', type: 'text', role: 'spinbutton', inputMode: 'decimal', autoComplete: 'off',
          name: p.name, placeholder: p.placeholder, disabled: p.disabled, readOnly: p.readOnly, value: text,
          'aria-valuenow': value == null ? undefined : value, 'aria-valuemin': p.min, 'aria-valuemax': p.max,
          'aria-valuetext': value == null ? undefined : fmt(value),
          'aria-invalid': p.error ? true : undefined,
          'aria-describedby': (p.error || p.hint) ? id + '-d' : undefined,
          onFocus: function () { editing.current = true; }, onBlur: onBlur, onChange: onText, onKeyDown: onKey
        }),
        p.suffix && h('span', { className: 'gds-addon' }, p.suffix),
        stepper(1, 'add', p.incrementLabel || t('numberInput.increase'), atMax)));
  }

  // react/components/Pad/Pad.js
  function Pad(p) {
    var t = useT(), auto = useId();
    var hasState = p.active !== undefined;
    var rest = omit(p, ['label', 'shortcut', 'meta', 'icon', 'active', 'progress', 'selected', 'onTrigger', 'onSelect', 'className', 'disabled']);
    function onClick(e) {
      if (p.disabled) return;
      if (e.shiftKey && p.onSelect) p.onSelect();
      else if (p.onTrigger) p.onTrigger();
    }
    return h('div', { className: cx('gds-pad-cell', p.className) },
      h('button', Object.assign({ type: 'button' }, rest, {
        className: cx('gds-pad', p.selected && 'is-selected', p.active && 'is-active'),
        disabled: p.disabled,
        'aria-pressed': hasState ? !!p.active : undefined,
        'aria-current': p.selected ? 'true' : undefined,
        'aria-keyshortcuts': p.shortcut || undefined,
        'aria-describedby': p.onSelect ? auto : undefined,
        onClick: onClick,
        onKeyDown: function (e) {
          if (e.key === 'Enter' && e.shiftKey && p.onSelect) { e.preventDefault(); p.onSelect(); }
        },
        onContextMenu: function (e) {
          if (!p.onSelect) return;
          e.preventDefault();
          if (!p.disabled) p.onSelect();
        }
      }),
        h('span', { className: 'gds-pad-top' },
          p.icon ? h(Icon, { name: p.icon }) : h('span'),
          p.shortcut && h('kbd', { className: 'gds-kbd' }, p.shortcut)),
        h('span', { className: 'gds-pad-text' },
          h('span', { className: 'gds-pad-label' }, p.label),
          p.meta && h('span', { className: 'gds-pad-meta' }, p.meta))),
      p.onSelect && h('span', { id: auto, className: 'gds-sr' }, t('pad.help')),
      p.active && h(Progress, { className: 'gds-pad-bar', value: p.progress == null ? 0 : Math.max(0, Math.min(100, p.progress)), label: t('pad.progress', { name: p.label }) }));
  }

  function PadGrid(p) {
    var ref = useRef(null);
    var SEL = '.gds-pad';
    useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
    return h('div', {
      ref: ref, role: 'group', 'aria-label': p.label, className: cx('gds-padgrid', p.className),
      style: { '--gds-min': (p.minWidth || 190) + 'px' },
      onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
      onKeyDown: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsMove(ref.current, SEL, e, true); }
    }, p.children);
  }

  // react/components/PageHeader/PageHeader.js
  function PageHeader(p) {
    return h('header', { className: cx('gds-pageheader', p.className) },
      p.breadcrumb && h(Breadcrumb, { items: p.breadcrumb, className: 'gds-pageheader-crumbs' }),
      h('div', { className: 'gds-pageheader-row' },
        h('div', { className: 'gds-pageheader-text' },
          h('h1', { className: 'gds-h1' }, p.title),
          p.description && h('p', { className: 'gds-text gds-muted' }, p.description)),
        p.actions && h('div', { className: 'gds-pageheader-actions' }, p.actions)),
      p.tabs && h(Tabs, Object.assign({}, p.tabs, { className: 'gds-pageheader-tabs' })));
  }

  // react/components/Pagination/Pagination.js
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

  // react/components/PhoneInput/PhoneInput.js
  function brPhoneMask(raw) { return raw.length > 10 ? '(00) 00000-0000' : '(00) 0000-0000'; }

  // Drops the country code from "+55 11 ..." and from pasted "5511..." numbers.
  function brPhoneStrip(text, paste) {
    var t = String(text == null ? '' : text), d = brDigits(t);
    if (/^\s*\+\s*55/.test(t) || (paste && d.length > 11 && d.slice(0, 2) === '55')) return d.slice(2);
    return t;
  }

  function formatPhone(value) { return brFormat(brPhoneMask, brPhoneStrip(value, true)); }

  function PhoneInput(p) {
    return h(MaskedInput, Object.assign({ type: 'tel', inputMode: 'tel', autoComplete: 'tel-national', placeholder: '(00) 00000-0000' }, omit(p, ['showCountryCode']), {
      mask: brPhoneMask,
      sanitize: brPhoneStrip,
      prefix: p.showCountryCode ? '+55' : p.prefix
    }));
  }

  // react/components/PixPayment/PixPayment.js
  function pixTlv(id, value) {
    var n = String(value.length);
    return id + (n.length < 2 ? '0' : '') + n + value;
  }

  function pixCrc16(text) {
    var crc = 0xFFFF;
    for (var i = 0; i < text.length; i++) {
      crc ^= text.charCodeAt(i) << 8;
      for (var b = 0; b < 8; b++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return ('000' + crc.toString(16).toUpperCase()).slice(-4);
  }

  function pixRound(v) { return Math.round(Number(v) * 100) / 100; }

  function pixAscii(value, field, max, upper) {
    var s = String(value == null ? '' : value).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
    if (upper) s = s.toUpperCase();
    if (!s) throw new Error('pixPayload: "' + field + '" is required');
    if (upper) return s.slice(0, max).replace(/\s+$/, '');
    if (s.length > max) throw new Error('pixPayload: "' + field + '" has ' + s.length + ' characters, the maximum is ' + max);
    return s;
  }

  function pixPayload(o) {
    o = o || {};
    var key = String(o.key == null ? '' : o.key).trim();
    if (!key) throw new Error('pixPayload: "key" is required');
    if (!/^[\x21-\x7e]+$/.test(key)) throw new Error('pixPayload: "key" must be plain ASCII without spaces');
    var desc = o.description ? pixAscii(o.description, 'description', 72) : '';
    var account = pixTlv('00', 'br.gov.bcb.pix') + pixTlv('01', key) + (desc ? pixTlv('02', desc) : '');
    if (account.length > 99) throw new Error('pixPayload: "key" and "description" are too long together (the merchant account field holds 99 characters)');
    var amount = '';
    if (o.amount != null && o.amount !== '') {
      var n = pixRound(o.amount);
      if (!isFinite(n) || n <= 0) throw new Error('pixPayload: "amount" must be a number greater than zero');
      amount = n.toFixed(2);
      if (amount.length > 13) throw new Error('pixPayload: "amount" is too large');
    }
    var txid = o.txid == null || o.txid === '' ? '***' : String(o.txid);
    if (txid !== '***' && !/^[A-Za-z0-9]{1,25}$/.test(txid)) throw new Error('pixPayload: "txid" must be 1 to 25 letters or digits');
    var body = pixTlv('00', '01') + pixTlv('26', account) + pixTlv('52', '0000') + pixTlv('53', '986') +
      (amount ? pixTlv('54', amount) : '') + pixTlv('58', 'BR') +
      pixTlv('59', pixAscii(o.name, 'name', 25, true)) + pixTlv('60', pixAscii(o.city, 'city', 15, true)) +
      pixTlv('62', pixTlv('05', txid)) + '6304';
    return body + pixCrc16(body);
  }

  function pixCopy(text) {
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

  function pixTime(v) {
    if (v == null || v === '') return null;
    var n = v instanceof Date ? v.getTime() : typeof v === 'number' ? v : new Date(v).getTime();
    return isNaN(n) ? null : n;
  }

  function pixClock(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  var PIX_BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function PixPayment(p) {
    var t = useT();
    var built = React.useMemo(function () {
      if (p.payload) return { code: p.payload };
      try {
        return { code: pixPayload({ key: p.pixKey, name: p.name, city: p.city, amount: p.amount, txid: p.txid, description: p.description }) };
      } catch (e) { return { error: e.message }; }
    }, [p.payload, p.pixKey, p.name, p.city, p.amount, p.txid, p.description]);
    var exp = pixTime(p.expiresAt), fixedNow = pixTime(p.now);
    var ts = useState(Date.now), tick = ts[0], setTick = ts[1];
    var now = fixedNow != null ? fixedNow : tick;
    var left = exp == null ? null : Math.max(0, Math.ceil((exp - now) / 1000));
    var status = p.status === 'paid' ? 'paid' : p.status === 'expired' || left === 0 ? 'expired' : 'waiting';
    var live = fixedNow == null && exp != null && status === 'waiting';
    useEffect(function () {
      if (!live) return;
      setTick(Date.now());
      var id = setInterval(function () { setTick(Date.now()); }, 1000);
      return function () { clearInterval(id); };
    }, [live, exp]);
    var fired = useRef(null);
    var timedOut = left === 0 && p.status !== 'paid';
    useEffect(function () {
      if (!timedOut) { fired.current = null; return; }
      if (fired.current === exp) return;
      fired.current = exp;
      if (p.onExpire) p.onExpire();
    }, [timedOut, exp]);
    var cs = useState(false), copied = cs[0], setCopied = cs[1];
    var timer = useRef(0);
    useEffect(function () { return function () { clearTimeout(timer.current); }; }, []);
    function copy() {
      pixCopy(built.code).then(function (ok) {
        if (!ok) return;
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(function () { setCopied(false); }, 1500);
        if (p.onCopy) p.onCopy(built.code);
      });
    }
    var size = p.size || 192;
    var amount = p.amount != null && p.amount !== '' ? PIX_BRL.format(pixRound(p.amount)) : null;
    var media;
    if (built.error) media = null;
    else if (status === 'paid') media = h('div', { className: 'gds-pix-state is-paid', style: { width: size, height: size } }, h(Icon, { name: 'check_circle', size: 48 }));
    else if (status === 'expired') media = h('div', { className: 'gds-pix-state is-expired', style: { width: size, height: size } }, h(Icon, { name: 'warning', size: 48 }));
    else media = h(QrCode, { value: built.code, size: size, label: t('pix.qr.label', 'QR code') });
    var copyLabel = copied ? t('pix.copied', 'Copied') : t('pix.copy', 'Copy');
    return h('div', { className: cx('gds-pix', p.className) },
      h('div', { className: 'gds-pix-box is-' + status, role: 'group', 'aria-label': t('pix.title', 'Pay with Pix') },
        media && h('div', { className: 'gds-pix-media' }, media),
        h('div', { className: 'gds-pix-main' },
          built.error && h(Alert, { tone: 'danger', title: t('pix.error', 'Could not build the Pix code') }, built.error),
          !built.error && h('div', { className: 'gds-pix-head' },
            amount && h('div', { className: 'gds-pix-amountbox' },
              h('span', { className: 'gds-pix-label' }, t('pix.amount', 'Amount to pay')),
              h('span', { className: 'gds-pix-amount' }, amount)),
            status === 'waiting' && left != null && h('div', { className: 'gds-pix-countdown' },
              h('span', { className: 'gds-pix-label' }, t('pix.expiresIn', 'Expires in')),
              h('span', { className: 'gds-pix-time', role: 'timer' }, pixClock(left)))),
          !built.error && status === 'waiting' && h('div', { className: 'gds-pix-status', role: 'status' },
            h(Spinner, { size: 'sm', label: '' }), t('pix.waiting', 'Waiting for payment')),
          !built.error && status === 'paid' && h(Alert, { tone: 'success', title: t('pix.paid', 'Payment received') }, t('pix.paidHint', 'Your Pix payment was confirmed.')),
          !built.error && status === 'expired' && h(Alert, {
            tone: 'warning', title: t('pix.expired', 'This code expired'),
            action: h(Button, { size: 'sm', onClick: p.onRegenerate }, t('pix.regenerate', 'Generate new code'))
          }, t('pix.expiredHint', 'Generate a new code to pay with Pix.')),
          !built.error && status === 'waiting' && h('div', { className: 'gds-pix-copy' },
            h(Textarea, {
              label: t('pix.code.label', 'Pix copy and paste code'), value: built.code, readOnly: true, rows: 4, className: 'gds-pix-code',
              onFocus: function (e) { e.target.select(); }
            }),
            h(Button, { icon: copied ? 'check' : 'content_copy', onClick: copy }, copyLabel),
            h('span', { className: 'gds-sr', role: 'status' }, copied ? t('pix.copied', 'Copied') : '')),
          !built.error && status === 'waiting' && h('div', { className: 'gds-pix-steps' },
            h('strong', { className: 'gds-pix-label' }, t('pix.steps.title', 'How to pay')),
            h('ol', null,
              h('li', null, t('pix.step1', 'Open your bank app and choose Pix.')),
              h('li', null, t('pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.')),
              h('li', null, t('pix.step3', 'Check the amount and confirm the payment.')))))));
  }

  // react/components/Popover/Popover.js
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

  // react/components/Progress/Progress.js
  function Progress(p) {
    var ind = p.value == null;
    return h('div', {
      className: cx('gds-progress', ind && 'is-indeterminate', p.tone && 'gds-progress--' + p.tone, p.className),
      role: 'progressbar', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': ind ? undefined : p.value
    }, h('div', { className: 'gds-progress-bar', style: ind ? undefined : { width: Math.max(0, Math.min(100, p.value)) + '%' } }));
  }

  // react/components/QrCode/QrCode.js
  // QR Code model 2, byte mode, error correction M, versions 1 to 15.
  // Per version: [ec codewords per block, blocks in group 1, data codewords each, blocks in group 2, data codewords each]
  var PIX_QR_M = [null,
    [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44],
    [30, 1, 50, 4, 51], [22, 6, 36, 2, 37], [22, 8, 37, 1, 38], [24, 4, 40, 5, 41], [24, 5, 41, 5, 42]];

  var PIX_QR_ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46],
    [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70]];

  function pixUtf8(s) {
    var e = encodeURIComponent(s), out = [];
    for (var i = 0; i < e.length; i++) {
      if (e.charAt(i) === '%') { out.push(parseInt(e.substr(i + 1, 2), 16)); i += 2; }
      else out.push(e.charCodeAt(i));
    }
    return out;
  }

  function pixGfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  }

  function pixRsDivisor(degree) {
    var r = [], i, j, root = 1;
    for (i = 0; i < degree; i++) r.push(0);
    r[degree - 1] = 1;
    for (i = 0; i < degree; i++) {
      for (j = 0; j < degree; j++) {
        r[j] = pixGfMul(r[j], root);
        if (j + 1 < degree) r[j] ^= r[j + 1];
      }
      root = pixGfMul(root, 2);
    }
    return r;
  }

  function pixRsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift();
      r.push(0);
      div.forEach(function (c, i) { r[i] ^= pixGfMul(c, f); });
    });
    return r;
  }

  function pixQrCodewords(bytes) {
    var ver, info, dataCw, cc;
    for (ver = 1; ver <= 15; ver++) {
      info = PIX_QR_M[ver];
      dataCw = info[1] * info[2] + info[3] * info[4];
      cc = ver < 10 ? 8 : 16;
      if (4 + cc + 8 * bytes.length <= dataCw * 8) break;
    }
    if (ver > 15) throw new Error('QrCode: the value is too long (' + bytes.length + ' bytes, the maximum is 412)');
    var bits = [];
    function put(v, len) { for (var i = len - 1; i >= 0; i--) bits.push((v >>> i) & 1); }
    put(4, 4); put(bytes.length, cc);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, dataCw * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    for (var pad = 0xEC; bits.length < dataCw * 8; pad ^= 0xEC ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0;
      for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    var blocks = [], k = 0;
    for (i = 0; i < info[1] + info[3]; i++) {
      var len = i < info[1] ? info[2] : info[4];
      blocks.push(data.slice(k, k + len));
      k += len;
    }
    var div = pixRsDivisor(info[0]);
    var ecc = blocks.map(function (b) { return pixRsRemainder(b, div); });
    var out = [], longest = info[3] ? info[4] : info[2];
    for (i = 0; i < longest; i++) blocks.forEach(function (b) { if (i < b.length) out.push(b[i]); });
    for (i = 0; i < info[0]; i++) ecc.forEach(function (e) { out.push(e[i]); });
    return { version: ver, codewords: out };
  }

  function pixQrMatrix(text) {
    var cw = pixQrCodewords(pixUtf8(text)), ver = cw.version, size = ver * 4 + 17;
    var m = [], fn = [], x, y, i, j;
    for (y = 0; y < size; y++) {
      m.push([]); fn.push([]);
      for (x = 0; x < size; x++) { m[y].push(0); fn[y].push(false); }
    }
    function setFn(x, y, dark) { m[y][x] = dark ? 1 : 0; fn[y][x] = true; }
    function bit(v, i) { return (v >>> i) & 1; }
    function formatBits(mask) {
      var d = mask, rem = d;
      for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var bits = ((d << 10) | rem) ^ 0x5412;
      for (i = 0; i <= 5; i++) setFn(8, i, bit(bits, i));
      setFn(8, 7, bit(bits, 6)); setFn(8, 8, bit(bits, 7)); setFn(7, 8, bit(bits, 8));
      for (i = 9; i < 15; i++) setFn(14 - i, 8, bit(bits, i));
      for (i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bits, i));
      for (i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bits, i));
      setFn(8, size - 8, true);
    }
    for (i = 0; i < size; i++) { setFn(6, i, i % 2 === 0); setFn(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
      }
    });
    var ap = PIX_QR_ALIGN[ver], na = ap.length;
    for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
      if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
      for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) setFn(ap[i] + ax, ap[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
    }
    formatBits(0);
    if (ver >= 7) {
      var vr = ver;
      for (i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1F25);
      var vbits = (ver << 12) | vr;
      for (i = 0; i < 18; i++) {
        var a = size - 11 + i % 3, b = Math.floor(i / 3);
        setFn(a, b, bit(vbits, i)); setFn(b, a, bit(vbits, i));
      }
    }
    var n = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j;
        y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!fn[y][x] && n < cw.codewords.length * 8) {
          m[y][x] = bit(cw.codewords[n >>> 3], 7 - (n & 7));
          n++;
        }
      }
    }
    function applyMask(mask) {
      for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
        var inv;
        switch (mask) {
          case 0: inv = (x + y) % 2 === 0; break;
          case 1: inv = y % 2 === 0; break;
          case 2: inv = x % 3 === 0; break;
          case 3: inv = (x + y) % 3 === 0; break;
          case 4: inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; break;
          case 5: inv = x * y % 2 + x * y % 3 === 0; break;
          case 6: inv = (x * y % 2 + x * y % 3) % 2 === 0; break;
          default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
        }
        if (inv && !fn[y][x]) m[y][x] ^= 1;
      }
    }
    function penalty() {
      var p = 0, x, y, run, line, dark = 0;
      function lines(get) {
        for (var a = 0; a < size; a++) {
          run = 1; line = [];
          for (var c = 0; c < size; c++) {
            line.push(get(a, c));
            if (c > 0 && line[c] === line[c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; }
            else run = 1;
          }
          var s = line.join('');
          for (c = 0; c + 11 <= size; c++) {
            var w = s.substr(c, 11);
            if (w === '10111010000' || w === '00001011101') p += 40;
          }
        }
      }
      lines(function (a, c) { return m[a][c]; });
      lines(function (a, c) { return m[c][a]; });
      for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
        dark += m[y][x];
        if (x < size - 1 && y < size - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
      }
      var total = size * size;
      return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
    }
    var best = 0, bestScore = Infinity;
    for (var mask = 0; mask < 8; mask++) {
      applyMask(mask); formatBits(mask);
      var score = penalty();
      if (score < bestScore) { best = mask; bestScore = score; }
      applyMask(mask);
    }
    applyMask(best); formatBits(best);
    return m;
  }

  function pixQrPath(m, quiet) {
    var d = '';
    for (var y = 0; y < m.length; y++) {
      for (var x = 0; x < m.length; x++) {
        if (!m[y][x]) continue;
        var x0 = x;
        while (x + 1 < m.length && m[y][x + 1]) x++;
        d += 'M' + (x0 + quiet) + ' ' + (y + quiet) + 'h' + (x - x0 + 1) + 'v1h-' + (x - x0 + 1) + 'z';
      }
    }
    return d;
  }

  function QrCode(p) {
    var t = useT();
    var m = React.useMemo(function () {
      try { return p.value ? pixQrMatrix(String(p.value)) : null; } catch (e) { return null; }
    }, [p.value]);
    var size = p.size || 192;
    if (!m) return h('div', { className: cx('gds-qr gds-qr--error', p.className), role: 'alert', style: { width: size, height: size } }, t('pix.qr.error', 'Could not draw the QR code'));
    var n = m.length + 8;
    // Fixed colours on purpose: scanners expect dark modules on a light square, and --gds-ink on --gds-bg would invert in the dark theme.
    return h('svg', {
      className: cx('gds-qr', p.className), role: 'img', 'aria-label': p.label || t('pix.qr.label', 'QR code'),
      width: size, height: size, viewBox: '0 0 ' + n + ' ' + n, shapeRendering: 'crispEdges'
    }, h('rect', { width: n, height: n, fill: '#fff' }), h('path', { d: pixQrPath(m, 4), fill: '#111' }));
  }

  // react/components/RadioGroup/RadioGroup.js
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

  // react/components/Resizable/Resizable.js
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
          className: cx('gds-resize-handle', dragging === j && 'is-drag'),
          onPointerDown: function (e) { onDown(j, e); }, onPointerMove: onMove, onPointerUp: onUp, onPointerCancel: onUp, onLostPointerCapture: onUp,
          onKeyDown: function (e) { onKey(j, e); }
        }));
      }
      kids.push(h('div', {
        key: 'p' + i, id: auto + 'p' + i, className: cx('gds-resize-panel', c.props.className),
        style: { flex: sizes[i] + ' 1 0px' }
      }, c.props.children));
    });

    return h('div', {
      ref: root, className: cx('gds-resize', vertical ? 'gds-resize--v' : 'gds-resize--h', dragging >= 0 && 'is-drag', p.className), style: p.style
    }, kids);
  }

  // react/components/ScheduleToolbar/ScheduleToolbar.js
  function ScheduleToolbar(p) {
    var t = useT(), locale = useLocale(p.locale), view = p.view || 'week', ws = p.weekStart || 0, span = p.agendaDays || 14;
    var d = schedDay(schedDate(p.date) || new Date());
    var views = p.views || ['day', 'week', 'month', 'agenda'];
    var labels = { day: t('schedule.day', 'Day'), week: t('schedule.week', 'Week'), month: t('schedule.month', 'Month'), agenda: t('schedule.agenda', 'Agenda') };
    var range = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    var title;
    if (view === 'day') title = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    else if (view === 'month') title = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
    else {
      var a = view === 'week' ? addDays(d, -((d.getDay() - ws + 7) % 7)) : d;
      title = range.formatRange(a, addDays(a, view === 'week' ? 6 : span - 1));
    }
    function go(next) { if (p.onDateChange) p.onDateChange(toISO(next)); }
    function move(n) {
      go(view === 'day' ? addDays(d, n) : view === 'week' ? addDays(d, 7 * n) : view === 'month' ? addMonths(d, n) : addDays(d, span * n));
    }
    return h('div', { className: cx('gds-sched-bar', p.className) },
      h(Group, { label: t('schedule.toolbar', 'Calendar navigation') },
        h(Button, { onClick: function () { go(schedDay(schedDate(p.now) || new Date())); } }, t('schedule.today', 'Today')),
        h(IconButton, { icon: 'left', 'aria-label': t('schedule.previous', 'Previous'), onClick: function () { move(-1); } }),
        h(IconButton, { icon: 'right', 'aria-label': t('schedule.next', 'Next'), onClick: function () { move(1); } })),
      h('h2', { className: 'gds-sched-title gds-tnum', 'aria-live': 'polite' }, title),
      h(SegmentedControl, {
        label: t('schedule.view', 'View'), value: view,
        items: views.map(function (v) { return { value: v, label: labels[v] }; }),
        onChange: function (v) { if (p.onViewChange) p.onViewChange(v); }
      }));
  }

  // react/components/SegmentedControl/SegmentedControl.js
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

  // react/components/Select/Select.js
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

  // react/components/SendMatrix/SendMatrix.js
  function audioSendMeter(level, v, unit, min) {
    var gain = unit === 'percent' ? (v <= 0 ? min : 20 * Math.log(v / 100) / Math.LN10) : v;
    var add = function (x) { return audioClamp(x + gain, min, 0); };
    return Array.isArray(level) ? [add(level[0]), add(level[1])] : add(level);
  }

  function SendMatrix(p) {
    var t = useT();
    var pct = (p.unit || 'percent') === 'percent', unit = pct ? 'percent' : 'db';
    var knob = p.control === 'knob';
    var lo = pct ? 0 : -60, hi = pct ? 100 : 6, step = pct ? 1 : 0.5;
    var vs = useControlled(p.value, p.defaultValue || {}), value = vs[0];
    var cols = p.columns, rows = p.rows;
    var fmt = function (v) { return pct ? v + '%' : audioDb(v, lo); };
    var mins = cols.map(function (c) { return c.hidden ? '48px' : 'minmax(' + (knob ? 168 : 216) + 'px,1fr)'; });
    var tpl = 'minmax(208px,240px) ' + mins.join(' ');
    var minW = 208 + cols.reduce(function (n, c) { return n + (c.hidden ? 48 : (knob ? 168 : 216)); }, 0);

    function cell(r, c) { return (value[r.id] && value[r.id][c.id]) || { level: 0, on: false }; }
    function patch(r, c, d) {
      var next = Object.assign({}, value), row = Object.assign({}, next[r.id]);
      row[c.id] = Object.assign({}, cell(r, c), d);
      next[r.id] = row;
      vs[1](next);
      if (p.onChange) p.onChange(next);
    }
    function control(label, v, off, onChange, meter) {
      if (knob) return h(Knob, { size: 'sm', layout: 'inline', 'aria-label': label, min: lo, max: hi, step: step, value: v, disabled: off, format: fmt, onChange: onChange });
      return h(Fader, {
        orientation: 'horizontal', unit: unit, label: label, value: v, disabled: off, onChange: onChange, meter: meter,
        meterProps: { thickness: 6, segments: 24, peak: false }
      });
    }
    function head(c) {
      var hid = !!c.hidden;
      var btn = h(IconButton, {
        variant: 'ghost', size: 'sm', icon: hid ? 'visibility' : 'visibility_off', title: t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
        'aria-label': t(hid ? 'smx.show' : 'smx.hide', { column: c.label }),
        onClick: function () { if (p.onHiddenChange) p.onHiddenChange(c.id, !hid); }
      });
      return h('div', { key: c.id, role: 'columnheader', className: cx('gds-smx-c gds-smx-head', hid && 'is-hidden') },
        c.icon && h(Icon, { name: c.icon }),
        !hid && h('div', { className: 'gds-smx-txt' },
          h('span', { className: 'gds-smx-lab' }, c.label),
          c.description && h('span', { className: 'gds-smx-desc' }, c.description)),
        hid && h('span', { className: 'gds-smx-sr' }, c.label),
        btn);
    }
    var hasMaster = p.master != null;
    var masterLabel = p.masterLabel || t('smx.master');

    return h('div', { className: cx('gds-smx', p.className) },
      h('div', { role: 'table', 'aria-label': p.label, className: 'gds-smx-t', style: { gridTemplateColumns: tpl, minWidth: minW + 'px', '--cols': tpl } },
        h('div', { role: 'row', className: 'gds-smx-r' },
          h('div', { role: 'columnheader', className: 'gds-smx-c gds-smx-corner' }, t('smx.source')),
          cols.map(head)),
        rows.map(function (r) {
          return h('div', { key: r.id, role: 'row', className: cx('gds-smx-r', r.muted && 'is-muted') },
            h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' },
              r.icon && h('span', { className: 'gds-smx-tile', 'aria-hidden': true }, h(Icon, { name: r.icon })),
              h('div', { className: 'gds-smx-txt' },
                h('span', { className: 'gds-smx-lab' }, r.label),
                r.description && h('span', { className: 'gds-smx-desc' }, r.description),
                r.level != null && h(Meter, { value: r.level, orientation: 'horizontal', thickness: 4, segments: 24, peak: false, label: t('strip.level', { name: r.label }), className: 'gds-smx-lvl' })),
              p.rowActions && h('div', { className: 'gds-smx-act' }, p.rowActions(r))),
            cols.map(function (c) {
              if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
              var v = cell(r, c), label = t('smx.send', { row: r.label, column: c.label }), off = !v.on || !!r.muted;
              var meter = !knob && r.level != null ? (off ? lo : audioSendMeter(r.level, v.level, unit, -60)) : undefined;
              return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
                h('div', { className: cx('gds-smx-ctl', off && 'is-off') },
                  control(label, v.level, off, function (n) { patch(r, c, { level: n }); }, meter)),
                h(Toggle, {
                  size: 'sm', icon: v.on ? 'volume_up' : 'volume_off', 'aria-label': label, pressed: v.on,
                  onChange: function (on) { patch(r, c, { on: on }); }
                }));
            }));
        }),
        hasMaster && h('div', { role: 'row', className: 'gds-smx-r gds-smx-master' },
          h('div', { role: 'rowheader', className: 'gds-smx-c gds-smx-rowhead' }, h('span', { className: 'gds-smx-lab' }, masterLabel)),
          cols.map(function (c) {
            if (c.hidden) return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-off-col' });
            return h('div', { key: c.id, role: 'cell', className: 'gds-smx-c gds-smx-cell' },
              h('div', { className: 'gds-smx-ctl' },
                control(t('smx.masterOf', { column: c.label, master: masterLabel }), p.master[c.id] != null ? p.master[c.id] : 0, false, function (n) {
                  var next = Object.assign({}, p.master);
                  next[c.id] = n;
                  if (p.onMasterChange) p.onMasterChange(next);
                })));
          }))));
  }

  // react/components/Separator/Separator.js
  function Separator(p) {
    var v = p.orientation === 'vertical';
    return h(v ? 'span' : 'hr', { className: cx('gds-sep', v && 'gds-sep--v', p.className), role: v ? 'separator' : undefined, 'aria-orientation': v ? 'vertical' : undefined });
  }

  // react/components/Sheet/Sheet.js
  function Sheet(p) {
    return h(Dialog, Object.assign({}, p, { side: p.side || 'right' }));
  }

  // react/components/Sidebar/Sidebar.js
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

  // react/components/Skeleton/Skeleton.js
  function Skeleton(p) {
    return h('span', { className: cx('gds-skeleton', p.className), style: { width: p.width, height: p.height }, 'aria-hidden': true });
  }

  // react/components/Slider/Slider.js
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

  // react/components/Sortable/Sortable.js
  function moveItem(arr, from, to) {
    var a = arr.slice();
    a.splice(to, 0, a.splice(from, 1)[0]);
    return a;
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

  // react/components/Sparkline/Sparkline.js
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
    return h('span', { className: cx('gds-spark', p.className), role: 'img', 'aria-label': summary },
      h('svg', { ref: ref, className: 'gds-spark-svg', height: height, 'aria-hidden': true },
        w > 0 && n > 0 && h(React.Fragment, null,
          h('path', { d: d, className: 'gds-spark-line' }),
          p.showLast && h('rect', { x: px(n - 1) - 2.5, y: py(last) - 2.5, width: 5, height: 5, fill: 'var(--gds-ink)' }))),
      p.showLast && n > 0 && h('span', { className: 'gds-spark-val', 'aria-hidden': true }, fmt(last)));
  }

  // react/components/Spectrum/Spectrum.js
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
        className: 'gds-spec-line', fill: 'none',
        points: vals.map(function (v, i) { return ((i + 0.5) / n * 1000).toFixed(1) + ',' + ((1 - fr(v)) * 100).toFixed(2); }).join(' ')
      }) : null;
    } else {
      shape = vals.map(function (v, i) {
        var f = fr(v) * 100;
        return h('rect', { key: i, className: 'gds-spec-bar', x: (i * 1000 / n + 0.75).toFixed(2), width: (1000 / n - 1.5).toFixed(2), y: (100 - f).toFixed(2), height: f.toFixed(2) });
      });
    }

    return h('div', {
      ref: root, role: 'img', 'aria-label': t('spectrum.summary', { label: p.label || t('spectrum.label'), summary: summary }),
      className: cx('gds-spec', p.className), style: { '--h': (p.height || 160) + 'px' }
    },
      h('div', { className: 'gds-spec-y', 'aria-hidden': true }, rows.map(function (d) {
        return h('span', { key: d, style: { top: (1 - fr(d)) * 100 + '%' } }, d);
      })),
      h('div', { className: 'gds-spec-plot', 'aria-hidden': true },
        h('svg', { viewBox: '0 0 1000 100', preserveAspectRatio: 'none', focusable: 'false' },
          rows.map(function (d) { return h('line', { key: 'y' + d, className: 'gds-spec-grid', x1: 0, x2: 1000, y1: (1 - fr(d)) * 100, y2: (1 - fr(d)) * 100 }); }),
          freqs.map(function (f) { return h('line', { key: 'x' + f, className: 'gds-spec-grid', x1: px(f) * 1000, x2: px(f) * 1000, y1: 0, y2: 100 }); }),
          shape)),
      h('div', { className: 'gds-spec-x', 'aria-hidden': true }, freqs.map(function (f) {
        return h('span', { key: f, style: { left: px(f) * 100 + '%' } }, f >= 1000 ? f / 1000 + 'k' : f);
      })));
  }

  // react/components/Spinner/Spinner.js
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

  // react/components/Stat/Stat.js
  var STAT_ICON = { up: 'arrow_upward', down: 'arrow_downward', flat: 'remove' };

  function Stat(p) {
    var t = useT();
    var trend = p.trend || 'flat', good = p.good || 'up';
    var tone = p.tone || (trend === 'flat' ? 'neutral' : trend === good ? 'success' : 'danger');
    var dir = trend === 'up' ? t('extras.stat.up', 'Up') : trend === 'down' ? t('extras.stat.down', 'Down') : t('extras.stat.flat', 'No change');
    return h('div', { className: cx('gds-card gds-stat', p.className) },
      h('p', { className: 'gds-stat-label' }, p.label),
      h('div', { className: 'gds-stat-value' }, p.value),
      (p.delta || p.caption) && h('div', { className: 'gds-stat-meta' },
        p.delta && h(Badge, { tone: tone }, h(Icon, { name: STAT_ICON[trend], size: 12 }), h('span', { className: 'gds-sr' }, dir + ' '), p.delta),
        p.caption && h('span', { className: 'gds-stat-caption' }, p.caption)),
      p.sparkline && h('div', { className: 'gds-stat-spark' }, p.sparkline));
  }

  // react/components/Stepper/Stepper.js
  function Stepper(p) {
    var t = useT();
    var steps = p.steps || [], cur = p.current || 0;
    var vertical = p.orientation === 'vertical';
    return h('ol', { className: cx('gds-stepper', vertical && 'gds-stepper--v', p.className), 'aria-label': p.label },
      steps.map(function (s, i) {
        var state = s.error ? 'error' : i < cur ? 'complete' : i === cur ? 'current' : 'upcoming';
        var clickable = !!p.onStepClick && i < cur;
        var icon = state === 'complete' ? h(Icon, { name: 'check' }) : state === 'error' ? h(Icon, { name: 'danger' }) : i + 1;
        var body = [
          h('span', { key: 'i', className: 'gds-step-mark gds-tnum' }, icon),
          h('span', { key: 't', className: 'gds-step-text' },
            h('span', { className: 'gds-step-label' }, s.label),
            s.description && h('span', { className: 'gds-step-desc' }, s.description),
            (state === 'complete' || state === 'error') && h('span', { className: 'gds-sr' }, t(state === 'error' ? 'stepper.error' : 'stepper.complete')))
        ];
        return h('li', { key: i, className: cx('gds-step', 'is-' + state, state === 'error' && i === cur && 'is-current'), 'aria-current': i === cur ? 'step' : undefined },
          clickable
            ? h('button', { type: 'button', className: 'gds-step-in', onClick: function () { p.onStepClick(i); } }, body)
            : h('div', { className: 'gds-step-in' }, body));
      }));
  }

  // react/components/Switch/Switch.js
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

  // react/components/TabBar/TabBar.js
  function mobileCount(n) { return n > 99 ? '99+' : String(n); }

  function TabBar(p) {
    var t = useT();
    var items = p.items || [];
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value), value = vs[0], setValue = vs[1];
    function pick(v) { setValue(v); if (p.onChange) p.onChange(v); }
    function onKey(e) {
      var els = Array.prototype.slice.call(e.currentTarget.querySelectorAll('.gds-mob-tab:not(:disabled)'));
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
      className: cx('gds-mob-tabbar', p.fixed === false && 'is-static', p.className), onKeyDown: onKey
    },
      h('ul', { className: 'gds-mob-tabs' }, items.slice(0, 5).map(function (it) {
        var on = it.value === value;
        var count = it.badge > 0 ? it.badge : 0;
        var props = {
          className: cx('gds-mob-tab', on && 'is-on'), disabled: it.disabled,
          'aria-current': on ? 'page' : undefined, tabIndex: on || (value == null && it === items[0]) ? 0 : -1,
          'aria-label': count ? it.label + ', ' + count + ' ' + t('mobile.tabbar.unread', 'unread') : undefined,
          onClick: function (e) { pick(it.value); if (it.onClick) it.onClick(e); }
        };
        var inner = [
          h('span', { key: 'i', className: 'gds-mob-tab-icon' }, h(Icon, { name: it.icon, size: 24 }), count > 0 && h('span', { className: 'gds-mob-tab-badge', 'aria-hidden': true }, mobileCount(count))),
          h('span', { key: 'l', className: 'gds-mob-tab-label' }, it.label)
        ];
        return h('li', { key: it.value, className: 'gds-mob-tabs-item' },
          it.href ? h('a', Object.assign({ href: it.href }, props), inner) : h('button', Object.assign({ type: 'button' }, props), inner));
      })));
  }

  // react/components/Table/Table.js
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
          h(InputSearch, {
            value: q, placeholder: p.searchPlaceholder || t('table.search'), 'aria-label': p.searchLabel || t('table.search'),
            onValueChange: function (v) { setQ(v); p.onSearchChange(v); }
          })),
        p.filters && h(ToggleGroup, {
          items: p.filters, type: p.filterType, label: p.filterLabel || t('table.filters'), value: p.filterValue, defaultValue: p.defaultFilterValue, onChange: p.onFilterChange
        })),
      h('div', { className: 'gds-table-tools' },
        h('span', { className: 'gds-table-count', role: 'status' }, selCount > 0 ? t('table.selected', { n: selCount }) : null),
        selCount > 0 ? p.bulkActions : p.children,
        selCount > 0 && clear && h(Button, { variant: 'ghost', onClick: clear }, t('table.clear'))));
  }

  // react/components/Tabs/Tabs.js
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

  // react/components/Textarea/Textarea.js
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

  // react/components/TilePicker/TilePicker.js
  function TilePicker(p) {
    var multi = p.type === 'checkbox', items = p.items || [], ref = useRef(null);
    var vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : (multi ? [] : undefined)), value = vs[0], setValue = vs[1];
    var sm = p.size === 'sm';
    function isOn(v) { return multi ? (value || []).indexOf(v) >= 0 : value === v; }
    function pick(v) {
      var nv = multi ? (isOn(v) ? value.filter(function (x) { return x !== v; }) : (value || []).concat(v)) : v;
      if (!multi && nv === value) return;
      setValue(nv);
      if (p.onChange) p.onChange(nv);
    }
    var SEL = '.gds-tile';
    useEffect(function () { controlsRove(ref.current, SEL, document.activeElement); });
    var style = {};
    if (p.columns) style['--gds-cols'] = p.columns;
    else style['--gds-min'] = (p.minWidth || (sm ? 52 : 160)) + 'px';
    if (!sm) style['--gds-aspect'] = p.aspect || '16/10';
    return h('div', {
      ref: ref, role: multi ? 'group' : 'radiogroup', 'aria-label': p.label,
      className: cx('gds-tiles', sm && 'gds-tiles--sm', p.columns && 'has-cols', p.className), style: style,
      onFocus: function (e) { if (e.target.matches && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target); },
      onKeyDown: function (e) {
        if (!e.target.matches || !e.target.matches(SEL)) return;
        var n = controlsMove(ref.current, SEL, e, true);
        if (n && !multi) pick(n.getAttribute('data-v'));
      }
    }, items.map(function (it) {
      var on = isOn(it.value);
      return h('button', {
        key: it.value, type: 'button', role: multi ? 'checkbox' : 'radio', 'aria-checked': on, 'data-v': it.value,
        disabled: it.disabled, tabIndex: -1, className: cx('gds-tile', on && 'is-on'),
        'aria-label': sm ? it.label : undefined, title: sm ? it.label : undefined,
        onClick: function () { pick(it.value); }
      },
        h('span', { className: 'gds-tile-pic' },
          it.preview ? it.preview
            : it.image ? h('img', { src: it.image, alt: '', draggable: false })
            : it.icon ? h(Icon, { name: it.icon, size: sm ? 20 : 32 }) : null,
          !sm && on && h('span', { className: 'gds-tile-mark', 'aria-hidden': true }, h(Icon, { name: 'check', size: 14 }))),
        !sm && h('span', { className: 'gds-tile-text' },
          h('span', { className: 'gds-tile-title' }, it.label),
          it.description && h('span', { className: 'gds-tile-desc' }, it.description)));
    }));
  }

  // react/components/TimePicker/TimePicker.js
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

  // react/components/Timeline/Timeline.js
  function Timeline(p) {
    var t = useT();
    var items = p.items || [];
    var es = useState(false), expanded = es[0], setExpanded = es[1];
    var cut = p.limit && items.length > p.limit && !expanded;
    var shown = cut ? items.slice(0, p.limit) : items;
    var label = { success: t('extras.timeline.status.success', 'Completed'), warning: t('extras.timeline.status.warning', 'Needs attention'), danger: t('extras.timeline.status.danger', 'Failed'), current: t('extras.timeline.status.current', 'Current') };
    return h('div', { className: cx('gds-tl', p.compact && 'is-compact', p.className) },
      h('ol', { className: 'gds-tl-list', 'aria-label': p.label }, shown.map(function (it, i) {
        return h('li', { key: it.id == null ? i : it.id, className: cx('gds-tl-item', it.status && 'is-' + it.status) },
          h('span', { className: 'gds-tl-mark', 'aria-hidden': true }, it.icon && h(Icon, { name: it.icon, size: 12 })),
          h('div', { className: 'gds-tl-body' },
            h('div', { className: 'gds-tl-head' },
              h('strong', { className: 'gds-tl-title' }, it.title),
              it.status && label[it.status] && h('span', { className: 'gds-sr' }, ' (' + label[it.status] + ')'),
              it.time && h('time', { className: 'gds-tl-time', dateTime: it.dateTime }, it.time)),
            it.description && h('div', { className: 'gds-tl-desc' }, it.description)));
      })),
      p.limit && items.length > p.limit && h(Button, {
        variant: 'ghost', size: 'sm', className: 'gds-tl-more', 'aria-expanded': expanded,
        onClick: function () { setExpanded(!expanded); }
      }, expanded ? t('extras.timeline.showLess', 'Show less') : t('extras.timeline.showMore', 'Show more')));
  }

  // react/components/Toaster/Toaster.js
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

  // react/components/Toggle/Toggle.js
  function Toggle(p) {
    var vs = useControlled(p.pressed, !!p.defaultPressed), on = vs[0], setOn = vs[1];
    var rest = omit(p, ['pressed', 'defaultPressed', 'onChange', 'icon', 'className', 'children', 'size']);
    return h('button', Object.assign({ type: 'button' }, rest, {
      'aria-pressed': on,
      className: cx('gds-btn gds-toggle', 'gds-btn--' + (p.size || 'md'), !p.children && 'gds-btn--icon', p.className),
      onClick: function () { setOn(!on); if (p.onChange) p.onChange(!on); }
    }), p.icon && h(Icon, { name: p.icon }), p.children);
  }

  // react/components/ToggleGroup/ToggleGroup.js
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

  // react/components/Toolbar/Toolbar.js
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
      className: cx('gds-toolbar', vertical && 'gds-toolbar--v', p.className), ref: ref, onKeyDown: onKeyDown, onFocus: onFocus
    }, kids);
  }

  // react/components/Tooltip/Tooltip.js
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

  // react/components/Transport/Transport.js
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
    return h('div', { className: cx('gds-transport', p.className), onKeyDown: space, onKeyUp: space },
      h(Group, { label: p.label || t('transport.label') },
        has('back') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.back'), onClick: p.onBack }, audioGlyph('prev')),
        h(Button, { size: size, disabled: dis, className: 'gds-btn--icon gds-tr-play', 'aria-label': t(playing ? 'transport.pause' : 'transport.play'), onClick: togglePlay }, audioGlyph(playing ? 'pause' : 'play')),
        h(Button, {
          size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.stop'),
          onClick: function () {
            setPlaying(false);
            if (rec) { setRec(false); if (p.onRecordingChange) p.onRecordingChange(false); }
            if (playing && p.onPlayingChange) p.onPlayingChange(false);
            if (p.onStop) p.onStop();
          }
        }, audioGlyph('stop')),
        has('record') && h(Toggle, {
          size: size, disabled: dis, className: 'gds-btn--icon gds-tr-rec', 'aria-label': t('transport.record'), pressed: rec,
          onChange: function (v) { setRec(v); if (p.onRecordingChange) p.onRecordingChange(v); }
        }, audioGlyph('rec')),
        has('forward') && h(Button, { size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.forward'), onClick: p.onForward }, audioGlyph('next')),
        has('loop') && h(Toggle, {
          size: size, disabled: dis, className: 'gds-btn--icon', 'aria-label': t('transport.loop'), pressed: loop,
          onChange: function (v) { setLoop(v); if (p.onLoopChange) p.onLoopChange(v); }
        }, audioGlyph('loop')),
        p.time != null && h('output', { className: cx('gds-transport-time', 'gds-btn--' + size), 'aria-label': t('transport.position') }, audioTime(p.time, true, p.duration))));
  }

  // react/components/Tree/Tree.js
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

    return h('div', { role: 'tree', 'aria-label': p.label, className: cx('gds-tree', p.className), onKeyDown: onKeyDown },
      rows.map(function (r, i) {
        var n = r.node, sel = n.id === selected;
        return h('div', {
          key: n.id, role: 'treeitem', 'data-i': i, tabIndex: n.id === tabbable ? 0 : -1,
          'aria-level': r.level + 1, 'aria-posinset': r.pos, 'aria-setsize': r.size,
          'aria-expanded': r.folder ? r.open : undefined, 'aria-selected': sel, 'aria-disabled': n.disabled || undefined,
          className: cx('gds-tree-item', sel && 'is-selected'), style: { '--lvl': r.level },
          ref: function (el) { if (el) els.current[n.id] = el; else delete els.current[n.id]; },
          onFocus: function (e) { if (e.target === e.currentTarget) setFid(n.id); },
          onClick: function () { activate(r); }
        },
          r.folder
            ? h('span', {
              className: 'gds-tree-caret',
              onClick: function (e) { e.stopPropagation(); setFid(n.id); if (els.current[n.id]) els.current[n.id].focus(); setOpen(n.id, !r.open); }
            }, h(Icon, { name: r.open ? 'arrow_drop_down' : 'arrow_right', size: 20 }))
            : h('span', { className: 'gds-tree-caret' }),
          h(Icon, { name: n.icon || (r.folder ? (r.open ? openIcon : folderIcon) : fileIcon), className: 'gds-tree-icon' }),
          h('span', { className: 'gds-tree-label' }, p.renderLabel ? p.renderLabel(n) : n.label));
      }));
  }

  // react/components/Waveform/Waveform.js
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

    return h('div', { className: cx('gds-wave', p.disabled && 'is-disabled', p.className), style: { '--h': height + 'px' } },
      h('div', {
        ref: track, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-wave-track', id: p.id,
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
        h('div', { className: 'gds-wave-ruler', 'aria-hidden': true }, marks.map(function (m) {
          return h('span', { key: m, className: 'gds-wave-mark', style: { left: pct(m) } }, h('i'), h('em', null, audioTime(m, false, dur)));
        }), sel && h('div', { className: 'gds-wave-sel is-ruler', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } })),
        h('div', { className: 'gds-wave-plot', 'aria-hidden': true },
          sel && h('div', { className: 'gds-wave-sel', style: { left: pct(sel.start), width: (sel.end - sel.start) / dur * 100 + '%' } }),
          h('svg', { className: 'gds-wave-base', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false' },
            h('line', { className: 'gds-wave-zero', x1: 0, x2: w, y1: mid, y2: mid }),
            h('path', { d: path })),
          h('svg', { className: 'gds-wave-played', width: w, height: height, viewBox: '0 0 ' + w + ' ' + height, focusable: 'false', style: { clipPath: 'inset(0 ' + (100 - time / dur * 100) + '% 0 0)' } },
            h('path', { d: path })),
          h('span', { className: 'gds-wave-head', style: { left: pct(time) } }, h('i')))),
      p.showTime !== false && h('div', { className: 'gds-wave-foot', 'aria-hidden': true },
        h('output', null, audioTime(time, true, dur)),
        sel && h('output', null, tr('waveform.range', { start: audioTime(sel.start, true, dur), end: audioTime(sel.end, true, dur) }))));
  }

  // react/components/WeekView/WeekView.js
  function WeekView(p) {
    var t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now);
    var base = schedDay(schedDate(p.date) || new Date());
    var first = addDays(base, -((base.getDay() - ws + 7) % 7));
    var wd = new Intl.DateTimeFormat(locale, { weekday: 'short' }), dn = new Intl.DateTimeFormat(locale, { day: 'numeric' });
    var full = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' });
    var cols = [];
    for (var i = 0; i < 7; i++) {
      var d = addDays(first, i), today = sameDay(d, now);
      cols.push({
        key: toISO(d), date: d, today: today, aria: full.format(d),
        head: h(React.Fragment, null, h('span', { className: 'gds-sched-wd' }, wd.format(d)), h('span', { className: 'gds-sched-dn gds-tnum' }, dn.format(d)))
      });
    }
    return h(SchedGrid, Object.assign({}, p, { cols: cols, items: schedNorm(p.events), now: now, label: p.label || t('schedule.weekLabel', 'Week schedule') }));
  }

  // react/components/XYPad/XYPad.js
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

    return h('div', { className: cx('gds-xy', p.disabled && 'is-disabled', p.className), style: { '--s': size + 'px' } },
      h('div', {
        ref: surf, role: 'slider', tabIndex: p.disabled ? -1 : 0, className: 'gds-xy-pad', id: p.id,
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
        h('span', { className: 'gds-xy-q', 'aria-hidden': true }),
        h('span', { className: 'gds-xy-h', 'aria-hidden': true, style: { top: top } }),
        h('span', { className: 'gds-xy-v', 'aria-hidden': true, style: { left: left } }),
        h('span', { className: 'gds-xy-dot', 'aria-hidden': true, style: { left: left, top: top } })),
      p.showValue !== false && h('div', { className: 'gds-xy-vals' },
        h('output', null, h('span', null, xl), fx(v.x)),
        h('output', null, h('span', null, yl), fy(v.y))));
  }

  window.Grid = Object.assign(window.Grid || {}, {
    fmt: gridFmt, strings: gridStrings, useField: useField, useForm: useForm, pwa: pwa, Accordion: Accordion, ActionSheet: ActionSheet, Agenda: Agenda, Alert: Alert, AlertDialog: AlertDialog, AppBar: AppBar, AppShell: AppShell, Avatar: Avatar, Badge: Badge, Banner: Banner, BarChart: BarChart, BottomSheet: BottomSheet, Breadcrumb: Breadcrumb, Button: Button, Calendar: CalendarBox, Card: Card, CardGrid: CardGrid, Carousel: Carousel, CepInput: CepInput, formatCep: formatCep, ChannelStrip: ChannelStrip, ChatComposer: ChatComposer, ChatMessage: ChatMessage, ChatThread: ChatThread, Checkbox: Checkbox, ChoiceCards: ChoiceCards, CnpjInput: CnpjInput, isCnpj: isCnpj, formatCnpj: formatCnpj, CodeBlock: CodeBlock, ColorPicker: ColorPicker, Combobox: Combobox, Command: Command, CommandDialog: CommandDialog, ContextMenu: ContextMenu, CpfInput: CpfInput, isCpf: isCpf, formatCpf: formatCpf, DataList: DataList, DatePicker: DatePicker, DateRangePicker: DateRangePicker, DayView: DayView, Dialog: Dialog, DownloadButton: DownloadButton, DropdownMenu: DropdownMenu, EmptyState: EmptyState, Fader: Fader, FileInput: FileInput, FlowGraph: FlowGraph, Form: Form, createForm: createForm, GridProvider: GridProvider, Group: Group, HoldButton: HoldButton, HoverCard: HoverCard, IconButton: IconButton, Input: Input, InputCheckbox: InputCheckbox, InputChoice: InputChoice, InputColor: InputColor, InputCombobox: InputCombobox, InputDate: InputDate, InputDateRange: InputDateRange, InputEmail: InputEmail, InputFile: InputFile, InputMask: InputMask, defineMasks: defineMasks, InputMultiSelect: InputMultiSelect, InputNumber: InputNumber, InputOTP: InputOTP, InputPassword: InputPassword, InputPhoto: InputPhoto, InputRadio: InputRadio, InputSearch: InputSearch, InputSelect: InputSelect, InputSlider: InputSlider, InputSwitch: InputSwitch, InputTel: InputTel, InputTextArea: InputTextArea, InputTime: InputTime, InputUrl: InputUrl, InstallPrompt: InstallPrompt, Kanban: Kanban, Knob: Knob, LineChart: LineChart, List: List, MaskedInput: MaskedInput, Menubar: Menubar, Meter: Meter, MonthView: MonthView, MultiSelect: MultiSelect, NativeSelect: NativeSelect, NavigationMenu: NavigationMenu, NotificationBell: NotificationBell, NotificationCenter: NotificationCenter, NotificationPrompt: NotificationPrompt, NumberInput: NumberInput, Pad: Pad, PadGrid: PadGrid, PageHeader: PageHeader, Pagination: Pagination, PhoneInput: PhoneInput, formatPhone: formatPhone, PixPayment: PixPayment, pixPayload: pixPayload, pixCrc16: pixCrc16, Popover: Popover, Progress: Progress, QrCode: QrCode, RadioGroup: RadioGroup, Resizable: Resizable, ResizablePanel: ResizablePanel, ScheduleToolbar: ScheduleToolbar, SegmentedControl: SegmentedControl, Select: Select, SendMatrix: SendMatrix, Separator: Separator, Sheet: Sheet, Sidebar: Sidebar, Skeleton: Skeleton, Slider: Slider, Sortable: Sortable, Sparkline: Sparkline, Spectrum: Spectrum, Spinner: Spinner, Stat: Stat, Stepper: Stepper, Switch: Switch, TabBar: TabBar, Table: Table, TableToolbar: TableToolbar, Tabs: Tabs, Textarea: Textarea, TilePicker: TilePicker, TimePicker: TimePicker, Timeline: Timeline, Toaster: Toaster, toast: toast, Toggle: Toggle, ToggleGroup: ToggleGroup, Toolbar: Toolbar, Tooltip: Tooltip, Transport: Transport, Tree: Tree, Waveform: Waveform, WeekView: WeekView, XYPad: XYPad
  });
})();
