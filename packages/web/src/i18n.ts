// One row per string: [key, English, Brazilian Portuguese]. Rows ending in .one are the singular used when n is 1.
export const STRINGS = [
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
  ['shortcuts.title', 'Keyboard shortcuts', 'Atalhos de teclado'],
  ['shortcuts.general', 'General', 'Geral'],
  ['shortcuts.or', 'or', 'ou'],
  ['shortcuts.then', 'then', 'depois'],
  ['shortcuts.key.cmd', 'Command', 'Command'],
  ['shortcuts.key.ctrl', 'Control', 'Control'],
  ['shortcuts.key.alt', 'Option', 'Option'],
  ['shortcuts.key.shift', 'Shift', 'Shift'],
  ['shortcuts.key.enter', 'Enter', 'Enter'],
  ['shortcuts.key.up', 'Up arrow', 'Seta para cima'],
  ['shortcuts.key.down', 'Down arrow', 'Seta para baixo'],
  ['shortcuts.key.left', 'Left arrow', 'Seta para a esquerda'],
  ['shortcuts.key.right', 'Right arrow', 'Seta para a direita'],
  ['toast.region', 'Notifications', 'Notificações'],
  ['toast.dismiss', 'Dismiss', 'Dispensar'],
  ['pagination.label', 'Pagination', 'Paginação'],
  ['pagination.previous', 'Previous page', 'Página anterior'],
  ['pagination.next', 'Next page', 'Próxima página'],
  ['otp.label', 'Verification code', 'Código de verificação'],
  ['otp.character', 'Character {i} of {n}', 'Caractere {i} de {n}'],
  ['sidebar.label', 'Main', 'Principal'],
  ['sidebar.collapse', 'Collapse sidebar', 'Recolher barra lateral'],
  ['sidebar.expand', 'Expand sidebar', 'Expandir barra lateral'],
  ['carousel.slide', '{i} of {n}', '{i} de {n}'],
  ['carousel.previous', 'Previous slide', 'Slide anterior'],
  ['carousel.next', 'Next slide', 'Próximo slide'],
  [
    'sortable.help',
    'Press Space to pick up an item, the arrow keys to move it, Space to drop it and Escape to cancel.',
    'Pressione Espaço para pegar um item, as setas para movê-lo, Espaço para soltá-lo e Esc para cancelar.'
  ],
  ['sortable.item', 'sortable item', 'item reordenável'],
  ['sortable.locked', 'Locked', 'Bloqueado'],
  [
    'pad.help',
    'Press Enter to trigger. Press Shift+Enter or right-click to select without triggering.',
    'Pressione Enter para acionar. Pressione Shift+Enter ou clique com o botão direito para selecionar sem acionar.'
  ],
  ['pad.progress', '{name} progress', 'Progresso de {name}'],
  [
    'hold.help',
    'Tap to latch on or off. Hold to keep it on while pressed.',
    'Toque para ligar ou desligar. Segure para manter ligado enquanto pressionado.'
  ],
  ['sortable.reorder', 'Reorder {name}', 'Reordenar {name}'],
  ['sortable.picked', 'Picked up {name}.', '{name} pego.'],
  [
    'sortable.pickedKeyboard',
    'Picked up {name}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.',
    '{name} pego, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'
  ],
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
  ['photo.starting', 'Starting camera', 'Iniciando a câmera'],
  [
    'photo.denied',
    'Camera access is blocked. Allow it in the browser settings and try again.',
    'O acesso à câmera está bloqueado. Permita nas configurações do navegador e tente de novo.'
  ],
  [
    'photo.busy',
    'The camera is in use by another app. Close it and try again.',
    'A câmera está em uso por outro aplicativo. Feche-o e tente de novo.'
  ],
  ['photo.noCamera', 'No camera was found on this device.', 'Nenhuma câmera foi encontrada neste dispositivo.'],
  [
    'photo.insecure',
    'The camera needs a secure connection (HTTPS).',
    'A câmera precisa de uma conexão segura (HTTPS).'
  ],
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
  [
    'input.invalidUrl',
    'Enter a valid URL, such as https://example.com.',
    'Informe uma URL válida, como https://exemplo.com.'
  ],
  ['multiSelect.remove', 'Remove {name}', 'Remover {name}'],
  ['multiSelect.added', 'Added {name}', '{name} adicionado'],
  ['multiSelect.removed', 'Removed {name}', '{name} removido'],
  ['multiSelect.create', 'Create "{name}"', 'Criar "{name}"'],
  ['multiSelect.empty', 'No results', 'Nenhum resultado'],
  [
    'kanban.help',
    'Press Space to pick up a card, Up and Down to move it in the column, Left and Right to move it to another column, Space to drop it and Escape to cancel.',
    'Pressione Espaço para pegar um cartão, as setas para cima e para baixo para movê-lo na coluna, as setas para a esquerda e para a direita para mudá-lo de coluna, Espaço para soltá-lo e Esc para cancelar.'
  ],
  ['kanban.card', 'sortable card', 'cartão reordenável'],
  ['kanban.cards', '{title} cards', 'Cartões de {title}'],
  ['kanban.move', 'Move {name}', 'Mover {name}'],
  [
    'kanban.moved',
    'Moved {name} to {column}, position {pos} of {n}.',
    '{name} movido para {column}, posição {pos} de {n}.'
  ],
  [
    'kanban.pickedKeyboard',
    'Picked up {name} from {column}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.',
    '{name} pego em {column}, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'
  ],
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
  [
    'charts.sparkline',
    '{n} points, last {last}, lowest {lowest}, highest {highest}',
    '{n} pontos, último {last}, menor {lowest}, maior {highest}'
  ],
  [
    'charts.sparkline.one',
    '1 point, last {last}, lowest {lowest}, highest {highest}',
    '1 ponto, último {last}, menor {lowest}, maior {highest}'
  ],
  ['charts.barSummary', '{label}. {n} categories', '{label}. {n} categorias'],
  ['charts.barSummary.one', '{label}. 1 category', '{label}. 1 categoria'],
  ['charts.barSummaryMulti', '{label}. {n} categories, {names}', '{label}. {n} categorias, {names}'],
  ['charts.barSummaryMulti.one', '{label}. 1 category, {names}', '{label}. 1 categoria, {names}'],
  ['charts.barValues', '{label} values', 'Valores de {label}'],
  ['charts.linePoints', '{label} points', 'Pontos de {label}'],
  [
    'charts.lineSummary',
    '{label}. {count} series, {n} points from {from} to {to}',
    '{label}. {count} série, {n} pontos de {from} a {to}'
  ],
  [
    'charts.lineSummary.one',
    '{label}. {count} series, 1 point from {from} to {to}',
    '{label}. {count} série, 1 ponto de {from} a {to}'
  ],
  [
    'charts.lineSummaryMulti',
    '{label}. {count} series ({names}), {n} points from {from} to {to}',
    '{label}. {count} séries ({names}), {n} pontos de {from} a {to}'
  ],
  [
    'charts.lineSummaryMulti.one',
    '{label}. {count} series ({names}), 1 point from {from} to {to}',
    '{label}. {count} séries ({names}), 1 ponto de {from} a {to}'
  ],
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
  [
    'waveform.valueSelection',
    '{time} of {total}, selection {start} to {end}',
    '{time} de {total}, seleção de {start} a {end}'
  ],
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
  ['appShell.aside', 'Side panel', 'Painel lateral'],
  ['appShell.menu', 'Menu', 'Menu'],
  ['appShell.openMenu', 'Open menu', 'Abrir menu'],
  ['appShell.skip', 'Skip to content', 'Pular para o conteúdo'],
  ['br.cpf.invalid', 'Invalid CPF', 'CPF inválido'],
  ['br.cnpj.invalid', 'Invalid CNPJ', 'CNPJ inválido'],
  ['br.phone.invalid', 'Invalid phone number', 'Telefone inválido'],
  ['br.cep.invalid', 'Invalid CEP', 'CEP inválido'],
  ['mobile.back', 'Back', 'Voltar'],
  ['mobile.tabbar.label', 'Main navigation', 'Navegação principal'],
  ['mobile.sheet.resize', 'Resize sheet', 'Redimensionar painel'],
  ['mobile.sheet.close', 'Close', 'Fechar'],
  ['mobile.action.cancel', 'Cancel', 'Cancelar'],
  ['extras.confirm.error', 'Something went wrong. Try again.', 'Algo deu errado. Tente novamente.'],
  ['extras.confirm.cancel', 'Cancel', 'Cancelar'],
  ['extras.confirm.confirm', 'Confirm', 'Confirmar'],
  ['extras.confirm.ok', 'OK', 'OK'],
  ['extras.stat.up', 'Up', 'Subiu'],
  ['extras.stat.down', 'Down', 'Caiu'],
  ['extras.stat.flat', 'No change', 'Sem variação'],
  ['extras.timeline.status.success', 'Completed', 'Concluído'],
  ['extras.timeline.status.warning', 'Needs attention', 'Requer atenção'],
  ['extras.timeline.status.danger', 'Failed', 'Falhou'],
  ['extras.timeline.status.current', 'Current', 'Atual'],
  ['extras.timeline.showLess', 'Show less', 'Mostrar menos'],
  ['extras.timeline.showMore', 'Show more', 'Mostrar mais'],
  ['logView.label', 'Log', 'Registro'],
  ['logView.time', 'Time', 'Hora'],
  ['logView.level', 'Level', 'Nível'],
  ['logView.message', 'Message', 'Mensagem'],
  ['logView.empty', 'No entries', 'Nenhuma entrada'],
  ['logView.filter', 'Filter by level', 'Filtrar por nível'],
  ['logView.filter.all', 'All', 'Tudo'],
  ['logView.filter.warning', 'Warnings', 'Avisos'],
  ['logView.filter.danger', 'Errors', 'Erros'],
  ['logView.level.info', 'info', 'info'],
  ['logView.level.success', 'ok', 'ok'],
  ['logView.level.warning', 'warn', 'aviso'],
  ['logView.level.danger', 'error', 'erro'],
  ['logView.newEntries', '{n} new, go to end', '{n} novas, ir para o fim'],
  ['logView.newEntries.one', '1 new, go to end', '1 nova, ir para o fim'],
  ['extras.chat.sent', 'Sent', 'Enviada'],
  ['extras.chat.delivered', 'Delivered', 'Entregue'],
  ['extras.chat.read', 'Read', 'Lida'],
  ['extras.chat.newMessage', 'New message from {author}', 'Nova mensagem de {author}'],
  ['extras.chat.today', 'Today', 'Hoje'],
  ['extras.chat.yesterday', 'Yesterday', 'Ontem'],
  ['extras.chat.messages', 'Messages', 'Mensagens'],
  ['extras.chat.toEnd', 'Go to the latest message', 'Ir para a mensagem mais recente'],
  ['extras.chat.attach', 'Attach file', 'Anexar arquivo'],
  ['extras.chat.placeholder', 'Write a message', 'Escreva uma mensagem'],
  ['extras.chat.message', 'Message', 'Mensagem'],
  ['extras.chat.send', 'Send', 'Enviar'],
  ['extras.code.copied', 'Copied', 'Copiado'],
  ['extras.code.copy', 'Copy', 'Copiar'],
  ['extras.code.label', 'Code', 'Código'],
  ['extras.code.line', 'Line {n}', 'Linha {n}'],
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
  [
    'pix.step2',
    'Scan the QR code, or choose Pix copy and paste and paste the code.',
    'Escaneie o QR Code ou escolha Pix copia e cola e cole o código.'
  ],
  ['pix.step3', 'Check the amount and confirm the payment.', 'Confira o valor e confirme o pagamento.'],
  ['pix.error', 'Could not build the Pix code', 'Não foi possível gerar o código Pix'],
  ['pwa.install.title', 'Install the app', 'Instalar o app'],
  ['pwa.install.titleNamed', 'Install {name}', 'Instalar {name}'],
  [
    'pwa.install.body',
    'Add it to your home screen for quicker access and a full-screen view.',
    'Adicione à tela inicial para abrir mais rápido e em tela cheia.'
  ],
  ['pwa.install.button', 'Install', 'Instalar'],
  ['pwa.install.dismiss', 'Dismiss', 'Dispensar'],
  ['pwa.install.ios.title', 'Install on your iPhone', 'Instalar no iPhone'],
  [
    'pwa.install.ios.step1',
    'Tap the Share button in the browser bar.',
    'Toque no botão Compartilhar na barra do navegador.'
  ],
  ['pwa.install.ios.step2', 'Choose Add to Home Screen.', 'Escolha Adicionar à Tela de Início.'],
  ['pwa.install.ios.step3', 'Tap Add.', 'Toque em Adicionar.'],
  ['pwa.notify.title', 'Stay up to date', 'Fique por dentro'],
  [
    'pwa.notify.body',
    'Get a notice when something needs your attention. You can turn it off at any time.',
    'Receba um aviso quando algo precisar da sua atenção. Você pode desativar quando quiser.'
  ],
  ['pwa.notify.enable', 'Turn on', 'Ativar'],
  ['pwa.notify.later', 'Not now', 'Agora não'],
  [
    'pwa.notify.error',
    'Could not turn on notifications. Try again.',
    'Não foi possível ativar as notificações. Tente de novo.'
  ],
  ['pwa.notify.granted.title', 'Notifications are on', 'Notificações ativadas'],
  ['pwa.notify.granted.body', 'You will get notices on this device.', 'Você receberá avisos neste aparelho.'],
  ['pwa.notify.denied.title', 'Notifications are blocked', 'Notificações bloqueadas'],
  [
    'pwa.notify.denied.body',
    'To turn them back on, change the permission in your settings.',
    'Para ativar de novo, altere a permissão nos ajustes.'
  ],
  [
    'pwa.notify.denied.ios',
    'Open Settings, find this app, tap Notifications and allow them.',
    'Abra Ajustes, encontre este app, toque em Notificações e permita.'
  ],
  [
    'pwa.notify.denied.android',
    'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.',
    'Abra Ajustes do Android, Apps, este app, Notificações, e permita. No navegador, use o cadeado ao lado do endereço.'
  ],
  [
    'pwa.notify.denied.desktop',
    'Click the lock icon next to the address and set Notifications to Allow.',
    'Clique no cadeado ao lado do endereço e defina Notificações como Permitir.'
  ],
  ['pwa.notify.unsupported.title', 'Notifications are not available', 'Notificações indisponíveis'],
  [
    'pwa.notify.unsupported.body',
    'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.',
    'Este navegador não consegue exibir notificações. Tente Chrome, Edge, Firefox ou Safari.'
  ],
  ['pwa.notify.install.title', 'Install the app first', 'Instale o app primeiro'],
  [
    'pwa.notify.install.body',
    'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.',
    'No iPhone e no iPad, as notificações só funcionam depois de adicionar o app à tela de início. Toque em Compartilhar, depois em Adicionar à Tela de Início, e abra por lá.'
  ],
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
  [
    'form.error.generic',
    'Could not send the form. Try again.',
    'Não foi possível enviar o formulário. Tente novamente.'
  ],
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
  [
    'schedule.help',
    'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.',
    'Use as setas para mover entre os eventos e Enter para abrir um. Alt e setas movem o evento; Shift, Alt e setas para cima ou para baixo mudam o fim.'
  ],
  ['schedule.changed', '{title} changed to {when}', '{title} alterado para {when}'],
  ['schedule.events', '{n} events', '{n} compromissos'],
  ['schedule.events.one', '1 event', '1 compromisso'],
  ['schedule.weekLabel', 'Week schedule', 'Agenda da semana'],
  ['schedule.dayLabel', 'Day schedule', 'Agenda do dia'],
  ['schedule.monthLabel', 'Month calendar', 'Calendário do mês'],
  ['schedule.agendaLabel', 'Agenda', 'Compromissos']
] as const

