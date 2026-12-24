import * as React from "react";
import { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties, ChangeEventHandler, ComponentType, FocusEventHandler, FormHTMLAttributes, ForwardRefExoticComponent, HTMLAttributes, InputHTMLAttributes, KeyboardEvent as KeyboardEvent$1, KeyboardEventHandler, MouseEvent, MouseEventHandler, ReactElement, ReactNode, Ref, RefAttributes, RefObject, TextareaHTMLAttributes } from "react";
import "react-dom";
declare const STRINGS: readonly [readonly ['spinner.loading', 'Loading', 'Carregando'], readonly ['select.placeholder', 'Select', 'Selecione'], readonly ['calendar.previous', 'Previous month', 'Mês anterior'], readonly ['calendar.next', 'Next month', 'Próximo mês'], readonly ['datePicker.placeholder', 'Pick a date', 'Escolha uma data'], readonly ['datePicker.label', 'Choose a date', 'Escolha uma data'], readonly ['timePicker.label', 'Choose a time', 'Escolha um horário'], readonly ['timePicker.hour', 'Hour', 'Hora'], readonly ['timePicker.minute', 'Min', 'Min'], readonly ['colorPicker.label', 'Choose a colour', 'Escolha uma cor'], readonly ['colorPicker.area', 'Saturation and brightness', 'Saturação e brilho'], readonly ['colorPicker.areaValue', 'Saturation {s}%, brightness {v}%', 'Saturação {s}%, brilho {v}%'], readonly ['colorPicker.hue', 'Hue', 'Matiz'], readonly ['colorPicker.hex', 'Hex', 'Hexadecimal'], readonly ['inputPicker.clear', 'Clear', 'Limpar'], readonly ['dialog.close', 'Close', 'Fechar'], readonly ['combobox.empty', 'No results', 'Nenhum resultado'], readonly ['table.empty', 'Nothing here yet', 'Nada por aqui ainda'], readonly ['table.selectRow', 'Select row', 'Selecionar linha'], readonly ['table.selectAll', 'Select all rows', 'Selecionar todas as linhas'], readonly ['table.resize', 'Resize {name} column', 'Redimensionar a coluna {name}'], readonly ['table.search', 'Search', 'Buscar'], readonly ['table.filters', 'Filters', 'Filtros'], readonly ['table.selected', '{n} selected', '{n} selecionados'], readonly ['table.selected.one', '1 selected', '1 selecionado'], readonly ['table.clear', 'Clear', 'Limpar'], readonly ['breadcrumb.label', 'Breadcrumb', 'Trilha de navegação'], readonly ['command.search', 'Search commands', 'Buscar comandos'], readonly ['command.placeholder', 'Type a command or search', 'Digite um comando ou busque'], readonly ['command.list', 'Commands', 'Comandos'], readonly ['command.empty', 'No results', 'Nenhum resultado'], readonly ['command.dialog', 'Command menu', 'Menu de comandos'], readonly ['shortcuts.title', 'Keyboard shortcuts', 'Atalhos de teclado'], readonly ['shortcuts.general', 'General', 'Geral'], readonly ['shortcuts.or', 'or', 'ou'], readonly ['shortcuts.then', 'then', 'depois'], readonly ['shortcuts.key.cmd', 'Command', 'Command'], readonly ['shortcuts.key.ctrl', 'Control', 'Control'], readonly ['shortcuts.key.alt', 'Option', 'Option'], readonly ['shortcuts.key.shift', 'Shift', 'Shift'], readonly ['shortcuts.key.enter', 'Enter', 'Enter'], readonly ['shortcuts.key.up', 'Up arrow', 'Seta para cima'], readonly ['shortcuts.key.down', 'Down arrow', 'Seta para baixo'], readonly ['shortcuts.key.left', 'Left arrow', 'Seta para a esquerda'], readonly ['shortcuts.key.right', 'Right arrow', 'Seta para a direita'], readonly ['toast.region', 'Notifications', 'Notificações'], readonly ['toast.dismiss', 'Dismiss', 'Dispensar'], readonly ['pagination.label', 'Pagination', 'Paginação'], readonly ['pagination.previous', 'Previous page', 'Página anterior'], readonly ['pagination.next', 'Next page', 'Próxima página'], readonly ['otp.label', 'Verification code', 'Código de verificação'], readonly ['otp.character', 'Character {i} of {n}', 'Caractere {i} de {n}'], readonly ['sidebar.label', 'Main', 'Principal'], readonly ['sidebar.collapse', 'Collapse sidebar', 'Recolher barra lateral'], readonly ['sidebar.expand', 'Expand sidebar', 'Expandir barra lateral'], readonly ['carousel.slide', '{i} of {n}', '{i} de {n}'], readonly ['carousel.previous', 'Previous slide', 'Slide anterior'], readonly ['carousel.next', 'Next slide', 'Próximo slide'], readonly ['sortable.help', 'Press Space to pick up an item, the arrow keys to move it, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um item, as setas para movê-lo, Espaço para soltá-lo e Esc para cancelar.'], readonly ['sortable.item', 'sortable item', 'item reordenável'], readonly ['sortable.locked', 'Locked', 'Bloqueado'], readonly ['pad.help', 'Press Enter to trigger. Press Shift+Enter or right-click to select without triggering.', 'Pressione Enter para acionar. Pressione Shift+Enter ou clique com o botão direito para selecionar sem acionar.'], readonly ['pad.progress', '{name} progress', 'Progresso de {name}'], readonly ['hold.help', 'Tap to latch on or off. Hold to keep it on while pressed.', 'Toque para ligar ou desligar. Segure para manter ligado enquanto pressionado.'], readonly ['sortable.reorder', 'Reorder {name}', 'Reordenar {name}'], readonly ['sortable.picked', 'Picked up {name}.', '{name} pego.'], readonly ['sortable.pickedKeyboard', 'Picked up {name}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'], readonly ['sortable.moved', 'Moved {name} to position {pos} of {n}.', '{name} movido para a posição {pos} de {n}.'], readonly ['sortable.dropped', '{name} dropped in place.', '{name} solto no mesmo lugar.'], readonly ['sortable.cancelled', 'Move cancelled.', 'Movimento cancelado.'], readonly ['sortable.position', '{name}, position {pos} of {n}.', '{name}, posição {pos} de {n}.'], readonly ['dateRange.placeholder', 'Pick a date range', 'Escolha um período'], readonly ['dateRange.label', 'Choose a date range', 'Escolha um período'], readonly ['dateRange.to', '{start} to {end}', '{start} a {end}'], readonly ['dateRange.today', 'Today', 'Hoje'], readonly ['dateRange.last7', 'Last 7 days', 'Últimos 7 dias'], readonly ['dateRange.last30', 'Last 30 days', 'Últimos 30 dias'], readonly ['dateRange.thisMonth', 'This month', 'Este mês'], readonly ['dateRange.lastMonth', 'Last month', 'Mês passado'], readonly ['stepper.complete', ', completed', ', concluído'], readonly ['stepper.error', ', has an error', ', com erro'], readonly ['fileInput.none', 'No file chosen', 'Nenhum arquivo escolhido'], readonly ['fileInput.count', '{n} files', '{n} arquivos'], readonly ['fileInput.chooseOne', 'Choose file', 'Escolher arquivo'], readonly ['fileInput.chooseMany', 'Choose files', 'Escolher arquivos'], readonly ['fileInput.remove', 'Remove {name}', 'Remover {name}'], readonly ['fileInput.removeAll', 'Remove all files', 'Remover todos os arquivos'], readonly ['fileInput.drop', 'Drop files here or', 'Solte os arquivos aqui ou'], readonly ['fileInput.browse', 'browse', 'procure'], readonly ['fileInput.list', 'Selected files', 'Arquivos selecionados'], readonly ['avatar.label', 'Avatar', 'Avatar'], readonly ['fileInput.uploaded', 'Uploaded', 'Enviado'], readonly ['fileInput.failed', 'Failed', 'Falhou'], readonly ['fileInput.uploading', 'Uploading {name}', 'Enviando {name}'], readonly ['fileInput.rejectType', '{name}: file type not accepted', '{name}: tipo de arquivo não aceito'], readonly ['fileInput.rejectSize', '{name}: larger than {size}', '{name}: maior que {size}'], readonly ['fileInput.rejectOne', '{name}: only one file is allowed', '{name}: só é permitido um arquivo'], readonly ['fileInput.rejectLimit', '{name}: limit of {n} files reached', '{name}: limite de {n} arquivos atingido'], readonly ['photo.take', 'Take photo', 'Tirar foto'], readonly ['photo.capture', 'Capture', 'Capturar'], readonly ['photo.use', 'Use photo', 'Usar foto'], readonly ['photo.retake', 'Retake', 'Tirar outra'], readonly ['photo.remove', 'Remove photo', 'Remover foto'], readonly ['photo.cancel', 'Cancel', 'Cancelar'], readonly ['photo.switch', 'Camera', 'Câmera'], readonly ['photo.camera', 'Camera {n}', 'Câmera {n}'], readonly ['photo.alt', 'Photo taken', 'Foto tirada'], readonly ['photo.starting', 'Starting camera', 'Iniciando a câmera'], readonly ['photo.denied', 'Camera access is blocked. Allow it in the browser settings and try again.', 'O acesso à câmera está bloqueado. Permita nas configurações do navegador e tente de novo.'], readonly ['photo.busy', 'The camera is in use by another app. Close it and try again.', 'A câmera está em uso por outro aplicativo. Feche-o e tente de novo.'], readonly ['photo.noCamera', 'No camera was found on this device.', 'Nenhuma câmera foi encontrada neste dispositivo.'], readonly ['photo.insecure', 'The camera needs a secure connection (HTTPS).', 'A câmera precisa de uma conexão segura (HTTPS).'], readonly ['photo.gone', 'That camera is not available.', 'Essa câmera não está disponível.'], readonly ['photo.failed', 'Could not take the photo. Try again.', 'Não foi possível tirar a foto. Tente de novo.'], readonly ['download.label', 'Download', 'Baixar'], readonly ['download.progress', 'Downloading {n}%', 'Baixando {n}%'], readonly ['download.done', 'Downloaded', 'Baixado'], readonly ['download.retry', 'Retry', 'Tentar de novo'], readonly ['download.failed', 'Download failed', 'Falha no download'], readonly ['numberInput.decrease', 'Decrease', 'Diminuir'], readonly ['numberInput.increase', 'Increase', 'Aumentar'], readonly ['input.showPassword', 'Show password', 'Mostrar senha'], readonly ['input.clearSearch', 'Clear search', 'Limpar busca'], readonly ['input.invalidEmail', 'Enter a valid email address.', 'Informe um e-mail válido.'], readonly ['input.invalidUrl', 'Enter a valid URL, such as https://example.com.', 'Informe uma URL válida, como https://exemplo.com.'], readonly ['multiSelect.remove', 'Remove {name}', 'Remover {name}'], readonly ['multiSelect.added', 'Added {name}', '{name} adicionado'], readonly ['multiSelect.removed', 'Removed {name}', '{name} removido'], readonly ['multiSelect.create', 'Create "{name}"', 'Criar "{name}"'], readonly ['multiSelect.empty', 'No results', 'Nenhum resultado'], readonly ['kanban.help', 'Press Space to pick up a card, Up and Down to move it in the column, Left and Right to move it to another column, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um cartão, as setas para cima e para baixo para movê-lo na coluna, as setas para a esquerda e para a direita para mudá-lo de coluna, Espaço para soltá-lo e Esc para cancelar.'], readonly ['kanban.card', 'sortable card', 'cartão reordenável'], readonly ['kanban.cards', '{title} cards', 'Cartões de {title}'], readonly ['kanban.move', 'Move {name}', 'Mover {name}'], readonly ['kanban.moved', 'Moved {name} to {column}, position {pos} of {n}.', '{name} movido para {column}, posição {pos} de {n}.'], readonly ['kanban.pickedKeyboard', 'Picked up {name} from {column}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego em {column}, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'], readonly ['kanban.position', '{name}, {column}, position {pos} of {n}.', '{name}, {column}, posição {pos} de {n}.'], readonly ['kanban.overLimit', ', over the limit', ', acima do limite'], readonly ['kanban.empty', 'No cards. Drop one here.', 'Nenhum cartão. Solte um aqui.'], readonly ['flow.label', 'Flow graph', 'Diagrama de fluxo'], readonly ['flow.cleared', 'Selection cleared', 'Seleção removida'], readonly ['flow.selected', '{title} selected.', '{title} selecionado.'], readonly ['flow.selectedIn', '{title}, {column} selected.', '{title}, {column}, selecionado.'], readonly ['flow.fedBy', 'Fed by {list}.', 'Recebe de {list}.'], readonly ['flow.noInputs', 'No inputs.', 'Sem entradas.'], readonly ['flow.feeds', 'Feeds {list}.', 'Alimenta {list}.'], readonly ['flow.noOutputs', 'No outputs.', 'Sem saídas.'], readonly ['charts.value', 'Value', 'Valor'], readonly ['charts.noData', 'No data', 'Sem dados'], readonly ['charts.category', 'Category', 'Categoria'], readonly ['charts.point', 'Point', 'Ponto'], readonly ['charts.bar', 'Bar chart', 'Gráfico de barras'], readonly ['charts.line', 'Line chart', 'Gráfico de linhas'], readonly ['charts.and', 'and', 'e'], readonly ['charts.sparkline', '{n} points, last {last}, lowest {lowest}, highest {highest}', '{n} pontos, último {last}, menor {lowest}, maior {highest}'], readonly ['charts.sparkline.one', '1 point, last {last}, lowest {lowest}, highest {highest}', '1 ponto, último {last}, menor {lowest}, maior {highest}'], readonly ['charts.barSummary', '{label}. {n} categories', '{label}. {n} categorias'], readonly ['charts.barSummary.one', '{label}. 1 category', '{label}. 1 categoria'], readonly ['charts.barSummaryMulti', '{label}. {n} categories, {names}', '{label}. {n} categorias, {names}'], readonly ['charts.barSummaryMulti.one', '{label}. 1 category, {names}', '{label}. 1 categoria, {names}'], readonly ['charts.barValues', '{label} values', 'Valores de {label}'], readonly ['charts.linePoints', '{label} points', 'Pontos de {label}'], readonly ['charts.lineSummary', '{label}. {count} series, {n} points from {from} to {to}', '{label}. {count} série, {n} pontos de {from} a {to}'], readonly ['charts.lineSummary.one', '{label}. {count} series, 1 point from {from} to {to}', '{label}. {count} série, 1 ponto de {from} a {to}'], readonly ['charts.lineSummaryMulti', '{label}. {count} series ({names}), {n} points from {from} to {to}', '{label}. {count} séries ({names}), {n} pontos de {from} a {to}'], readonly ['charts.lineSummaryMulti.one', '{label}. {count} series ({names}), 1 point from {from} to {to}', '{label}. {count} séries ({names}), 1 ponto de {from} a {to}'], readonly ['audio.left', 'L', 'E'], readonly ['audio.right', 'R', 'D'], readonly ['audio.center', 'C', 'C'], readonly ['meter.label', 'Level', 'Nível'], readonly ['meter.clip', '{label} clip indicator', 'Indicador de clipping de {label}'], readonly ['meter.clipped', '{label} clipped, reset', '{label} em clipping, redefinir'], readonly ['fader.label', 'Fader', 'Fader'], readonly ['fader.level', '{label} level', 'Nível de {label}'], readonly ['fader.volume', 'Volume', 'Volume'], readonly ['strip.pan', 'Pan', 'Pan'], readonly ['strip.panOf', '{name} pan', 'Pan de {name}'], readonly ['strip.volume', '{name} volume', 'Volume de {name}'], readonly ['strip.level', '{name} level', 'Nível de {name}'], readonly ['strip.switches', '{name} switches', 'Controles de {name}'], readonly ['strip.mute', 'Mute {name}', 'Silenciar {name}'], readonly ['strip.solo', 'Solo {name}', 'Solo em {name}'], readonly ['strip.muteShort', 'M', 'M'], readonly ['strip.soloShort', 'S', 'S'], readonly ['smx.send', '{row} to {column}', '{row} para {column}'], readonly ['smx.hide', 'Hide {column}', 'Ocultar {column}'], readonly ['smx.show', 'Show {column}', 'Mostrar {column}'], readonly ['smx.master', 'Master', 'Master'], readonly ['smx.masterOf', '{column} {master}', '{master} de {column}'], readonly ['smx.source', 'Source', 'Origem'], readonly ['spectrum.label', 'Spectrum', 'Espectro'], readonly ['spectrum.none', 'no signal', 'sem sinal'], readonly ['spectrum.peak', 'peak {freq} at {level}', 'pico de {freq} a {level}'], readonly ['spectrum.summary', '{label}, {summary}', '{label}, {summary}'], readonly ['waveform.label', 'Playhead', 'Posição de reprodução'], readonly ['waveform.value', '{time} of {total}', '{time} de {total}'], readonly ['waveform.valueSelection', '{time} of {total}, selection {start} to {end}', '{time} de {total}, seleção de {start} a {end}'], readonly ['waveform.range', '{start} to {end}', '{start} a {end}'], readonly ['transport.label', 'Transport', 'Transporte'], readonly ['transport.back', 'Back', 'Voltar'], readonly ['transport.play', 'Play', 'Reproduzir'], readonly ['transport.pause', 'Pause', 'Pausar'], readonly ['transport.stop', 'Stop', 'Parar'], readonly ['transport.record', 'Record', 'Gravar'], readonly ['transport.forward', 'Forward', 'Avançar'], readonly ['transport.loop', 'Loop', 'Repetir'], readonly ['transport.position', 'Position', 'Posição'], readonly ['xy.pan', 'Pan', 'Pan'], readonly ['xy.send', 'Send', 'Envio'], readonly ['xy.label', '{x} and {y}', '{x} e {y}'], readonly ['resizable.resize', 'Resize {name}', 'Redimensionar {name}'], readonly ['resizable.resizePanels', 'Resize panels', 'Redimensionar painéis'], readonly ['navigationMenu.label', 'Main', 'Principal'], readonly ['appShell.aside', 'Side panel', 'Painel lateral'], readonly ['appShell.menu', 'Menu', 'Menu'], readonly ['appShell.openMenu', 'Open menu', 'Abrir menu'], readonly ['appShell.skip', 'Skip to content', 'Pular para o conteúdo'], readonly ['br.cpf.invalid', 'Invalid CPF', 'CPF inválido'], readonly ['br.cnpj.invalid', 'Invalid CNPJ', 'CNPJ inválido'], readonly ['br.phone.invalid', 'Invalid phone number', 'Telefone inválido'], readonly ['br.cep.invalid', 'Invalid CEP', 'CEP inválido'], readonly ['mobile.back', 'Back', 'Voltar'], readonly ['mobile.tabbar.label', 'Main navigation', 'Navegação principal'], readonly ['mobile.sheet.resize', 'Resize sheet', 'Redimensionar painel'], readonly ['mobile.sheet.close', 'Close', 'Fechar'], readonly ['mobile.action.cancel', 'Cancel', 'Cancelar'], readonly ['extras.confirm.error', 'Something went wrong. Try again.', 'Algo deu errado. Tente novamente.'], readonly ['extras.confirm.cancel', 'Cancel', 'Cancelar'], readonly ['extras.confirm.confirm', 'Confirm', 'Confirmar'], readonly ['extras.confirm.ok', 'OK', 'OK'], readonly ['extras.stat.up', 'Up', 'Subiu'], readonly ['extras.stat.down', 'Down', 'Caiu'], readonly ['extras.stat.flat', 'No change', 'Sem variação'], readonly ['extras.timeline.status.success', 'Completed', 'Concluído'], readonly ['extras.timeline.status.warning', 'Needs attention', 'Requer atenção'], readonly ['extras.timeline.status.danger', 'Failed', 'Falhou'], readonly ['extras.timeline.status.current', 'Current', 'Atual'], readonly ['extras.timeline.showLess', 'Show less', 'Mostrar menos'], readonly ['extras.timeline.showMore', 'Show more', 'Mostrar mais'], readonly ['logView.label', 'Log', 'Registro'], readonly ['logView.time', 'Time', 'Hora'], readonly ['logView.level', 'Level', 'Nível'], readonly ['logView.message', 'Message', 'Mensagem'], readonly ['logView.empty', 'No entries', 'Nenhuma entrada'], readonly ['logView.filter', 'Filter by level', 'Filtrar por nível'], readonly ['logView.filter.all', 'All', 'Tudo'], readonly ['logView.filter.warning', 'Warnings', 'Avisos'], readonly ['logView.filter.danger', 'Errors', 'Erros'], readonly ['logView.level.info', 'info', 'info'], readonly ['logView.level.success', 'ok', 'ok'], readonly ['logView.level.warning', 'warn', 'aviso'], readonly ['logView.level.danger', 'error', 'erro'], readonly ['logView.newEntries', '{n} new, go to end', '{n} novas, ir para o fim'], readonly ['logView.newEntries.one', '1 new, go to end', '1 nova, ir para o fim'], readonly ['extras.chat.sent', 'Sent', 'Enviada'], readonly ['extras.chat.delivered', 'Delivered', 'Entregue'], readonly ['extras.chat.read', 'Read', 'Lida'], readonly ['extras.chat.newMessage', 'New message from {author}', 'Nova mensagem de {author}'], readonly ['extras.chat.today', 'Today', 'Hoje'], readonly ['extras.chat.yesterday', 'Yesterday', 'Ontem'], readonly ['extras.chat.messages', 'Messages', 'Mensagens'], readonly ['extras.chat.toEnd', 'Go to the latest message', 'Ir para a mensagem mais recente'], readonly ['extras.chat.attach', 'Attach file', 'Anexar arquivo'], readonly ['extras.chat.placeholder', 'Write a message', 'Escreva uma mensagem'], readonly ['extras.chat.message', 'Message', 'Mensagem'], readonly ['extras.chat.send', 'Send', 'Enviar'], readonly ['extras.code.copied', 'Copied', 'Copiado'], readonly ['extras.code.copy', 'Copy', 'Copiar'], readonly ['extras.code.label', 'Code', 'Código'], readonly ['extras.code.line', 'Line {n}', 'Linha {n}'], readonly ['extras.banner.dismiss', 'Dismiss', 'Dispensar'], readonly ['pix.qr.label', 'QR code', 'QR Code do Pix'], readonly ['pix.qr.error', 'Could not draw the QR code', 'Não foi possível desenhar o QR Code'], readonly ['pix.title', 'Pay with Pix', 'Pagar com Pix'], readonly ['pix.amount', 'Amount to pay', 'Valor a pagar'], readonly ['pix.expiresIn', 'Expires in', 'Expira em'], readonly ['pix.waiting', 'Waiting for payment', 'Aguardando o pagamento'], readonly ['pix.paid', 'Payment received', 'Pagamento recebido'], readonly ['pix.paidHint', 'Your Pix payment was confirmed.', 'Seu pagamento via Pix foi confirmado.'], readonly ['pix.expired', 'This code expired', 'Este código expirou'], readonly ['pix.expiredHint', 'Generate a new code to pay with Pix.', 'Gere um novo código para pagar com Pix.'], readonly ['pix.regenerate', 'Generate new code', 'Gerar novo código'], readonly ['pix.code.label', 'Pix copy and paste code', 'Pix copia e cola'], readonly ['pix.copy', 'Copy', 'Copiar'], readonly ['pix.copied', 'Copied', 'Copiado'], readonly ['pix.steps.title', 'How to pay', 'Como pagar'], readonly ['pix.step1', 'Open your bank app and choose Pix.', 'Abra o app do seu banco e escolha Pix.'], readonly ['pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.', 'Escaneie o QR Code ou escolha Pix copia e cola e cole o código.'], readonly ['pix.step3', 'Check the amount and confirm the payment.', 'Confira o valor e confirme o pagamento.'], readonly ['pix.error', 'Could not build the Pix code', 'Não foi possível gerar o código Pix'], readonly ['pwa.install.title', 'Install the app', 'Instalar o app'], readonly ['pwa.install.titleNamed', 'Install {name}', 'Instalar {name}'], readonly ['pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.', 'Adicione à tela inicial para abrir mais rápido e em tela cheia.'], readonly ['pwa.install.button', 'Install', 'Instalar'], readonly ['pwa.install.dismiss', 'Dismiss', 'Dispensar'], readonly ['pwa.install.ios.title', 'Install on your iPhone', 'Instalar no iPhone'], readonly ['pwa.install.ios.step1', 'Tap the Share button in the browser bar.', 'Toque no botão Compartilhar na barra do navegador.'], readonly ['pwa.install.ios.step2', 'Choose Add to Home Screen.', 'Escolha Adicionar à Tela de Início.'], readonly ['pwa.install.ios.step3', 'Tap Add.', 'Toque em Adicionar.'], readonly ['pwa.notify.title', 'Stay up to date', 'Fique por dentro'], readonly ['pwa.notify.body', 'Get a notice when something needs your attention. You can turn it off at any time.', 'Receba um aviso quando algo precisar da sua atenção. Você pode desativar quando quiser.'], readonly ['pwa.notify.enable', 'Turn on', 'Ativar'], readonly ['pwa.notify.later', 'Not now', 'Agora não'], readonly ['pwa.notify.error', 'Could not turn on notifications. Try again.', 'Não foi possível ativar as notificações. Tente de novo.'], readonly ['pwa.notify.granted.title', 'Notifications are on', 'Notificações ativadas'], readonly ['pwa.notify.granted.body', 'You will get notices on this device.', 'Você receberá avisos neste aparelho.'], readonly ['pwa.notify.denied.title', 'Notifications are blocked', 'Notificações bloqueadas'], readonly ['pwa.notify.denied.body', 'To turn them back on, change the permission in your settings.', 'Para ativar de novo, altere a permissão nos ajustes.'], readonly ['pwa.notify.denied.ios', 'Open Settings, find this app, tap Notifications and allow them.', 'Abra Ajustes, encontre este app, toque em Notificações e permita.'], readonly ['pwa.notify.denied.android', 'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.', 'Abra Ajustes do Android, Apps, este app, Notificações, e permita. No navegador, use o cadeado ao lado do endereço.'], readonly ['pwa.notify.denied.desktop', 'Click the lock icon next to the address and set Notifications to Allow.', 'Clique no cadeado ao lado do endereço e defina Notificações como Permitir.'], readonly ['pwa.notify.unsupported.title', 'Notifications are not available', 'Notificações indisponíveis'], readonly ['pwa.notify.unsupported.body', 'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.', 'Este navegador não consegue exibir notificações. Tente Chrome, Edge, Firefox ou Safari.'], readonly ['pwa.notify.install.title', 'Install the app first', 'Instale o app primeiro'], readonly ['pwa.notify.install.body', 'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.', 'No iPhone e no iPad, as notificações só funcionam depois de adicionar o app à tela de início. Toque em Compartilhar, depois em Adicionar à Tela de Início, e abra por lá.'], readonly ['notify.title', 'Notifications', 'Notificações'], readonly ['notify.bell.unread', 'Notifications, {n} unread', 'Notificações, {n} não lidas'], readonly ['notify.bell.unread.one', 'Notifications, 1 unread', 'Notificações, 1 não lida'], readonly ['notify.unread', '{n} unread', '{n} não lidas'], readonly ['notify.unread.one', '1 unread', '1 não lida'], readonly ['notify.markAll', 'Mark all as read', 'Marcar todas como lidas'], readonly ['notify.filter.label', 'Filter notifications', 'Filtrar notificações'], readonly ['notify.filter.all', 'All', 'Todas'], readonly ['notify.filter.unread', 'Unread', 'Não lidas'], readonly ['notify.today', 'Today', 'Hoje'], readonly ['notify.yesterday', 'Yesterday', 'Ontem'], readonly ['notify.markRead', 'Mark as read', 'Marcar como lida'], readonly ['notify.markUnread', 'Mark as unread', 'Marcar como não lida'], readonly ['notify.unreadItem', 'Unread', 'Não lida'], readonly ['notify.empty.title', 'You are all caught up', 'Tudo em dia'], readonly ['notify.empty.desc', 'New notifications will show up here.', 'As novas notificações aparecerão aqui.'], readonly ['notify.emptyUnread.title', 'No unread notifications', 'Nenhuma notificação não lida'], readonly ['notify.emptyUnread.desc', 'Switch to All to see earlier ones.', 'Mude para Todas para ver as anteriores.'], readonly ['notify.loadMore', 'Load more', 'Carregar mais'], readonly ['notify.loading', 'Loading notifications', 'Carregando notificações'], readonly ['notify.new', '{n} new notifications', '{n} novas notificações'], readonly ['notify.new.one', '1 new notification', '1 nova notificação'], readonly ['form.required', 'This field is required', 'Este campo é obrigatório'], readonly ['form.minLength', 'Enter at least {n} characters', 'Digite pelo menos {n} caracteres'], readonly ['form.maxLength', 'Enter at most {n} characters', 'Digite no máximo {n} caracteres'], readonly ['form.min', 'Enter {n} or more', 'Digite {n} ou mais'], readonly ['form.max', 'Enter {n} or less', 'Digite {n} ou menos'], readonly ['form.pattern', 'Invalid format', 'Formato inválido'], readonly ['form.email', 'Enter a valid email address', 'Digite um e-mail válido'], readonly ['form.invalid', 'Invalid value', 'Valor inválido'], readonly ['form.checking', 'Checking...', 'Verificando...'], readonly ['form.summary.title', 'Fix {n} errors to continue', 'Corrija {n} erros para continuar'], readonly ['form.summary.title.one', 'Fix 1 error to continue', 'Corrija 1 erro para continuar'], readonly ['form.error.generic', 'Could not send the form. Try again.', 'Não foi possível enviar o formulário. Tente novamente.'], readonly ['form.submit', 'Submit', 'Enviar'], readonly ['form.reset', 'Reset', 'Limpar'], readonly ['schedule.today', 'Today', 'Hoje'], readonly ['schedule.previous', 'Previous', 'Anterior'], readonly ['schedule.next', 'Next', 'Próximo'], readonly ['schedule.day', 'Day', 'Dia'], readonly ['schedule.week', 'Week', 'Semana'], readonly ['schedule.month', 'Month', 'Mês'], readonly ['schedule.agenda', 'Agenda', 'Agenda'], readonly ['schedule.view', 'View', 'Visualização'], readonly ['schedule.toolbar', 'Calendar navigation', 'Navegação do calendário'], readonly ['schedule.allDay', 'All day', 'Dia inteiro'], readonly ['schedule.pending', 'Pending', 'Pendente'], readonly ['schedule.confirmed', 'Confirmed', 'Confirmado'], readonly ['schedule.cancelled', 'Cancelled', 'Cancelado'], readonly ['schedule.more', '+{n} more', '+{n} mais'], readonly ['schedule.loadMore', 'Load more', 'Carregar mais'], readonly ['schedule.empty', 'No events', 'Nenhum compromisso'], readonly ['schedule.help', 'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.', 'Use as setas para mover entre os eventos e Enter para abrir um. Alt e setas movem o evento; Shift, Alt e setas para cima ou para baixo mudam o fim.'], readonly ['schedule.changed', '{title} changed to {when}', '{title} alterado para {when}'], readonly ['schedule.events', '{n} events', '{n} compromissos'], readonly ['schedule.events.one', '1 event', '1 compromisso'], readonly ['schedule.weekLabel', 'Week schedule', 'Agenda da semana'], readonly ['schedule.dayLabel', 'Day schedule', 'Agenda do dia'], readonly ['schedule.monthLabel', 'Month calendar', 'Calendário do mês'], readonly ['schedule.agendaLabel', 'Agenda', 'Compromissos']];
/** Every built-in text key of the library. */
type GridStringKey = (typeof STRINGS)[number][0];
/** Every built-in text of the library, by key. */
type GridStrings = Record<GridStringKey, string>;
/** A dictionary passed to GridProvider: some or all keys. */
type GridStringsInput = Partial<Record<GridStringKey, string>>;
type FormatValue = null | number | string | undefined;
type FormatVars = Record<string, FormatValue>;
/** t(key), t(key, fallback) or t(key, vars). */
type Translate = (key: GridStringKey, arg?: string | FormatVars) => string;
interface GridStringTables {
  en: GridStrings;
  ptBR: GridStrings;
}
declare const gridStrings: GridStringTables;
declare function gridFmt(template: string, values?: FormatVars): string;
declare const fontIconNames: readonly ['account_balance_wallet', 'account_tree', 'add', 'add_box', 'add_to_home_screen', 'adjust', 'airplay', 'arrow_back', 'arrow_downward', 'arrow_drop_down', 'arrow_forward', 'arrow_left', 'arrow_right', 'arrow_upward', 'attach_file', 'bar_chart', 'battery_alert', 'battery_full', 'block', 'bluetooth', 'bolt', 'bookmark', 'box', 'browse', 'business', 'cable', 'calendar_today', 'call', 'cameraswitch', 'campaign', 'cancel', 'chat_bubble', 'check_circle', 'chevron_right', 'code', 'content_copy', 'delete', 'description', 'desktop_windows', 'directions_car', 'dns', 'done', 'done_all', 'download', 'draft', 'drag_indicator', 'edit', 'email', 'enterprise', 'error', 'expand_less', 'expand_more', 'explore', 'favorite', 'fiber_manual_record', 'files', 'filter_list', 'fitness_center', 'folder_open', 'forward_10', 'function', 'graphic_eq', 'grid_view', 'group', 'headphones', 'headset_mic', 'help', 'image', 'input', 'inventory_2', 'ios_share', 'key', 'keyboard', 'keyboard_arrow_down', 'label', 'lan', 'laptop_mac', 'layers', 'left_panel_close', 'left_panel_open', 'list', 'local_shipping', 'lock', 'logout', 'mail', 'memory', 'menu_book', 'mic', 'mic_off', 'mobile_2', 'monitoring', 'more_horiz', 'more_vert', 'movie', 'music_note', 'notifications', 'notifications_active', 'notifications_off', 'output', 'overview', 'paid', 'palette', 'password', 'pause', 'person', 'person_add', 'photo_camera', 'piano', 'play_arrow', 'podcasts', 'power', 'power_settings_new', 'public', 'radio', 'receipt_long', 'refresh', 'remove', 'repeat', 'replay', 'replay_10', 'save', 'schedule', 'screen_share', 'select', 'send', 'sensors', 'share', 'skip_next', 'skip_previous', 'sms', 'speaker', 'speed', 'sports_esports', 'star', 'start', 'step', 'stop', 'support_agent', 'switch', 'tab', 'table', 'terminal', 'tooltip', 'tune', 'tv', 'upcoming', 'upload', 'usb', 'verified_user', 'videocam', 'visibility', 'visibility_off', 'volume_off', 'volume_up', 'web', 'web_asset'];
declare const ICONS: {
  readonly caret: 'arrow_drop_down';
  readonly left: 'arrow_left';
  readonly right: 'arrow_right';
  readonly check: 'check';
  readonly calendar: 'calendar_today';
  readonly clock: 'schedule';
  readonly info: 'info';
  readonly warning: 'warning';
  readonly success: 'check_circle';
  readonly danger: 'error';
  readonly plus: 'add';
  readonly close: 'close';
  readonly more: 'more_horiz';
  readonly search: 'search';
  readonly user: 'person';
  readonly home: 'home';
  readonly folder: 'folder';
  readonly chart: 'bar_chart';
  readonly inbox: 'inbox';
  readonly menu: 'menu';
  readonly settings: 'tune';
  readonly grip: 'drag_indicator';
};
/**
 * Short Grid names, any name of the icon font list (`iconNames`),
 * or any other Material Symbols name such as 'download' or 'mic'.
 */
