import { ButtonHTMLAttributes, CSSProperties, ChangeEventHandler, FocusEventHandler, FormHTMLAttributes, ForwardRefExoticComponent, HTMLAttributes, InputHTMLAttributes, KeyboardEventHandler, MouseEvent, MouseEventHandler, ReactElement, ReactNode, Ref, RefAttributes, RefObject, TextareaHTMLAttributes } from "react";
import "react-dom";
declare const STRINGS: readonly [readonly ['spinner.loading', 'Loading', 'Carregando'], readonly ['select.placeholder', 'Select', 'Selecione'], readonly ['calendar.previous', 'Previous month', 'Mês anterior'], readonly ['calendar.next', 'Next month', 'Próximo mês'], readonly ['datePicker.placeholder', 'Pick a date', 'Escolha uma data'], readonly ['datePicker.label', 'Choose a date', 'Escolha uma data'], readonly ['timePicker.label', 'Choose a time', 'Escolha um horário'], readonly ['timePicker.hour', 'Hour', 'Hora'], readonly ['timePicker.minute', 'Min', 'Min'], readonly ['colorPicker.label', 'Choose a colour', 'Escolha uma cor'], readonly ['colorPicker.area', 'Saturation and brightness', 'Saturação e brilho'], readonly ['colorPicker.areaValue', 'Saturation {s}%, brightness {v}%', 'Saturação {s}%, brilho {v}%'], readonly ['colorPicker.hue', 'Hue', 'Matiz'], readonly ['colorPicker.hex', 'Hex', 'Hexadecimal'], readonly ['inputPicker.clear', 'Clear', 'Limpar'], readonly ['dialog.close', 'Close', 'Fechar'], readonly ['combobox.empty', 'No results', 'Nenhum resultado'], readonly ['table.empty', 'Nothing here yet', 'Nada por aqui ainda'], readonly ['table.selectRow', 'Select row', 'Selecionar linha'], readonly ['table.selectAll', 'Select all rows', 'Selecionar todas as linhas'], readonly ['table.resize', 'Resize {name} column', 'Redimensionar a coluna {name}'], readonly ['table.search', 'Search', 'Buscar'], readonly ['table.filters', 'Filters', 'Filtros'], readonly ['table.selected', '{n} selected', '{n} selecionados'], readonly ['table.selected.one', '1 selected', '1 selecionado'], readonly ['table.clear', 'Clear', 'Limpar'], readonly ['breadcrumb.label', 'Breadcrumb', 'Trilha de navegação'], readonly ['command.search', 'Search commands', 'Buscar comandos'], readonly ['command.placeholder', 'Type a command or search', 'Digite um comando ou busque'], readonly ['command.list', 'Commands', 'Comandos'], readonly ['command.empty', 'No results', 'Nenhum resultado'], readonly ['command.dialog', 'Command menu', 'Menu de comandos'], readonly ['toast.region', 'Notifications', 'Notificações'], readonly ['toast.dismiss', 'Dismiss', 'Dispensar'], readonly ['pagination.label', 'Pagination', 'Paginação'], readonly ['pagination.previous', 'Previous page', 'Página anterior'], readonly ['pagination.next', 'Next page', 'Próxima página'], readonly ['otp.label', 'Verification code', 'Código de verificação'], readonly ['otp.character', 'Character {i} of {n}', 'Caractere {i} de {n}'], readonly ['sidebar.label', 'Main', 'Principal'], readonly ['carousel.slide', '{i} of {n}', '{i} de {n}'], readonly ['carousel.previous', 'Previous slide', 'Slide anterior'], readonly ['carousel.next', 'Next slide', 'Próximo slide'], readonly ['sortable.help', 'Press Space to pick up an item, the arrow keys to move it, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um item, as setas para movê-lo, Espaço para soltá-lo e Esc para cancelar.'], readonly ['sortable.item', 'sortable item', 'item reordenável'], readonly ['sortable.locked', 'Locked', 'Bloqueado'], readonly ['pad.help', 'Press Enter to trigger. Press Shift+Enter or right-click to select without triggering.', 'Pressione Enter para acionar. Pressione Shift+Enter ou clique com o botão direito para selecionar sem acionar.'], readonly ['pad.progress', '{name} progress', 'Progresso de {name}'], readonly ['hold.help', 'Tap to latch on or off. Hold to keep it on while pressed.', 'Toque para ligar ou desligar. Segure para manter ligado enquanto pressionado.'], readonly ['sortable.reorder', 'Reorder {name}', 'Reordenar {name}'], readonly ['sortable.picked', 'Picked up {name}.', '{name} pego.'], readonly ['sortable.pickedKeyboard', 'Picked up {name}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'], readonly ['sortable.moved', 'Moved {name} to position {pos} of {n}.', '{name} movido para a posição {pos} de {n}.'], readonly ['sortable.dropped', '{name} dropped in place.', '{name} solto no mesmo lugar.'], readonly ['sortable.cancelled', 'Move cancelled.', 'Movimento cancelado.'], readonly ['sortable.position', '{name}, position {pos} of {n}.', '{name}, posição {pos} de {n}.'], readonly ['dateRange.placeholder', 'Pick a date range', 'Escolha um período'], readonly ['dateRange.label', 'Choose a date range', 'Escolha um período'], readonly ['dateRange.to', '{start} to {end}', '{start} a {end}'], readonly ['dateRange.today', 'Today', 'Hoje'], readonly ['dateRange.last7', 'Last 7 days', 'Últimos 7 dias'], readonly ['dateRange.last30', 'Last 30 days', 'Últimos 30 dias'], readonly ['dateRange.thisMonth', 'This month', 'Este mês'], readonly ['dateRange.lastMonth', 'Last month', 'Mês passado'], readonly ['stepper.complete', ', completed', ', concluído'], readonly ['stepper.error', ', has an error', ', com erro'], readonly ['fileInput.none', 'No file chosen', 'Nenhum arquivo escolhido'], readonly ['fileInput.count', '{n} files', '{n} arquivos'], readonly ['fileInput.chooseOne', 'Choose file', 'Escolher arquivo'], readonly ['fileInput.chooseMany', 'Choose files', 'Escolher arquivos'], readonly ['fileInput.remove', 'Remove {name}', 'Remover {name}'], readonly ['fileInput.removeAll', 'Remove all files', 'Remover todos os arquivos'], readonly ['fileInput.drop', 'Drop files here or', 'Solte os arquivos aqui ou'], readonly ['fileInput.browse', 'browse', 'procure'], readonly ['fileInput.list', 'Selected files', 'Arquivos selecionados'], readonly ['avatar.label', 'Avatar', 'Avatar'], readonly ['fileInput.uploaded', 'Uploaded', 'Enviado'], readonly ['fileInput.failed', 'Failed', 'Falhou'], readonly ['fileInput.uploading', 'Uploading {name}', 'Enviando {name}'], readonly ['fileInput.rejectType', '{name}: file type not accepted', '{name}: tipo de arquivo não aceito'], readonly ['fileInput.rejectSize', '{name}: larger than {size}', '{name}: maior que {size}'], readonly ['fileInput.rejectOne', '{name}: only one file is allowed', '{name}: só é permitido um arquivo'], readonly ['fileInput.rejectLimit', '{name}: limit of {n} files reached', '{name}: limite de {n} arquivos atingido'], readonly ['photo.take', 'Take photo', 'Tirar foto'], readonly ['photo.capture', 'Capture', 'Capturar'], readonly ['photo.use', 'Use photo', 'Usar foto'], readonly ['photo.retake', 'Retake', 'Tirar outra'], readonly ['photo.remove', 'Remove photo', 'Remover foto'], readonly ['photo.cancel', 'Cancel', 'Cancelar'], readonly ['photo.switch', 'Camera', 'Câmera'], readonly ['photo.camera', 'Camera {n}', 'Câmera {n}'], readonly ['photo.alt', 'Photo taken', 'Foto tirada'], readonly ['photo.preview', 'Camera preview', 'Prévia da câmera'], readonly ['photo.starting', 'Starting camera', 'Iniciando a câmera'], readonly ['photo.denied', 'Camera access is blocked. Allow it in the browser settings and try again.', 'O acesso à câmera está bloqueado. Permita nas configurações do navegador e tente de novo.'], readonly ['photo.busy', 'The camera is in use by another app. Close it and try again.', 'A câmera está em uso por outro aplicativo. Feche-o e tente de novo.'], readonly ['photo.noCamera', 'No camera was found on this device.', 'Nenhuma câmera foi encontrada neste dispositivo.'], readonly ['photo.insecure', 'The camera needs a secure connection (HTTPS).', 'A câmera precisa de uma conexão segura (HTTPS).'], readonly ['photo.gone', 'That camera is not available.', 'Essa câmera não está disponível.'], readonly ['photo.failed', 'Could not take the photo. Try again.', 'Não foi possível tirar a foto. Tente de novo.'], readonly ['download.label', 'Download', 'Baixar'], readonly ['download.progress', 'Downloading {n}%', 'Baixando {n}%'], readonly ['download.done', 'Downloaded', 'Baixado'], readonly ['download.retry', 'Retry', 'Tentar de novo'], readonly ['download.failed', 'Download failed', 'Falha no download'], readonly ['numberInput.decrease', 'Decrease', 'Diminuir'], readonly ['numberInput.increase', 'Increase', 'Aumentar'], readonly ['input.showPassword', 'Show password', 'Mostrar senha'], readonly ['input.clearSearch', 'Clear search', 'Limpar busca'], readonly ['input.invalidEmail', 'Enter a valid email address.', 'Informe um e-mail válido.'], readonly ['input.invalidUrl', 'Enter a valid URL, such as https://example.com.', 'Informe uma URL válida, como https://exemplo.com.'], readonly ['multiSelect.remove', 'Remove {name}', 'Remover {name}'], readonly ['multiSelect.added', 'Added {name}', '{name} adicionado'], readonly ['multiSelect.removed', 'Removed {name}', '{name} removido'], readonly ['multiSelect.create', 'Create "{name}"', 'Criar "{name}"'], readonly ['multiSelect.empty', 'No results', 'Nenhum resultado'], readonly ['kanban.help', 'Press Space to pick up a card, Up and Down to move it in the column, Left and Right to move it to another column, Space to drop it and Escape to cancel.', 'Pressione Espaço para pegar um cartão, as setas para cima e para baixo para movê-lo na coluna, as setas para a esquerda e para a direita para mudá-lo de coluna, Espaço para soltá-lo e Esc para cancelar.'], readonly ['kanban.card', 'sortable card', 'cartão reordenável'], readonly ['kanban.cards', '{title} cards', 'Cartões de {title}'], readonly ['kanban.move', 'Move {name}', 'Mover {name}'], readonly ['kanban.moved', 'Moved {name} to {column}, position {pos} of {n}.', '{name} movido para {column}, posição {pos} de {n}.'], readonly ['kanban.pickedKeyboard', 'Picked up {name} from {column}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.', '{name} pego em {column}, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela.'], readonly ['kanban.position', '{name}, {column}, position {pos} of {n}.', '{name}, {column}, posição {pos} de {n}.'], readonly ['kanban.overLimit', ', over the limit', ', acima do limite'], readonly ['kanban.empty', 'No cards. Drop one here.', 'Nenhum cartão. Solte um aqui.'], readonly ['flow.label', 'Flow graph', 'Diagrama de fluxo'], readonly ['flow.cleared', 'Selection cleared', 'Seleção removida'], readonly ['flow.selected', '{title} selected.', '{title} selecionado.'], readonly ['flow.selectedIn', '{title}, {column} selected.', '{title}, {column}, selecionado.'], readonly ['flow.fedBy', 'Fed by {list}.', 'Recebe de {list}.'], readonly ['flow.noInputs', 'No inputs.', 'Sem entradas.'], readonly ['flow.feeds', 'Feeds {list}.', 'Alimenta {list}.'], readonly ['flow.noOutputs', 'No outputs.', 'Sem saídas.'], readonly ['charts.value', 'Value', 'Valor'], readonly ['charts.noData', 'No data', 'Sem dados'], readonly ['charts.category', 'Category', 'Categoria'], readonly ['charts.point', 'Point', 'Ponto'], readonly ['charts.bar', 'Bar chart', 'Gráfico de barras'], readonly ['charts.line', 'Line chart', 'Gráfico de linhas'], readonly ['charts.and', 'and', 'e'], readonly ['charts.sparkline', '{n} points, last {last}, lowest {lowest}, highest {highest}', '{n} pontos, último {last}, menor {lowest}, maior {highest}'], readonly ['charts.sparkline.one', '1 point, last {last}, lowest {lowest}, highest {highest}', '1 ponto, último {last}, menor {lowest}, maior {highest}'], readonly ['charts.barSummary', '{label}. {n} categories', '{label}. {n} categorias'], readonly ['charts.barSummary.one', '{label}. 1 category', '{label}. 1 categoria'], readonly ['charts.barSummaryMulti', '{label}. {n} categories, {names}', '{label}. {n} categorias, {names}'], readonly ['charts.barSummaryMulti.one', '{label}. 1 category, {names}', '{label}. 1 categoria, {names}'], readonly ['charts.barValues', '{label} values', 'Valores de {label}'], readonly ['charts.linePoints', '{label} points', 'Pontos de {label}'], readonly ['charts.lineSummary', '{label}. {count} series, {n} points from {from} to {to}', '{label}. {count} série, {n} pontos de {from} a {to}'], readonly ['charts.lineSummary.one', '{label}. {count} series, 1 point from {from} to {to}', '{label}. {count} série, 1 ponto de {from} a {to}'], readonly ['charts.lineSummaryMulti', '{label}. {count} series ({names}), {n} points from {from} to {to}', '{label}. {count} séries ({names}), {n} pontos de {from} a {to}'], readonly ['charts.lineSummaryMulti.one', '{label}. {count} series ({names}), 1 point from {from} to {to}', '{label}. {count} séries ({names}), 1 ponto de {from} a {to}'], readonly ['audio.left', 'L', 'E'], readonly ['audio.right', 'R', 'D'], readonly ['audio.center', 'C', 'C'], readonly ['meter.label', 'Level', 'Nível'], readonly ['meter.clip', '{label} clip indicator', 'Indicador de clipping de {label}'], readonly ['meter.clipped', '{label} clipped, reset', '{label} em clipping, redefinir'], readonly ['fader.label', 'Fader', 'Fader'], readonly ['fader.level', '{label} level', 'Nível de {label}'], readonly ['fader.volume', 'Volume', 'Volume'], readonly ['strip.pan', 'Pan', 'Pan'], readonly ['strip.panOf', '{name} pan', 'Pan de {name}'], readonly ['strip.volume', '{name} volume', 'Volume de {name}'], readonly ['strip.level', '{name} level', 'Nível de {name}'], readonly ['strip.switches', '{name} switches', 'Controles de {name}'], readonly ['strip.mute', 'Mute {name}', 'Silenciar {name}'], readonly ['strip.solo', 'Solo {name}', 'Solo em {name}'], readonly ['strip.muteShort', 'M', 'M'], readonly ['strip.soloShort', 'S', 'S'], readonly ['smx.send', '{row} to {column}', '{row} para {column}'], readonly ['smx.hide', 'Hide {column}', 'Ocultar {column}'], readonly ['smx.show', 'Show {column}', 'Mostrar {column}'], readonly ['smx.master', 'Master', 'Master'], readonly ['smx.masterOf', '{column} {master}', '{master} de {column}'], readonly ['smx.source', 'Source', 'Origem'], readonly ['spectrum.label', 'Spectrum', 'Espectro'], readonly ['spectrum.none', 'no signal', 'sem sinal'], readonly ['spectrum.peak', 'peak {freq} at {level}', 'pico de {freq} a {level}'], readonly ['spectrum.summary', '{label}, {summary}', '{label}, {summary}'], readonly ['waveform.label', 'Playhead', 'Posição de reprodução'], readonly ['waveform.value', '{time} of {total}', '{time} de {total}'], readonly ['waveform.valueSelection', '{time} of {total}, selection {start} to {end}', '{time} de {total}, seleção de {start} a {end}'], readonly ['waveform.range', '{start} to {end}', '{start} a {end}'], readonly ['transport.label', 'Transport', 'Transporte'], readonly ['transport.back', 'Back', 'Voltar'], readonly ['transport.play', 'Play', 'Reproduzir'], readonly ['transport.pause', 'Pause', 'Pausar'], readonly ['transport.stop', 'Stop', 'Parar'], readonly ['transport.record', 'Record', 'Gravar'], readonly ['transport.forward', 'Forward', 'Avançar'], readonly ['transport.loop', 'Loop', 'Repetir'], readonly ['transport.position', 'Position', 'Posição'], readonly ['xy.pan', 'Pan', 'Pan'], readonly ['xy.send', 'Send', 'Envio'], readonly ['xy.label', '{x} and {y}', '{x} e {y}'], readonly ['resizable.resize', 'Resize {name}', 'Redimensionar {name}'], readonly ['resizable.resizePanels', 'Resize panels', 'Redimensionar painéis'], readonly ['navigationMenu.label', 'Main', 'Principal'], readonly ['appShell.menu', 'Menu', 'Menu'], readonly ['appShell.openMenu', 'Open menu', 'Abrir menu'], readonly ['br.cpf.invalid', 'Invalid CPF', 'CPF inválido'], readonly ['br.cnpj.invalid', 'Invalid CNPJ', 'CNPJ inválido'], readonly ['br.phone.invalid', 'Invalid phone number', 'Telefone inválido'], readonly ['br.cep.invalid', 'Invalid CEP', 'CEP inválido'], readonly ['mobile.back', 'Back', 'Voltar'], readonly ['mobile.tabbar.label', 'Main navigation', 'Navegação principal'], readonly ['mobile.sheet.resize', 'Resize sheet', 'Redimensionar painel'], readonly ['mobile.sheet.close', 'Close', 'Fechar'], readonly ['mobile.action.cancel', 'Cancel', 'Cancelar'], readonly ['extras.alertDialog.error', 'Something went wrong. Try again.', 'Algo deu errado. Tente novamente.'], readonly ['extras.alertDialog.cancel', 'Cancel', 'Cancelar'], readonly ['extras.alertDialog.confirm', 'Confirm', 'Confirmar'], readonly ['extras.stat.up', 'Up', 'Subiu'], readonly ['extras.stat.down', 'Down', 'Caiu'], readonly ['extras.stat.flat', 'No change', 'Sem variação'], readonly ['extras.timeline.status.success', 'Completed', 'Concluído'], readonly ['extras.timeline.status.warning', 'Needs attention', 'Requer atenção'], readonly ['extras.timeline.status.danger', 'Failed', 'Falhou'], readonly ['extras.timeline.status.current', 'Current', 'Atual'], readonly ['extras.timeline.showLess', 'Show less', 'Mostrar menos'], readonly ['extras.timeline.showMore', 'Show more', 'Mostrar mais'], readonly ['extras.chat.sent', 'Sent', 'Enviada'], readonly ['extras.chat.delivered', 'Delivered', 'Entregue'], readonly ['extras.chat.read', 'Read', 'Lida'], readonly ['extras.chat.newMessage', 'New message from {author}', 'Nova mensagem de {author}'], readonly ['extras.chat.today', 'Today', 'Hoje'], readonly ['extras.chat.yesterday', 'Yesterday', 'Ontem'], readonly ['extras.chat.messages', 'Messages', 'Mensagens'], readonly ['extras.chat.attach', 'Attach file', 'Anexar arquivo'], readonly ['extras.chat.placeholder', 'Write a message', 'Escreva uma mensagem'], readonly ['extras.chat.message', 'Message', 'Mensagem'], readonly ['extras.chat.send', 'Send', 'Enviar'], readonly ['extras.code.copied', 'Copied', 'Copiado'], readonly ['extras.code.copy', 'Copy', 'Copiar'], readonly ['extras.code.label', 'Code', 'Código'], readonly ['extras.banner.dismiss', 'Dismiss', 'Dispensar'], readonly ['pix.qr.label', 'QR code', 'QR Code do Pix'], readonly ['pix.qr.error', 'Could not draw the QR code', 'Não foi possível desenhar o QR Code'], readonly ['pix.title', 'Pay with Pix', 'Pagar com Pix'], readonly ['pix.amount', 'Amount to pay', 'Valor a pagar'], readonly ['pix.expiresIn', 'Expires in', 'Expira em'], readonly ['pix.waiting', 'Waiting for payment', 'Aguardando o pagamento'], readonly ['pix.paid', 'Payment received', 'Pagamento recebido'], readonly ['pix.paidHint', 'Your Pix payment was confirmed.', 'Seu pagamento via Pix foi confirmado.'], readonly ['pix.expired', 'This code expired', 'Este código expirou'], readonly ['pix.expiredHint', 'Generate a new code to pay with Pix.', 'Gere um novo código para pagar com Pix.'], readonly ['pix.regenerate', 'Generate new code', 'Gerar novo código'], readonly ['pix.code.label', 'Pix copy and paste code', 'Pix copia e cola'], readonly ['pix.copy', 'Copy', 'Copiar'], readonly ['pix.copied', 'Copied', 'Copiado'], readonly ['pix.steps.title', 'How to pay', 'Como pagar'], readonly ['pix.step1', 'Open your bank app and choose Pix.', 'Abra o app do seu banco e escolha Pix.'], readonly ['pix.step2', 'Scan the QR code, or choose Pix copy and paste and paste the code.', 'Escaneie o QR Code ou escolha Pix copia e cola e cole o código.'], readonly ['pix.step3', 'Check the amount and confirm the payment.', 'Confira o valor e confirme o pagamento.'], readonly ['pix.error', 'Could not build the Pix code', 'Não foi possível gerar o código Pix'], readonly ['pwa.install.title', 'Install the app', 'Instalar o app'], readonly ['pwa.install.titleNamed', 'Install {name}', 'Instalar {name}'], readonly ['pwa.install.body', 'Add it to your home screen for quicker access and a full-screen view.', 'Adicione à tela inicial para abrir mais rápido e em tela cheia.'], readonly ['pwa.install.button', 'Install', 'Instalar'], readonly ['pwa.install.dismiss', 'Dismiss', 'Dispensar'], readonly ['pwa.install.ios.title', 'Install on your iPhone', 'Instalar no iPhone'], readonly ['pwa.install.ios.step1', 'Tap the Share button in the browser bar.', 'Toque no botão Compartilhar na barra do navegador.'], readonly ['pwa.install.ios.step2', 'Choose Add to Home Screen.', 'Escolha Adicionar à Tela de Início.'], readonly ['pwa.install.ios.step3', 'Tap Add.', 'Toque em Adicionar.'], readonly ['pwa.notify.title', 'Stay up to date', 'Fique por dentro'], readonly ['pwa.notify.body', 'Get a notice when something needs your attention. You can turn it off at any time.', 'Receba um aviso quando algo precisar da sua atenção. Você pode desativar quando quiser.'], readonly ['pwa.notify.enable', 'Turn on', 'Ativar'], readonly ['pwa.notify.later', 'Not now', 'Agora não'], readonly ['pwa.notify.error', 'Could not turn on notifications. Try again.', 'Não foi possível ativar as notificações. Tente de novo.'], readonly ['pwa.notify.granted.title', 'Notifications are on', 'Notificações ativadas'], readonly ['pwa.notify.granted.body', 'You will get notices on this device.', 'Você receberá avisos neste aparelho.'], readonly ['pwa.notify.denied.title', 'Notifications are blocked', 'Notificações bloqueadas'], readonly ['pwa.notify.denied.body', 'To turn them back on, change the permission in your settings.', 'Para ativar de novo, altere a permissão nos ajustes.'], readonly ['pwa.notify.denied.ios', 'Open Settings, find this app, tap Notifications and allow them.', 'Abra Ajustes, encontre este app, toque em Notificações e permita.'], readonly ['pwa.notify.denied.android', 'Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.', 'Abra Ajustes do Android, Apps, este app, Notificações, e permita. No navegador, use o cadeado ao lado do endereço.'], readonly ['pwa.notify.denied.desktop', 'Click the lock icon next to the address and set Notifications to Allow.', 'Clique no cadeado ao lado do endereço e defina Notificações como Permitir.'], readonly ['pwa.notify.unsupported.title', 'Notifications are not available', 'Notificações indisponíveis'], readonly ['pwa.notify.unsupported.body', 'This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.', 'Este navegador não consegue exibir notificações. Tente Chrome, Edge, Firefox ou Safari.'], readonly ['pwa.notify.install.title', 'Install the app first', 'Instale o app primeiro'], readonly ['pwa.notify.install.body', 'On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.', 'No iPhone e no iPad, as notificações só funcionam depois de adicionar o app à tela de início. Toque em Compartilhar, depois em Adicionar à Tela de Início, e abra por lá.'], readonly ['notify.title', 'Notifications', 'Notificações'], readonly ['notify.bell.unread', 'Notifications, {n} unread', 'Notificações, {n} não lidas'], readonly ['notify.bell.unread.one', 'Notifications, 1 unread', 'Notificações, 1 não lida'], readonly ['notify.unread', '{n} unread', '{n} não lidas'], readonly ['notify.unread.one', '1 unread', '1 não lida'], readonly ['notify.markAll', 'Mark all as read', 'Marcar todas como lidas'], readonly ['notify.filter.label', 'Filter notifications', 'Filtrar notificações'], readonly ['notify.filter.all', 'All', 'Todas'], readonly ['notify.filter.unread', 'Unread', 'Não lidas'], readonly ['notify.today', 'Today', 'Hoje'], readonly ['notify.yesterday', 'Yesterday', 'Ontem'], readonly ['notify.markRead', 'Mark as read', 'Marcar como lida'], readonly ['notify.markUnread', 'Mark as unread', 'Marcar como não lida'], readonly ['notify.unreadItem', 'Unread', 'Não lida'], readonly ['notify.empty.title', 'You are all caught up', 'Tudo em dia'], readonly ['notify.empty.desc', 'New notifications will show up here.', 'As novas notificações aparecerão aqui.'], readonly ['notify.emptyUnread.title', 'No unread notifications', 'Nenhuma notificação não lida'], readonly ['notify.emptyUnread.desc', 'Switch to All to see earlier ones.', 'Mude para Todas para ver as anteriores.'], readonly ['notify.loadMore', 'Load more', 'Carregar mais'], readonly ['notify.loading', 'Loading notifications', 'Carregando notificações'], readonly ['notify.new', '{n} new notifications', '{n} novas notificações'], readonly ['notify.new.one', '1 new notification', '1 nova notificação'], readonly ['form.required', 'This field is required', 'Este campo é obrigatório'], readonly ['form.minLength', 'Enter at least {n} characters', 'Digite pelo menos {n} caracteres'], readonly ['form.maxLength', 'Enter at most {n} characters', 'Digite no máximo {n} caracteres'], readonly ['form.min', 'Enter {n} or more', 'Digite {n} ou mais'], readonly ['form.max', 'Enter {n} or less', 'Digite {n} ou menos'], readonly ['form.pattern', 'Invalid format', 'Formato inválido'], readonly ['form.email', 'Enter a valid email address', 'Digite um e-mail válido'], readonly ['form.invalid', 'Invalid value', 'Valor inválido'], readonly ['form.checking', 'Checking...', 'Verificando...'], readonly ['form.summary.title', 'Fix {n} errors to continue', 'Corrija {n} erros para continuar'], readonly ['form.summary.title.one', 'Fix 1 error to continue', 'Corrija 1 erro para continuar'], readonly ['form.error.generic', 'Could not send the form. Try again.', 'Não foi possível enviar o formulário. Tente novamente.'], readonly ['form.submit', 'Submit', 'Enviar'], readonly ['form.reset', 'Reset', 'Limpar'], readonly ['schedule.today', 'Today', 'Hoje'], readonly ['schedule.previous', 'Previous', 'Anterior'], readonly ['schedule.next', 'Next', 'Próximo'], readonly ['schedule.day', 'Day', 'Dia'], readonly ['schedule.week', 'Week', 'Semana'], readonly ['schedule.month', 'Month', 'Mês'], readonly ['schedule.agenda', 'Agenda', 'Agenda'], readonly ['schedule.view', 'View', 'Visualização'], readonly ['schedule.toolbar', 'Calendar navigation', 'Navegação do calendário'], readonly ['schedule.allDay', 'All day', 'Dia inteiro'], readonly ['schedule.pending', 'Pending', 'Pendente'], readonly ['schedule.confirmed', 'Confirmed', 'Confirmado'], readonly ['schedule.cancelled', 'Cancelled', 'Cancelado'], readonly ['schedule.more', '+{n} more', '+{n} mais'], readonly ['schedule.loadMore', 'Load more', 'Carregar mais'], readonly ['schedule.empty', 'No events', 'Nenhum compromisso'], readonly ['schedule.help', 'Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.', 'Use as setas para mover entre os eventos e Enter para abrir um. Alt e setas movem o evento; Shift, Alt e setas para cima ou para baixo mudam o fim.'], readonly ['schedule.changed', '{title} changed to {when}', '{title} alterado para {when}'], readonly ['schedule.events', '{n} events', '{n} compromissos'], readonly ['schedule.events.one', '1 event', '1 compromisso'], readonly ['schedule.weekLabel', 'Week schedule', 'Agenda da semana'], readonly ['schedule.dayLabel', 'Day schedule', 'Agenda do dia'], readonly ['schedule.monthLabel', 'Month calendar', 'Calendário do mês'], readonly ['schedule.agendaLabel', 'Agenda', 'Compromissos']];
/** Every built-in text key of the library. */
type GridStringKey = (typeof STRINGS)[number][0];
/** Every built-in text of the library, by key. */
type GridStrings = Record<GridStringKey, string>;
/** A dictionary passed to GridProvider: some or all keys. */
type GridStringsInput = Partial<Record<GridStringKey, string>>;
type FormatVars = Record<string, string | number | null | undefined>;
/** t(key), t(key, fallback) or t(key, vars). */
type Translate = (key: GridStringKey, arg?: string | FormatVars) => string;
declare const gridStrings: {
  en: GridStrings;
  ptBR: GridStrings;
};
declare function gridFmt(str: string, vars?: FormatVars): string;
declare const fontIconNames: readonly ['account_balance_wallet', 'account_tree', 'add', 'add_box', 'add_to_home_screen', 'adjust', 'airplay', 'arrow_back', 'arrow_downward', 'arrow_drop_down', 'arrow_forward', 'arrow_left', 'arrow_right', 'arrow_upward', 'attach_file', 'bar_chart', 'battery_alert', 'battery_full', 'block', 'bluetooth', 'bolt', 'bookmark', 'box', 'browse', 'business', 'cable', 'calendar_today', 'call', 'cameraswitch', 'campaign', 'cancel', 'chat_bubble', 'check_circle', 'chevron_right', 'code', 'content_copy', 'delete', 'description', 'desktop_windows', 'directions_car', 'dns', 'done', 'done_all', 'download', 'draft', 'drag_indicator', 'edit', 'email', 'enterprise', 'error', 'expand_less', 'expand_more', 'explore', 'favorite', 'fiber_manual_record', 'files', 'filter_list', 'fitness_center', 'folder_open', 'forward_10', 'function', 'graphic_eq', 'grid_view', 'group', 'headphones', 'headset_mic', 'help', 'image', 'input', 'inventory_2', 'ios_share', 'key', 'keyboard', 'keyboard_arrow_down', 'label', 'lan', 'laptop_mac', 'layers', 'list', 'local_shipping', 'lock', 'logout', 'mail', 'memory', 'menu_book', 'mic', 'mic_off', 'mobile_2', 'monitoring', 'more_horiz', 'more_vert', 'movie', 'music_note', 'notifications', 'notifications_active', 'notifications_off', 'output', 'overview', 'paid', 'palette', 'password', 'pause', 'person', 'person_add', 'photo_camera', 'piano', 'play_arrow', 'podcasts', 'power', 'power_settings_new', 'public', 'radio', 'receipt_long', 'refresh', 'remove', 'repeat', 'replay', 'replay_10', 'save', 'schedule', 'screen_share', 'select', 'send', 'sensors', 'share', 'skip_next', 'skip_previous', 'sms', 'speaker', 'speed', 'sports_esports', 'star', 'start', 'step', 'stop', 'support_agent', 'switch', 'tab', 'table', 'terminal', 'tooltip', 'tune', 'tv', 'upcoming', 'upload', 'usb', 'verified_user', 'videocam', 'visibility', 'visibility_off', 'volume_off', 'volume_up', 'web', 'web_asset'];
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
/** Short Grid names, any name of the icon font list (`iconNames`), or any other Material Symbols name such as 'download' or 'mic'. */
type IconName = keyof typeof ICONS | (typeof fontIconNames)[number] | (string & {});
/** The names that autocomplete: the short Grid names and the ones in the icon font list of `core/base.css`. */
export declare const iconNames: readonly IconName[];
interface IconProps {
  name: IconName;
  /** Font size in px. Default 16 */
  size?: number;
  className?: string;
}
/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
declare function Icon(p: IconProps): ReactElement;
type FormValues = Record<string, unknown>;
interface FormRuleOption<T> {
  value: T;
  /** Replaces the built-in message */
  message?: string;
}
type FormValidateResult = string | boolean | null | undefined | void;
interface FormRules {
  /** `true`, or the message to show. Empty text, `null`, `false` and empty lists fail */
  required?: boolean | string;
  minLength?: number | FormRuleOption<number>;
  maxLength?: number | FormRuleOption<number>;
  /** Numbers compare as numbers; strings (ISO dates) as text */
  min?: number | string | FormRuleOption<number | string>;
  max?: number | string | FormRuleOption<number | string>;
  /** A RegExp, or a pattern string (from JSON) */
  pattern?: RegExp | string | FormRuleOption<RegExp>;
  /** `true`, or the message to show */
  email?: boolean | string | {
    message?: string;
  };
  /** Return the error message, or nothing when valid. May return a promise; it runs 300ms after the last change (at once on blur and submit) and only the latest call counts. `values` is the whole form, nested */
  validate?: (value: unknown, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
}
/** What `onSubmit` returns or throws to show a server response on the form. Keys are field paths like `endereco.cidade` or `telefones[0].numero` */
interface FormServerErrors {
  fieldErrors?: Record<string, string>;
  formError?: string;
}
interface FormHelpers<I = FormValues> {
  setFieldError: (path: string, message?: string) => void;
  setFormError: (message?: string) => void;
  setValue: (path: string, value: unknown) => void;
  /** The raw values of the mounted fields, before any schema parsing */
  getValues: () => I;
  reset: () => void;
}
/** Standard Schema v1 (standardschema.dev), copied here so Grid needs no dependency. zod, valibot and arktype implement it. */
interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly '~standard': StandardSchemaV1Props<Input, Output>;
}
interface StandardSchemaV1Props<Input = unknown, Output = Input> {
  readonly version: 1;
  readonly vendor: string;
  readonly validate: (value: unknown) => StandardSchemaV1Result<Output> | Promise<StandardSchemaV1Result<Output>>;
  readonly types?: StandardSchemaV1Types<Input, Output> | undefined;
}
type StandardSchemaV1Result<Output> = StandardSchemaV1Success<Output> | StandardSchemaV1Failure;
interface StandardSchemaV1Success<Output> {
  readonly value: Output;
  readonly issues?: undefined;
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
declare global {
  interface Window {
    __GRID_DEV?: boolean;
  }
}
interface UseFieldOptions<T> {
  defaultValue?: T;
  id?: string;
  /** Name shown in the error summary */
  label?: string;
  rules?: FormRules;
  /** The error shows on change instead of on blur (controls without typing) */
  pick?: boolean;
}
interface FieldState<T> {
  id: string;
  /** Full path, with the enclosing Scope and List: `telefones[0].numero` */
  name: string;
  value: T;
  setValue: (value: T) => void;
  onBlur: () => void;
  /** The error to show now, if any */
  error: string | undefined;
  /** An async rule is running */
  checking: boolean;
  /** True while the form submits */
  disabled: boolean;
  invalid: boolean;
}
interface FormState extends FormHelpers {
  submitting: boolean;
  submitCount: number;
  formError: string;
  submit: () => Promise<void>;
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
  vapidPublicKey: string;
  serviceWorkerUrl?: string;
}
type PwaPlatform = 'ios' | 'android' | 'desktop';
type PwaInstallOutcome = 'accepted' | 'dismissed' | 'unavailable';
type PwaPermission = NotificationPermission | 'unsupported';
interface PwaPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys?: {
    p256dh: string;
    auth: string;
  };
}
interface PwaInstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
  }>;
}
declare global {
  interface WindowEventMap {
    beforeinstallprompt: PwaInstallEvent;
  }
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
  subscribePush(opts: PwaPushOptions): Promise<PwaPushSubscription>;
  unsubscribePush(): Promise<PwaPushSubscription | null>;
  showNotification(title: string, options?: NotificationOptions): Promise<boolean>;
};
interface AccordionItem {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}
type AccordionProps = {
  items: AccordionItem[];
  className?: string;
} & ({
  type?: 'single';
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
} | {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
});
declare function Accordion(p: AccordionProps): ReactElement;
interface ActionSheetAction {
  label: string;
  icon?: IconName;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onSelect?: () => void;
}
interface ActionSheetProps {
  title?: string;
  label?: string;
  description?: ReactNode;
  actions: ActionSheetAction[];
  cancelLabel?: string;
  onSelect?: (action: ActionSheetAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactElement;
  contained?: boolean;
  className?: string;
}
declare function ActionSheet(p: ActionSheetProps): ReactElement;
type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
interface TableColumn<Row> {
  key: string;
  label: ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  numeric?: boolean;
  sortable?: boolean;
  sortValue?: (row: Row) => string | number;
  render?: (row: Row) => ReactNode;
  minWidth?: number;
  maxWidth?: number;
  resizable?: boolean;
}
type RowId = string | number;
interface TableContext {
  selected: RowId[];
  clear: () => void;
}
interface TableProps<Row extends Record<string, unknown>> {
  columns: TableColumn<Row>[];
  rows: Row[];
  caption?: string;
  empty?: ReactNode;
  defaultSort?: {
    key: string;
    dir: 'asc' | 'desc';
  };
  selectable?: boolean;
  selected?: RowId[];
  defaultSelected?: RowId[];
  onSelectionChange?: (ids: RowId[]) => void;
  toolbar?: ReactNode | ((context: TableContext) => ReactNode);
  resizable?: boolean;
  onColumnResize?: (key: string, width: number) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  virtual?: boolean;
  className?: string;
}
interface TableToolbarProps {
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  filters?: {
    value: string;
    label: string;
    disabled?: boolean;
  }[];
  filterType?: 'single' | 'multiple';
  filterLabel?: string;
  filterValue?: string | string[] | null;
  defaultFilterValue?: string | string[] | null;
  onFilterChange?: (value: string | string[] | null) => void;
  selectedCount?: number;
  onClearSelection?: () => void;
  bulkActions?: ReactNode;
  children?: ReactNode;
  className?: string;
}
declare function Table<Row extends Record<string, unknown>>(p: TableProps<Row>): ReactElement;
declare function TableToolbar(p: TableToolbarProps): ReactElement;
/** Local date and time: a Date, 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:mm'. */
type ScheduleDate = Date | string;
interface ScheduleEvent {
  id: RowId;
  title: string;
  /** Local start. */
  start: ScheduleDate;
  /** Local end. Defaults to start. For an all-day event, the last day it covers. */
  end?: ScheduleDate;
  allDay?: boolean;
  /** neutral is confirmed, warning is pending, danger is cancelled (struck through). */
  tone?: Tone;
  /** Text for the status Badge in Agenda and for screen readers. Defaults to a text for the tone. */
  status?: string;
  /** Shown under the title in tall events and in Agenda. */
  location?: string;
  /** Column in DayView, row detail in Agenda. */
  resourceId?: RowId;
}
interface ScheduleResource {
  id: RowId;
  name: string;
  /** Second line under the name, such as a specialty or room. */
  sub?: string;
}
interface ScheduleChange {
  /** Local 'YYYY-MM-DDTHH:mm'. */
  start: string;
  end: string;
  resourceId?: RowId;
}
interface ScheduleGridProps {
  events?: ScheduleEvent[];
  /** Any day of the week or day shown. */
  date?: ScheduleDate;
  /** First visible hour. Default 8. */
  startHour?: number;
  /** Hour where the grid ends, up to 24. Default 18. */
  endHour?: number;
  /** Minutes per slot: 15, 30 or 60. Events snap to it. Default 30. */
  slot?: 15 | 30 | 60;
  /** Hours outside workStart and workEnd are shaded. */
  workStart?: number;
  workEnd?: number;
  /** Weekdays (0 = Sunday) that are working days. Others are shaded. */
  workDays?: number[];
  /** Current time for the line. Defaults to the clock, refreshed every minute. */
  now?: ScheduleDate;
  /** Click on an empty slot. resourceId is the DayView column. */
  onSlotClick?: (start: string, resourceId?: RowId) => void;
  /** Drag over empty slots. */
  onCreate?: (start: string, end: string, resourceId?: RowId) => void;
  /** An event was dragged or resized. Update `events` to keep it. */
  onChange?: (event: ScheduleEvent, change: ScheduleChange) => void;
  /** Click or Enter on an event. */
  onOpen?: (event: ScheduleEvent) => void;
  renderEvent?: (event: ScheduleEvent) => ReactNode;
  /** Turns dragging, resizing and slot clicks off. Events can still be opened. */
  readOnly?: boolean;
  /** Always show the all-day row. It also shows when an event needs it. */
  allDayRow?: boolean;
  /** Maximum height in px; the grid scrolls and the header stays. */
  height?: number;
  /** Accessible name of the grid. */
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  className?: string;
}
interface WeekViewProps extends ScheduleGridProps {
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
}
declare function WeekView(p: WeekViewProps): ReactElement;
interface AgendaProps {
  events?: ScheduleEvent[];
  /** Only list events from this day on. */
  date?: ScheduleDate;
  /** With date, only list this many days. */
  days?: number;
  /** Names for resourceId. */
  resources?: ScheduleResource[];
  /** Events shown first and added by each "Load more". Default 8. */
  pageSize?: number;
  onLoadMore?: () => void;
  onOpen?: (event: ScheduleEvent) => void;
  now?: ScheduleDate;
  label?: string;
  locale?: string;
  className?: string;
}
declare function Agenda(p: AgendaProps): ReactElement;
interface AlertProps {
  tone?: Tone;
  role?: 'alert' | 'status' | 'note' | null;
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}
declare function Alert(p: AlertProps): ReactElement;
interface AlertDialogProps {
  title: ReactNode;
  description: ReactNode;
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  actionLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onAction?: () => void | Promise<unknown>;
  width?: number | string;
  children?: ReactNode;
}
declare function AlertDialog(p: AlertDialogProps): ReactElement;
interface AppBarAction {
  icon: IconName;
  label: string;
  onClick?: () => void;
}
interface AppBarProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: AppBarAction[];
  large?: boolean;
  scrollRef?: RefObject<HTMLElement>;
  className?: string;
}
declare function AppBar(p: AppBarProps): ReactElement;
interface BreadcrumbProps {
  items: {
    label: ReactNode;
    href?: string;
    onClick?: () => void;
  }[];
  label?: string;
  className?: string;
}
declare function Breadcrumb(p: BreadcrumbProps): ReactElement;
interface SidebarItem {
  label: ReactNode;
  icon?: IconName;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  badge?: ReactNode;
  shortcut?: string;
}
interface SidebarProps {
  sections: {
    label?: string;
    items: SidebarItem[];
  }[];
  header?: ReactNode;
  footer?: ReactNode;
  label?: string;
  className?: string;
}
declare function Sidebar(p: SidebarProps): ReactElement;
interface AppShellProps {
  sections: SidebarProps['sections'];
  header?: ReactNode;
  footer?: ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  search?: ReactNode;
  actions?: ReactNode;
  label?: string;
  menuTitle?: string;
  height?: number | string;
  className?: string;
  children?: ReactNode;
}
declare function AppShell(p: AppShellProps): ReactElement;
interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}
declare function Avatar(p: AvatarProps): ReactElement;
interface BadgeProps {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children?: ReactNode;
}
declare function Badge(p: BadgeProps): ReactElement;
interface BannerProps {
  tone?: 'neutral' | 'info' | 'warning' | 'danger';
  title?: ReactNode;
  icon?: IconName;
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  sticky?: boolean;
  className?: string;
  children?: ReactNode;
}
declare function Banner(p: BannerProps): ReactElement | null;
interface ChartThreshold {
  value: number;
  label?: string;
  tone?: 'danger' | 'warning' | 'success';
}
interface BarSeries {
  name: string;
  data: number[];
}
interface BarChartProps {
  categories: string[];
  series?: BarSeries[];
  data?: number[];
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
declare function BarChart(p: BarChartProps): ReactElement;
interface BottomSheetProps {
  title?: string;
  label?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  snapPoints?: Array<string | number>;
  snap?: number;
  defaultSnap?: number;
  onSnapChange?: (index: number) => void;
  trigger?: ReactElement;
  footer?: ReactNode | ((close: () => void) => ReactNode);
  hideClose?: boolean;
  contained?: boolean;
  /** Adds padding to the body. */
  padded?: boolean;
  className?: string;
  children?: ReactNode | ((close: () => void) => ReactNode);
}
declare function BottomSheet(p: BottomSheetProps): ReactElement;
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: IconName;
}
declare function Button(p: ButtonProps): ReactElement;
interface CalendarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Defaults to the GridProvider locale. */
  locale?: string;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  min?: string;
  max?: string;
  className?: string;
}
declare function CalendarBox(p: CalendarProps): ReactElement;
interface CardProps {
  title?: ReactNode; /** Heading level of the title, 2 to 6. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  description?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}
declare function Card(p: CardProps): ReactElement;
interface CardGridProps {
  minWidth?: number;
  className?: string;
  children?: ReactNode;
}
declare function CardGrid(p: CardGridProps): ReactElement;
interface CarouselProps {
  label?: string;
  slideWidth?: string;
  className?: string;
  children?: ReactNode;
}
declare function Carousel(p: CarouselProps): ReactElement;
type MeterValue = number | [number, number];
interface MeterProps {
  value: MeterValue;
  unit?: 'db' | 'linear';
  min?: number;
  max?: number;
  orientation?: 'vertical' | 'horizontal';
  segments?: number;
  length?: number;
  thickness?: number;
  warnAt?: number;
  clipAt?: number;
  peak?: boolean;
  peakHold?: number;
  peakDecay?: number;
  peakStyle?: 'cell' | 'tick';
  clip?: boolean;
  onClipReset?: () => void;
  labels?: boolean;
  label?: string;
  className?: string;
}
declare function Meter(p: MeterProps): ReactElement;
interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}
declare function ChannelStrip(p: ChannelStripProps): ReactElement;
interface ChatComposerActionContext {
  send: () => void;
  value: string;
  empty: boolean;
  disabled: boolean;
}
interface ChatComposerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSend?: (text: string) => void;
  onAttach?: () => void;
  /** Ref to the textarea, to focus it or read the selection. */
  textareaRef?: Ref<HTMLTextAreaElement>;
  autoFocus?: boolean;
  /** `ChatComposer.Leading`, `.Trailing` and `.Action` slots. */
  children?: ReactNode;
  placeholder?: string;
  label?: string;
  maxRows?: number;
  disabled?: boolean;
  className?: string;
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
  Leading: (props: ChatComposerSlotProps) => ReactElement;
  Trailing: (props: ChatComposerSlotProps) => ReactElement;
  Action: (props: ChatComposerActionProps) => ReactElement;
}
declare const ChatComposerExport: ChatComposerComponent;
interface ChatAttachment {
  name: string;
  size?: string;
  href?: string;
}
type ChatStatus = 'sent' | 'delivered' | 'read';
interface ChatMessageData {
  id: RowId;
  author?: string;
  own?: boolean;
  time: string | number | Date;
  text: string;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
}
interface ChatMessageProps {
  author?: string;
  own?: boolean;
  time?: string | number | Date;
  status?: ChatStatus;
  attachments?: ChatAttachment[];
  grouped?: boolean;
  locale?: string;
  className?: string;
  /** Message content. `ChatMessage.Actions` renders below the bubble. */
  children?: ReactNode;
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
  id: RowId;
  author?: string;
  own?: boolean;
  time: string | number | Date;
}
interface ChatThreadContext {
  grouped: boolean;
  newDay: boolean;
  locale?: string;
  index: number;
}
interface ChatThreadProps<M extends ChatThreadItem = ChatMessageData> {
  messages: M[];
  /** Renders each message yourself. Required when messages are not `ChatMessageData`. */
  renderMessage?(message: M, context: ChatThreadContext): ReactNode;
  /** Text read to screen readers when a message from someone else arrives. Return null to stay silent. */
  announce?(message: M): string | null;
  locale?: string;
  label?: string;
  height?: number | string;
  className?: string;
}
declare function ChatThread(p: ChatThreadProps<ChatMessageData>): ReactElement;
declare function ChatThread<M extends ChatThreadItem>(p: ChatThreadProps<M> & {
  renderMessage: (message: M, context: ChatThreadContext) => ReactNode;
}): ReactElement;
interface CodeBlockProps {
  code: string;
  title?: string;
  language?: string;
  lineNumbers?: boolean;
  copy?: boolean;
  className?: string;
}
declare function CodeBlock(p: CodeBlockProps): ReactElement;
interface CommandItem {
  label: string;
  onSelect?: () => void;
  icon?: IconName;
  shortcut?: string;
  keywords?: string;
  disabled?: boolean;
}
interface CommandProps {
  groups: {
    label?: string;
    items: CommandItem[];
  }[];
  placeholder?: string;
  emptyText?: string;
  label?: string;
  onSelect?: (item: CommandItem) => void;
  defaultQuery?: string;
  autoFocus?: boolean;
  className?: string;
}
interface CommandDialogProps extends CommandProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  hotkey?: string;
}
declare function Command(p: CommandProps & {
  onClose?: () => void;
}): ReactElement;
declare function CommandDialog(p: CommandDialogProps): ReactElement | null;
type MenuItem = {
  label: string;
  onSelect?: () => void;
  icon?: IconName;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  type?: undefined;
} | {
  type: 'separator';
} | {
  type: 'label';
  label: string;
};
interface ContextMenuProps {
  items: MenuItem[];
  label?: string;
  defaultPosition?: {
    x: number;
    y: number;
  };
  className?: string;
  children?: ReactNode;
}
declare function ContextMenu(p: ContextMenuProps): ReactElement;
interface DataListProps {
  items: {
    label: ReactNode;
    value: ReactNode;
  }[];
  className?: string;
}
declare function DataList(p: DataListProps): ReactElement;
interface DayViewProps extends ScheduleGridProps {
  /** One column per resource. Events match by resourceId. Without it, one column. */
  resources?: ScheduleResource[];
}
declare function DayView(p: DayViewProps): ReactElement;
interface DialogProps {
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode | ((close: () => void) => ReactNode);
  trigger?: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  alert?: boolean;
  width?: number | string;
  children?: ReactNode;
}
type DialogSide = 'right' | 'left' | 'bottom';
declare function Dialog(p: DialogProps & {
  side?: DialogSide;
}): ReactElement;
interface DownloadButtonProps {
  /** URL to save. Use with `filename` */
  href?: string;
  filename?: string;
  /** Resolve with a Blob or a URL to save it, or with nothing if you saved it yourself. Reject to show the error and a retry */
  onDownload?: () => Promise<Blob | string | void>;
  /** Shown beside the label, e.g. "PDF, 1.2 MB" */
  sizeLabel?: string;
  /** 0 to 100 while working */
  progress?: number;
  errorText?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  disabled?: boolean;
  className?: string;
  /** Idle label, default "Download" */
  children?: ReactNode;
}
declare function DownloadButton(p: DownloadButtonProps): ReactElement;
interface DropdownMenuProps {
  items: MenuItem[];
  label?: string;
  icon?: IconName;
  'aria-label'?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}