/** Every built-in text key of the library. */
export type GridStringKey = (typeof STRINGS)[number][0]

/** Every built-in text of the library, by key. */
export type GridStrings = Record<GridStringKey, string>

/** A dictionary passed to GridProvider: some or all keys. */
export type GridStringsInput = Partial<Record<GridStringKey, string>>

export type FormatValue =
  | null
  | number
  | string
  | undefined

export type FormatVars = Record<string, FormatValue>

/** t(key), t(key, fallback) or t(key, vars). */
export type Translate = (key: GridStringKey, arg?: string | FormatVars) => string

type PluralKey = { [K in GridStringKey]: K extends `${infer B}.one` ? B : never }[GridStringKey]

function buildStringTable(column: 1 | 2): GridStrings {
  const strings: Partial<GridStrings> = {}

  for (const row of STRINGS) {
    strings[row[0]] = row[column]
  }

  return strings as GridStrings
}

export const STR_EN: GridStrings = buildStringTable(1)

export const STR_PT_BR: GridStrings = buildStringTable(2)

export interface GridStringTables {
  en: GridStrings
  ptBR: GridStrings
}

export const gridStrings: GridStringTables = {
  en: STR_EN,
  ptBR: STR_PT_BR
}

// Replaces {name} placeholders in template with values.name; unknown names stay as written.
export function gridFmt(template: string, values?: FormatVars): string {
  return String(template).replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values ? values[name] : undefined
    const isMissing = value === null || value === undefined

    return isMissing ? match : String(value)
  })
}

export function notifyPlural(
  t: Translate,
  key: PluralKey,
  count: number,
  one: string,
  other: string
): string {
  if (count === 1) {
    const text = t(`${key}.one`, one)

    return gridFmt(text, { n: count })
  }

  const text = t(key, other)

  return gridFmt(text, { n: count })
}