type IconName = keyof typeof ICONS | (typeof fontIconNames)[number] | (string & {});
/**
 * The names that autocomplete: the short Grid names
 * and the ones in the icon font list of `packages/web/base.css`.
 */
export declare const iconNames: readonly IconName[];
interface IconProps {
  className?: string;
  name: IconName;
  /** Font size in px. Default 16 */
  size?: number;
}
/** A Material Symbols name, or your own node (such as a logo), which is hidden from assistive tech. */
type IconSource = IconName | ReactElement;
/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
declare function Icon(props: IconProps): ReactElement;
interface CodeEdit {
  /** The caret or selection end after the edit */
  end: number;
  /** The caret or selection start after the edit */
  start: number;
  value: string;
}
interface CodeChange {
  /** End of the replaced range in the old text */
  end: number;
  insert: string;
  /** Start of the replaced range in the old text */
  start: number;
}
/**
 * Tab: with a caret or a selection inside one line, replaces the selection with `size` spaces.
 * With a selection over several lines, indents each non-empty line.
 */
export declare function codeIndent(value: string, start: number, end: number, size: number): CodeEdit;
/** Shift+Tab: removes up to `size` spaces, or one tab, from the start of each selected line (or the caret line). */
export declare function codeOutdent(value: string, start: number, end: number, size: number): CodeEdit;
/** Enter: breaks the line and keeps the whitespace the line starts with, up to the caret. */
export declare function codeNewline(value: string, start: number, end: number): CodeEdit;
/** The smallest replacement that turns `before` into `after`. */
export declare function codeDiff(before: string, after: string): CodeChange;
type FormValues = Record<string, unknown>;
interface FormRuleOption<T> {
  /** Replaces the built-in message */
  message?: string;
  value: T;
}
interface FormRuleMessage {
  message?: string;
}
type FormRuleBound = FormRuleOption<number | string> | number | string;
type FormRuleEmail = boolean | FormRuleMessage | string;
type FormRulePattern = FormRuleOption<RegExp> | RegExp | string;
type FormValidateResult = boolean | null | string | undefined | void;
interface FormRules {
  /** `true`, or the message to show */
  email?: FormRuleEmail;
  /** Numbers compare as numbers; strings (ISO dates) as text */
  max?: FormRuleBound;
  maxLength?: number | FormRuleOption<number>;
  /** Numbers compare as numbers; strings (ISO dates) as text */
  min?: FormRuleBound;
  minLength?: number | FormRuleOption<number>;
  /** A RegExp, or a pattern string (from JSON) */
  pattern?: FormRulePattern;
  /** `true`, or the message to show. Empty text, `null`, `false` and empty lists fail */
  required?: boolean | string;
  /**
   * Return the error message, or nothing when valid. May return a promise;
   * it runs 300ms after the last change (at once on blur and submit)
   * and only the latest call counts. `values` is the whole form, nested
   */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
}
/**
 * What `onSubmit` returns or throws to show a server response on the form.
 * Keys are field paths like `endereco.cidade` or `telefones[0].numero`
 */