declare function DropdownMenu(p: DropdownMenuProps): ReactElement;
interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: IconName;
  action?: ReactNode;
  className?: string;
}
declare function EmptyState(p: EmptyStateProps): ReactElement;
interface FaderProps {
  unit?: 'db' | 'percent';
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (value: number) => ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}
declare function Fader(p: FaderProps): ReactElement;
type FlowTone = 'ink' | 'quiet' | 'muted' | 'success' | 'warning' | 'danger';
type FlowEdgeStyle = 'solid' | 'dashed' | 'dotted' | 'dashdot';
interface FlowColumn {
  id: string;
  label: string;
  icon?: IconName;
  align?: 'start' | 'center';
}
interface FlowNode {
  id: string;
  column: string;
  title: string;
  subtitle?: string;
  icon?: IconName;
  tone?: FlowTone;
}
interface FlowEdge {
  from: string;
  to: string;
  style?: FlowEdgeStyle;
  tone?: FlowTone;
  animated?: boolean;
}
interface FlowLegendItem {
  style?: FlowEdgeStyle;
  tone?: FlowTone;
  label: string;
}
interface FlowGraphProps {
  columns: FlowColumn[];
  nodes: FlowNode[];
  edges: FlowEdge[];
  selected?: string | null;
  defaultSelected?: string | null;
  onSelect?: (id: string | null) => void;
  legend?: FlowLegendItem[];
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  label?: string;
  className?: string;
}
declare function FlowGraph(p: FlowGraphProps): ReactElement;
/** The texts around a control */
interface FieldTexts {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}
interface FieldProps extends FieldTexts {
  id?: string;
  style?: CSSProperties;
  className?: string;
  children?: ReactNode;
}
type InputSize = 'sm' | 'md' | 'lg';
/** Props every Input variation takes at the top level. `V` is the value type, `E` the native element. */
interface InputCommonProps<V, E extends HTMLElement> extends FieldTexts {
  id?: string;
  /** Binds the field to Form and to a plain HTML form */
  name?: string;
  /** Controls the field. Without it the field keeps its own state from `defaultValue`. */
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  onBlur?: FocusEventHandler<E>;
  onFocus?: FocusEventHandler<E>;
  onKeyDown?: KeyboardEventHandler<E>;
  placeholder?: string;
  required?: boolean;
  /** Inside a Form, with a `name`: returns the error message or nothing when valid, and may return a promise (it runs 300ms after the last change, at once on blur and submit). Ignored outside a Form. */
  validate?: (value: V, values: FormValues) => FormValidateResult | Promise<FormValidateResult>;
  disabled?: boolean;
  /** Value locked: no edit border, neutral background. Still focusable, selectable and submitted; ignores every change. */
  locked?: boolean;
  autoFocus?: boolean;
  autoComplete?: string;
  /** Same scale as Button. `md` follows the density. */
  size?: InputSize;
  /** Goes to the outer wrapper */
  className?: string;
  /** Goes to the outer wrapper */
  style?: CSSProperties;
  'aria-label'?: string;
  'data-testid'?: string;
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
type InputBaseProps<V, E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> = Omit<InputCommonProps<V, E>, keyof X> & X & {
  /** Rare native props: inputMode, enterKeyHint, pattern, form, tabIndex, other aria-* and data-*... */
  nativeProps?: Omit<N, keyof InputCommonProps<V, E> | keyof X | 'value' | 'defaultValue' | 'onChange' | 'prefix' | 'suffix' | 'readOnly' | 'checked' | 'defaultChecked' | 'children' | 'dangerouslySetInnerHTML'>;
};
/** Text variations also take the native change event */
type InputTextProps<E extends HTMLElement, X extends object = Record<never, never>, N extends object = HTMLAttributes<E>> = InputBaseProps<string, E, X & {
  onChange?: ChangeEventHandler<E>;
}, N>;
/** Native attributes of the text input variations (the element type is fixed by each variation) */
type InputTextNative = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;
type InputCheckboxProps = InputBaseProps<boolean | null, HTMLInputElement, {
  /** Text next to the box. Unlike other fields it is not drawn above. */
  label?: ReactNode;
  /** Gets a boolean: a click on `null` (indeterminate) gives `true` */
  onValueChange?: (value: boolean) => void;
}, InputTextNative> & {
  /** The native `value` that a form submits when checked. Default "on". */
  nativeProps?: {
    value?: string;
  };
};
declare const InputCheckbox: ForwardRefExoticComponent<InputCheckboxProps & RefAttributes<HTMLInputElement>>;
interface InputOption {
  value: string;
  label: string;
  disabled?: boolean;
}
/** The custom list: `ref` points to the trigger button */
type InputSelectListProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  options: InputOption[];
  native?: false;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}>;