interface FormServerErrors {
  fieldErrors?: Record<string, string>;
  formError?: string;
}
interface FormHelpers<I = FormValues> {
  /** The raw values of the mounted fields, before any schema parsing */
  getValues: () => I;
  reset: () => void;
  setFieldError: (path: string, message?: string) => void;
  setFormError: (message?: string) => void;
  setValue: (path: string, value: unknown) => void;
}
/**
 * Standard Schema v1 (standardschema.dev), copied here so Grid needs no dependency.
 * zod, valibot and arktype implement it.
 */
interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>;
}
interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined;
  readonly validate: (value: unknown) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
  readonly vendor: string;
  readonly version: 1;
}
type StandardSchemaV1Result<Output> = StandardSchemaV1Success<Output> | StandardSchemaV1Failure;
interface StandardSchemaV1Success<Output> {
  readonly issues?: undefined;
  readonly value: Output;
}
interface StandardSchemaV1Failure {
  readonly issues: ReadonlyArray<StandardSchemaV1Issue>;
}
interface StandardSchemaV1Issue {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | StandardSchemaV1PathSegment> | undefined;
}
interface StandardSchemaV1PathSegment {
  readonly key: PropertyKey;
}
interface StandardSchemaV1Types<Input = unknown, Output = Input> {
  readonly input: Input;
  readonly output: Output;
}
/** What the form holds while editing (before parsing) */
type StandardSchemaV1Input<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['input'];
type StandardSchemaV1Output<S extends StandardSchemaV1> = NonNullable<S['~standard']['types']>['output'];
interface UseFieldOptions<T> {
  defaultValue?: T;
  id?: string;
  /** Name shown in the error summary */
  label?: string;
  /** The error shows on change instead of on blur (controls without typing) */
  pick?: boolean;
  rules?: FormRules;
}
interface FieldState<T> {
  /** An async rule is running */
  checking: boolean;
  /** True while the form submits */
  disabled: boolean;
  /** The error to show now, if any */
  error: string | undefined;
  id: string;
  invalid: boolean;
  /** Full path, with the enclosing Scope and List: `telefones[0].numero` */
  name: string;
  setValue: (value: T) => void;
  value: T;
  onBlur: () => void;
}
interface FormState extends FormHelpers {
  formError: string;
  submit: () => Promise<void>;
  submitCount: number;
  submitting: boolean;
}
declare function useField<T = unknown>(name: string, options?: UseFieldOptions<T>): FieldState<T>;
declare function useForm(): FormState;
type BrMask = string | ((raw: string) => string);
type BrTokens = Record<string, RegExp>;
export declare function isCpf(value: unknown): boolean;
export declare function formatCpf(value: unknown): string;
export declare function isCnpj(value: unknown): boolean;
export declare function formatCnpj(value: unknown): string;
export declare function formatCep(value: unknown): string;
export declare function formatPhone(value: unknown): string;
interface PwaPushOptions {
  serviceWorkerUrl?: string;
  vapidPublicKey: string;
}
type PwaPlatform = 'android' | 'desktop' | 'ios';
type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
type PwaPermission = NotificationPermission | 'unsupported';
interface PwaPushKeys {
  auth: string;
  p256dh: string;
}
interface PwaPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys?: PwaPushKeys;
}
export declare const pwa: {
  init(): void;
  isStandalone(): boolean;
  platform(): PwaPlatform;
  canPromptInstall(): boolean;
  promptInstall(): Promise<PwaInstallOutcome>;
  notificationsSupported(): boolean;
  notificationPermission(): PwaPermission;
  requestNotifications(): Promise<PwaPermission>;
  registerServiceWorker(url?: string, options?: RegistrationOptions): Promise<ServiceWorkerRegistration | null>;
  subscribePush(options: PwaPushOptions): Promise<PwaPushSubscription>;
  unsubscribePush(): Promise<PwaPushSubscription | null>;
  showNotification(title: string, options?: NotificationOptions): Promise<boolean>;
};
type Letter = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l' | 'm' | 'n' | 'o' | 'p' | 'q' | 'r' | 's' | 't' | 'u' | 'v' | 'w' | 'x' | 'y' | 'z';
type Digit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
type FunctionKey = 'f1' | 'f2' | 'f3' | 'f4' | 'f5' | 'f6' | 'f7' | 'f8' | 'f9' | 'f10' | 'f11' | 'f12';
type NamedKey = 'arrowdown' | 'arrowleft' | 'arrowright' | 'arrowup' | 'backspace' | 'delete' | 'end' | 'enter' | 'esc' | 'home' | 'insert' | 'pagedown' | 'pageup' | 'plus' | 'space' | 'tab';
type SymbolKey = '!' | '"' | '#' | '$' | '%' | '&' | "'" | '(' | ')' | '*' | ',' | '-' | '.' | '/' | ':' | ';' | '<' | '=' | '>' | '?' | '@' | '[' | '\\' | ']' | '^' | '_' | '`' | '{' | '|' | '}' | '~';
type ShortcutKey = Letter | Digit | FunctionKey | NamedKey | SymbolKey;
type ShortcutModifier = 'alt' | 'ctrl' | 'mod' | 'shift';
type ShortcutModifierPair = { [M in ShortcutModifier]: `${M}+${Exclude<ShortcutModifier, M>}+${ShortcutKey}`; }[ShortcutModifier];
type ShortcutChord = ShortcutKey | `${ShortcutModifier}+${ShortcutKey}` | ShortcutModifierPair;
/** What the editor completes: one chord, or one chord followed by more steps. */
type ShortcutKeys = ShortcutChord | `${ShortcutChord} ${string}`;
type ChordIsValid<S extends string> = S extends `${infer M}+${infer Rest}` ? M extends ShortcutModifier ? ChordIsValid<Rest> : false : S extends ShortcutKey ? true : false;
type KeysAreValid<S extends string> = string extends S ? true : S extends `${infer First} ${infer Rest}` ? ChordIsValid<First> extends true ? KeysAreValid<Rest> : false : ChordIsValid<S>;
type CheckedKeys<S extends string> = KeysAreValid<S> extends true ? S : `Invalid shortcut keys "${S}"`;
/** One entry of a catalog. */
interface ShortcutDefinition {
  /** The title of the group it is listed under in `KeyboardShortcuts`. */
  group?: string;
  /**
   * The keys, as in VS Code: `+` joins keys held together and a space separates the steps of a sequence
   * (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`). `mod` is Cmd on macOS and Ctrl elsewhere.
   */
  keys: string;
  label: string;
}
type ShortcutCatalog = Record<string, ShortcutDefinition>;
interface ShortcutDefinitionInput {
  group?: string;
  keys: ShortcutKeys | (string & Record<never, never>);
  label: string;
}
/**
 * Declares the shortcuts of an app once. The ids give autocomplete and type errors in `useShortcuts`; the keys
 * are checked while you type.
 */
export declare function defineShortcuts<const C extends Record<string, ShortcutDefinitionInput>>(catalog: C & { [K in keyof C]: {
  keys: CheckedKeys<C[K]['keys']>;
}; }): C;
/** Anything with a `current` element, such as the result of `useRef`. */
interface ShortcutArea {
  readonly current: Element | null;
}
/**
 * The text of a key string for this platform, as a menu `shortcut` takes it: `mod+shift+z` is `⇧⌘Z` on macOS
 * and `Ctrl+Shift+Z` elsewhere, `g d` is `G D`.
 */
export declare function formatShortcut(keys: string): string;
/** Control size shared by Button, Input, Avatar, Knob, Spinner, Transport, HoldButton and TilePicker */
type Size = 'sm' | 'md' | 'lg';
/** Colour meaning of an action: only `danger` for what cannot be undone */
type ActionTone = 'neutral' | 'danger';
type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
/**
 * Augment this in your app to type the names it uses: `interface Register { masks: typeof masks }` for
 * `Input.Mask`, `interface Register { shortcuts: typeof shortcuts }` for `useShortcuts`.
 */
interface Register {}
/** What `ref.current` gives on a component that opens and closes */
interface OpenHandle {
  close: () => void;
  open: () => void;
}
/** The ids of the catalog registered with `Register`, or any string when there is none. */
type ShortcutId = Register extends {
  shortcuts: infer C extends ShortcutCatalog;
} ? Extract<keyof C, string> : string;
type ShortcutHandlers = Partial<Record<ShortcutId, (event: KeyboardEvent) => void>>;
interface UseShortcutsOptions {
  /** Turns the bindings on and off with the state of the app. Default true. */
  enabled?: boolean;
  /**
   * A ref, or a list of refs, that limits the bindings to focus inside that element. Give it a `tabIndex` if it
   * holds nothing focusable. Inside a modal, every binding needs one.
   */
  within?: ShortcutArea | readonly ShortcutArea[];
}
/**
 * Binds catalog ids to functions while the component is mounted. The catalog comes from `GridProvider`
 * (`shortcuts`); `Register` gives the ids their types.
 */
declare function useShortcuts(handlers: ShortcutHandlers, options?: UseShortcutsOptions): void;
interface AccordionItem {
  content: ReactNode;
  disabled?: boolean;
  title: ReactNode;
  value: string;
}
interface AccordionBaseProps {
  className?: string;
  items: AccordionItem[];
}
interface AccordionMultipleProps extends AccordionBaseProps {
  defaultValue?: string[];
  type: 'multiple';
  value?: string[];
  onValueChange?: (value: string[]) => void;
}
interface AccordionSingleProps extends AccordionBaseProps {
  defaultValue?: string | null;
  type?: 'single';
  value?: string | null;
  onValueChange?: (value: string | null) => void;
}
type AccordionProps = AccordionMultipleProps | AccordionSingleProps;
declare function Accordion(props: AccordionProps): ReactElement;
interface PartElementProps {
  children?: ReactNode;
}
interface OverlayTriggerProps {
  /** The one element that opens the layer. Its own `onClick` still runs; `preventDefault()` keeps it from opening. */
  children: ReactElement;
}
interface BottomSheetProps {
  /** `BottomSheet.Trigger`, `.Header`, `.Content` and `.Footer`. The header always sits under the grab handle. */
  children?: ReactNode;
  className?: string;
  contained?: boolean;
  defaultOpen?: boolean;
  defaultSnap?: number;
  /** Accessible name when there is no `BottomSheet.Title`. */
  label?: string;
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Adds padding to the content. */
  padded?: boolean;
  /** Shows the close button in the header. Defaults to true. */
  showClose?: boolean;
  snap?: number;
  snapPoints?: Array<string | number>;
  onClose?: () => void;
  onOpen?: () => void;
  onSnapChange?: (index: number) => void;
}
type BottomSheetTriggerProps = OverlayTriggerProps;
interface BottomSheetPartProps {
  children?: ReactNode;
}
interface BottomSheetSlotProps {
  /** A function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode);
}
interface BottomSheetComponent extends ForwardRefExoticComponent<BottomSheetProps & RefAttributes<OpenHandle>> {
  Content: (props: BottomSheetSlotProps) => ReactElement;
  Footer: (props: BottomSheetSlotProps) => ReactElement;
  Header: (props: BottomSheetPartProps) => ReactElement;
  Title: (props: BottomSheetPartProps) => ReactElement;
  Trigger: (props: BottomSheetTriggerProps) => ReactElement;
}
declare const BottomSheetTrigger: (props: OverlayTriggerProps) => ReactElement;
declare function BottomSheetHeader(props: BottomSheetPartProps): ReactElement;
declare function BottomSheetTitle(props: BottomSheetPartProps): ReactElement;
declare function BottomSheetContent(props: BottomSheetSlotProps): ReactElement;
declare function BottomSheetFooter(props: BottomSheetSlotProps): ReactElement;
declare const BottomSheet: BottomSheetComponent;
interface ActionSheetAction {
  disabled?: boolean;
  icon?: IconName;
  label: string;
  tone?: ActionTone;
  onSelect?: () => void;
}
interface ActionSheetProps {
  actions: ActionSheetAction[];
  cancelLabel?: string;
  /** `ActionSheet.Trigger`. */
  children?: ReactNode;
  className?: string;
  contained?: boolean;
  defaultOpen?: boolean;
  description?: ReactNode;
  label?: string;
  /** Controlled state. The sheet asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  title?: string;
  onClose?: () => void;
  onOpen?: () => void;
  onSelect?: (action: ActionSheetAction) => void;
}
type ActionSheetTriggerProps = BottomSheetTriggerProps;
interface ActionSheetComponent extends ForwardRefExoticComponent<ActionSheetProps & RefAttributes<OpenHandle>> {
  Trigger: (props: ActionSheetTriggerProps) => ReactElement;
}
declare const ActionSheet: ActionSheetComponent;
type TableAlign = 'center' | 'left' | 'right';
type RowId = string | number;
type TableFilterValue = string | string[] | null;
interface TableColumn<Row> {
  align?: TableAlign;
  key: string;
  label: ReactNode;
  maxWidth?: number;
  minWidth?: number;
  numeric?: boolean;
  render?: (row: Row) => ReactNode;
  resizable?: boolean;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number;
  width?: number | string;
}
interface TableContext {
  clear: () => void;
  selected: RowId[];
}
interface TableSort {
  dir: 'asc' | 'desc';
  key: string;
}
interface TableProps<Row extends Record<string, unknown>> {
  caption?: string;
  /** `Table.Empty` replaces the text shown when there are no rows. */
  children?: ReactNode;
  className?: string;
  columns: TableColumn<Row>[];
  defaultSelected?: RowId[];
  defaultSort?: TableSort;
  maxHeight?: number | string;
  resizable?: boolean;
  rows: Row[];
  selectable?: boolean;
  selected?: RowId[];
  stickyHeader?: boolean;
  toolbar?: ReactNode | ((context: TableContext) => ReactNode);
  virtual?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  onSelectionChange?: (ids: RowId[]) => void;
}
interface TableEmptyProps {
  children?: ReactNode;
}
interface TableComponent {
  <Row extends Record<string, unknown>>(props: TableProps<Row>): ReactElement;
  Empty: (props: TableEmptyProps) => ReactElement;
}
declare const TableEmpty: (props: PartElementProps) => ReactElement;
interface TableFilter {
  disabled?: boolean;
  label: string;
  value: string;
}
interface TableToolbarProps {
  bulkActions?: ReactNode;
  children?: ReactNode;
  className?: string;
  defaultFilterValue?: TableFilterValue;
  defaultSearch?: string;
  filterLabel?: string;
  filters?: TableFilter[];
  filterType?: 'single' | 'multiple';
  filterValue?: TableFilterValue;
  search?: string;
  searchLabel?: string;
  searchPlaceholder?: string;
  selectedCount?: number;
  onClearSelection?: () => void;
  onFilterChange?: (value: TableFilterValue) => void;
  onSearchChange?: (value: string) => void;
}
declare function TableToolbar(props: TableToolbarProps): ReactElement;
declare const TableExport: TableComponent;
/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
type ScheduleDate = Date | string;
type ScheduleSlot = 15 | 30 | 60;
type ScheduleWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
interface ScheduleEvent {
  allDay?: boolean;
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate;
  id: RowId;
  /** Shown under the title in tall events and in Agenda. */
  location?: string;
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId;
  /** Local start. */
  start: ScheduleDate;
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string;
  title: string;
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone;
}
interface ScheduleResource {
  id: RowId;
  name: string;
  /** Second line under the name, such as a specialty or room. */
  sub?: string;
}
interface ScheduleChange {
  end: string;
  resourceId?: RowId;
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string;
}
interface ScheduleGridProps {
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean;
  className?: string;
  /** Any day of the week or day shown. */
  date?: ScheduleDate;
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number;
  events?: ScheduleEvent[];
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number;
  /** Accessible name of the grid. */
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate;
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean;
  renderEvent?: (event: ScheduleEvent) => ReactNode;
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: ScheduleSlot;
  /** First visible hour. Default 8. */
  startHour?: number;
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[];
  workEnd?: number;
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number;
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void;
  /** An event was dragged or resized. Update `events` to keep it. */
  onEventChange?: (event: ScheduleEvent, change: ScheduleChange) => void;
  /** Click or Enter on an event. */
  onSelect?: (event: ScheduleEvent) => void;
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void;
}
interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: ScheduleWeekStart;
}
declare function WeekView(props: WeekViewProps): ReactElement;
interface AgendaProps {
  className?: string;
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  events?: ScheduleEvent[];
  label?: string;
  locale?: string;
  now?: ScheduleDate;
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  onLoadMore?: () => void;
  onSelect?: (event: ScheduleEvent) => void;
}
declare function Agenda(props: AgendaProps): ReactElement;
type AlertRole = 'alert' | 'note' | 'status';
interface AlertProps {
  /** `Alert.Title`, `Alert.Content` and `Alert.Actions`. The actions sit at the end, whatever their place. */
  children?: ReactNode;
  className?: string;
  role?: AlertRole | null;
  tone?: Tone;
}
interface AlertPartProps {
  children?: ReactNode;
}
interface AlertComponent {
  (props: AlertProps): ReactElement;
  Actions: (props: AlertPartProps) => ReactElement;
  Content: (props: AlertPartProps) => ReactElement;
  Title: (props: AlertPartProps) => ReactElement;
}
declare function AlertTitle(props: AlertPartProps): ReactElement;
declare function AlertContent(props: AlertPartProps): ReactElement;
declare function AlertActions(props: AlertPartProps): ReactElement;
declare const AlertExport: AlertComponent;
type PlacementSide = 'bottom' | 'left' | 'right' | 'top';
type AnchorSide = PlacementSide;
type AnchorAlign = 'center' | 'end' | 'start';
interface AnchorProps {
  /** Where the panel lines up along the trigger. Defaults to `start`. */
  align?: AnchorAlign;
  /** `Anchor.Trigger` and `Anchor.Content`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /** Opens on the opposite side when the panel does not fit in the viewport. Defaults to true. */
  flip?: boolean;
  /** `click` toggles on press. `hover` opens after a short delay on hover, at once on focus, and never takes the focus. */
  mode?: 'click' | 'hover';
  /** Gap between the trigger and the panel, in px. Defaults to 4. */
  offset?: number;
  /** Controlled state. The anchor asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** The side of the trigger the panel opens on. Defaults to `bottom`. */
  side?: AnchorSide;
  onClose?: () => void;
  onOpen?: () => void;
}
interface AnchorTriggerProps {
  /** The one element that opens the panel. Its own `onClick` still runs; `preventDefault()` keeps it from toggling. */
  children: ReactElement;
}
interface AnchorContentProps {
  children?: ReactNode;
  className?: string;
  /** Accessible name of the panel (`aria-label`). */
  label?: string;
  /** Role of the panel (`dialog`, `menu`, `listbox`...). Left to you; it is `group` when only `label` is given. */
  role?: string;
  style?: CSSProperties;
}
interface AnchorComponent extends ForwardRefExoticComponent<AnchorProps & RefAttributes<OpenHandle>> {
  Content: (props: AnchorContentProps) => ReactElement;
  Trigger: (props: AnchorTriggerProps) => ReactElement;
}
declare function AnchorTrigger(props: AnchorTriggerProps): ReactElement;
declare function AnchorContent(props: AnchorContentProps): ReactElement;
declare const Anchor: AnchorComponent;
interface AppBarAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}
interface AppBarProps {
  actions?: AppBarAction[];
  backLabel?: string;
  className?: string;
  large?: boolean;
  scrollRef?: RefObject<HTMLElement>;
  title: string;
  onBack?: () => void;
}
declare function AppBar(props: AppBarProps): ReactElement;
interface BreadcrumbItem {
  href?: string;
  icon?: IconSource;
  label: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}