/** The browser's own select, which opens the system picker on phones: `ref` points to the select */
type InputSelectNativeProps = InputBaseProps<string | null, HTMLSelectElement, InputAffixProps & {
  options: InputOption[];
  native: true;
}>;
type InputSelectProps = InputSelectListProps | InputSelectNativeProps;
declare const InputSelect: ForwardRefExoticComponent<(InputSelectListProps & RefAttributes<HTMLButtonElement>) | (InputSelectNativeProps & RefAttributes<HTMLSelectElement>)>;
interface InputChoiceOption extends InputOption {
  description?: ReactNode;
}
type InputChoiceShared = {
  options: InputChoiceOption[];
  /** Legend of the group */
  label?: ReactNode;
  /** Width of each cell in px. Default 180. */
  minWidth?: number;
};
type InputChoiceProps = InputBaseProps<string | null, HTMLInputElement, InputChoiceShared & {
  multiple?: false;
}, HTMLAttributes<HTMLFieldSetElement>> | InputBaseProps<string[], HTMLInputElement, InputChoiceShared & {
  multiple: true;
}, HTMLAttributes<HTMLFieldSetElement>>;
declare const InputChoice: ForwardRefExoticComponent<InputChoiceProps & RefAttributes<HTMLInputElement>>;
type InputColorProps = InputBaseProps<string, HTMLButtonElement, InputAffixProps & {
  /** Swatches in the popover, as #rrggbb. 8 fit one row. */
  presets?: string[];
  defaultOpen?: boolean;
}>;
declare const InputColor: ForwardRefExoticComponent<InputColorProps & RefAttributes<HTMLButtonElement>>;
type InputComboboxProps = InputBaseProps<string | null, HTMLInputElement, InputAffixProps & {
  options: InputOption[];
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
  /** Search text at first render */
  defaultQuery?: string;
}, InputTextNative>;
declare const InputCombobox: ForwardRefExoticComponent<InputComboboxProps & RefAttributes<HTMLInputElement>>;
type InputDateProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;
declare const InputDate: ForwardRefExoticComponent<InputDateProps & RefAttributes<HTMLButtonElement>>;
interface DateRange {
  /** ISO date, YYYY-MM-DD */
  start: string;
  /** ISO date, YYYY-MM-DD */
  end: string;
}
interface DateRangePreset {
  label: string;
  value: DateRange | (() => DateRange);
}
type InputDateRangeProps = InputBaseProps<DateRange | null, HTMLButtonElement, InputAffixProps & {
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  /** ISO date, YYYY-MM-DD */
  min?: string;
  /** ISO date, YYYY-MM-DD */
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  defaultOpen?: boolean;
}>;
declare const InputDateRange: ForwardRefExoticComponent<InputDateRangeProps & RefAttributes<HTMLButtonElement>>;
type InputEmailProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  multiple?: boolean;
}, InputTextNative>;
declare const InputEmail: ForwardRefExoticComponent<InputEmailProps & RefAttributes<HTMLInputElement>>;
interface FileProgress {
  /** 0 to 100. Leave out for an indeterminate bar */
  value?: number;
  status?: 'uploading' | 'done' | 'error';
  /** Replaces the default "Uploaded" or "Failed" text */
  message?: string;
}
interface InputFileOwnProps {
  /** Extensions, MIME types or `'*'` for any file: `['.svg', '.pdf']`, `['image/*']`. Filters the dialog and dropped files. */
  accept?: readonly string[] | '*';
  /** Bytes */
  maxSize?: number;
  maxFiles?: number;
  /** `dropzone` (default) or a compact button with the file name */
  variant?: 'dropzone' | 'button';
  /** Upload state per file, keyed by file name */
  progress?: Record<string, FileProgress>;
}
/** Native attributes of the browse button */
type InputFileNative = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** One file: the value is a `File` or `null` */
type InputFileSingleProps = InputBaseProps<File | null, HTMLButtonElement, InputFileOwnProps & {
  multiple?: false;
}, InputFileNative>;
/** Several files: the value is a `File[]` */
type InputFileMultipleProps = InputBaseProps<File[], HTMLButtonElement, InputFileOwnProps & {
  multiple: true;
}, InputFileNative>;
type InputFileProps = InputFileSingleProps | InputFileMultipleProps;
declare const InputFile: ForwardRefExoticComponent<InputFileProps & RefAttributes<HTMLButtonElement>>;
/** Augment this in your app to list your masks in the IDE: `interface Register { masks: typeof masks }` */
interface Register {}
type RegisteredMasks = Register extends {
  masks: infer M;
} ? M : Record<never, never>;
type InputMaskName = keyof RegisteredMasks | 'cpf' | 'cnpj' | 'phone' | 'cep';
type InputMaskProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  /** A registered name, a preset (`cpf`, `cnpj`, `phone`, `cep`) or a one-off mask: `0` digit, `A` letter, `*` letter or digit, any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: InputMaskName | (string & Record<never, never>) | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}, InputTextNative>;
declare const InputMask: ForwardRefExoticComponent<InputMaskProps & RefAttributes<HTMLInputElement>>;
type InputMultiSelectProps = InputBaseProps<string[], HTMLInputElement, {
  options: InputOption[];
  /** Let people add values that are not in `options` */
  creatable?: boolean;
  /** Most values that can be selected */
  max?: number;
  /** Shown when the search finds nothing. Default "No results" */
  emptyText?: string;
  /** Opens the list at first render, for previews and docs */
  defaultOpen?: boolean;
}, InputTextNative>;
declare const InputMultiSelect: ForwardRefExoticComponent<InputMultiSelectProps & RefAttributes<HTMLInputElement>>;
type InputNumberProps = InputBaseProps<number | null, HTMLInputElement, InputAffixProps & {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Fixed decimal places. Default: the decimals of `step` */
  precision?: number;
  /** Format and parse locale. Defaults to the GridProvider locale, then "en-US". */
  locale?: string;
  decrementLabel?: string;
  incrementLabel?: string;
}, InputTextNative>;
declare const InputNumber: ForwardRefExoticComponent<InputNumberProps & RefAttributes<HTMLInputElement>>;
type InputOTPProps = InputBaseProps<string, HTMLInputElement, {
  /** Number of cells. Default 6 */
  length?: number;
  /** Splits the cells with a dash: 3 gives 123-456 */
  groupSize?: number;
  /** Characters accepted. Default `numeric` */
  pattern?: 'numeric' | 'alphanumeric';
  onComplete?: (value: string) => void;
}, InputTextNative>;
declare const InputOTP: ForwardRefExoticComponent<InputOTPProps & RefAttributes<HTMLInputElement>>;
type InputPasswordProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  maxLength?: number;
  minLength?: number;
}, InputTextNative>;
declare const InputPassword: ForwardRefExoticComponent<InputPasswordProps & RefAttributes<HTMLInputElement>>;
/** A camera the browser can use. `id` works as a `camera` value. */
interface InputPhotoCamera {
  id: string;
  label: string;
}
interface InputPhotoOwnProps {
  /** `'back'` (default) or `'front'` pick by direction; any other string is a camera `id` from `onCamerasChange`. Desktops use the camera they have. */
  camera?: 'front' | 'back' | (string & Record<never, never>);
  /** Cameras the browser reports. Runs after the camera is allowed, since names are hidden before. Use it for your own picker. */
  onCamerasChange?: (cameras: InputPhotoCamera[]) => void;
}
/** Native attributes of the main button */
type InputPhotoNative = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;
/** The value is the `File` (JPEG) taken, or `null` */
type InputPhotoProps = InputBaseProps<File | null, HTMLButtonElement, InputPhotoOwnProps, InputPhotoNative>;
declare const InputPhoto: ForwardRefExoticComponent<InputPhotoProps & RefAttributes<HTMLButtonElement>>;
type InputRadioProps = InputBaseProps<string | null, HTMLInputElement, {
  options: InputOption[];
  /** Legend of the group */
  label?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
}, HTMLAttributes<HTMLFieldSetElement>>;
declare const InputRadio: ForwardRefExoticComponent<InputRadioProps & RefAttributes<HTMLInputElement>>;
type InputSearchProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  maxLength?: number;
  minLength?: number;
}, InputTextNative>;
declare const InputSearch: ForwardRefExoticComponent<InputSearchProps & RefAttributes<HTMLInputElement>>;
type InputSliderProps = InputBaseProps<number, HTMLInputElement, {
  min?: number;
  max?: number;
  /** Default 1 */
  step?: number;
  /** Shows the value above the track, on the right. Default true. */
  showValue?: boolean;
  /** Changes how the value is shown */
  format?: (value: number) => ReactNode;
}, InputTextNative>;
declare const InputSlider: ForwardRefExoticComponent<InputSliderProps & RefAttributes<HTMLInputElement>>;
type InputSwitchProps = InputBaseProps<boolean, HTMLButtonElement, {
  /** Text next to the switch. Unlike other fields it is not drawn above. */
  label?: ReactNode;
}> & {
  /** The native `value` that a form submits when on. Default "on". */
  nativeProps?: {
    value?: string;
  };
};
declare const InputSwitch: ForwardRefExoticComponent<InputSwitchProps & RefAttributes<HTMLButtonElement>>;
type InputTelProps = Omit<InputMaskProps, 'mask'> & {
  /** Defaults to the `phone` mask */
  mask?: InputMaskProps['mask'];
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
};
declare const InputTel: ForwardRefExoticComponent<InputTelProps & RefAttributes<HTMLInputElement>>;
type InputTextAreaProps = InputTextProps<HTMLTextAreaElement, {
  maxLength?: number;
  minLength?: number;
}, TextareaHTMLAttributes<HTMLTextAreaElement>>;
declare const InputTextArea: ForwardRefExoticComponent<InputTextAreaProps & RefAttributes<HTMLTextAreaElement>>;
type InputTimeProps = InputBaseProps<string | null, HTMLButtonElement, InputAffixProps & {
  /** 24-hour HH:mm */
  min?: string;
  /** 24-hour HH:mm */
  max?: string;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  defaultOpen?: boolean;
}>;
declare const InputTime: ForwardRefExoticComponent<InputTimeProps & RefAttributes<HTMLButtonElement>>;
type InputUrlProps = InputTextProps<HTMLInputElement, InputAffixProps, InputTextNative>;
declare const InputUrl: ForwardRefExoticComponent<InputUrlProps & RefAttributes<HTMLInputElement>>;
type InputProps = InputTextProps<HTMLInputElement, InputAffixProps & {
  maxLength?: number;
  minLength?: number;
}, InputTextNative>;
/** The variations attached to Input, so `Input.Email` and the like work next to `<Input />`. */
interface InputNamespace {
  Checkbox: typeof InputCheckbox;
  Choice: typeof InputChoice;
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
declare const Input: ForwardRefExoticComponent<InputProps & RefAttributes<HTMLInputElement>> & InputNamespace;
/** Value types of the leaf names of a schema in code or JSON */
interface FormTypeMap {
  string: string;
  number: number | null;
  boolean: boolean;
  /** YYYY-MM-DD */
  date: string | null;
  /** HH:mm */
  time: string | null;
  file: File | null;
  files: File[];
  strings: string[];
  dateRange: DateRange | null;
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
/** What counts as a leaf value: everything an Input variation holds */
type FormLeafValue = string | number | boolean | bigint | Date | File | Blob | DateRange | null | undefined | readonly (string | number | boolean | File | null)[];
type FormStrip<T> = Exclude<T, null | undefined>;
type FormKind<T> = [T] extends [FormLeafValue] ? 'leaf' : T extends readonly (infer I)[] ? ([FormStrip<I>] extends [FormLeafValue] ? 'leaf' : 'list') : T extends object ? 'group' : 'leaf';
type FormItem<T> = T extends readonly (infer I)[] ? FormStrip<I> : never;
/** Every leaf key anywhere in the values */
type FormNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormNames<FormStrip<V[K]>> : FormKind<FormStrip<V[K]>> extends 'list' ? FormNames<FormItem<FormStrip<V[K]>>> : K; }[keyof V & string] : never;
type FormGroupNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? K | FormGroupNames<FormStrip<V[K]>> : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupNames<FormItem<FormStrip<V[K]>>> : never; }[keyof V & string] : never;
type FormListNames<V> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListNames<FormStrip<V[K]>> : FormKind<FormStrip<V[K]>> extends 'list' ? K | FormListNames<FormItem<FormStrip<V[K]>>> : never; }[keyof V & string] : never;
/** The values of the group called `N` */
type FormGroupAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? (K extends N ? FormStrip<V[K]> : never) | FormGroupAt<FormStrip<V[K]>, N> : FormKind<FormStrip<V[K]>> extends 'list' ? FormGroupAt<FormItem<FormStrip<V[K]>>, N> : never; }[keyof V & string] : never;
/** The item values of the list called `N` */
type FormListAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormListAt<FormStrip<V[K]>, N> : FormKind<FormStrip<V[K]>> extends 'list' ? (K extends N ? FormItem<FormStrip<V[K]>> : never) | FormListAt<FormItem<FormStrip<V[K]>>, N> : never; }[keyof V & string] : never;
/** The value type of the leaf called `N` */
type FormValueAt<V, N extends string> = V extends unknown ? { [K in keyof V & string]-?: FormKind<FormStrip<V[K]>> extends 'group' ? FormValueAt<FormStrip<V[K]>, N> : FormKind<FormStrip<V[K]>> extends 'list' ? FormValueAt<FormItem<FormStrip<V[K]>>, N> : (K extends N ? V[K] : never); }[keyof V & string] : never;
type FormRaw<I, N extends string> = [FormValueAt<I, N>] extends [never] ? unknown : FormValueAt<I, N>;
type FormInitial<T> = [T] extends [FormLeafValue] ? T : T extends readonly (infer I)[] ? FormInitial<I>[] : T extends object ? { [K in keyof T]?: FormInitial<T[K]>; } : T;
type FormOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
type FormBind<C, N extends string> = C extends ForwardRefExoticComponent<infer P> ? ForwardRefExoticComponent<FormOmit<P, 'name'> & {
  name: N;
}> : C extends ((props: infer P) => infer R) ? (props: FormOmit<P, 'name'> & {
  name: N;
}) => R : never;
/** `Input` and every `Input.X` with `name` limited to `N` */
type FormInput<N extends string> = FormBind<typeof Input, N> & { [K in keyof InputNamespace]: FormBind<InputNamespace[K], N>; };
interface FormListItem {
  index: number;
  count: number;
  remove: () => void;
  move: (to: number) => void;
}
interface FormListAddState {
  count: number;
  /** `max` reached */
  full: boolean;
}
/** What the function form of Scope and List gives: only the names of that group */
interface FormScoped<V> {
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormValueAt<V, N>>) => FieldState<FormValueAt<V, N>>;
}
interface FormScopeOf<V> {
  <N extends FormGroupNames<V>>(props: {
    /** A group of the values: its fields get the name as a prefix (`endereco.cidade`) */
    name: N;
    children?: ReactNode | ((scope: FormScoped<FormGroupAt<V, N>>) => ReactNode);
  }): ReactElement;
}
interface FormListOf<V> {
  <N extends FormListNames<V>>(props: {
    /** A list of the values: every item repeats the children with the names prefixed by its index (`telefones[0].numero`) */
    name: N;
    children?: ReactNode | ((scope: FormScoped<FormListAt<V, N>>, item: FormListItem) => ReactNode);
    /** Adds a secondary button with this label below the items, or a function that draws your own control from `add(initialItem?)` */
    add?: ReactNode | ((add: (initial?: FormInitial<FormListAt<V, N>>) => void, state: FormListAddState) => ReactNode);
    /** Most items allowed: the built-in button disables and `add` does nothing past it */
    max?: number;
  }): ReactElement;
}
/** `V` is what `onSubmit` receives; `I` the raw values the fields hold while editing (the same unless a Standard Schema transforms them) */
interface FormProps<V = FormValues, I = V> extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  children?: ReactNode;
}
type FormSubmitProps = Omit<ButtonProps, 'type'>;
type FormResetProps = Omit<ButtonProps, 'type'>;
interface FormErrorProps {
  className?: string;
}
interface FormLooseScoped {
  Input: FormInput<string>;
  Scope: FormLooseScope;
  List: FormLooseList;
  useField: <T = unknown>(name: string, options?: UseFieldOptions<T>) => FieldState<T>;
}
interface FormLooseScope {
  (props: {
    name: string;
    children?: ReactNode | ((scope: FormLooseScoped) => ReactNode);
  }): ReactElement;
}
interface FormLooseList {
  (props: {
    name: string;
    children?: ReactNode | ((scope: FormLooseScoped, item: FormListItem) => ReactNode);
    add?: ReactNode | ((add: (initial?: FormValues) => void, state: FormListAddState) => ReactNode);
    max?: number;
  }): ReactElement;
}
interface FormParts {
  Submit: (props: FormSubmitProps) => ReactElement;
  Reset: (props: FormResetProps) => ReactElement;
  Error: (props: FormErrorProps) => ReactElement | null;
}
interface FormComponent<V = FormValues, I = V> extends FormParts {
  (props: FormProps<V, I>): ReactElement;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
}
interface FormLooseComponent extends FormParts {
  (props: FormProps): ReactElement;
  Scope: FormLooseScope;
  List: FormLooseList;
}
/** What `createForm` returns: the components typed from the values */
interface FormKit<V, I = V> extends FormParts {
  Form: FormComponent<V, I>;
  Input: FormInput<FormNames<V>>;
  Scope: FormScopeOf<V>;
  List: FormListOf<V>;
  useField: <N extends FormNames<V>>(name: N, options?: UseFieldOptions<FormRaw<I, N>>) => FieldState<FormRaw<I, N>>;
}
export declare function createForm<S extends StandardSchemaV1>(schema: S): FormKit<StandardSchemaV1Output<S>, StandardSchemaV1Input<S>>;
export declare function createForm<S extends FormSchema>(schema: S): FormKit<FormValuesOf<S>>;
export declare function createForm<S extends FormSchemaJson>(schema: S): FormKit<FormValuesOf<S>>;
declare const FormExport: FormLooseComponent;
interface MaskDefinition {
  /** `0` digit, `A` letter, `*` letter or digit, plus the keys of `tokens`; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: BrMask;
  /** Extra tokens by character, e.g. `{ H: /[0-9a-f]/i }`. Each regex tests one typed character. */
  tokens?: BrTokens;
  /** Returns `true`, or the message to show. Runs on blur and when the field is full. */
  validate?: (raw: string, t: Translate) => true | string;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
  placeholder?: string;
}
/** Returns the masks unchanged, typed so their names can be listed in `Register` */
export declare function defineMasks<T extends Record<string, MaskDefinition>>(defs: T): T;
interface GridProviderProps {
  /** Overrides for built-in texts. Missing keys fall back to English. Use Grid.strings.ptBR for Brazilian Portuguese. */
  strings?: Partial<GridStrings>;
  /** BCP 47 tag used by date, number and chart components that have no locale prop of their own, e.g. 'pt-BR'. */
  locale?: string;
  /** Masks registered for every `Input.Mask` below, by name. Build them with `defineMasks`. A nested provider adds to its parent's. */
  masks?: Record<string, MaskDefinition>;
  children?: ReactNode;
}
declare function GridProvider(p: GridProviderProps): ReactElement;
interface GroupProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: ReactNode;
}
declare function Group(p: GroupProps): ReactElement;
interface HoldButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean, how: 'press' | 'latch' | 'hold' | 'cancel') => void;
  holdThreshold?: number;
  releaseDelay?: number;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}
declare function HoldButton(p: HoldButtonProps): ReactElement;
interface HoverCardProps {
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}
declare function HoverCard(p: HoverCardProps): ReactElement;
interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> {
  icon: IconName;
  'aria-label': string;
}
declare function IconButton(p: IconButtonProps): ReactElement;
interface InstallPromptProps {
  name?: string;
  variant?: 'card' | 'sheet';
  dismissDays?: number;
  storageKey?: string;
  platform?: PwaPlatform;
  demo?: boolean;
  onInstall?: (outcome: PwaInstallOutcome) => void;
  onDismiss?: () => void;
  className?: string;
}
declare function InstallPrompt(p: InstallPromptProps): ReactElement | null;
interface KanbanColumn<Item extends {
  id: RowId;
}> {
  id: RowId;
  title: string;
  limit?: number;
  items: Item[];
}
interface KanbanMove {
  itemId: RowId;
  from: {
    column: RowId;
    index: number;
  };
  to: {
    column: RowId;
    index: number;
  };
}
interface KanbanProps<Item extends {
  id: RowId;
}> {
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  onChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
  renderCard?: (item: Item) => ReactNode;
  cardLabel?: (item: Item) => string;
  footer?: (column: KanbanColumn<Item>) => ReactNode;
  handle?: boolean;
  disabled?: boolean;
  className?: string;
}
declare function Kanban<Item extends {
  id: RowId;
}>(p: KanbanProps<Item>): ReactElement;
interface KnobProps {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  bipolar?: boolean;
  layout?: 'stack' | 'inline';
  label?: string;
  'aria-label'?: string;
  format?: (value: number) => ReactNode;
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  id?: string;
  className?: string;
}
declare function Knob(p: KnobProps): ReactElement;
interface LinePoint {
  x: number | string;
  y: number;
}
interface LineSeries {
  name: string;
  data: LinePoint[];
}
interface LineChartProps {
  series: LineSeries[];
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  xFormat?: (x: number, full?: boolean) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  yMin?: number;
  yMax?: number;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
declare function LineChart(p: LineChartProps): ReactElement;
interface ListItem {
  title: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
  href?: string;
  id?: RowId;
}
interface ListProps {
  items: ListItem[];
  label?: string;
  className?: string;
}
declare function List(p: ListProps): ReactElement;
interface MenubarMenu {
  label: string;
  items: MenuItem[];
}
interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}
declare function Menubar(p: MenubarProps): ReactElement;
interface MonthViewProps {
  events?: ScheduleEvent[];
  /** Any day of the month shown. */
  date?: ScheduleDate;
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Events per day before "+N more". Default 3. */
  maxEvents?: number;
  now?: ScheduleDate;
  /** Click on a day, with its ISO date. */
  onDayClick?: (date: string) => void;
  onOpen?: (event: ScheduleEvent) => void;
  label?: string;
  locale?: string;
  className?: string;
}
declare function MonthView(p: MonthViewProps): ReactElement;
interface NavigationLink {
  label: string;
  description?: string;
  href?: string;
  icon?: IconName;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}