interface BreadcrumbProps {
  className?: string;
  items: BreadcrumbItem[];
  label?: string;
}
declare function Breadcrumb(props: BreadcrumbProps): ReactElement;
interface SidebarItem {
  active?: boolean;
  badge?: ReactNode;
  href?: string;
  icon?: IconSource;
  label: ReactNode;
  shortcut?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}
interface SidebarSection {
  items: SidebarItem[];
  label?: string;
}
interface SidebarProps {
  /** `Sidebar.Header` above the sections and `Sidebar.Footer` below them. */
  children?: ReactNode;
  className?: string;
  /** Icon-only rail, controlled. Item names stay announced and show as tooltips. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  label?: string;
  sections: SidebarSection[];
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}
interface SidebarPartProps {
  children?: ReactNode;
}
interface SidebarComponent {
  (props: SidebarProps): ReactElement;
  Footer: (props: SidebarPartProps) => ReactElement;
  Header: (props: SidebarPartProps) => ReactElement;
}
declare function SidebarHeader(props: SidebarPartProps): ReactElement;
declare function SidebarFooter(props: SidebarPartProps): ReactElement;
declare const SidebarExport: SidebarComponent;
interface AppShellProps {
  /**
   * Width in px under which `AppShell.Aside` stacks under the content, and both scroll together
   * in one column. Default 1200.
   */
  asideBreakpoint?: number;
  /**
   * Width in px under which the shell is in phone mode. Default 800. With an `AppShell.TabBar` the
   * sidebar and the menu button are hidden and the tab bar sits at the bottom. Without it,
   * the sidebar moves into a left `Dialog` opened by a menu button.
   */
  breakpoint?: number;
  breadcrumb?: BreadcrumbProps['items'];
  /**
   * `AppShell.Header` and `AppShell.Footer` fill the sidebar, `AppShell.Search` and `AppShell.Actions`
   * fill the top bar, `AppShell.Content` is the page, `AppShell.Aside` is a column beside it and
   * `AppShell.TabBar` holds the `TabBar` shown in phone mode.
   */
  children?: ReactNode;
  className?: string;
  /** The sidebar as an icon-only rail, controlled. The sidebar of the phone menu is never collapsed. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  height?: number | string;
  label?: string;
  menuTitle?: string;
  sections: SidebarProps['sections'];
  /** Draws the button that collapses and expands the sidebar */
  showCollapseToggle?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}
interface AppShellPartProps {
  children?: ReactNode;
}
interface AppShellContentProps {
  children?: ReactNode;
  className?: string;
}
interface AppShellAsideProps {
  children?: ReactNode;
  className?: string;
  /** Name of the side panel landmark. Default "Side panel". */
  label?: string;
}
interface AppShellComponent {
  (props: AppShellProps): ReactElement;
  Actions: (props: AppShellPartProps) => ReactElement;
  Aside: (props: AppShellAsideProps) => ReactElement;
  Content: (props: AppShellContentProps) => ReactElement;
  Footer: (props: AppShellPartProps) => ReactElement;
  Header: (props: AppShellPartProps) => ReactElement;
  Search: (props: AppShellPartProps) => ReactElement;
  /**
   * The app's own `TabBar`, with its items, `value` and `onValueChange`. The shell lays it out at the
   * bottom as a row, so do not set `fixed` on it.
   */
  TabBar: (props: AppShellPartProps) => ReactElement;
}
declare const AppShellHeader: (props: PartElementProps) => ReactElement;
declare const AppShellFooter: (props: PartElementProps) => ReactElement;
declare const AppShellSearch: (props: PartElementProps) => ReactElement;
declare const AppShellActions: (props: PartElementProps) => ReactElement;
declare const AppShellTabBar: (props: PartElementProps) => ReactElement;
declare function AppShellAside(props: AppShellAsideProps): ReactElement;
declare namespace AppShellAside {
  var displayName: string;
}
declare function AppShellContent(props: AppShellContentProps): ReactElement;
declare const AppShellExport: AppShellComponent;
type AvatarSize = Size;
interface AvatarProps {
  className?: string;
  name?: string;
  size?: AvatarSize;
  src?: string;
}
declare function Avatar(props: AvatarProps): ReactElement;
interface BadgeProps {
  children?: ReactNode;
  className?: string;
  dot?: boolean;
  tone?: Tone;
}
declare function Badge(props: BadgeProps): ReactElement;
type BannerTone = 'danger' | 'info' | 'neutral' | 'warning';
interface BannerProps {
  /** `Banner.Title`, `Banner.Content` and `Banner.Actions`. The actions sit after the text, whatever their place. */
  children?: ReactNode;
  className?: string;
  dismissible?: boolean;
  icon?: IconName;
  sticky?: boolean;
  tone?: BannerTone;
  onClose?: () => void;
}
interface BannerPartProps {
  children?: ReactNode;
}
interface BannerComponent {
  (props: BannerProps): ReactElement | null;
  Actions: (props: BannerPartProps) => ReactElement;
  Content: (props: BannerPartProps) => ReactElement;
  Title: (props: BannerPartProps) => ReactElement;
}
declare function BannerTitle(props: BannerPartProps): ReactElement;
declare function BannerContent(props: BannerPartProps): ReactElement;
declare function BannerActions(props: BannerPartProps): ReactElement;
declare const BannerExport: BannerComponent;
type ChartThresholdTone = 'danger' | 'success' | 'warning';
interface ChartThreshold {
  label?: string;
  tone?: ChartThresholdTone;
  value: number;
}
interface BarSeries {
  data: number[];
  name: string;
}
interface BarChartProps {
  axisFormat?: (value: number) => string;
  categories: string[];
  className?: string;
  data?: number[];
  format?: (value: number) => string;
  height?: number;
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  name?: string;
  orientation?: 'horizontal' | 'vertical';
  series?: BarSeries[];
  thresholds?: ChartThreshold[];
}
declare function BarChart(props: BarChartProps): ReactElement;
type ButtonSize = Size;
type ButtonVariant = 'ghost' | 'primary' | 'secondary';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Fills the width of the container, for stacked actions on phones */
  block?: boolean;
  icon?: IconName;
  /** Shows the spinner and ignores presses. The button keeps the focus. */
  loading?: boolean;
  size?: ButtonSize;
  /** `danger` only for actions that cannot be undone */
  tone?: ActionTone;
  variant?: ButtonVariant;
}
declare function Button(props: ButtonProps): ReactElement;
type CalendarWeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;
interface CalendarProps {
  className?: string;
  defaultValue?: string;
  /** Defaults to the GridProvider locale. */
  locale?: string;
  max?: string;
  min?: string;
  value?: string;
  weekStart?: CalendarWeekStart;
  onValueChange?: (value: string) => void;
}
declare function CalendarBox(props: CalendarProps): ReactElement;
interface CardProps {
  /** `Card.Header`, `Card.Content` and `Card.Footer`, rendered in the order written. */
  children?: ReactNode;
  className?: string;
  /** Heading level of `Card.Title`, 2 to 6. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}
interface CardPartProps {
  children?: ReactNode;
  className?: string;
}
interface CardHeaderProps {
  /** `Card.Title` and `Card.Description`, plus `Card.Actions` at the end of the row. */
  children?: ReactNode;
  className?: string;
}
interface CardActionsProps {
  children?: ReactNode;
}
interface CardComponent {
  (props: CardProps): ReactElement;
  Actions: (props: CardActionsProps) => ReactElement;
  Content: (props: CardPartProps) => ReactElement;
  Description: (props: CardPartProps) => ReactElement;
  Footer: (props: CardPartProps) => ReactElement;
  Header: (props: CardHeaderProps) => ReactElement;
  Title: (props: CardPartProps) => ReactElement;
}
declare function CardActions(props: CardActionsProps): ReactElement;
declare function CardHeader(props: CardHeaderProps): ReactElement;
declare function CardTitle(props: CardPartProps): ReactElement;
declare function CardDescription(props: CardPartProps): ReactElement;
declare function CardContent(props: CardPartProps): ReactElement;
declare function CardFooter(props: CardPartProps): ReactElement;
declare const CardExport: CardComponent;
interface CardGridProps {
  children?: ReactNode;
  className?: string;
  minWidth?: number;
}
declare function CardGrid(props: CardGridProps): ReactElement;
interface CarouselProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  slideWidth?: string;
}
declare function Carousel(props: CarouselProps): ReactElement;
type MeterValue = number | [number, number];
interface MeterProps {
  className?: string;
  clip?: boolean;
  clipAt?: number;
  label?: string;
  labels?: boolean;
  length?: number;
  max?: number;
  min?: number;
  orientation?: 'vertical' | 'horizontal';
  peak?: boolean;
  peakDecay?: number;
  peakHold?: number;
  peakStyle?: 'cell' | 'tick';
  segments?: number;
  thickness?: number;
  unit?: 'db' | 'linear';
  value: MeterValue;
  warnAt?: number;
  onClipReset?: () => void;
}
declare function Meter(props: MeterProps): ReactElement;
interface ChannelStripProps {
  className?: string;
  defaultMuted?: boolean;
  defaultPan?: number;
  defaultSolo?: boolean;
  defaultVolume?: number;
  disabled?: boolean;
  label: string;
  length?: number;
  level?: MeterValue;
  muted?: boolean;
  pan?: number;
  solo?: boolean;
  volume?: number;
  onMutedChange?: (muted: boolean) => void;
  onPanChange?: (pan: number) => void;
  onSoloChange?: (solo: boolean) => void;
  onVolumeChange?: (db: number) => void;
}
declare function ChannelStrip(props: ChannelStripProps): ReactElement;
interface ChatComposerActionContext {
  disabled: boolean;
  empty: boolean;
  send: () => void;
  value: string;
}
interface ChatComposerProps {
  autoFocus?: boolean;
  /** `ChatComposer.Leading`, `.Trailing` and `.Action` slots. */
  children?: ReactNode;
  className?: string;
  defaultValue?: string;
  disabled?: boolean;
  label?: string;
  maxRows?: number;
  placeholder?: string;
  /** Ref to the textarea, to focus it or read the selection. */
  textareaRef?: Ref<HTMLTextAreaElement>;
  value?: string;
  onAttach?: () => void;
  onSend?: (text: string) => void;
  onValueChange?: (value: string) => void;
}
interface ChatComposerSlotProps {
  children?: ReactNode;
}
interface ChatComposerActionProps {
  /** Replaces the send button. A function receives `send`, `value`, `empty` and `disabled`. */
  children?: ReactNode | ((context: ChatComposerActionContext) => ReactNode);
}
interface ChatComposerComponent {
  (props: ChatComposerProps): ReactElement;
  Action: (props: ChatComposerActionProps) => ReactElement;
  Leading: (props: ChatComposerSlotProps) => ReactElement;
  Trailing: (props: ChatComposerSlotProps) => ReactElement;
}
declare const ChatComposerExport: ChatComposerComponent;
interface ChatAttachment {
  href?: string;
  name: string;
  size?: string;
}
type ChatStatus = 'delivered' | 'read' | 'sent';
interface ChatMessageData {
  attachments?: ChatAttachment[];
  author?: string;
  id: RowId;
  own?: boolean;
  status?: ChatStatus;
  text: string;
  time: string | number | Date;
}
interface ChatMessageProps {
  attachments?: ChatAttachment[];
  author?: string;
  /** Message content. `ChatMessage.Actions` renders below the bubble. */
  children?: ReactNode;
  className?: string;
  grouped?: boolean;
  locale?: string;
  own?: boolean;
  status?: ChatStatus;
  time?: string | number | Date;
}
interface ChatMessageActionsProps {
  children?: ReactNode;
}
interface ChatMessageComponent {
  (props: ChatMessageProps): ReactElement;
  Actions: (props: ChatMessageActionsProps) => ReactElement;
}
declare const ChatMessageExport: ChatMessageComponent;
interface ChatThreadItem {
  author?: string;
  id: RowId;
  own?: boolean;
  time: string | number | Date;
}
interface ChatThreadContext {
  grouped: boolean;
  index: number;
  locale?: string;
  newDay: boolean;
}
type ChatThreadAnnounceLevel = 'assertive' | 'polite';
interface ChatThreadAnnouncement {
  /** `assertive` interrupts the screen reader; `polite` waits for it to finish. */
  level: ChatThreadAnnounceLevel;
  text: string;
}
interface ChatThreadProps<M extends ChatThreadItem = ChatMessageData> {
  /**
   * Read to screen readers when a message from someone else arrives. Return a string (polite),
   * `{ text, level }` or null to stay silent.
   */
  announce?(message: M): ChatThreadAnnouncement | string | null;
  /** `ChatThread.Footer` after the last message and `ChatThread.Empty` shown when there are no messages. */
  children?: ReactNode;
  className?: string;
  height?: number | string;
  label?: string;
  locale?: string;
  /**
   * Maximum width of the centered column (messages, day separators, footer, empty).
   * The scroll area stays full width.
   */
  maxWidth?: number | string;
  messages: M[];
  /** Renders each message yourself. Required when messages are not `ChatMessageData`. */
  renderMessage?(message: M, context: ChatThreadContext): ReactNode;
}
interface ChatThreadPartProps {
  children?: ReactNode;
  className?: string;
}
interface ChatThreadComponent {
  (props: ChatThreadProps<ChatMessageData>): ReactElement;
  <M extends ChatThreadItem>(props: ChatThreadProps<M> & {
    renderMessage: (message: M, context: ChatThreadContext) => ReactNode;
  }): ReactElement;
  Empty: (props: ChatThreadPartProps) => ReactElement;
  Footer: (props: ChatThreadPartProps) => ReactElement;
}
declare function ChatThreadFooter(props: ChatThreadPartProps): ReactElement;
declare function ChatThreadEmpty(props: ChatThreadPartProps): ReactElement;
declare const ChatThreadExport: ChatThreadComponent;
interface CodeBlockProps {
  className?: string;
  code: string;
  copy?: boolean;
  language?: string;
  lineNumbers?: boolean;
  /** Height past which the code scrolls vertically; a number is in px */
  maxHeight?: number | string;
  title?: string;
  /** Wraps long lines instead of scrolling sideways */
  wrap?: boolean;
}
declare function CodeBlock(props: CodeBlockProps): ReactElement;
/** The texts around a control */
interface FieldTexts {
  error?: ReactNode;
  hint?: ReactNode;
  label?: ReactNode;
}
interface FieldProps extends FieldTexts {
  children?: ReactNode;
  className?: string;
  id?: string;
  style?: CSSProperties;
}
type InputSize = Size;
/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
interface InputCommonProps<V, E extends HTMLElement> extends FieldTexts {
  'aria-label'?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  /** Goes to the outer wrapper */
  className?: string;
  'data-testid'?: string;
  defaultValue?: V;
  disabled?: boolean;
  id?: string;
  /**
   * Value locked: no edit border, neutral background.
   * Still focusable, selectable and submitted; ignores every change.
   */
  locked?: boolean;
  /** Binds the field to Form and to a plain HTML form */
  name?: string;
  placeholder?: string;
  required?: boolean;
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize;
  /** Goes to the outer wrapper */
  style?: CSSProperties;
  /**
   * Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise
   * (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form.
   */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V;
  onBlur?: FocusEventHandler<E>;
  onFocus?: FocusEventHandler<E>;
  onKeyDown?: KeyboardEventHandler<E>;
  onValueChange?: (value: V) => void;
}
/** Adornments of the variations that draw a text box */
interface InputAffixProps {
  prefix?: ReactNode;
  suffix?: ReactNode;
}
/**
 * `X` holds the props of one variation (they may replace common ones). `N` is the native attributes of the element:
 * `nativeProps` omits every top-level key, so repeating a top-level prop inside it is a type error.
 */
type InputCommonOwn<V, E extends HTMLElement, X extends object> = Omit<InputCommonProps<V, E>, keyof X>;
type InputCommonKeys<V, E extends HTMLElement> = keyof InputCommonProps<V, E>;
type InputBaseProps<V, E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> = InputCommonOwn<V, E, X> & X & {
  /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
  nativeProps?: Omit<N, InputCommonKeys<V, E> | keyof X | 'checked' | 'children' | 'dangerouslySetInnerHTML' | 'defaultChecked' | 'defaultValue' | 'onChange' | 'prefix' | 'readOnly' | 'suffix' | 'value'>;
};
/** Text variations also take the native change event */
type InputTextProps<E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> = InputBaseProps<string, E, X & {
  onChange?: ChangeEventHandler<E>;
}, N>;
/** Native attributes of the text input variations (the element type is fixed by each variation) */
type InputTextNative = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;
type InputComponentProps<P, E> = P & RefAttributes<E>;
type InputComponent<P, E> = ForwardRefExoticComponent<InputComponentProps<P, E>>;
interface CodeEditorOwnProps {
  /** Shows the Copy button in the head. Default true. */
  copy?: boolean;
  /** 1-based line to mark as wrong, in the gutter and behind the text. It is also read out with the error. */
  errorLine?: number;
  /**
   * Colours the text: returns the nodes drawn in a layer behind the (then transparent) text of the field.
   * The layer must keep the text exactly as it is: same characters, only wrapped in spans.
   */
  highlight?: (code: string) => ReactNode;
  /** Adds the class `language-<language>` to the field and to the highlight layer, for the highlighter of your app */
  language?: string;
  /** Line numbers in a gutter that grows with the digits. Default true. */
  lineNumbers?: boolean;
  maxLength?: number;
  /** The field grows with its content up to this many lines, then scrolls */
  maxRows?: number;
  minLength?: number;
  /** Lines shown while the content is short. Default 4. */
  minRows?: number;
  /** Spaces a Tab inserts and the width of a tab character. Default 2. */
  tabSize?: number;
  /** File name in the head, in mono */
  title?: string;
}
type CodeEditorProps = InputTextProps<HTMLTextAreaElement, CodeEditorOwnProps, TextareaHTMLAttributes<HTMLTextAreaElement>>;
declare const CodeEditor: InputComponent<CodeEditorProps, HTMLTextAreaElement>;
interface CommandItem {
  disabled?: boolean;
  icon?: IconName;
  keywords?: string;
  label: string;
  shortcut?: string;
  onSelect?: () => void;
}
interface CommandGroup {
  items: CommandItem[];
  label?: string;
}
interface CommandProps {
  /** Focuses the search box on mount, with `inline`. The modal always focuses it. */
  autoFocus?: boolean;
  /** `Command.Trigger` opens it and `Command.Empty` replaces the text shown when nothing matches. */
  children?: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  defaultQuery?: string;
  groups: CommandGroup[];
  /** `k` opens it with Cmd or Ctrl and K. A full key string such as `mod+shift+p` also works. */
  hotkey?: string;
  /**
   * Shows it in the page instead of in a modal. `defaultOpen`, `hotkey`, `open`, `onOpen`, the ref and
   * `Command.Trigger` do nothing then, and `onClose` runs on Esc.
   */
  inline?: boolean;
  label?: string;
  /** Controlled state. The modal asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  placeholder?: string;
  onClose?: () => void;
  onOpen?: () => void;
  onSelect?: (item: CommandItem) => void;
}
type CommandTriggerProps = OverlayTriggerProps;
interface CommandEmptyProps {
  children?: ReactNode;
}
interface CommandComponent extends ForwardRefExoticComponent<CommandProps & RefAttributes<OpenHandle>> {
  Empty: (props: CommandEmptyProps) => ReactElement;
  Trigger: (props: CommandTriggerProps) => ReactElement;
}
declare const CommandEmpty: (props: PartElementProps) => ReactElement;
declare const CommandTrigger: (props: OverlayTriggerProps) => ReactElement;
declare const Command: CommandComponent;
type DialogSide = 'bottom' | 'left' | 'right';
interface DialogProps {
  /** `Dialog.Trigger`, then `Dialog.Header`, `.Content` and `.Footer`, rendered in the order written. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /**
   * Whether Esc, a press outside and the close button close it. Defaults to true. With `false` only the
   * dialog's own buttons (`Dialog.Footer` `close`), the ref and a controlled `open` close it, and
   * `showClose` is ignored.
   */
  dismissible?: boolean;
  /** Accessible name when there is no `Dialog.Title`. */
  label?: string;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Shows the close button in the corner. Defaults to true, and is never shown when not `dismissible`. */
  showClose?: boolean;
  /** Makes it a panel that slides in from an edge instead of a centred dialog. */
  side?: DialogSide;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
type DialogTriggerProps = OverlayTriggerProps;
interface DialogPartProps {
  children?: ReactNode;
  className?: string;
}
interface DialogFooterProps {
  /** A function receives `close`. */
  children?: ReactNode | ((close: () => void) => ReactNode);
  className?: string;
}
interface DialogComponent extends ForwardRefExoticComponent<DialogProps & RefAttributes<OpenHandle>> {
  Content: (props: DialogPartProps) => ReactElement;
  Description: (props: DialogPartProps) => ReactElement;
  Footer: (props: DialogFooterProps) => ReactElement;
  Header: (props: DialogPartProps) => ReactElement;
  Title: (props: DialogPartProps) => ReactElement;
  Trigger: (props: DialogTriggerProps) => ReactElement;
}
declare const DialogTrigger: (props: OverlayTriggerProps) => ReactElement;
declare function DialogHeader(props: DialogPartProps): ReactElement;
declare function DialogTitle(props: DialogPartProps): ReactElement;
declare function DialogDescription(props: DialogPartProps): ReactElement;
declare function DialogContent(props: DialogPartProps): ReactElement;
declare function DialogFooter(props: DialogFooterProps): ReactElement;
declare const Dialog: DialogComponent;
interface ConfirmProps {
  actionLabel?: string;
  cancelLabel?: string;
  /** `Confirm.Trigger`; anything else is shown under the description. */
  children?: ReactNode;
  defaultOpen?: boolean;
  description: ReactNode;
  destructive?: boolean;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  title: ReactNode;
  width?: number | string;
  onAction?: () => void | Promise<unknown>;
  onClose?: () => void;
  onOpen?: () => void;
}
type ConfirmTriggerProps = DialogTriggerProps;
/** What `Confirm.ask` takes: the props of `Confirm` that do not open or close it. */
type ConfirmAskOptions = Pick<ConfirmProps, 'actionLabel' | 'cancelLabel' | 'description' | 'destructive' | 'onAction' | 'title' | 'width'>;
interface ConfirmAlertOptions {
  /** Text of the only button. Defaults to OK. */
  actionLabel?: string;
  description?: ReactNode;
  title: ReactNode;
  width?: number | string;
}
interface ConfirmComponent extends ForwardRefExoticComponent<ConfirmProps & RefAttributes<OpenHandle>> {
  /** Shows a message with one button. It resolves when the person closes it. */
  alert: (options: ConfirmAlertOptions) => Promise<void>;
  /**
   * Asks from code, with nothing to render: `true` for the action, `false` for Cancel and Esc. With an async
   * `onAction` it resolves when that ends. It rejects when no `GridProvider` is mounted.
   */
  ask: (options: ConfirmAskOptions) => Promise<boolean>;
  Trigger: (props: ConfirmTriggerProps) => ReactElement;
}
declare const Confirm: ConfirmComponent;
interface DataListItem {
  label: ReactNode;
  value: ReactNode;
}
interface DataListProps {
  className?: string;
  items: DataListItem[];
}
declare function DataList(props: DataListProps): ReactElement;
interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
declare function DayView(props: DayViewProps): ReactElement;
interface DownloadButtonProps {
  /** Idle label, default "Download" */
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  errorText?: string;
  filename?: string;
  /** URL to save. Use with `filename` */
  href?: string;
  /** 0 to 100 while working */
  progress?: number;
  size?: ButtonProps['size'];
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  tone?: ButtonProps['tone'];
  variant?: ButtonProps['variant'];
  /**
   * Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself.
   * Reject to show the error and a retry
   */
  onDownload?: () => Promise<Blob | string | void>;
}
declare function DownloadButton(props: DownloadButtonProps): ReactElement;
interface EmptyStateProps {
  /** `EmptyState.Title`, `EmptyState.Description` and `EmptyState.Actions`, rendered in the order written. */
  children?: ReactNode;
  className?: string;
  icon?: IconName;
}
interface EmptyStatePartProps {
  children?: ReactNode;
}
interface EmptyStateComponent {
  (props: EmptyStateProps): ReactElement;
  Actions: (props: EmptyStatePartProps) => ReactElement;
  Description: (props: EmptyStatePartProps) => ReactElement;
  Title: (props: EmptyStatePartProps) => ReactElement;
}
declare function EmptyStateTitle(props: EmptyStatePartProps): ReactElement;
declare function EmptyStateDescription(props: EmptyStatePartProps): ReactElement;
declare function EmptyStateActions(props: EmptyStatePartProps): ReactElement;
declare const EmptyStateExport: EmptyStateComponent;
type FaderMeterOmittedKey = 'length' | 'orientation' | 'value';
type FaderMeterOptions = Omit<MeterProps, FaderMeterOmittedKey>;
interface FaderProps {
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  format?: (value: number) => ReactNode;
  id?: string;
  label?: string;
  length?: number;
  max?: number;
  meter?: MeterValue;
  meterProps?: Partial<FaderMeterOptions>;
  min?: number;
  orientation?: 'vertical' | 'horizontal';
  showValue?: boolean;
  step?: number;
  ticks?: number[];
  unit?: 'db' | 'percent';
  value?: number;
  onValueChange?: (value: number) => void;
}
declare function Fader(props: FaderProps): ReactElement;
type FlowTone = 'danger' | 'ink' | 'muted' | 'quiet' | 'success' | 'warning';
type FlowEdgeStyle = 'dashdot' | 'dashed' | 'dotted' | 'solid';
interface FlowColumn {
  align?: 'center' | 'start';
  icon?: IconName;
  id: string;
  label: string;
}
interface FlowNode {
  column: string;
  icon?: IconName;
  id: string;
  subtitle?: string;
  title: string;
  tone?: FlowTone;
}
interface FlowEdge {
  animated?: boolean;
  from: string;
  style?: FlowEdgeStyle;
  to: string;
  tone?: FlowTone;
}
interface FlowLegendItem {
  label: string;
  style?: FlowEdgeStyle;
  tone?: FlowTone;
}
interface FlowGraphProps {
  actions?: ReactNode;
  className?: string;
  columns: FlowColumn[];
  defaultSelected?: string | null;
  description?: ReactNode;
  edges: FlowEdge[];
  label?: string;
  legend?: FlowLegendItem[];
  nodes: FlowNode[];
  selected?: string | null;
  title?: ReactNode;
  onSelect?: (id: string | null) => void;
}
declare function FlowGraph(props: FlowGraphProps): ReactElement;
interface InputOptionState {
  query: string;
  selected: boolean;
}
interface InputOption {
  disabled?: boolean;
  label: string;
  value: string;
}
/** Option of the list pickers: `Input.Select`, `Input.Combobox` and `Input.MultiSelect` */
interface InputListOption extends InputOption {
  /** Secondary line, also searched */
  description?: string;
  /** Options with the same `group` are listed together under it */
  group?: string;
  /** A Material Symbols name or your own node, such as a bank logo */
  icon?: IconSource;
  /** Extra words the search matches, never shown */
  keywords?: string[];
}
interface InputSelectListOwnProps extends InputAffixProps {
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  native?: false;
  /** Controlled state. The list asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  options: InputListOption[];
  onClose?: () => void;
  onOpen?: () => void;
  /**
   * Draws the content of an option. It is hidden from assistive tech, which gets `label`
   * and `description`.
   */
  renderOption?: (option: InputListOption, state: InputOptionState) => ReactNode;
  /** Draws the chosen value in the closed field. Screen readers still get `label`. */
  renderValue?: (option: InputListOption) => ReactNode;
}
interface InputSelectNativeOwnProps extends InputAffixProps {
  native: true;
  /** The system picker shows `label` and `group` only */
  options: InputListOption[];
}
/** The custom list: `ref` points to the trigger button */
type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputSelectListOwnProps>;
/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputSelectNativeOwnProps>;
type InputSelectProps = InputSelectListProps | InputSelectNativeProps;
type InputSelectListRefProps = InputSelectListProps & RefAttributes<HTMLButtonElement>;
type InputSelectNativeRefProps = InputSelectNativeProps & RefAttributes<HTMLSelectElement>;
declare const InputSelect: ForwardRefExoticComponent<InputSelectListRefProps | InputSelectNativeRefProps>;
/** An option of `Input.Radio` and of `Input.Checkbox` with `options` */
interface CheckOption extends InputOption {
  /** Second line: under the label in `list`, in the cell in `cells` */
  description?: ReactNode;
}
type CheckLayout = 'cells' | 'list';
/** Props of the option groups (`Input.Radio` and `Input.Checkbox` with `options`) */
interface CheckGroupOwnProps {
  /** Legend of the group */
  label?: ReactNode;
  /** `list` stacks the options; `cells` joins them as cards with a tint when chosen. Default `list`. */
  layout?: CheckLayout;
  /** Width of each cell in px, for `layout="cells"`. Default 180. */
  minWidth?: number;
  options: CheckOption[];
}
interface InputCheckboxOwnProps {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: ReactNode;
  /** Without `options` this is one checkbox. With them it is a group (see `InputCheckboxGroupProps`). */
  options?: undefined;
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void;
}
interface InputCheckboxNativeProps {
  value?: string;
}
/** One checkbox: `value` is `true`, `false` or `null` (indeterminate) */
type InputCheckboxSingleProps = InputBaseProps<boolean | null, HTMLInputElement, InputCheckboxOwnProps, InputTextNative> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: InputCheckboxNativeProps;
};
/** A group of checkboxes in a fieldset: `value` is the array of checked option values */
type InputCheckboxGroupProps = InputBaseProps<string[], HTMLInputElement, CheckGroupOwnProps, HTMLAttributes<HTMLFieldSetElement>>;
type InputCheckboxProps = InputCheckboxSingleProps | InputCheckboxGroupProps;
declare const InputCheckbox: InputComponent<InputCheckboxProps, HTMLInputElement>;
interface InputColorOwnProps extends InputAffixProps {
  defaultOpen?: boolean;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[];
  onClose?: () => void;
  onOpen?: () => void;
}
type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputColorOwnProps>;
declare const InputColor: InputComponent<InputColorProps, HTMLButtonElement>;
interface InputComboboxOwnProps extends InputAffixProps {
  /** `Input.Combobox.Empty` replaces the text shown when the search finds nothing. */
  children?: ReactNode;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Search text at first render */
  defaultQuery?: string;
  /** Controlled state. The list asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  options: InputListOption[];
  onClose?: () => void;
  onOpen?: () => void;
  /**
   * Draws the content of an option. It is hidden from assistive tech, which gets `label`
   * and `description`.
   */
  renderOption?: (option: InputListOption, state: InputOptionState) => ReactNode;
  /**
   * Draws the chosen value over the closed field, such as a masked name. The input stays empty
   * until the user types, and `label` describes it for screen readers only.
   */
  renderValue?: (option: InputListOption) => ReactNode;
}
type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputComboboxOwnProps, InputTextNative>;
interface InputComboboxEmptyProps {
  children?: ReactNode;
}
interface InputComboboxComponent extends InputComponent<InputComboboxProps, HTMLInputElement> {
  Empty: (props: InputComboboxEmptyProps) => ReactElement;
}
declare const InputComboboxEmpty: (props: PartElementProps) => ReactElement;
declare const InputCombobox: InputComboboxComponent;
interface InputDateOwnProps extends InputAffixProps {
  defaultOpen?: boolean;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: CalendarWeekStart;
  onClose?: () => void;
  onOpen?: () => void;
}
type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputDateOwnProps>;
declare const InputDate: InputComponent<InputDateProps, HTMLButtonElement>;
interface DateRange {
  /** ISO date, YYYY-MM-DD */
  end: string;
  /** ISO date, YYYY-MM-DD */
  start: string;
}
interface DateRangePreset {
  label: string;
  value: DateRange | (() => DateRange);
}
interface InputDateRangeOwnProps extends InputAffixProps {
  defaultOpen?: boolean;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: CalendarWeekStart;
  onClose?: () => void;
  onOpen?: () => void;
}
type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputDateRangeOwnProps>;
declare const InputDateRange: InputComponent<InputDateRangeProps, HTMLButtonElement>;
interface InputEmailOwnProps extends InputAffixProps {
  multiple?: boolean;
}
type InputEmailProps = InputTextProps<HTMLInputElement, InputEmailOwnProps, InputTextNative>;
declare const InputEmail: InputComponent<InputEmailProps, HTMLInputElement>;
type FileProgressStatus = 'done' | 'error' | 'uploading';
interface FileProgress {
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
  status?: FileProgressStatus;
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
}
interface InputFileOwnProps {
  /**
   * Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the
   * dialog and dropped files.
   */
  accept?: readonly string[] | '*';
  maxFiles?: number;
  /** Bytes */
  maxSize?: number;
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
  /** `dropzone` (default) or a compact button with the file name */
  layout?: 'button' | 'dropzone';
}
interface InputFileSingleOwnProps extends InputFileOwnProps {
  multiple?: false;
}
interface InputFileMultipleOwnProps extends InputFileOwnProps {
  multiple: true;
}
type InputFileButton = ButtonHTMLAttributes<HTMLButtonElement>;
/** Native attributes of the browse button */
type InputFileNative = Omit<InputFileButton, 'type'>;
/** One file: the value is a `File` or `null` */
type InputFileSingleProps = InputBaseProps<File | null, HTMLButtonElement, InputFileSingleOwnProps, InputFileNative>;
/** Several files: the value is a `File[]` */
type InputFileMultipleProps = InputBaseProps<File[], HTMLButtonElement, InputFileMultipleOwnProps, InputFileNative>;
type InputFileProps = InputFileSingleProps | InputFileMultipleProps;
declare const InputFile: InputComponent<InputFileProps, HTMLButtonElement>;
type RegisteredMasks = Register extends {
  masks: infer M;
} ? M : Record<never, never>;
type InputMaskName = keyof RegisteredMasks | 'cep' | 'cnpj' | 'cpf' | 'phone';
type InputMaskDefinition = InputMaskName | (string & Record<never, never>) | ((raw: string) => string);
interface InputMaskOwnProps extends InputAffixProps {
  defaultValue?: string;
  /**
   * A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A`
   * letter, `*` letter or digit, any other character is a fixed separator. A function picks the
   * mask from the raw value.
   */
  mask: InputMaskDefinition;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Raw value, without separators */
  value?: string;
  onValueChange?: (raw: string) => void;
}
type InputMaskProps = InputTextProps<HTMLInputElement, InputMaskOwnProps, InputTextNative>;
declare const InputMask: InputComponent<InputMaskProps, HTMLInputElement>;
interface InputMultiSelectOwnProps {
  /** `Input.MultiSelect.Empty` replaces the text shown when the search finds nothing. */
  children?: ReactNode;
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Most values that can be selected */
  max?: number;
  /** Controlled state. The list asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  options: InputListOption[];
  onClose?: () => void;
  onOpen?: () => void;
  /**
   * Draws the content of an option. It is hidden from assistive tech, which gets `label`
   * and `description`.
   */
  renderOption?: (option: InputListOption, state: InputOptionState) => ReactNode;
  /** Draws the text of a chosen tag. Screen readers still get `label`. */
  renderValue?: (option: InputListOption) => ReactNode;
}
type InputMultiSelectProps = InputBaseProps<string[], HTMLInputElement, InputMultiSelectOwnProps, InputTextNative>;
interface InputMultiSelectEmptyProps {
  children?: ReactNode;
}
interface InputMultiSelectComponent extends InputComponent<InputMultiSelectProps, HTMLInputElement> {
  Empty: (props: InputMultiSelectEmptyProps) => ReactElement;
}
declare const InputMultiSelectEmpty: (props: PartElementProps) => ReactElement;
declare const InputMultiSelect: InputMultiSelectComponent;
interface InputNumberOwnProps extends InputAffixProps {
  decrementLabel?: string;
  incrementLabel?: string;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  max?: number;
  min?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Default 1 */
  step?: number;
}
type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputNumberOwnProps, InputTextNative>;
declare const InputNumber: InputComponent<InputNumberProps, HTMLInputElement>;
interface InputOTPOwnProps {
  /** Splits the cells with a dash: 3 gives 123-456 */
  groupSize?: number;
  /** Number of cells. Default 6 */
  length?: number;
  /** Characters accepted. Default `numeric` */
  pattern?: 'alphanumeric' | 'numeric';
  onComplete?: (value: string) => void;
}
type InputOTPProps = InputBaseProps<string, HTMLInputElement, InputOTPOwnProps, InputTextNative>;
declare const InputOTP: InputComponent<InputOTPProps, HTMLInputElement>;
interface InputPasswordOwnProps extends InputAffixProps {
  maxLength?: number;
  minLength?: number;
}
type InputPasswordProps = InputTextProps<HTMLInputElement, InputPasswordOwnProps, InputTextNative>;
declare const InputPassword: InputComponent<InputPasswordProps, HTMLInputElement>;
/** A camera the browser can use. `id` works as a `camera` value. */
interface InputPhotoCamera {
  id: string;
  label: string;
}
type InputPhotoCameraName = 'back' | 'front' | (string & Record<never, never>);
interface InputPhotoOwnProps {
  /**
   * `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from
   * `onCamerasChange`. Desktops use the camera they have.
   */
  camera?: InputPhotoCameraName;
  /**
   * Cameras the browser reports. Runs after the camera is allowed, since names are hidden before.
   * Use it for your own picker.
   */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void;
}
type InputPhotoButtonNative = ButtonHTMLAttributes<HTMLButtonElement>;
/** Native attributes of the main button */
type InputPhotoNative = Omit<InputPhotoButtonNative, 'type'>;
/** The value is the `File` (JPEG) taken, or `null` */
type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>;
declare const InputPhoto: InputComponent<InputPhotoProps, HTMLButtonElement>;
interface InputRadioOwnProps extends CheckGroupOwnProps {
  /** Direction of `layout="list"`. Default `vertical`. */
  orientation?: 'horizontal' | 'vertical';
}
type InputRadioNative = HTMLAttributes<HTMLFieldSetElement>;
type InputRadioProps = InputBaseProps<string | null, HTMLInputElement, InputRadioOwnProps, InputRadioNative>;
declare const InputRadio: InputComponent<InputRadioProps, HTMLInputElement>;
interface InputSearchOwnProps extends InputAffixProps {
  maxLength?: number;
  minLength?: number;
}
type InputSearchProps = InputTextProps<HTMLInputElement, InputSearchOwnProps, InputTextNative>;
declare const InputSearch: InputComponent<InputSearchProps, HTMLInputElement>;
interface InputSliderOwnProps {
  /** Changes how the value is shown */
  format?: (value: number) => ReactNode;
  max?: number;
  min?: number;
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean;
  /** Default 1 */
  step?: number;
}
type InputSliderProps = InputBaseProps<number, HTMLInputElement, InputSliderOwnProps, InputTextNative>;
declare const InputSlider: InputComponent<InputSliderProps, HTMLInputElement>;
interface InputSwitchOwnProps {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: ReactNode;
}
interface InputSwitchNativeProps {
  value?: string;
}
type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, InputSwitchOwnProps> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: InputSwitchNativeProps;
};
declare const InputSwitch: InputComponent<InputSwitchProps, HTMLButtonElement>;
interface InputTelOwnProps {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask'];
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
}
type InputTelProps = Omit<InputMaskProps, 'mask'> & InputTelOwnProps;
declare const InputTel: InputComponent<InputTelProps, HTMLInputElement>;
interface InputTextAreaOwnProps {
  maxLength?: number;
  minLength?: number;
}
type InputTextAreaProps = InputTextProps<HTMLTextAreaElement, InputTextAreaOwnProps, TextareaHTMLAttributes<HTMLTextAreaElement>>;
declare const InputTextArea: InputComponent<InputTextAreaProps, HTMLTextAreaElement>;
interface InputTimeOwnProps extends InputAffixProps {
  defaultOpen?: boolean;
  hourLabel?: string;
  /** 24-hour HH:mm */
  max?: string;
  /** 24-hour HH:mm */
  min?: string;
  minuteLabel?: string;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** Minute step, default 15 */
  step?: number;
  onClose?: () => void;
  onOpen?: () => void;
}
type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputTimeOwnProps>;
declare const InputTime: InputComponent<InputTimeProps, HTMLButtonElement>;
type InputUrlProps = InputTextProps<HTMLInputElement, InputAffixProps, InputTextNative>;
declare const InputUrl: InputComponent<InputUrlProps, HTMLInputElement>;
interface InputOwnProps extends InputAffixProps {
  maxLength?: number;
  minLength?: number;
}
type InputProps = InputTextProps<HTMLInputElement, InputOwnProps, InputTextNative>;
/** The variations attached to Input, so `Input.Email` and the like work next to `<Input />`. */
interface InputNamespace {
  Checkbox: typeof InputCheckbox;
  Color: typeof InputColor;
  Combobox: typeof InputCombobox;
  Date: typeof InputDate;
  DateRange: typeof InputDateRange;
  Email: typeof InputEmail;
  File: typeof InputFile;
  Mask: typeof InputMask;
  MultiSelect: typeof InputMultiSelect;
  Number: typeof InputNumber;
  OTP: typeof InputOTP;
  Password: typeof InputPassword;
  Photo: typeof InputPhoto;
  Radio: typeof InputRadio;
  Search: typeof InputSearch;
  Select: typeof InputSelect;
  Slider: typeof InputSlider;
  Switch: typeof InputSwitch;
  Tel: typeof InputTel;
  TextArea: typeof InputTextArea;
  Time: typeof InputTime;
  Url: typeof InputUrl;
}
declare const Input: InputComponent<InputProps, HTMLInputElement> & InputNamespace;
/** Value types of the leaf names of a schema in code or JSON */
interface FormTypeMap {
  boolean: boolean;
  /** YYYY-MM-DD */
  date: string | null;
  dateRange: DateRange | null;
  file: File | null;
  files: File[];
  number: number | null;
  string: string;
  strings: string[];
  /** HH:mm */
  time: string | null;
}
type FormTypeName = keyof FormTypeMap;
/** A leaf with rules: `{ type: 'string', required: true, minLength: 3 }` */
interface FormLeafSchema<T extends string = FormTypeName> extends FormRules {
  type: T;
}
/** Schema written in code: type names, leaves with rules, nested objects, and lists as `[itemSchema]` */
interface FormSchema {
  [key: string]: FormTypeName | FormLeafSchema | FormSchema | readonly FormSchema[];
}
/** Schema imported from JSON. TypeScript widens its strings, so leaf types are not known: see `FormTyped`. */
interface FormSchemaJson {
  [key: string]: string | FormLeafJson | FormSchemaJson | readonly FormSchemaJson[];
}
interface FormLeafJson {
  type: string;
  [rule: string]: unknown;
}
/** Gives a JSON schema its values type: `createForm(json as FormTyped<Cadastro>)` */
type FormTyped<V> = FormSchemaJson & {
  readonly '~values'?: V;
};
type FormNode<N> = N extends readonly (infer I)[] ? FormNode<I>[] : N extends string ? (string extends N ? unknown : N extends FormTypeName ? FormTypeMap[N] : unknown) : N extends {
  readonly type: infer T;
} ? (T extends FormTypeName ? FormTypeMap[T] : unknown) : { -readonly [K in keyof N]: FormNode<N[K]>; };
/** The values type of a schema (what `onSubmit` receives) */
type FormValuesOf<S> = '~values' extends keyof S ? NonNullable<S['~values']> : FormNode<S>;
type FormLeafItem = boolean | File | null | number | string;
/** What counts as a leaf value: everything an Input variation holds */
type FormLeafValue = bigint | Blob | boolean | Date | DateRange | File | null | number | readonly FormLeafItem[] | string | undefined;
type FormStrip<T> = Exclude<T, null | undefined>;
type FormKind<T> = [T] extends [FormLeafValue] ? 'leaf' : T extends readonly (infer I)[] ? ([FormStrip<I>] extends [FormLeafValue] ? 'leaf' : 'list') : T extends object ? 'group' : 'leaf';
type FormItem<T> = T extends readonly (infer I)[] ? FormStrip<I> : never;
type FormKindOf<T> = FormKind<FormStrip<T>>;
type FormItemOf<T> = FormItem<FormStrip<T>>;
/** Every leaf key anywhere in the values */
type FormNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormNames<FormStrip<V[K]>> : FormKindOf<V[K]> extends 'list' ? FormNames<FormItemOf<V[K]>> : K; }[keyof V & string] : never;
type FormGroupNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? K | FormGroupNames<FormStrip<V[K]>> : FormKindOf<V[K]> extends 'list' ? FormGroupNames<FormItemOf<V[K]>> : never; }[keyof V & string] : never;
type FormListNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormListNames<FormStrip<V[K]>> : FormKindOf<V[K]> extends 'list' ? K | FormListNames<FormItemOf<V[K]>> : never; }[keyof V & string] : never;
/** The values of the group called `N` */
type FormGroupAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? (K extends N ? FormStrip<V[K]> : never) | FormGroupAt<FormStrip<V[K]>, N> : FormKindOf<V[K]> extends 'list' ? FormGroupAt<FormItemOf<V[K]>, N> : never; }[keyof V & string] : never;
/** The item values of the list called `N` */
type FormListAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormListAt<FormStrip<V[K]>, N> : FormKindOf<V[K]> extends 'list' ? (K extends N ? FormItemOf<V[K]> : never) | FormListAt<FormItemOf<V[K]>, N> : never; }[keyof V & string] : never;
/** The value type of the leaf called `N` */
type FormValueAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKindOf<V[K]> extends 'group' ? FormValueAt<FormStrip<V[K]>, N> : FormKindOf<V[K]> extends 'list' ? FormValueAt<FormItemOf<V[K]>, N> : (K extends N ? V[K] : never); }[keyof V & string] : never;
type FormRaw<I, N extends string> = [FormValueAt<I, N>] extends [never] ? unknown : FormValueAt<I, N>;
type FormInitial<T> = [T] extends [FormLeafValue] ? T : T extends readonly (infer I)[] ? FormInitial<I>[] : T extends object ? { [K in keyof T]?: FormInitial<T[K]>; } : T;
type FormOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type FormBoundProps<P, N extends string> = FormOmit<P, 'name'> & {
  name: N;
};
type FormBind<C, N extends string> = C extends ForwardRefExoticComponent<infer P> ? ForwardRefExoticComponent<FormBoundProps<P, N>> : C extends ((props: infer P) => infer R) ? (props: FormBoundProps<P, N>) => R : never;
/** `Input` and every `Input.X` with `name` limited to `N` */
type FormInput<N extends string> = FormBind<typeof Input, N> & { [K in keyof InputNamespace]: FormBind<InputNamespace[K], N>; };
interface FormListItem {
  count: number;
  index: number;
  move: (to: number) => void;
  remove: () => void;
}
interface FormListAddState {
  count: number;
  /** `max` reached */
  full: boolean;
}
/** What the function form of Scope and List gives: only the names of that group */
interface FormScoped<V> {
  Input: FormInput<FormNames<V>>;
  List: FormListOf<V>;
  Scope: FormScopeOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormValueAt<V, N>>) => FieldState<FormValueAt<V, N>>;
}
interface FormScopeProps<V, N extends FormGroupNames<V>> {
  children?: ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => ReactNode);
  /** A group of the values: its fields get the name as a prefix (`endereco.cidade`) */
  name: N;
}
interface FormScopeOf<V> {
  <N extends FormGroupNames<V>>(props: FormScopeProps<V, N>): ReactElement;
}
interface FormListProps<V, N extends FormListNames<V>> {
  /**
   * Adds a secondary button with this label below the items, or a function that draws your own
   * control from `add(initialItem?)`
   */
  add?: ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => ReactNode);
  children?: ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => ReactNode);
  /** Most items allowed: the built-in button disables and `add` does nothing past it */
  max?: number;
  /**
   * A list of the values: every item repeats the children with the names prefixed by its index
   * (`telefones[0].numero`)
   */
  name: N;
}
interface FormListOf<V> {
  <N extends FormListNames<V>>(props: FormListProps<V, N>): ReactElement;
}
/**
 * `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same
 * unless a Standard Schema transforms them)
 */