interface NavigationItem {
  label: string;
  /** Items with links open a panel; items without are plain links. */
  links?: NavigationLink[];
  href?: string;
  active?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  /** Panel columns, 1 or 2 (default 2 for more than 3 links). */
  columns?: 1 | 2;
  align?: 'start' | 'end';
}
interface NavigationMenuProps {
  items: NavigationItem[];
  label?: string;
  /** Index of the item whose panel starts open. */
  defaultOpen?: number;
  className?: string;
}
declare function NavigationMenu(p: NavigationMenuProps): ReactElement;
interface NotificationBellProps extends Omit<ButtonProps, 'icon' | 'loading' | 'children'> {
  count?: number;
  label?: string;
}
declare function NotificationBell(p: NotificationBellProps): ReactElement;
type NotificationId = string | number;
interface NotificationItem {
  id: NotificationId;
  title: ReactNode;
  body?: ReactNode;
  time?: Date | string | number;
  icon?: IconName;
  tone?: Exclude<Tone, 'neutral'>;
  read?: boolean;
}
interface NotificationCenterProps {
  items: NotificationItem[];
  onRead?: (id: NotificationId) => void;
  onUnread?: (id: NotificationId) => void;
  onReadAll?: () => void;
  onOpen?: (item: NotificationItem) => void;
  onLoadMore?: () => void;
  infinite?: boolean;
  loading?: boolean;
  filter?: 'all' | 'unread';
  defaultFilter?: 'all' | 'unread';
  onFilterChange?: (filter: 'all' | 'unread') => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnOpen?: boolean;
  unreadCount?: number;
  label?: string;
  locale?: string;
  now?: Date | number;
  align?: 'start' | 'end';
  width?: number | string;
  className?: string;
}
declare function NotificationCenter(p: NotificationCenterProps): ReactElement;
interface NotificationPromptProps {
  title?: string;
  description?: string;
  vapidPublicKey?: string;
  serviceWorkerUrl?: string;
  state?: 'default' | 'granted' | 'denied' | 'unsupported' | 'needs-install';
  platform?: PwaPlatform;
  dismissDays?: number;
  storageKey?: string;
  onPermission?: (permission: PwaPermission) => void;
  onSubscribe?: (subscription: PwaPushSubscription) => void;
  onError?: (error: unknown) => void;
  className?: string;
}
declare function NotificationPrompt(p: NotificationPromptProps): ReactElement | null;
interface PadProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'children'> {
  label: ReactNode;
  shortcut?: string;
  meta?: ReactNode;
  icon?: IconName;
  active?: boolean;
  progress?: number;
  selected?: boolean;
  disabled?: boolean;
  onTrigger?: () => void;
  onSelect?: () => void;
}
interface PadGridProps {
  label: string;
  minWidth?: number;
  className?: string;
  children?: ReactNode;
}
declare function Pad(p: PadProps): ReactElement;
declare function PadGrid(p: PadGridProps): ReactElement;
interface TabItem {
  value: string;
  label: ReactNode;
  content?: ReactNode;
  count?: number;
  disabled?: boolean;
}
interface TabsProps {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
}
declare function Tabs(p: TabsProps): ReactElement;
interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: BreadcrumbProps['items'];
  tabs?: TabsProps;
  className?: string;
}
declare function PageHeader(p: PageHeaderProps): ReactElement;
interface PaginationProps {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  className?: string;
}
declare function Pagination(p: PaginationProps): ReactElement;
interface PixPaymentProps {
  /** A ready "copia e cola" string. When omitted, it is built from the fields below. */
  payload?: string;
  pixKey?: string;
  name?: string;
  city?: string;
  amount?: number | string;
  txid?: string;
  description?: string;
  /** Date, timestamp in ms or ISO string. Shows a countdown and expires the code at zero. */
  expiresAt?: Date | number | string;
  /** Fixes the clock for the countdown (no timer runs). Useful for tests and still previews. */
  now?: Date | number | string;
  /** Controlled status. Without it the code is waiting until the countdown ends. */
  status?: 'waiting' | 'paid' | 'expired';
  onCopy?: (payload: string) => void;
  /** Called once when the countdown reaches zero. */
  onExpire?: () => void;
  /** Called by the "Generate new code" button of the expired state. */
  onRegenerate?: () => void;
  /** QR size in px. Defaults to 192. */
  size?: number;
  className?: string;
}
declare function PixPayment(p: PixPaymentProps): ReactElement;
interface PixPayloadArgs {
  /** The Pix key: CPF, CNPJ, phone (+55...), email or random key. */
  key: string;
  /** Receiver name, up to 25 characters after removing accents. */
  name: string;
  /** Receiver city, up to 15 characters after removing accents. */
  city: string;
  /** Omit for a code where the payer types the amount. */
  amount?: number | string;
  /** 1 to 25 letters or digits. Defaults to '***'. */
  txid?: string;
  description?: string;
}
export declare function pixCrc16(text: string): string;
export declare function pixPayload(args: PixPayloadArgs): string;
interface PopoverProps {
  trigger: ReactElement;
  label?: string;
  align?: 'start' | 'end';
  width?: number | string;
  openOn?: 'click' | 'hover';
  defaultOpen?: boolean;
  children?: ReactNode;
}
declare function Popover(p: PopoverProps): ReactElement;
interface ProgressProps {
  value?: number;
  label?: string;
  tone?: Exclude<Tone, 'neutral'>;
  className?: string;
}
declare function Progress(p: ProgressProps): ReactElement;
interface QrCodeProps {
  value: string;
  /** Width and height in px, quiet zone included. Defaults to 192. */
  size?: number;
  /** Accessible name. Defaults to the built-in text. */
  label?: string;
  className?: string;
}
declare function QrCode(p: QrCodeProps): ReactElement;
interface ResizablePanelProps {
  /** Starting size in percent. Panels without one share what is left. */
  defaultSize?: number;
  /** Smallest size in percent (default 10). */
  minSize?: number;
  /** Largest size in percent (default 100). */
  maxSize?: number;
  /** Names the handle after this panel for screen readers. */
  label?: string;
  className?: string;
  children?: ReactNode;
}
interface ResizableProps {
  direction?: 'horizontal' | 'vertical';
  sizes?: number[];
  defaultSizes?: number[];
  onLayout?: (sizes: number[]) => void;
  /** Percent moved by one arrow key press (default 5). */
  step?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
declare function ResizablePanel(p: ResizablePanelProps): ReactElement;
declare function Resizable(p: ResizableProps): ReactElement;
type ScheduleViewName = 'day' | 'week' | 'month' | 'agenda';
interface ScheduleToolbarProps {
  view?: ScheduleViewName;
  /** Any day inside the range shown; for agenda, its first day. */
  date?: ScheduleDate;
  /** Called with an ISO date (YYYY-MM-DD). */
  onDateChange?: (date: string) => void;
  onViewChange?: (view: ScheduleViewName) => void;
  /** Views in the switch. Default all four. */
  views?: ScheduleViewName[];
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Days an agenda page covers, used for the title and prev/next. Default 14. */
  agendaDays?: number;
  /** What Today goes to. Defaults to the clock. */
  now?: ScheduleDate;
  locale?: string;
  className?: string;
}
declare function ScheduleToolbar(p: ScheduleToolbarProps): ReactElement;
interface SegmentedItem {
  value: string;
  label: string;
  disabled?: boolean;
}
interface SegmentedControlProps {
  items: SegmentedItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  className?: string;
}
declare function SegmentedControl(p: SegmentedControlProps): ReactElement;
interface SendMatrixRow {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  level?: MeterValue;
  muted?: boolean;
}
interface SendMatrixColumn {
  id: string;
  label: string;
  icon?: IconName;
  description?: string;
  hidden?: boolean;
}
interface SendMatrixCell {
  level: number;
  on: boolean;
}
type SendMatrixValue = Record<string, Record<string, SendMatrixCell>>;
interface SendMatrixProps {
  rows: SendMatrixRow[];
  columns: SendMatrixColumn[];
  value?: SendMatrixValue;
  defaultValue?: SendMatrixValue;
  onChange?: (next: SendMatrixValue) => void;
  control?: 'fader' | 'knob';
  unit?: 'db' | 'percent';
  master?: Record<string, number>;
  onMasterChange?: (next: Record<string, number>) => void;
  masterLabel?: string;
  onHiddenChange?: (columnId: string, hidden: boolean) => void;
  rowActions?: (row: SendMatrixRow) => ReactNode;
  label: string;
  className?: string;
}
declare function SendMatrix(p: SendMatrixProps): ReactElement;
interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}
declare function Separator(p: SeparatorProps): ReactElement;
interface SheetProps extends DialogProps {
  side?: DialogSide;
}
declare function Sheet(p: SheetProps): ReactElement;
interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}
declare function Skeleton(p: SkeletonProps): ReactElement;
interface SortableProps<Item extends {
  id: RowId;
}> {
  items?: Item[];
  defaultItems?: Item[];
  onChange?: (items: Item[]) => void;
  renderItem?: (item: Item) => ReactNode;
  itemLabel?: (item: Item) => string;
  layout?: 'vertical' | 'horizontal' | 'grid';
  minWidth?: number;
  handle?: boolean;
  locked?: (item: Item) => boolean;
  disabled?: boolean;
  label?: string;
  className?: string;
}
declare function Sortable<Item extends {
  id: RowId;
}>(p: SortableProps<Item>): ReactElement;
type ChartTone = 'danger' | 'warning' | 'success';
interface SparklineProps {
  data: number[];
  height?: number;
  showLast?: boolean;
  format?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  label?: string;
  className?: string;
}
declare function Sparkline(p: SparklineProps): ReactElement;
interface SpectrumProps {
  bins?: number[];
  analyser?: AnalyserNode;
  sampleRate?: number;
  mode?: 'bars' | 'line';
  min?: number;
  max?: number;
  fMin?: number;
  fMax?: number;
  bands?: number;
  height?: number;
  label?: string;
  className?: string;
}
declare function Spectrum(p: SpectrumProps): ReactElement;
interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string | null;
  className?: string;
}
declare function Spinner(p: SpinnerProps): ReactElement;
interface StatProps {
  label: ReactNode;
  value: ReactNode;
  delta?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  good?: 'up' | 'down';
  tone?: Tone;
  caption?: ReactNode;
  sparkline?: ReactNode;
  className?: string;
}
declare function Stat(p: StatProps): ReactElement;
interface StepperStep {
  label: ReactNode;
  description?: ReactNode;
  /** Marks the step as failed. */
  error?: boolean;
}
interface StepperProps {
  steps: StepperStep[];
  /** Index of the current step. Earlier steps are complete. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Called with the index of a completed step; only completed steps are clickable. */
  onStepClick?: (index: number) => void;
  label?: string;
  className?: string;
}
declare function Stepper(p: StepperProps): ReactElement;
interface TabBarItem {
  value: string;
  label: string;
  icon: IconName;
  badge?: number;
  /** Accessible text of the badge, such as "3 unread messages". Read after the label. Without it, the count is read as is. */
  badgeLabel?: string;
  href?: string;
  disabled?: boolean;
  onClick?: (e: MouseEvent) => void;
}
interface TabBarProps {
  items: TabBarItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  label?: string;
  fixed?: boolean;
  className?: string;
}
declare function TabBar(p: TabBarProps): ReactElement;
interface TileItem {
  value: string;
  label: string;
  description?: ReactNode;
  icon?: IconName;
  image?: string;
  preview?: ReactNode;
  disabled?: boolean;
}
interface TilePickerBase {
  items: TileItem[];
  label: string;
  columns?: number;
  minWidth?: number;
  aspect?: string;
  size?: 'sm' | 'md';
  className?: string;
}
interface TilePickerRadioProps extends TilePickerBase {
  type?: 'radio';
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
interface TilePickerCheckboxProps extends TilePickerBase {
  type: 'checkbox';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}
type TilePickerProps = TilePickerRadioProps | TilePickerCheckboxProps;
declare function TilePicker(p: TilePickerProps): ReactElement;
interface TimelineItem {
  id?: RowId;
  title: ReactNode;
  description?: ReactNode;
  time?: string;
  dateTime?: string;
  icon?: IconName;
  status?: 'success' | 'warning' | 'danger' | 'current';
}
interface TimelineProps {
  items: TimelineItem[];
  label?: string;
  compact?: boolean;
  limit?: number;
  className?: string;
}
declare function Timeline(p: TimelineProps): ReactElement;
/** `title` and `description` are React nodes in the components: core does not depend on React, so the node type is a parameter. */
interface ToastOptions$1<N = unknown> {
  title: N;
  description?: N;
  tone?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  duration?: number;
  /** Called once when the toast closes: by the user, the timeout, `dismissToast` or when a newer toast pushes it out */
  onDismiss?: () => void;
}
interface ToastOptions extends Omit<ToastOptions$1<ReactNode>, 'tone'> {
  tone?: Tone;
}
/** Shows a toast and returns its id. `toast.dismiss(id)` closes it; it does nothing when it is already closed. */
declare const toast: {
  (options: string | ToastOptions): number;
  dismiss(id: number): void;
};
declare function Toaster(): ReactElement;
interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onChange?: (pressed: boolean) => void;
  icon?: IconName;
  size?: ButtonProps['size'];
}
declare function Toggle(p: ToggleProps): ReactElement;
interface ToggleItem {
  value: string;
  label?: ReactNode;
  icon?: IconName;
  'aria-label'?: string;
  disabled?: boolean;
}
type ToggleGroupProps = {
  items: ToggleItem[];
  label?: string;
  size?: ButtonProps['size'];
  className?: string;
} & ({
  type?: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
} | {
  type: 'single';
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
});
declare function ToggleGroup(p: ToggleGroupProps): ReactElement;
interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: ReactNode;
}
declare function Toolbar(p: ToolbarProps): ReactElement;
interface TooltipProps {
  content: ReactNode;
  side?: 'top' | 'bottom';
  delay?: number;
  defaultOpen?: boolean;
  children: ReactElement;
}
declare function Tooltip(p: TooltipProps): ReactElement;
interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
}
declare function Transport(p: TransportProps): ReactElement;
interface TreeNode {
  id: RowId;
  label: string;
  icon?: IconName;
  disabled?: boolean;
  /** A node with a children array is a folder, even when it is empty. */
  children?: TreeNode[];
}
interface TreeProps {
  items: TreeNode[];
  label?: string;
  expanded?: RowId[];
  defaultExpanded?: RowId[];
  onExpandedChange?: (expanded: RowId[]) => void;
  selected?: RowId | null;
  defaultSelected?: RowId | null;
  onSelect?: (id: RowId, node: TreeNode) => void;
  folderIcon?: IconName;
  openIcon?: IconName;
  fileIcon?: IconName;
  renderLabel?: (node: TreeNode) => ReactNode;
  className?: string;
}
declare function Tree(p: TreeProps): ReactElement;
interface WaveformSelection {
  start: number;
  end: number;
}
interface WaveformProps {
  peaks: number[];
  format?: 'abs' | 'pairs';
  duration: number;
  value?: number;
  defaultValue?: number;
  onChange?: (seconds: number) => void;
  selectable?: boolean;
  selection?: WaveformSelection | null;
  defaultSelection?: WaveformSelection | null;
  onSelectionChange?: (selection: WaveformSelection | null) => void;
  step?: number;
  height?: number;
  showTime?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
declare function Waveform(p: WaveformProps): ReactElement;
interface XYValue {
  x: number;
  y: number;
}
interface XYPadProps {
  value?: XYValue;
  defaultValue?: XYValue;
  onChange?: (value: XYValue) => void;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  step?: number;
  bigStep?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  size?: number;
  showValue?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
declare function XYPad(p: XYPadProps): ReactElement;
export { Accordion, type AccordionItem, type AccordionProps, ActionSheet, type ActionSheetAction, type ActionSheetProps, Agenda, type AgendaProps, Alert, AlertDialog, type AlertDialogProps, type AlertProps, AppBar, type AppBarAction, type AppBarProps, AppShell, type AppShellProps, Avatar, type AvatarProps, Badge, type BadgeProps, Banner, type BannerProps, BarChart, type BarChartProps, type BarSeries, BottomSheet, type BottomSheetProps, Breadcrumb, type BreadcrumbProps, Button, type ButtonProps, CalendarBox as Calendar, type CalendarProps, Card, CardGrid, type CardGridProps, type CardProps, Carousel, type CarouselProps, ChannelStrip, type ChannelStripProps, type ChartThreshold, type ChartTone, type ChatAttachment, ChatComposerExport as ChatComposer, type ChatComposerActionContext, type ChatComposerActionProps, type ChatComposerComponent, type ChatComposerProps, type ChatComposerSlotProps, ChatMessageExport as ChatMessage, type ChatMessageActionsProps, type ChatMessageComponent, type ChatMessageData, type ChatMessageProps, type ChatStatus, ChatThread, type ChatThreadContext, type ChatThreadItem, type ChatThreadProps, CodeBlock, type CodeBlockProps, Command, CommandDialog, type CommandDialogProps, type CommandItem, type CommandProps, ContextMenu, type ContextMenuProps, DataList, type DataListProps, type DateRange, type DateRangePreset, DayView, type DayViewProps, Dialog, type DialogProps, type DialogSide, DownloadButton, type DownloadButtonProps, DropdownMenu, type DropdownMenuProps, EmptyState, type EmptyStateProps, Fader, type FaderProps, type FieldProps, type FieldState, type FileProgress, type FlowColumn, type FlowEdge, type FlowEdgeStyle, FlowGraph, type FlowGraphProps, type FlowLegendItem, type FlowNode, type FlowTone, FormExport as Form, type FormComponent, type FormErrorProps, type FormGroupAt, type FormGroupNames, type FormHelpers, type FormInitial, type FormInput, type FormKit, type FormLeafJson, type FormLeafSchema, type FormLeafValue, type FormListAddState, type FormListAt, type FormListItem, type FormListNames, type FormListOf, type FormLooseComponent, type FormLooseList, type FormLooseScope, type FormLooseScoped, type FormNames, type FormParts, type FormProps, type FormResetProps, type FormRuleOption, type FormRules, type FormSchema, type FormSchemaJson, type FormScopeOf, type FormScoped, type FormServerErrors, type FormState, type FormSubmitProps, type FormTypeMap, type FormTypeName, type FormTyped, type FormValidateResult, type FormValueAt, type FormValues, type FormValuesOf, type FormatVars, GridProvider, type GridProviderProps, type GridStringKey, type GridStrings, type GridStringsInput, Group, type GroupProps, HoldButton, type HoldButtonProps, HoverCard, type HoverCardProps, Icon, IconButton, type IconButtonProps, type IconName, type IconProps, Input, type InputAffixProps, type InputBaseProps, InputCheckbox, type InputCheckboxProps, InputChoice, type InputChoiceOption, type InputChoiceProps, InputColor, type InputColorProps, InputCombobox, type InputComboboxProps, type InputCommonProps, InputDate, type InputDateProps, InputDateRange, type InputDateRangeProps, InputEmail, type InputEmailProps, InputFile, type InputFileMultipleProps, type InputFileNative, type InputFileOwnProps, type InputFileProps, type InputFileSingleProps, InputMask, type InputMaskName, type InputMaskProps, InputMultiSelect, type InputMultiSelectProps, type InputNamespace, InputNumber, type InputNumberProps, InputOTP, type InputOTPProps, type InputOption, InputPassword, type InputPasswordProps, InputPhoto, type InputPhotoCamera, type InputPhotoNative, type InputPhotoOwnProps, type InputPhotoProps, type InputProps, InputRadio, type InputRadioProps, InputSearch, type InputSearchProps, InputSelect, type InputSelectListProps, type InputSelectNativeProps, type InputSelectProps, type InputSize, InputSlider, type InputSliderProps, InputSwitch, type InputSwitchProps, InputTel, type InputTelProps, InputTextArea, type InputTextAreaProps, type InputTextNative, type InputTextProps, InputTime, type InputTimeProps, InputUrl, type InputUrlProps, InstallPrompt, type InstallPromptProps, Kanban, type KanbanColumn, type KanbanMove, type KanbanProps, Knob, type KnobProps, LineChart, type LineChartProps, type LinePoint, type LineSeries, List, type ListItem, type ListProps, type MaskDefinition, type MenuItem, Menubar, type MenubarMenu, type MenubarProps, Meter, type MeterProps, type MeterValue, MonthView, type MonthViewProps, type NavigationItem, type NavigationLink, NavigationMenu, type NavigationMenuProps, NotificationBell, type NotificationBellProps, NotificationCenter, type NotificationCenterProps, type NotificationItem, NotificationPrompt, type NotificationPromptProps, Pad, PadGrid, type PadGridProps, type PadProps, PageHeader, type PageHeaderProps, Pagination, type PaginationProps, type PixPayloadArgs, PixPayment, type PixPaymentProps, Popover, type PopoverProps, Progress, type ProgressProps, type PwaInstallOutcome, type PwaPermission, type PwaPlatform, type PwaPushOptions, type PwaPushSubscription, QrCode, type QrCodeProps, type Register, type RegisteredMasks, Resizable, ResizablePanel, type ResizablePanelProps, type ResizableProps, type RowId, type ScheduleChange, type ScheduleDate, type ScheduleEvent, type ScheduleGridProps, type ScheduleResource, ScheduleToolbar, type ScheduleToolbarProps, type ScheduleViewName, SegmentedControl, type SegmentedControlProps, SendMatrix, type SendMatrixCell, type SendMatrixColumn, type SendMatrixProps, type SendMatrixRow, type SendMatrixValue, Separator, type SeparatorProps, Sheet, type SheetProps, Sidebar, type SidebarItem, type SidebarProps, Skeleton, type SkeletonProps, Sortable, type SortableProps, Sparkline, type SparklineProps, Spectrum, type SpectrumProps, Spinner, type SpinnerProps, type StandardSchemaV1, type StandardSchemaV1Failure, type StandardSchemaV1Input, type StandardSchemaV1Issue, type StandardSchemaV1Output, type StandardSchemaV1PathSegment, type StandardSchemaV1Props, type StandardSchemaV1Result, type StandardSchemaV1Success, type StandardSchemaV1Types, Stat, type StatProps, Stepper, type StepperProps, type StepperStep, TabBar, type TabBarItem, type TabBarProps, type TabItem, Table, type TableColumn, type TableContext, type TableProps, TableToolbar, type TableToolbarProps, Tabs, type TabsProps, type TileItem, TilePicker, type TilePickerCheckboxProps, type TilePickerProps, type TilePickerRadioProps, Timeline, type TimelineItem, type TimelineProps, type ToastOptions, Toaster, Toggle, ToggleGroup, type ToggleGroupProps, type ToggleItem, type ToggleProps, type Tone, Toolbar, type ToolbarProps, Tooltip, type TooltipProps, type Translate, Transport, type TransportProps, Tree, type TreeNode, type TreeProps, type UseFieldOptions, Waveform, type WaveformProps, type WaveformSelection, WeekView, type WeekViewProps, XYPad, type XYPadProps, type XYValue, gridFmt as fmt, gridStrings as strings, toast, useField, useForm };

declare global {
  interface Window {
    Grid: typeof import('./index');
  }
}