interface FormProps<V = FormValues, I = V> extends Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'onSubmit'> {
  children?: ReactNode;
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  /**
   * Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError
   * }` to show server errors
   */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
}
type FormSubmitProps = Omit<ButtonProps, 'type'>;
type FormResetProps = Omit<ButtonProps, 'type'>;
interface FormErrorProps {
  className?: string;
}
interface FormLooseScoped {
  Input: FormInput<string>;
  List: FormLooseList;
  Scope: FormLooseScope;
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>;
}
interface FormLooseScopeProps {
  children?: ReactNode | ((scope: FormLooseScoped) => ReactNode);
  name: string;
}
interface FormLooseListProps {
  add?: ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => ReactNode);
  children?: ReactNode | ((scope: FormLooseScoped, item: FormListItem) => ReactNode);
  max?: number;
  name: string;
}
interface FormLooseScope {
  (props: FormLooseScopeProps): ReactElement;
}
interface FormLooseList {
  (props: FormLooseListProps): ReactElement;
}
interface FormParts {
  Error: (props: FormErrorProps) => ReactElement | null;
  Reset: (props: FormResetProps) => ReactElement;
  Submit: (props: FormSubmitProps) => ReactElement;
}
interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): ReactElement;
  List: FormListOf<V>;
  Scope: FormScopeOf<V>;
}
interface FormLooseComponent extends FormParts {
  (props: FormProps): ReactElement;
  List: FormLooseList;
  Scope: FormLooseScope;
}
/** What `createForm` returns: the components typed from the values */
interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>;
  Input: FormInput<FormNames<V>>;
  List: FormListOf<V>;
  Scope: FormScopeOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>;
}
export declare function createForm<S extends StandardSchemaV1>(schema: S): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>;
export declare function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>;
export declare function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>;
declare const FormExport: FormLooseComponent;
interface MaskDefinition {
  /**
   * `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`;
   * any other character is a fixed separator. A function picks the mask from the raw value.
   */
  mask: BrMask;
  placeholder?: string;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: BrTokens;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string, t: Translate) => true | string;
}
/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export declare function defineMasks<T extends Record<string, MaskDefinition>>(definitions: T): T;
/** What Grid passes to a link: render an `<a>` with `href` and every other prop on it. */
interface GridLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}
type GridLinkComponent = ComponentType<GridLinkProps>;
interface GridProviderProps {
  children?: ReactNode;
  /**
   * Draws the links of `Sidebar`, `AppShell`, `TabBar`, `Breadcrumb` and `List`, to use a client router.
   * Keep it outside the component that renders the provider. A nested provider inherits it.
   */
  linkComponent?: GridLinkComponent;
  /**
   * BCP 47 tag used by date, number and chart components that have no locale prop of their own,
   * e.g. 'pt-BR'.
   */
  locale?: string;
  /**
   * Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`.
   * A nested provider adds to its parent's.
   */
  masks?: Record<string, MaskDefinition>;
  /**
   * The shortcuts of the app, built with `defineShortcuts`, for `useShortcuts` below. A nested provider adds to
   * its parent's.
   */
  shortcuts?: ShortcutCatalog;
  /**
   * Overrides for built-in texts. Missing keys fall back to English.
   * Use `Grid.strings.ptBR` for Brazilian Portuguese.
   */
  strings?: Partial<GridStrings>;
}
declare function GridProvider(props: GridProviderProps): ReactElement;
interface GroupProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  orientation?: 'horizontal' | 'vertical';
}
declare function Group(props: GroupProps): ReactElement;
type HoldButtonHow = 'cancel' | 'hold' | 'latch' | 'press';
type HoldButtonSize = Size;
type HoldButtonVariant = 'ghost' | 'secondary';
interface HoldButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  defaultPressed?: boolean;
  holdThreshold?: number;
  icon?: IconName;
  pressed?: boolean;
  /** Icon name shown instead of `icon` while the button is pressed */
  pressedIcon?: IconName;
  releaseDelay?: number;
  size?: HoldButtonSize;
  tone?: ActionTone;
  variant?: HoldButtonVariant;
  onPressedChange?: (pressed: boolean, how: HoldButtonHow) => void;
}
declare function HoldButton(props: HoldButtonProps): ReactElement;
interface HoverCardProps {
  align?: 'start' | 'end';
  /** `HoverCard.Trigger` and `HoverCard.Content`. */
  children?: ReactNode;
  className?: string;
  closeDelay?: number;
  defaultOpen?: boolean;
  /** Controlled state. The card asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  openDelay?: number;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
interface HoverCardTriggerProps {
  /** The one element the card describes. The card opens on hover and focus, not on click. */
  children: ReactElement;
}
interface HoverCardContentProps {
  children?: ReactNode;
}
interface HoverCardComponent extends ForwardRefExoticComponent<HoverCardProps & RefAttributes<OpenHandle>> {
  Content: (props: HoverCardContentProps) => ReactElement;
  Trigger: (props: HoverCardTriggerProps) => ReactElement;
}
declare const HoverCardTrigger: (props: OverlayTriggerProps) => ReactElement;
declare function HoverCardContent(props: HoverCardContentProps): ReactElement;
declare const HoverCard: HoverCardComponent;
interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> {
  'aria-label': string;
  icon: IconName;
}
declare function IconButton(props: IconButtonProps): ReactElement;
interface InstallPromptProps {
  className?: string;
  demo?: boolean;
  dismissDays?: number;
  name?: string;
  platform?: PwaPlatform;
  storageKey?: string;
  layout?: 'card' | 'sheet';
  onClose?: () => void;
  onInstall?: (outcome: PwaInstallOutcome) => void;
}
declare function InstallPrompt(props: InstallPromptProps): ReactElement | null;
interface KanbanItem {
  id: RowId;
}
interface KanbanColumn<Item extends KanbanItem> {
  id: RowId;
  items: Item[];
  limit?: number;
  title: string;
}
interface KanbanPosition {
  column: RowId;
  index: number;
}
interface KanbanMove {
  from: KanbanPosition;
  itemId: RowId;
  to: KanbanPosition;
}
interface KanbanProps<Item extends KanbanItem> {
  cardLabel?: (item: Item) => string;
  className?: string;
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  disabled?: boolean;
  footer?: (column: KanbanColumn<Item>) => ReactNode;
  handle?: boolean;
  renderCard?: (item: Item) => ReactNode;
  onColumnsChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
}
declare function Kanban<Item extends KanbanItem>(props: KanbanProps<Item>): ReactElement;
interface KeyboardShortcutsItem {
  /**
   * The keys, split like a menu `shortcut` (`G D`, `⇧⌘Z`, `Ctrl+K`). An array lists alternatives, shown with "or".
   */
  keys: string | string[];
  label: string;
}
interface KeyboardShortcutsGroup {
  items: KeyboardShortcutsItem[];
  label: string;
}
interface KeyboardShortcutsProps {
  /** `KeyboardShortcuts.Trigger`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  /**
   * A static list. Without it the dialog lists the shortcuts that are active now (`useShortcuts` and the `hotkey`
   * of `Command` and this dialog), grouped by their `group`.
   */
  groups?: KeyboardShortcutsGroup[];
  /** The key that opens it from anywhere, `?` by default. `false` or `null` turns it off. */
  hotkey?: string | false | null;
  /** Controlled state. The dialog asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** The heading and accessible name. Default "Keyboard shortcuts", translated. */
  title?: string;
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
type KeyboardShortcutsTriggerProps = DialogTriggerProps;
interface KeyboardShortcutsComponent extends ForwardRefExoticComponent<KeyboardShortcutsProps & RefAttributes<OpenHandle>> {
  Trigger: (props: KeyboardShortcutsTriggerProps) => ReactElement;
}
declare const KeyboardShortcuts: KeyboardShortcutsComponent;
type KnobSize = Size;
interface KnobProps {
  'aria-label'?: string;
  bipolar?: boolean;
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  format?: (value: number) => ReactNode;
  id?: string;
  label?: string;
  layout?: 'stack' | 'inline';
  max?: number;
  min?: number;
  showValue?: boolean;
  size?: KnobSize;
  step?: number;
  value?: number;
  onValueChange?: (value: number) => void;
}
declare function Knob(props: KnobProps): ReactElement;
interface LinePoint {
  x: number | string;
  y: number;
}
interface LineSeries {
  data: LinePoint[];
  name: string;
}
interface LineChartProps {
  axisFormat?: (value: number) => string;
  className?: string;
  format?: (value: number) => string;
  height?: number;
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  series: LineSeries[];
  thresholds?: ChartThreshold[];
  xFormat?: (x: number, full?: boolean) => string;
  yMax?: number;
  yMin?: number;
}
declare function LineChart(props: LineChartProps): ReactElement;
interface ListItem {
  description?: ReactNode;
  href?: string;
  /** Trailing `chevron_right` icon, after `trailing`. For rows that open something. */
  chevron?: boolean;
  /** Leading icon in muted ink. `leading` wins when both are set. */
  icon?: IconSource;
  id?: RowId;
  leading?: ReactNode;
  /** Title and description in subtle ink, for an unavailable or inactive row. */
  muted?: boolean;
  /** `danger` colours the title, icon and chevron, for rows that destroy data. */
  tone?: ActionTone;
  title: ReactNode;
  trailing?: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}
interface ListProps {
  /** `List.Row` elements, rendered after `items`. */
  children?: ReactNode;
  className?: string;
  /** Rows from data. Use `List.Row` when a row needs parts. */
  items?: ListItem[];
  label?: string;
  /** Descriptions wrap onto several lines instead of one line with an ellipsis. */
  wrap?: boolean;
}
interface ListRowProps {
  /** `List.Leading`, `List.Trailing` and `List.Actions`. */
  children?: ReactNode;
  className?: string;
  chevron?: boolean;
  description?: ReactNode;
  href?: string;
  icon?: IconSource;
  muted?: boolean;
  tone?: ActionTone;
  title: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}
interface ListPartProps {
  children?: ReactNode;
}
interface ListComponent {
  (props: ListProps): ReactElement;
  Actions: (props: ListPartProps) => ReactElement;
  Leading: (props: ListPartProps) => ReactElement;
  Row: (props: ListRowProps) => ReactElement;
  Trailing: (props: ListPartProps) => ReactElement;
}
declare const ListActions: (props: PartElementProps) => ReactElement;
declare const ListLeading: (props: PartElementProps) => ReactElement;
declare const ListTrailing: (props: PartElementProps) => ReactElement;
declare function ListRow(props: ListRowProps): ReactElement;
declare const ListExport: ListComponent;
type LogFilter = 'all' | 'warning' | 'danger';
type LogViewFilter = LogFilter;
interface LogEntry {
  id: RowId;
  /** Label of the level column, such as `warn` or `ERROR`. Defaults to a word for the tone; `neutral` shows nothing. */
  level?: string;
  /** Shown as monospace text that wraps. */
  text: string;
  /** A string shows as written; a number or Date shows as HH:MM:SS (24 hours). */
  time?: string | number | Date;
  /** `warning` and `danger` also tint the row. Default `neutral`. */
  tone?: Tone;
}
interface LogViewProps {
  className?: string;
  defaultFilter?: LogViewFilter;
  entries: LogEntry[];
  filter?: LogViewFilter;
  /** Sticks to the newest line unless the reader scrolled up. Default true. */
  follow?: boolean;
  /** Height of the whole view. Default 320px. */
  height?: number | string;
  /** Accessible name. Default "Log". */
  label?: string;
  locale?: string;
  /** Shows the level filter above the log. */
  showFilter?: boolean;
  /** Default: true when any entry has a time. */
  showTime?: boolean;
  onFilterChange?: (filter: LogViewFilter) => void;
}
declare function LogView(props: LogViewProps): ReactElement;
interface MenuPoint {
  x: number;
  y: number;
}
/** Where a menu opens, in viewport coordinates, and the element that gets the focus back on close. */
interface MenuOpenAt extends MenuPoint {
  returnTo?: HTMLElement | null;
}
interface MenuAction {
  disabled?: boolean;
  icon?: IconName;
  label: string;
  shortcut?: string;
  tone?: ActionTone;
  type?: undefined;
  onSelect?: () => void;
}
interface MenuLabel {
  label: string;
  type: 'label';
}
interface MenuSeparator {
  type: 'separator';
}
type MenuItem = MenuAction | MenuLabel | MenuSeparator;
interface MenuProps {
  /** Which edge of the trigger the menu lines up with. Ignored when it opens at a point. */
  align?: 'start' | 'end';
  /** `Menu.Trigger` and `Menu.Content`. Without a trigger the menu opens from code or from `menuContextProps`. */
  children?: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  /** Controlled state. The menu asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  onClose?: () => void;
  onOpen?: () => void;
}
/** What `ref.current` gives: `open()` at the trigger, `open({ x, y, returnTo })` at a viewport point, `close()`. */
interface MenuHandle extends OpenHandle {
  /** `x` and `y` are viewport coordinates. `returnTo` gets the focus back on close; it defaults to the trigger. */
  open: (at?: MenuOpenAt) => void;
}
type MenuTriggerProps = OverlayTriggerProps;
interface MenuContentProps {
  items: MenuItem[];
  /** Accessible name of the menu. Defaults to the `aria-label` of the trigger, then to the trigger itself. */
  label?: string;
}
interface MenuComponent extends ForwardRefExoticComponent<MenuProps & RefAttributes<MenuHandle>> {
  Content: (props: MenuContentProps) => null;
  Trigger: (props: MenuTriggerProps) => ReactElement;
}
/** What `menuContextProps` spreads on the element that has the context menu. */
interface MenuContextProps {
  onContextMenu: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown: (event: KeyboardEvent$1<HTMLElement>) => void;
}
declare const MenuTrigger: (props: OverlayTriggerProps) => ReactElement;
declare function MenuContent(): null;
declare const Menu: MenuComponent;
/**
 * Props for any element that has a context menu: a right-click opens the `Menu` of `ref` at the pointer;
 * Shift+F10, the Menu key and Ctrl+Return on macOS open it at the bottom left corner of the focused element.
 * Editable text keeps the native menu, and the focus goes back to where it was when the menu closes.
 */
declare function menuContextProps(ref: {
  current: MenuHandle | null;
}): MenuContextProps;
interface MenubarMenu {
  items: MenuItem[];
  label: string;
  /** Stable id of the menu, for `value`. Defaults to its index as a string. */
  value?: string;
}
interface MenubarProps {
  className?: string;
  /** `value` of the menu that starts open. */
  defaultValue?: string | null;
  label?: string;
  menus: MenubarMenu[];
  /** `value` of the open menu, or `null` when all are closed. */
  value?: string | null;
  /** Runs when the user opens, switches or closes a menu. */
  onValueChange?: (value: string | null) => void;
}
declare function Menubar(props: MenubarProps): ReactElement;
interface MonthViewProps {
  className?: string;
  /** Any day of the month shown. */
  date?: ScheduleDate;
  events?: ScheduleEvent[];
  label?: string;
  locale?: string;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  weekStart?: ScheduleWeekStart;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onSelect?: (event: ScheduleEvent) => void;
}
declare function MonthView(props: MonthViewProps): ReactElement;
interface NavigationLink {
  active?: boolean;
  description?: string;
  href?: string;
  icon?: IconName;
  label: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}
interface NavigationItem {
  active?: boolean;
  align?: 'start' | 'end';
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2;
  href?: string;
  label: string;
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[];
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Stable id of the item, for `value`. Defaults to its index as a string. */
  value?: string;
}
interface NavigationMenuProps {
  className?: string;
  /** `value` of the item whose panel starts open. */
  defaultValue?: string | null;
  items: NavigationItem[];
  label?: string;
  /** `value` of the item whose panel is open, or `null` when all are closed. */
  value?: string | null;
  /** Runs when the user opens, switches or closes a panel. */
  onValueChange?: (value: string | null) => void;
}
declare function NavigationMenu(props: NavigationMenuProps): ReactElement;
interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}
declare function NotificationBell(props: NotificationBellProps): ReactElement;
type NotificationId = string | number;
type NotificationTime = Date | number | string;
type NotificationFilter = 'all' | 'unread';
type NotificationTone = Exclude<Tone, 'neutral'>;
interface NotificationItem {
  body?: ReactNode;
  icon?: IconName;
  id: NotificationId;
  read?: boolean;
  time?: NotificationTime;
  title: ReactNode;
  tone?: NotificationTone;
}
interface NotificationCenterProps {
  align?: 'start' | 'end';
  className?: string;
  closeOnSelect?: boolean;
  defaultFilter?: NotificationFilter;
  defaultOpen?: boolean;
  filter?: NotificationFilter;
  infinite?: boolean;
  items: NotificationItem[];
  label?: string;
  loading?: boolean;
  locale?: string;
  now?: Date | number;
  /** Controlled state. The center asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  unreadCount?: number;
  width?: number | string;
  onFilterChange?: (filter: NotificationFilter) => void;
  onClose?: () => void;
  onLoadMore?: () => void;
  onOpen?: () => void;
  onRead?: (id: NotificationId) => void;
  onReadAll?: () => void;
  onSelect?: (item: NotificationItem) => void;
  onUnread?: (id: NotificationId) => void;
}
declare const NotificationCenter: React.ForwardRefExoticComponent<NotificationCenterProps & React.RefAttributes<OpenHandle>>;
type NotificationPromptState = 'default' | 'denied' | 'granted' | 'needs-install' | 'unsupported';
interface NotificationPromptProps {
  className?: string;
  description?: string;
  dismissDays?: number;
  platform?: PwaPlatform;
  serviceWorkerUrl?: string;
  state?: NotificationPromptState;
  storageKey?: string;
  title?: string;
  vapidPublicKey?: string;
  onError?: (error: unknown) => void;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
}
declare function NotificationPrompt(props: NotificationPromptProps): ReactElement | null;
type PadButtonAttributes = ButtonHTMLAttributes<HTMLButtonElement>;
interface PadProps extends Omit<PadButtonAttributes, 'onSelect' | 'children'> {
  active?: boolean;
  disabled?: boolean;
  icon?: IconName;
  label: ReactNode;
  meta?: ReactNode;
  progress?: number;
  selected?: boolean;
  shortcut?: string;
  onSelect?: () => void;
  onTrigger?: () => void;
}
interface PadGridProps {
  children?: ReactNode;
  className?: string;
  label: string;
  minWidth?: number;
}
declare function Pad(props: PadProps): ReactElement;
declare function PadGrid(props: PadGridProps): ReactElement;
interface TabItem {
  content?: ReactNode;
  count?: number;
  disabled?: boolean;
  label: ReactNode;
  value: string;
}
interface TabsProps {
  className?: string;
  defaultValue?: string;
  items: TabItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
declare function Tabs(props: TabsProps): ReactElement;
interface PageHeaderProps {
  breadcrumb?: BreadcrumbProps['items'];
  /** `PageHeader.Title`, `PageHeader.Description` and `PageHeader.Actions`. The actions sit at the end of the row. */
  children?: ReactNode;
  className?: string;
  tabs?: TabsProps;
}
interface PageHeaderPartProps {
  children?: ReactNode;
}
interface PageHeaderComponent {
  (props: PageHeaderProps): ReactElement;
  Actions: (props: PageHeaderPartProps) => ReactElement;
  Description: (props: PageHeaderPartProps) => ReactElement;
  Title: (props: PageHeaderPartProps) => ReactElement;
}
declare function PageHeaderTitle(props: PageHeaderPartProps): ReactElement;
declare function PageHeaderDescription(props: PageHeaderPartProps): ReactElement;
declare function PageHeaderActions(props: PageHeaderPartProps): ReactElement;
declare const PageHeaderExport: PageHeaderComponent;
interface PaginationProps {
  className?: string;
  defaultPage?: number;
  label?: string;
  nextLabel?: string;
  page?: number;
  pageCount: number;
  previousLabel?: string;
  onPageChange?: (page: number) => void;
}
declare function Pagination(props: PaginationProps): ReactElement;
type PixPaymentStatus = 'expired' | 'paid' | 'waiting';
type PixPaymentTime = Date | number | string;
interface PixPaymentProps {
  amount?: number | string;
  city?: string;
  className?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: PixPaymentTime;
  name?: string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: PixPaymentTime;
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  /** QR size in px. Defaults to 192. */
  size?: number;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: PixPaymentStatus;
  txid?: string;
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
}
declare function PixPayment(props: PixPaymentProps): ReactElement;
interface PixPayloadArgs {
  /** Omit for a code where the payer types the amount. */
  amount?: number | string;
  /** Receiver city, up to 15 characters after removing accents. */
  city: string;
  description?: string;
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string;
  /** Receiver name, up to 25 characters after removing accents. */
  name: string;
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string;
}
export declare function pixCrc16(text: string): string;
export declare function pixPayload(args: PixPayloadArgs): string;
interface PopoverProps {
  align?: 'start' | 'end';
  /** `Popover.Trigger` and `Popover.Content`. */
  children?: ReactNode;
  defaultOpen?: boolean;
  label?: string;
  /** Controlled state. The popover asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  openOn?: 'click' | 'hover';
  width?: number | string;
  onClose?: () => void;
  onOpen?: () => void;
}
type PopoverTriggerProps = AnchorTriggerProps;
interface PopoverContentProps {
  children?: ReactNode;
}
interface PopoverComponent extends ForwardRefExoticComponent<PopoverProps & RefAttributes<OpenHandle>> {
  Content: (props: PopoverContentProps) => ReactElement;
  Trigger: (props: PopoverTriggerProps) => ReactElement;
}
declare function PopoverContent(props: PopoverContentProps): ReactElement;
declare const Popover: PopoverComponent;
type ProgressTone = Exclude<Tone, 'neutral'>;
interface ProgressProps {
  className?: string;
  label?: string;
  tone?: ProgressTone;
  value?: number;
}
declare function Progress(props: ProgressProps): ReactElement;
type ProseSize = Size;
interface ProseProps extends HTMLAttributes<HTMLDivElement> {
  /** `sm` for chat bubbles and side panels, `lg` for article pages */
  size?: ProseSize;
}
declare function Prose(props: ProseProps): ReactElement;
interface QrCodeProps {
  className?: string;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  value: string;
}
declare function QrCode(props: QrCodeProps): ReactElement;
interface ResizablePanelProps {
  children?: ReactNode;
  className?: string;
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
}
interface ResizableProps {
  children?: ReactNode;
  className?: string;
  defaultSizes?: number[];
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  style?: CSSProperties;
  onLayout?: (sizes: number[]) => void;
}
declare function ResizablePanel(props: ResizablePanelProps): ReactElement;
declare function Resizable(props: ResizableProps): ReactElement;
type ScheduleViewName = 'day' | 'week' | 'month' | 'agenda';
interface ScheduleToolbarProps {
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  className?: string;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  locale?: string;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  view?: ScheduleViewName;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: ScheduleWeekStart;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
}
declare function ScheduleToolbar(props: ScheduleToolbarProps): ReactElement;
interface SegmentedItem {
  disabled?: boolean;
  label: string;
  value: string;
}
interface SegmentedControlProps {
  className?: string;
  defaultValue?: string;
  items: SegmentedItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
declare function SegmentedControl(props: SegmentedControlProps): ReactElement;
interface SendMatrixRow {
  description?: string;
  icon?: IconName;
  id: string;
  label: string;
  level?: MeterValue;
  muted?: boolean;
}
interface SendMatrixColumn {
  description?: string;
  hidden?: boolean;
  icon?: IconName;
  id: string;
  label: string;
}
interface SendMatrixCell {
  level: number;
  on: boolean;
}
type SendMatrixRowCells = Record<string, SendMatrixCell>;
type SendMatrixValue = Record<string, SendMatrixRowCells>;
interface SendMatrixProps {
  className?: string;
  columns: SendMatrixColumn[];
  control?: 'fader' | 'knob';
  defaultValue?: SendMatrixValue;
  label: string;
  master?: Record<string, number>;
  masterLabel?: string;
  rowActions?: (row: SendMatrixRow) => ReactNode;
  rows: SendMatrixRow[];
  unit?: 'db' | 'percent';
  value?: SendMatrixValue;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  onMasterChange?: (next: Record<string, number>) => void;
  onValueChange?: (next: SendMatrixValue) => void;
}
declare function SendMatrix(props: SendMatrixProps): ReactElement;
interface SeparatorProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}
declare function Separator(props: SeparatorProps): ReactElement;
interface SkeletonProps {
  className?: string;
  height?: number | string;
  width?: number | string;
}
declare function Skeleton(props: SkeletonProps): ReactElement;
type SortableLayout = 'grid' | 'horizontal' | 'vertical';
interface SortableItem {
  id: RowId;
}
interface SortableProps<Item extends SortableItem> {
  className?: string;
  defaultItems?: Item[];
  disabled?: boolean;
  handle?: boolean;
  itemLabel?: (item: Item) => string;
  items?: Item[];
  label?: string;
  layout?: SortableLayout;
  locked?: (item: Item) => boolean;
  minWidth?: number;
  renderItem?: (item: Item) => ReactNode;
  onItemsChange?: (items: Item[]) => void;
}
declare function Sortable<Item extends SortableItem>(props: SortableProps<Item>): ReactElement;
type ChartTone = 'danger' | 'success' | 'warning';
interface SparklineProps {
  className?: string;
  data: number[];
  format?: (value: number) => string;
  height?: number;
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  showLast?: boolean;
}
declare function Sparkline(props: SparklineProps): ReactElement;
interface SpectrumProps {
  analyser?: AnalyserNode;
  bands?: number;
  bins?: number[];
  className?: string;
  fMax?: number;
  fMin?: number;
  height?: number;
  label?: string;
  max?: number;
  min?: number;
  mode?: 'bars' | 'line';
  sampleRate?: number;
}
declare function Spectrum(props: SpectrumProps): ReactElement;
type SpinnerSize = Size;
interface SpinnerProps {
  className?: string;
  label?: string | null;
  size?: SpinnerSize;
}
declare function Spinner(props: SpinnerProps): ReactElement;
type StatTrend = 'down' | 'flat' | 'up';
interface StatProps {
  caption?: ReactNode;
  className?: string;
  delta?: ReactNode;
  good?: 'down' | 'up';
  label: ReactNode;
  sparkline?: ReactNode;
  tone?: Tone;
  trend?: StatTrend;
  value: ReactNode;
}
declare function Stat(props: StatProps): ReactElement;
interface StepperStep {
  description?: ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
  label: ReactNode;
}
interface StepperProps {
  className?: string;
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  steps: StepperStep[];
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
}
declare function Stepper(props: StepperProps): ReactElement;
interface TabBarItem {
  badge?: number;
  /**
   * Accessible text of the badge, such as "3 unread messages".
   * Read after the label. Without it, the count is read as is.
   */
  badgeLabel?: string;
  disabled?: boolean;
  href?: string;
  icon: IconSource;
  label: string;
  value: string;
  onClick?: (event: MouseEvent) => void;
}
interface TabBarProps {
  className?: string;
  defaultValue?: string;
  fixed?: boolean;
  items: TabBarItem[];
  label?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}
declare function TabBar(props: TabBarProps): ReactElement;
interface TileItem {
  description?: ReactNode;
  disabled?: boolean;
  icon?: IconName;
  image?: string;
  label: string;
  preview?: ReactNode;
  value: string;
}
interface TilePickerBase {
  aspect?: string;
  className?: string;
  columns?: number;
  items: TileItem[];
  label: string;
  /** Ignores clicks and keys, keeps the focus and the form value */
  locked?: boolean;
  minWidth?: number;
  /** Inside a Form, binds the value by name; in a plain form, submits it */
  name?: string;
  /** Inside a Form: an empty value is an error */
  required?: boolean;
  size?: Size;
}
/** One tile at a time: `value` is a string, empty in a Form until one is picked */
interface TilePickerSingleProps extends TilePickerBase {
  defaultValue?: string;
  multiple?: false;
  value?: string;
  onValueChange?: (value: string) => void;
}
/** Several tiles: `value` is a string array */
interface TilePickerMultipleProps extends TilePickerBase {
  defaultValue?: string[];
  multiple: true;
  value?: string[];
  onValueChange?: (value: string[]) => void;
}
type TilePickerProps = TilePickerSingleProps | TilePickerMultipleProps;
declare function TilePicker(props: TilePickerProps): ReactElement;
type TimelineStatus = 'current' | 'danger' | 'success' | 'warning';
interface TimelineItem {
  dateTime?: string;
  description?: ReactNode;
  icon?: IconName;
  id?: RowId;
  status?: TimelineStatus;
  time?: string;
  title: ReactNode;
}
interface TimelineProps {
  className?: string;
  compact?: boolean;
  items: TimelineItem[];
  label?: string;
  maxItems?: number;
}
declare function Timeline(props: TimelineProps): ReactElement;
interface ToastAction {
  label: string;
  onClick: () => void;
}
/**
 * `title` and `description` are React nodes in the components:
 * core does not depend on React, so the node type is a parameter.
 */
interface ToastOptions$1<N = unknown> {
  action?: ToastAction;
  description?: N;
  duration?: number;
  title: N;
  tone?: string;
  /** Called once when the toast closes: by the user, the timeout, `Toast.close` or when a newer toast pushes it out */
  onClose?: () => void;
}
type ToastNodeOptions = ToastOptions$1<ReactNode>;
interface ToastOptions extends Omit<ToastNodeOptions, 'tone'> {
  tone?: Tone;
}
interface ToastNamespace {
  /** Closes a toast from code. It does nothing when the toast is already closed. */
  close: (id: number) => void;
  /** Shows a toast and returns its id. */
  show: (options: string | ToastOptions) => number;
}
declare const Toast: ToastNamespace;
type ToggleButtonAttributes = ButtonHTMLAttributes<HTMLButtonElement>;
interface ToggleProps extends ToggleButtonAttributes {
  defaultPressed?: boolean;
  icon?: IconName;
  pressed?: boolean;
  size?: ButtonProps['size'];
  onPressedChange?: (pressed: boolean) => void;
}
declare function Toggle(props: ToggleProps): ReactElement;
interface ToggleItem {
  'aria-label'?: string;
  disabled?: boolean;
  icon?: IconName;
  label?: ReactNode;
  value: string;
}
interface ToggleGroupBaseProps {
  className?: string;
  items: ToggleItem[];
  label?: string;
  size?: ButtonProps['size'];
}
interface ToggleGroupMultipleProps extends ToggleGroupBaseProps {
  defaultValue?: string[];
  type?: 'multiple';
  value?: string[];
  onValueChange?: (value: string[]) => void;
}
interface ToggleGroupSingleProps extends ToggleGroupBaseProps {
  defaultValue?: string | null;
  type: 'single';
  value?: string | null;
  onValueChange?: (value: string | null) => void;
}
type ToggleGroupProps = ToggleGroupMultipleProps | ToggleGroupSingleProps;
declare function ToggleGroup(props: ToggleGroupProps): ReactElement;
interface ToolbarProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  orientation?: 'horizontal' | 'vertical';
}
declare function Toolbar(props: ToolbarProps): ReactElement;
interface TooltipProps {
  children: ReactElement;
  content: ReactNode;
  defaultOpen?: boolean;
  delay?: number;
  /** Controlled state. The tooltip asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  /** `right` opens on the left when it does not fit */
  side?: 'top' | 'bottom' | 'right';
  onClose?: () => void;
  onOpen?: () => void;
}
declare const Tooltip: React.ForwardRefExoticComponent<TooltipProps & React.RefAttributes<OpenHandle>>;
type TransportControl = 'back' | 'forward' | 'loop' | 'record';
type TransportSize = Size;
interface TransportProps {
  className?: string;
  controls?: TransportControl[];
  defaultLoop?: boolean;
  defaultPlaying?: boolean;
  defaultRecording?: boolean;
  disabled?: boolean;
  duration?: number;
  label?: string;
  loop?: boolean;
  playing?: boolean;
  recording?: boolean;
  size?: TransportSize;
  time?: number;
  onBack?: () => void;
  onForward?: () => void;
  onLoopChange?: (loop: boolean) => void;
  onPlayingChange?: (playing: boolean) => void;
  onRecordingChange?: (recording: boolean) => void;
  onStop?: () => void;
}
declare function Transport(props: TransportProps): ReactElement;
interface TreeNode {
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[];
  disabled?: boolean;
  icon?: IconName;
  id: RowId;
  label: string;
}
interface TreeProps {
  className?: string;
  defaultExpanded?: RowId[];
  defaultSelected?: RowId | null;
  expanded?: RowId[];
  fileIcon?: IconName;
  folderIcon?: IconName;
  items: TreeNode[];
  label?: string;
  openIcon?: IconName;
  renderLabel?: (node: TreeNode) => ReactNode;
  selected?: RowId | null;
  onExpandedChange?: (expanded: RowId[]) => void;
  onSelect?: (id: RowId, node: TreeNode) => void;
}
declare function Tree(props: TreeProps): ReactElement;
interface WaveformSelection {
  end: number;
  start: number;
}
interface WaveformProps {
  className?: string;
  defaultSelection?: WaveformSelection | null;
  defaultValue?: number;
  disabled?: boolean;
  duration: number;
  format?: 'abs' | 'pairs';
  height?: number;
  id?: string;
  label?: string;
  peaks: number[];
  selectable?: boolean;
  selection?: WaveformSelection | null;
  showTime?: boolean;
  step?: number;
  value?: number;
  onSelectionChange?: (selection: WaveformSelection | null) => void;
  onValueChange?: (seconds: number) => void;
}
declare function Waveform(props: WaveformProps): ReactElement;
interface XYValue {
  x: number;
  y: number;
}
interface XYPadProps {
  bigStep?: number;
  className?: string;
  defaultValue?: XYValue;
  disabled?: boolean;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  id?: string;
  label?: string;
  showValue?: boolean;
  size?: number;
  step?: number;
  value?: XYValue;
  xLabel?: string;
  xMax?: number;
  xMin?: number;
  yLabel?: string;
  yMax?: number;
  yMin?: number;
  onValueChange?: (value: XYValue) => void;
}
declare function XYPad(props: XYPadProps): ReactElement;
export { Accordion, type AccordionItem, type AccordionProps, ActionSheet, type ActionSheetAction, type ActionSheetComponent, type ActionSheetProps, BottomSheetTrigger as ActionSheetTrigger, BottomSheetTrigger, type ActionSheetTriggerProps, type ActionTone, Agenda, type AgendaProps, AlertExport as Alert, AlertActions, type AlertComponent, AlertContent, type AlertPartProps, type AlertProps, type AlertRole, AlertTitle, Anchor, type AnchorAlign, type AnchorComponent, AnchorContent, type AnchorContentProps, type AnchorProps, type AnchorSide, AnchorTrigger, AnchorTrigger as PopoverTrigger, type AnchorTriggerProps, AppBar, type AppBarAction, type AppBarProps, AppShellExport as AppShell, AppShellActions, AppShellAside, type AppShellAsideProps, type AppShellComponent, AppShellContent, type AppShellContentProps, AppShellFooter, AppShellHeader, type AppShellPartProps, type AppShellProps, AppShellSearch, AppShellTabBar, Avatar, type AvatarProps, type AvatarSize, Badge, type BadgeProps, BannerExport as Banner, BannerActions, type BannerComponent, BannerContent, type BannerPartProps, type BannerProps, BannerTitle, type BannerTone, BarChart, type BarChartProps, type BarSeries, BottomSheet, type BottomSheetComponent, BottomSheetContent, BottomSheetFooter, BottomSheetHeader, type BottomSheetPartProps, type BottomSheetProps, type BottomSheetSlotProps, BottomSheetTitle, type BottomSheetTriggerProps, Breadcrumb, type BreadcrumbItem, type BreadcrumbProps, Button, type ButtonProps, type ButtonSize, type ButtonVariant, CalendarBox as Calendar, type CalendarProps, type CalendarWeekStart, CardExport as Card, CardActions, type CardActionsProps, type CardComponent, CardContent, CardDescription, CardFooter, CardGrid, type CardGridProps, CardHeader, type CardHeaderProps, type CardPartProps, type CardProps, CardTitle, Carousel, type CarouselProps, ChannelStrip, type ChannelStripProps, type ChartThreshold, type ChartTone, type ChatAttachment, ChatComposerExport as ChatComposer, type ChatComposerActionContext, type ChatComposerActionProps, type ChatComposerComponent, type ChatComposerProps, type ChatComposerSlotProps, ChatMessageExport as ChatMessage, type ChatMessageActionsProps, type ChatMessageComponent, type ChatMessageData, type ChatMessageProps, type ChatStatus, ChatThreadExport as ChatThread, type ChatThreadAnnounceLevel, type ChatThreadAnnouncement, type ChatThreadComponent, type ChatThreadContext, ChatThreadEmpty, ChatThreadFooter, type ChatThreadItem, type ChatThreadPartProps, type ChatThreadProps, type CheckLayout, type CheckOption, CodeBlock, type CodeBlockProps, type CodeChange, type CodeEdit, CodeEditor, type CodeEditorOwnProps, type CodeEditorProps, Command, type CommandComponent, CommandEmpty, type CommandEmptyProps, type CommandGroup, type CommandItem, type CommandProps, CommandTrigger, type CommandTriggerProps, Confirm, type ConfirmAlertOptions, type ConfirmAskOptions, type ConfirmComponent, type ConfirmProps, DialogTrigger as ConfirmTrigger, DialogTrigger, DialogTrigger as KeyboardShortcutsTrigger, type ConfirmTriggerProps, DataList, type DataListItem, type DataListProps, type DateRange, type DateRangePreset, DayView, type DayViewProps, Dialog, type DialogComponent, DialogContent, DialogDescription, DialogFooter, type DialogFooterProps, DialogHeader, type DialogPartProps, type DialogProps, type DialogSide, DialogTitle, type DialogTriggerProps, DownloadButton, type DownloadButtonProps, EmptyStateExport as EmptyState, EmptyStateActions, type EmptyStateComponent, EmptyStateDescription, type EmptyStatePartProps, type EmptyStateProps, EmptyStateTitle, Fader, type FaderProps, type FieldProps, type FieldState, type FileProgress, type FileProgressStatus, type FlowColumn, type FlowEdge, type FlowEdgeStyle, FlowGraph, type FlowGraphProps, type FlowLegendItem, type FlowNode, type FlowTone, FormExport as Form, type FormComponent, type FormErrorProps, type FormGroupAt, type FormGroupNames, type FormHelpers, type FormInitial, type FormInput, type FormKit, type FormLeafJson, type FormLeafSchema, type FormLeafValue, type FormListAddState, type FormListAt, type FormListItem, type FormListNames, type FormListOf, type FormLooseComponent, type FormLooseList, type FormLooseScope, type FormLooseScoped, type FormNames, type FormParts, type FormProps, type FormResetProps, type FormRuleBound, type FormRuleEmail, type FormRuleMessage, type FormRuleOption, type FormRulePattern, type FormRules, type FormSchema, type FormSchemaJson, type FormScopeOf, type FormScoped, type FormServerErrors, type FormState, type FormSubmitProps, type FormTypeMap, type FormTypeName, type FormTyped, type FormValidateResult, type FormValueAt, type FormValues, type FormValuesOf, type FormatVars, type GridLinkComponent, type GridLinkProps, GridProvider, type GridProviderProps, type GridStringKey, type GridStrings, type GridStringsInput, Group, type GroupProps, HoldButton, type HoldButtonHow, type HoldButtonProps, type HoldButtonSize, type HoldButtonVariant, HoverCard, type HoverCardComponent, HoverCardContent, type HoverCardContentProps, type HoverCardProps, HoverCardTrigger, type HoverCardTriggerProps, Icon, IconButton, type IconButtonProps, type IconName, type IconProps, type IconSource, Input, type InputAffixProps, type InputBaseProps, InputCheckbox, type InputCheckboxGroupProps, type InputCheckboxProps, type InputCheckboxSingleProps, InputColor, type InputColorProps, InputCombobox, type InputComboboxComponent, InputComboboxEmpty, type InputComboboxEmptyProps, type InputComboboxProps, type InputCommonProps, InputDate, type InputDateProps, InputDateRange, type InputDateRangeProps, InputEmail, type InputEmailProps, InputFile, type InputFileMultipleProps, type InputFileNative, type InputFileOwnProps, type InputFileProps, type InputFileSingleProps, type InputListOption, InputMask, type InputMaskName, type InputMaskProps, InputMultiSelect, type InputMultiSelectComponent, InputMultiSelectEmpty, type InputMultiSelectEmptyProps, type InputMultiSelectProps, type InputNamespace, InputNumber, type InputNumberProps, InputOTP, type InputOTPProps, type InputOption, type InputOptionState, InputPassword, type InputPasswordProps, InputPhoto, type InputPhotoCamera, type InputPhotoCameraName, type InputPhotoNative, type InputPhotoOwnProps, type InputPhotoProps, type InputProps, InputRadio, type InputRadioProps, InputSearch, type InputSearchProps, InputSelect, type InputSelectListProps, type InputSelectNativeProps, type InputSelectProps, type InputSize, InputSlider, type InputSliderProps, InputSwitch, type InputSwitchProps, InputTel, type InputTelProps, InputTextArea, type InputTextAreaProps, type InputTextNative, type InputTextProps, InputTime, type InputTimeProps, InputUrl, type InputUrlProps, InstallPrompt, type InstallPromptProps, Kanban, type KanbanColumn, type KanbanItem, type KanbanMove, type KanbanPosition, type KanbanProps, KeyboardShortcuts, type KeyboardShortcutsComponent, type KeyboardShortcutsGroup, type KeyboardShortcutsItem, type KeyboardShortcutsProps, type KeyboardShortcutsTriggerProps, Knob, type KnobProps, type KnobSize, LineChart, type LineChartProps, type LinePoint, type LineSeries, ListExport as List, ListActions, type ListComponent, type ListItem, ListLeading, type ListPartProps, type ListProps, ListRow, type ListRowProps, ListTrailing, type LogEntry, LogView, type LogViewFilter, type LogViewProps, type MaskDefinition, Menu, type MenuComponent, MenuContent, type MenuContentProps, type MenuContextProps, type MenuHandle, type MenuItem, type MenuOpenAt, type MenuProps, MenuTrigger, type MenuTriggerProps, Menubar, type MenubarMenu, type MenubarProps, Meter, type MeterProps, type MeterValue, MonthView, type MonthViewProps, type NavigationItem, type NavigationLink, NavigationMenu, type NavigationMenuProps, NotificationBell, type NotificationBellProps, NotificationCenter, type NotificationCenterProps, type NotificationFilter, type NotificationId, type NotificationItem, NotificationPrompt, type NotificationPromptProps, type NotificationPromptState, type NotificationTime, type NotificationTone, type OpenHandle, Pad, PadGrid, type PadGridProps, type PadProps, PageHeaderExport as PageHeader, PageHeaderActions, type PageHeaderComponent, PageHeaderDescription, type PageHeaderPartProps, type PageHeaderProps, PageHeaderTitle, Pagination, type PaginationProps, type PixPayloadArgs, PixPayment, type PixPaymentProps, type PixPaymentStatus, type PixPaymentTime, Popover, type PopoverComponent, PopoverContent, type PopoverContentProps, type PopoverProps, type PopoverTriggerProps, Progress, type ProgressProps, type ProgressTone, Prose, type ProseProps, type ProseSize, type PwaInstallOutcome, type PwaPermission, type PwaPlatform, type PwaPushOptions, type PwaPushSubscription, QrCode, type QrCodeProps, type Register, type RegisteredMasks, Resizable, ResizablePanel, type ResizablePanelProps, type ResizableProps, type RowId, type ScheduleChange, type ScheduleDate, type ScheduleEvent, type ScheduleGridProps, type ScheduleResource, type ScheduleSlot, ScheduleToolbar, type ScheduleToolbarProps, type ScheduleViewName, type ScheduleWeekStart, SegmentedControl, type SegmentedControlProps, SendMatrix, type SendMatrixCell, type SendMatrixColumn, type SendMatrixProps, type SendMatrixRow, type SendMatrixRowCells, type SendMatrixValue, Separator, type SeparatorProps, type ShortcutArea, type ShortcutCatalog, type ShortcutDefinition, type ShortcutHandlers, type ShortcutId, type ShortcutKeys, SidebarExport as Sidebar, type SidebarComponent, SidebarFooter, SidebarHeader, type SidebarItem, type SidebarPartProps, type SidebarProps, type SidebarSection, type Size, Skeleton, type SkeletonProps, Sortable, type SortableItem, type SortableLayout, type SortableProps, Sparkline, type SparklineProps, Spectrum, type SpectrumProps, Spinner, type SpinnerProps, type SpinnerSize, type StandardSchemaV1, type StandardSchemaV1Failure, type StandardSchemaV1Input, type StandardSchemaV1Issue, type StandardSchemaV1Output, type StandardSchemaV1PathSegment, type StandardSchemaV1Props, type StandardSchemaV1Result, type StandardSchemaV1Success, type StandardSchemaV1Types, Stat, type StatProps, type StatTrend, Stepper, type StepperProps, type StepperStep, TabBar, type TabBarItem, type TabBarProps, type TabItem, TableExport as Table, type TableAlign, type TableColumn, type TableComponent, type TableContext, TableEmpty, type TableEmptyProps, type TableFilter, type TableFilterValue, type TableProps, type TableSort, TableToolbar, type TableToolbarProps, Tabs, type TabsProps, type TileItem, TilePicker, type TilePickerMultipleProps, type TilePickerProps, type TilePickerSingleProps, Timeline, type TimelineItem, type TimelineProps, type TimelineStatus, Toast, type ToastNamespace, type ToastOptions, Toggle, ToggleGroup, type ToggleGroupProps, type ToggleItem, type ToggleProps, type Tone, Toolbar, type ToolbarProps, Tooltip, type TooltipProps, type Translate, Transport, type TransportControl, type TransportProps, type TransportSize, Tree, type TreeNode, type TreeProps, type UseFieldOptions, type UseShortcutsOptions, Waveform, type WaveformProps, type WaveformSelection, WeekView, type WeekViewProps, XYPad, type XYPadProps, type XYValue, gridFmt as fmt, menuContextProps, gridStrings as strings, useField, useForm, useShortcuts };

declare global {
  interface Window {
    Grid: typeof import('./index');
  }
}
