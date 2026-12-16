/* @ds-bundle: {"format":4,"namespace":"Grid","components":[{"name":"Accordion"},{"name":"ActionSheet"},{"name":"Agenda"},{"name":"Alert"},{"name":"AlertDialog"},{"name":"AppBar"},{"name":"AppShell"},{"name":"Avatar"},{"name":"Badge"},{"name":"Banner"},{"name":"BarChart"},{"name":"BottomSheet"},{"name":"Breadcrumb"},{"name":"Button"},{"name":"Calendar"},{"name":"Card"},{"name":"CardGrid"},{"name":"Carousel"},{"name":"ChannelStrip"},{"name":"ChatComposer"},{"name":"ChatMessage"},{"name":"ChatThread"},{"name":"CodeBlock"},{"name":"Command"},{"name":"CommandDialog"},{"name":"ContextMenu"},{"name":"DataList"},{"name":"DayView"},{"name":"Dialog"},{"name":"DownloadButton"},{"name":"DropdownMenu"},{"name":"EmptyState"},{"name":"Fader"},{"name":"FlowGraph"},{"name":"Form"},{"name":"Group"},{"name":"HoldButton"},{"name":"HoverCard"},{"name":"IconButton"},{"name":"Input"},{"name":"InputCheckbox"},{"name":"InputChoice"},{"name":"InputColor"},{"name":"InputCombobox"},{"name":"InputDate"},{"name":"InputDateRange"},{"name":"InputEmail"},{"name":"InputFile"},{"name":"InputMask"},{"name":"InputMultiSelect"},{"name":"InputNumber"},{"name":"InputOTP"},{"name":"InputPassword"},{"name":"InputPhoto"},{"name":"InputRadio"},{"name":"InputSearch"},{"name":"InputSelect"},{"name":"InputSlider"},{"name":"InputSwitch"},{"name":"InputTel"},{"name":"InputTextArea"},{"name":"InputTime"},{"name":"InputUrl"},{"name":"InstallPrompt"},{"name":"Kanban"},{"name":"Knob"},{"name":"LineChart"},{"name":"List"},{"name":"Menubar"},{"name":"Meter"},{"name":"MonthView"},{"name":"NavigationMenu"},{"name":"NotificationBell"},{"name":"NotificationCenter"},{"name":"NotificationPrompt"},{"name":"Pad"},{"name":"PadGrid"},{"name":"PageHeader"},{"name":"Pagination"},{"name":"PixPayment"},{"name":"Popover"},{"name":"Progress"},{"name":"QrCode"},{"name":"Resizable"},{"name":"ResizablePanel"},{"name":"ScheduleToolbar"},{"name":"SegmentedControl"},{"name":"SendMatrix"},{"name":"Separator"},{"name":"Sheet"},{"name":"Sidebar"},{"name":"Skeleton"},{"name":"Sortable"},{"name":"Sparkline"},{"name":"Spectrum"},{"name":"Spinner"},{"name":"Stat"},{"name":"Stepper"},{"name":"TabBar"},{"name":"Table"},{"name":"TableToolbar"},{"name":"Tabs"},{"name":"TilePicker"},{"name":"Timeline"},{"name":"Toaster"},{"name":"Toggle"},{"name":"ToggleGroup"},{"name":"Toolbar"},{"name":"Tooltip"},{"name":"Transport"},{"name":"Tree"},{"name":"Waveform"},{"name":"WeekView"},{"name":"XYPad"}]} */
(function(react, react_dom) {
	// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __exportAll = (all, flags) => {
		let target = Object.setPrototypeOf({}, null);
		for (var name in all) __defProp(target, name, {
			get: all[name],
			enumerable: true
		});
		if (!(flags & 1)) __defProp(target, Symbol.toStringTag, { value: "Module" });
		return flags & 2 ? target : Object.preventExtensions(target);
	};
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
				desc = __getOwnPropDesc(from, key);
				__defProp(to, key, {
					get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
					enumerable: !desc || desc.enumerable
				});
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	react = __toESM(react, 1);
	react_dom = __toESM(react_dom, 1);
	// core/lib/i18n.ts
	const STRINGS = [
		[
			"spinner.loading",
			"Loading",
			"Carregando"
		],
		[
			"select.placeholder",
			"Select",
			"Selecione"
		],
		[
			"calendar.previous",
			"Previous month",
			"Mês anterior"
		],
		[
			"calendar.next",
			"Next month",
			"Próximo mês"
		],
		[
			"datePicker.placeholder",
			"Pick a date",
			"Escolha uma data"
		],
		[
			"datePicker.label",
			"Choose a date",
			"Escolha uma data"
		],
		[
			"timePicker.label",
			"Choose a time",
			"Escolha um horário"
		],
		[
			"timePicker.hour",
			"Hour",
			"Hora"
		],
		[
			"timePicker.minute",
			"Min",
			"Min"
		],
		[
			"colorPicker.label",
			"Choose a colour",
			"Escolha uma cor"
		],
		[
			"colorPicker.area",
			"Saturation and brightness",
			"Saturação e brilho"
		],
		[
			"colorPicker.areaValue",
			"Saturation {s}%, brightness {v}%",
			"Saturação {s}%, brilho {v}%"
		],
		[
			"colorPicker.hue",
			"Hue",
			"Matiz"
		],
		[
			"colorPicker.hex",
			"Hex",
			"Hexadecimal"
		],
		[
			"inputPicker.clear",
			"Clear",
			"Limpar"
		],
		[
			"dialog.close",
			"Close",
			"Fechar"
		],
		[
			"combobox.empty",
			"No results",
			"Nenhum resultado"
		],
		[
			"table.empty",
			"Nothing here yet",
			"Nada por aqui ainda"
		],
		[
			"table.selectRow",
			"Select row",
			"Selecionar linha"
		],
		[
			"table.selectAll",
			"Select all rows",
			"Selecionar todas as linhas"
		],
		[
			"table.resize",
			"Resize {name} column",
			"Redimensionar a coluna {name}"
		],
		[
			"table.search",
			"Search",
			"Buscar"
		],
		[
			"table.filters",
			"Filters",
			"Filtros"
		],
		[
			"table.selected",
			"{n} selected",
			"{n} selecionados"
		],
		[
			"table.selected.one",
			"1 selected",
			"1 selecionado"
		],
		[
			"table.clear",
			"Clear",
			"Limpar"
		],
		[
			"breadcrumb.label",
			"Breadcrumb",
			"Trilha de navegação"
		],
		[
			"command.search",
			"Search commands",
			"Buscar comandos"
		],
		[
			"command.placeholder",
			"Type a command or search",
			"Digite um comando ou busque"
		],
		[
			"command.list",
			"Commands",
			"Comandos"
		],
		[
			"command.empty",
			"No results",
			"Nenhum resultado"
		],
		[
			"command.dialog",
			"Command menu",
			"Menu de comandos"
		],
		[
			"toast.region",
			"Notifications",
			"Notificações"
		],
		[
			"toast.dismiss",
			"Dismiss",
			"Dispensar"
		],
		[
			"pagination.label",
			"Pagination",
			"Paginação"
		],
		[
			"pagination.previous",
			"Previous page",
			"Página anterior"
		],
		[
			"pagination.next",
			"Next page",
			"Próxima página"
		],
		[
			"otp.label",
			"Verification code",
			"Código de verificação"
		],
		[
			"otp.character",
			"Character {i} of {n}",
			"Caractere {i} de {n}"
		],
		[
			"sidebar.label",
			"Main",
			"Principal"
		],
		[
			"carousel.slide",
			"{i} of {n}",
			"{i} de {n}"
		],
		[
			"carousel.previous",
			"Previous slide",
			"Slide anterior"
		],
		[
			"carousel.next",
			"Next slide",
			"Próximo slide"
		],
		[
			"sortable.help",
			"Press Space to pick up an item, the arrow keys to move it, Space to drop it and Escape to cancel.",
			"Pressione Espaço para pegar um item, as setas para movê-lo, Espaço para soltá-lo e Esc para cancelar."
		],
		[
			"sortable.item",
			"sortable item",
			"item reordenável"
		],
		[
			"sortable.locked",
			"Locked",
			"Bloqueado"
		],
		[
			"pad.help",
			"Press Enter to trigger. Press Shift+Enter or right-click to select without triggering.",
			"Pressione Enter para acionar. Pressione Shift+Enter ou clique com o botão direito para selecionar sem acionar."
		],
		[
			"pad.progress",
			"{name} progress",
			"Progresso de {name}"
		],
		[
			"hold.help",
			"Tap to latch on or off. Hold to keep it on while pressed.",
			"Toque para ligar ou desligar. Segure para manter ligado enquanto pressionado."
		],
		[
			"sortable.reorder",
			"Reorder {name}",
			"Reordenar {name}"
		],
		[
			"sortable.picked",
			"Picked up {name}.",
			"{name} pego."
		],
		[
			"sortable.pickedKeyboard",
			"Picked up {name}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.",
			"{name} pego, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela."
		],
		[
			"sortable.moved",
			"Moved {name} to position {pos} of {n}.",
			"{name} movido para a posição {pos} de {n}."
		],
		[
			"sortable.dropped",
			"{name} dropped in place.",
			"{name} solto no mesmo lugar."
		],
		[
			"sortable.cancelled",
			"Move cancelled.",
			"Movimento cancelado."
		],
		[
			"sortable.position",
			"{name}, position {pos} of {n}.",
			"{name}, posição {pos} de {n}."
		],
		[
			"dateRange.placeholder",
			"Pick a date range",
			"Escolha um período"
		],
		[
			"dateRange.label",
			"Choose a date range",
			"Escolha um período"
		],
		[
			"dateRange.to",
			"{start} to {end}",
			"{start} a {end}"
		],
		[
			"dateRange.today",
			"Today",
			"Hoje"
		],
		[
			"dateRange.last7",
			"Last 7 days",
			"Últimos 7 dias"
		],
		[
			"dateRange.last30",
			"Last 30 days",
			"Últimos 30 dias"
		],
		[
			"dateRange.thisMonth",
			"This month",
			"Este mês"
		],
		[
			"dateRange.lastMonth",
			"Last month",
			"Mês passado"
		],
		[
			"stepper.complete",
			", completed",
			", concluído"
		],
		[
			"stepper.error",
			", has an error",
			", com erro"
		],
		[
			"fileInput.none",
			"No file chosen",
			"Nenhum arquivo escolhido"
		],
		[
			"fileInput.count",
			"{n} files",
			"{n} arquivos"
		],
		[
			"fileInput.chooseOne",
			"Choose file",
			"Escolher arquivo"
		],
		[
			"fileInput.chooseMany",
			"Choose files",
			"Escolher arquivos"
		],
		[
			"fileInput.remove",
			"Remove {name}",
			"Remover {name}"
		],
		[
			"fileInput.removeAll",
			"Remove all files",
			"Remover todos os arquivos"
		],
		[
			"fileInput.drop",
			"Drop files here or",
			"Solte os arquivos aqui ou"
		],
		[
			"fileInput.browse",
			"browse",
			"procure"
		],
		[
			"fileInput.list",
			"Selected files",
			"Arquivos selecionados"
		],
		[
			"avatar.label",
			"Avatar",
			"Avatar"
		],
		[
			"fileInput.uploaded",
			"Uploaded",
			"Enviado"
		],
		[
			"fileInput.failed",
			"Failed",
			"Falhou"
		],
		[
			"fileInput.uploading",
			"Uploading {name}",
			"Enviando {name}"
		],
		[
			"fileInput.rejectType",
			"{name}: file type not accepted",
			"{name}: tipo de arquivo não aceito"
		],
		[
			"fileInput.rejectSize",
			"{name}: larger than {size}",
			"{name}: maior que {size}"
		],
		[
			"fileInput.rejectOne",
			"{name}: only one file is allowed",
			"{name}: só é permitido um arquivo"
		],
		[
			"fileInput.rejectLimit",
			"{name}: limit of {n} files reached",
			"{name}: limite de {n} arquivos atingido"
		],
		[
			"photo.take",
			"Take photo",
			"Tirar foto"
		],
		[
			"photo.capture",
			"Capture",
			"Capturar"
		],
		[
			"photo.use",
			"Use photo",
			"Usar foto"
		],
		[
			"photo.retake",
			"Retake",
			"Tirar outra"
		],
		[
			"photo.remove",
			"Remove photo",
			"Remover foto"
		],
		[
			"photo.cancel",
			"Cancel",
			"Cancelar"
		],
		[
			"photo.switch",
			"Camera",
			"Câmera"
		],
		[
			"photo.camera",
			"Camera {n}",
			"Câmera {n}"
		],
		[
			"photo.alt",
			"Photo taken",
			"Foto tirada"
		],
		[
			"photo.preview",
			"Camera preview",
			"Prévia da câmera"
		],
		[
			"photo.starting",
			"Starting camera",
			"Iniciando a câmera"
		],
		[
			"photo.denied",
			"Camera access is blocked. Allow it in the browser settings and try again.",
			"O acesso à câmera está bloqueado. Permita nas configurações do navegador e tente de novo."
		],
		[
			"photo.busy",
			"The camera is in use by another app. Close it and try again.",
			"A câmera está em uso por outro aplicativo. Feche-o e tente de novo."
		],
		[
			"photo.noCamera",
			"No camera was found on this device.",
			"Nenhuma câmera foi encontrada neste dispositivo."
		],
		[
			"photo.insecure",
			"The camera needs a secure connection (HTTPS).",
			"A câmera precisa de uma conexão segura (HTTPS)."
		],
		[
			"photo.gone",
			"That camera is not available.",
			"Essa câmera não está disponível."
		],
		[
			"photo.failed",
			"Could not take the photo. Try again.",
			"Não foi possível tirar a foto. Tente de novo."
		],
		[
			"download.label",
			"Download",
			"Baixar"
		],
		[
			"download.progress",
			"Downloading {n}%",
			"Baixando {n}%"
		],
		[
			"download.done",
			"Downloaded",
			"Baixado"
		],
		[
			"download.retry",
			"Retry",
			"Tentar de novo"
		],
		[
			"download.failed",
			"Download failed",
			"Falha no download"
		],
		[
			"numberInput.decrease",
			"Decrease",
			"Diminuir"
		],
		[
			"numberInput.increase",
			"Increase",
			"Aumentar"
		],
		[
			"input.showPassword",
			"Show password",
			"Mostrar senha"
		],
		[
			"input.clearSearch",
			"Clear search",
			"Limpar busca"
		],
		[
			"input.invalidEmail",
			"Enter a valid email address.",
			"Informe um e-mail válido."
		],
		[
			"input.invalidUrl",
			"Enter a valid URL, such as https://example.com.",
			"Informe uma URL válida, como https://exemplo.com."
		],
		[
			"multiSelect.remove",
			"Remove {name}",
			"Remover {name}"
		],
		[
			"multiSelect.added",
			"Added {name}",
			"{name} adicionado"
		],
		[
			"multiSelect.removed",
			"Removed {name}",
			"{name} removido"
		],
		[
			"multiSelect.create",
			"Create \"{name}\"",
			"Criar \"{name}\""
		],
		[
			"multiSelect.empty",
			"No results",
			"Nenhum resultado"
		],
		[
			"kanban.help",
			"Press Space to pick up a card, Up and Down to move it in the column, Left and Right to move it to another column, Space to drop it and Escape to cancel.",
			"Pressione Espaço para pegar um cartão, as setas para cima e para baixo para movê-lo na coluna, as setas para a esquerda e para a direita para mudá-lo de coluna, Espaço para soltá-lo e Esc para cancelar."
		],
		[
			"kanban.card",
			"sortable card",
			"cartão reordenável"
		],
		[
			"kanban.cards",
			"{title} cards",
			"Cartões de {title}"
		],
		[
			"kanban.move",
			"Move {name}",
			"Mover {name}"
		],
		[
			"kanban.moved",
			"Moved {name} to {column}, position {pos} of {n}.",
			"{name} movido para {column}, posição {pos} de {n}."
		],
		[
			"kanban.pickedKeyboard",
			"Picked up {name} from {column}, position {pos} of {n}. Arrow keys move it, Space drops it, Escape cancels.",
			"{name} pego em {column}, posição {pos} de {n}. As setas movem, Espaço solta e Esc cancela."
		],
		[
			"kanban.position",
			"{name}, {column}, position {pos} of {n}.",
			"{name}, {column}, posição {pos} de {n}."
		],
		[
			"kanban.overLimit",
			", over the limit",
			", acima do limite"
		],
		[
			"kanban.empty",
			"No cards. Drop one here.",
			"Nenhum cartão. Solte um aqui."
		],
		[
			"flow.label",
			"Flow graph",
			"Diagrama de fluxo"
		],
		[
			"flow.cleared",
			"Selection cleared",
			"Seleção removida"
		],
		[
			"flow.selected",
			"{title} selected.",
			"{title} selecionado."
		],
		[
			"flow.selectedIn",
			"{title}, {column} selected.",
			"{title}, {column}, selecionado."
		],
		[
			"flow.fedBy",
			"Fed by {list}.",
			"Recebe de {list}."
		],
		[
			"flow.noInputs",
			"No inputs.",
			"Sem entradas."
		],
		[
			"flow.feeds",
			"Feeds {list}.",
			"Alimenta {list}."
		],
		[
			"flow.noOutputs",
			"No outputs.",
			"Sem saídas."
		],
		[
			"charts.value",
			"Value",
			"Valor"
		],
		[
			"charts.noData",
			"No data",
			"Sem dados"
		],
		[
			"charts.category",
			"Category",
			"Categoria"
		],
		[
			"charts.point",
			"Point",
			"Ponto"
		],
		[
			"charts.bar",
			"Bar chart",
			"Gráfico de barras"
		],
		[
			"charts.line",
			"Line chart",
			"Gráfico de linhas"
		],
		[
			"charts.and",
			"and",
			"e"
		],
		[
			"charts.sparkline",
			"{n} points, last {last}, lowest {lowest}, highest {highest}",
			"{n} pontos, último {last}, menor {lowest}, maior {highest}"
		],
		[
			"charts.sparkline.one",
			"1 point, last {last}, lowest {lowest}, highest {highest}",
			"1 ponto, último {last}, menor {lowest}, maior {highest}"
		],
		[
			"charts.barSummary",
			"{label}. {n} categories",
			"{label}. {n} categorias"
		],
		[
			"charts.barSummary.one",
			"{label}. 1 category",
			"{label}. 1 categoria"
		],
		[
			"charts.barSummaryMulti",
			"{label}. {n} categories, {names}",
			"{label}. {n} categorias, {names}"
		],
		[
			"charts.barSummaryMulti.one",
			"{label}. 1 category, {names}",
			"{label}. 1 categoria, {names}"
		],
		[
			"charts.barValues",
			"{label} values",
			"Valores de {label}"
		],
		[
			"charts.linePoints",
			"{label} points",
			"Pontos de {label}"
		],
		[
			"charts.lineSummary",
			"{label}. {count} series, {n} points from {from} to {to}",
			"{label}. {count} série, {n} pontos de {from} a {to}"
		],
		[
			"charts.lineSummary.one",
			"{label}. {count} series, 1 point from {from} to {to}",
			"{label}. {count} série, 1 ponto de {from} a {to}"
		],
		[
			"charts.lineSummaryMulti",
			"{label}. {count} series ({names}), {n} points from {from} to {to}",
			"{label}. {count} séries ({names}), {n} pontos de {from} a {to}"
		],
		[
			"charts.lineSummaryMulti.one",
			"{label}. {count} series ({names}), 1 point from {from} to {to}",
			"{label}. {count} séries ({names}), 1 ponto de {from} a {to}"
		],
		[
			"audio.left",
			"L",
			"E"
		],
		[
			"audio.right",
			"R",
			"D"
		],
		[
			"audio.center",
			"C",
			"C"
		],
		[
			"meter.label",
			"Level",
			"Nível"
		],
		[
			"meter.clip",
			"{label} clip indicator",
			"Indicador de clipping de {label}"
		],
		[
			"meter.clipped",
			"{label} clipped, reset",
			"{label} em clipping, redefinir"
		],
		[
			"fader.label",
			"Fader",
			"Fader"
		],
		[
			"fader.level",
			"{label} level",
			"Nível de {label}"
		],
		[
			"fader.volume",
			"Volume",
			"Volume"
		],
		[
			"strip.pan",
			"Pan",
			"Pan"
		],
		[
			"strip.panOf",
			"{name} pan",
			"Pan de {name}"
		],
		[
			"strip.volume",
			"{name} volume",
			"Volume de {name}"
		],
		[
			"strip.level",
			"{name} level",
			"Nível de {name}"
		],
		[
			"strip.switches",
			"{name} switches",
			"Controles de {name}"
		],
		[
			"strip.mute",
			"Mute {name}",
			"Silenciar {name}"
		],
		[
			"strip.solo",
			"Solo {name}",
			"Solo em {name}"
		],
		[
			"strip.muteShort",
			"M",
			"M"
		],
		[
			"strip.soloShort",
			"S",
			"S"
		],
		[
			"smx.send",
			"{row} to {column}",
			"{row} para {column}"
		],
		[
			"smx.hide",
			"Hide {column}",
			"Ocultar {column}"
		],
		[
			"smx.show",
			"Show {column}",
			"Mostrar {column}"
		],
		[
			"smx.master",
			"Master",
			"Master"
		],
		[
			"smx.masterOf",
			"{column} {master}",
			"{master} de {column}"
		],
		[
			"smx.source",
			"Source",
			"Origem"
		],
		[
			"spectrum.label",
			"Spectrum",
			"Espectro"
		],
		[
			"spectrum.none",
			"no signal",
			"sem sinal"
		],
		[
			"spectrum.peak",
			"peak {freq} at {level}",
			"pico de {freq} a {level}"
		],
		[
			"spectrum.summary",
			"{label}, {summary}",
			"{label}, {summary}"
		],
		[
			"waveform.label",
			"Playhead",
			"Posição de reprodução"
		],
		[
			"waveform.value",
			"{time} of {total}",
			"{time} de {total}"
		],
		[
			"waveform.valueSelection",
			"{time} of {total}, selection {start} to {end}",
			"{time} de {total}, seleção de {start} a {end}"
		],
		[
			"waveform.range",
			"{start} to {end}",
			"{start} a {end}"
		],
		[
			"transport.label",
			"Transport",
			"Transporte"
		],
		[
			"transport.back",
			"Back",
			"Voltar"
		],
		[
			"transport.play",
			"Play",
			"Reproduzir"
		],
		[
			"transport.pause",
			"Pause",
			"Pausar"
		],
		[
			"transport.stop",
			"Stop",
			"Parar"
		],
		[
			"transport.record",
			"Record",
			"Gravar"
		],
		[
			"transport.forward",
			"Forward",
			"Avançar"
		],
		[
			"transport.loop",
			"Loop",
			"Repetir"
		],
		[
			"transport.position",
			"Position",
			"Posição"
		],
		[
			"xy.pan",
			"Pan",
			"Pan"
		],
		[
			"xy.send",
			"Send",
			"Envio"
		],
		[
			"xy.label",
			"{x} and {y}",
			"{x} e {y}"
		],
		[
			"resizable.resize",
			"Resize {name}",
			"Redimensionar {name}"
		],
		[
			"resizable.resizePanels",
			"Resize panels",
			"Redimensionar painéis"
		],
		[
			"navigationMenu.label",
			"Main",
			"Principal"
		],
		[
			"appShell.menu",
			"Menu",
			"Menu"
		],
		[
			"appShell.openMenu",
			"Open menu",
			"Abrir menu"
		],
		[
			"br.cpf.invalid",
			"Invalid CPF",
			"CPF inválido"
		],
		[
			"br.cnpj.invalid",
			"Invalid CNPJ",
			"CNPJ inválido"
		],
		[
			"br.phone.invalid",
			"Invalid phone number",
			"Telefone inválido"
		],
		[
			"br.cep.invalid",
			"Invalid CEP",
			"CEP inválido"
		],
		[
			"mobile.back",
			"Back",
			"Voltar"
		],
		[
			"mobile.tabbar.label",
			"Main navigation",
			"Navegação principal"
		],
		[
			"mobile.sheet.resize",
			"Resize sheet",
			"Redimensionar painel"
		],
		[
			"mobile.sheet.close",
			"Close",
			"Fechar"
		],
		[
			"mobile.action.cancel",
			"Cancel",
			"Cancelar"
		],
		[
			"extras.alertDialog.error",
			"Something went wrong. Try again.",
			"Algo deu errado. Tente novamente."
		],
		[
			"extras.alertDialog.cancel",
			"Cancel",
			"Cancelar"
		],
		[
			"extras.alertDialog.confirm",
			"Confirm",
			"Confirmar"
		],
		[
			"extras.stat.up",
			"Up",
			"Subiu"
		],
		[
			"extras.stat.down",
			"Down",
			"Caiu"
		],
		[
			"extras.stat.flat",
			"No change",
			"Sem variação"
		],
		[
			"extras.timeline.status.success",
			"Completed",
			"Concluído"
		],
		[
			"extras.timeline.status.warning",
			"Needs attention",
			"Requer atenção"
		],
		[
			"extras.timeline.status.danger",
			"Failed",
			"Falhou"
		],
		[
			"extras.timeline.status.current",
			"Current",
			"Atual"
		],
		[
			"extras.timeline.showLess",
			"Show less",
			"Mostrar menos"
		],
		[
			"extras.timeline.showMore",
			"Show more",
			"Mostrar mais"
		],
		[
			"extras.chat.sent",
			"Sent",
			"Enviada"
		],
		[
			"extras.chat.delivered",
			"Delivered",
			"Entregue"
		],
		[
			"extras.chat.read",
			"Read",
			"Lida"
		],
		[
			"extras.chat.newMessage",
			"New message from {author}",
			"Nova mensagem de {author}"
		],
		[
			"extras.chat.today",
			"Today",
			"Hoje"
		],
		[
			"extras.chat.yesterday",
			"Yesterday",
			"Ontem"
		],
		[
			"extras.chat.messages",
			"Messages",
			"Mensagens"
		],
		[
			"extras.chat.attach",
			"Attach file",
			"Anexar arquivo"
		],
		[
			"extras.chat.placeholder",
			"Write a message",
			"Escreva uma mensagem"
		],
		[
			"extras.chat.message",
			"Message",
			"Mensagem"
		],
		[
			"extras.chat.send",
			"Send",
			"Enviar"
		],
		[
			"extras.code.copied",
			"Copied",
			"Copiado"
		],
		[
			"extras.code.copy",
			"Copy",
			"Copiar"
		],
		[
			"extras.code.label",
			"Code",
			"Código"
		],
		[
			"extras.banner.dismiss",
			"Dismiss",
			"Dispensar"
		],
		[
			"pix.qr.label",
			"QR code",
			"QR Code do Pix"
		],
		[
			"pix.qr.error",
			"Could not draw the QR code",
			"Não foi possível desenhar o QR Code"
		],
		[
			"pix.title",
			"Pay with Pix",
			"Pagar com Pix"
		],
		[
			"pix.amount",
			"Amount to pay",
			"Valor a pagar"
		],
		[
			"pix.expiresIn",
			"Expires in",
			"Expira em"
		],
		[
			"pix.waiting",
			"Waiting for payment",
			"Aguardando o pagamento"
		],
		[
			"pix.paid",
			"Payment received",
			"Pagamento recebido"
		],
		[
			"pix.paidHint",
			"Your Pix payment was confirmed.",
			"Seu pagamento via Pix foi confirmado."
		],
		[
			"pix.expired",
			"This code expired",
			"Este código expirou"
		],
		[
			"pix.expiredHint",
			"Generate a new code to pay with Pix.",
			"Gere um novo código para pagar com Pix."
		],
		[
			"pix.regenerate",
			"Generate new code",
			"Gerar novo código"
		],
		[
			"pix.code.label",
			"Pix copy and paste code",
			"Pix copia e cola"
		],
		[
			"pix.copy",
			"Copy",
			"Copiar"
		],
		[
			"pix.copied",
			"Copied",
			"Copiado"
		],
		[
			"pix.steps.title",
			"How to pay",
			"Como pagar"
		],
		[
			"pix.step1",
			"Open your bank app and choose Pix.",
			"Abra o app do seu banco e escolha Pix."
		],
		[
			"pix.step2",
			"Scan the QR code, or choose Pix copy and paste and paste the code.",
			"Escaneie o QR Code ou escolha Pix copia e cola e cole o código."
		],
		[
			"pix.step3",
			"Check the amount and confirm the payment.",
			"Confira o valor e confirme o pagamento."
		],
		[
			"pix.error",
			"Could not build the Pix code",
			"Não foi possível gerar o código Pix"
		],
		[
			"pwa.install.title",
			"Install the app",
			"Instalar o app"
		],
		[
			"pwa.install.titleNamed",
			"Install {name}",
			"Instalar {name}"
		],
		[
			"pwa.install.body",
			"Add it to your home screen for quicker access and a full-screen view.",
			"Adicione à tela inicial para abrir mais rápido e em tela cheia."
		],
		[
			"pwa.install.button",
			"Install",
			"Instalar"
		],
		[
			"pwa.install.dismiss",
			"Dismiss",
			"Dispensar"
		],
		[
			"pwa.install.ios.title",
			"Install on your iPhone",
			"Instalar no iPhone"
		],
		[
			"pwa.install.ios.step1",
			"Tap the Share button in the browser bar.",
			"Toque no botão Compartilhar na barra do navegador."
		],
		[
			"pwa.install.ios.step2",
			"Choose Add to Home Screen.",
			"Escolha Adicionar à Tela de Início."
		],
		[
			"pwa.install.ios.step3",
			"Tap Add.",
			"Toque em Adicionar."
		],
		[
			"pwa.notify.title",
			"Stay up to date",
			"Fique por dentro"
		],
		[
			"pwa.notify.body",
			"Get a notice when something needs your attention. You can turn it off at any time.",
			"Receba um aviso quando algo precisar da sua atenção. Você pode desativar quando quiser."
		],
		[
			"pwa.notify.enable",
			"Turn on",
			"Ativar"
		],
		[
			"pwa.notify.later",
			"Not now",
			"Agora não"
		],
		[
			"pwa.notify.error",
			"Could not turn on notifications. Try again.",
			"Não foi possível ativar as notificações. Tente de novo."
		],
		[
			"pwa.notify.granted.title",
			"Notifications are on",
			"Notificações ativadas"
		],
		[
			"pwa.notify.granted.body",
			"You will get notices on this device.",
			"Você receberá avisos neste aparelho."
		],
		[
			"pwa.notify.denied.title",
			"Notifications are blocked",
			"Notificações bloqueadas"
		],
		[
			"pwa.notify.denied.body",
			"To turn them back on, change the permission in your settings.",
			"Para ativar de novo, altere a permissão nos ajustes."
		],
		[
			"pwa.notify.denied.ios",
			"Open Settings, find this app, tap Notifications and allow them.",
			"Abra Ajustes, encontre este app, toque em Notificações e permita."
		],
		[
			"pwa.notify.denied.android",
			"Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.",
			"Abra Ajustes do Android, Apps, este app, Notificações, e permita. No navegador, use o cadeado ao lado do endereço."
		],
		[
			"pwa.notify.denied.desktop",
			"Click the lock icon next to the address and set Notifications to Allow.",
			"Clique no cadeado ao lado do endereço e defina Notificações como Permitir."
		],
		[
			"pwa.notify.unsupported.title",
			"Notifications are not available",
			"Notificações indisponíveis"
		],
		[
			"pwa.notify.unsupported.body",
			"This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.",
			"Este navegador não consegue exibir notificações. Tente Chrome, Edge, Firefox ou Safari."
		],
		[
			"pwa.notify.install.title",
			"Install the app first",
			"Instale o app primeiro"
		],
		[
			"pwa.notify.install.body",
			"On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.",
			"No iPhone e no iPad, as notificações só funcionam depois de adicionar o app à tela de início. Toque em Compartilhar, depois em Adicionar à Tela de Início, e abra por lá."
		],
		[
			"notify.title",
			"Notifications",
			"Notificações"
		],
		[
			"notify.bell.unread",
			"Notifications, {n} unread",
			"Notificações, {n} não lidas"
		],
		[
			"notify.bell.unread.one",
			"Notifications, 1 unread",
			"Notificações, 1 não lida"
		],
		[
			"notify.unread",
			"{n} unread",
			"{n} não lidas"
		],
		[
			"notify.unread.one",
			"1 unread",
			"1 não lida"
		],
		[
			"notify.markAll",
			"Mark all as read",
			"Marcar todas como lidas"
		],
		[
			"notify.filter.label",
			"Filter notifications",
			"Filtrar notificações"
		],
		[
			"notify.filter.all",
			"All",
			"Todas"
		],
		[
			"notify.filter.unread",
			"Unread",
			"Não lidas"
		],
		[
			"notify.today",
			"Today",
			"Hoje"
		],
		[
			"notify.yesterday",
			"Yesterday",
			"Ontem"
		],
		[
			"notify.markRead",
			"Mark as read",
			"Marcar como lida"
		],
		[
			"notify.markUnread",
			"Mark as unread",
			"Marcar como não lida"
		],
		[
			"notify.unreadItem",
			"Unread",
			"Não lida"
		],
		[
			"notify.empty.title",
			"You are all caught up",
			"Tudo em dia"
		],
		[
			"notify.empty.desc",
			"New notifications will show up here.",
			"As novas notificações aparecerão aqui."
		],
		[
			"notify.emptyUnread.title",
			"No unread notifications",
			"Nenhuma notificação não lida"
		],
		[
			"notify.emptyUnread.desc",
			"Switch to All to see earlier ones.",
			"Mude para Todas para ver as anteriores."
		],
		[
			"notify.loadMore",
			"Load more",
			"Carregar mais"
		],
		[
			"notify.loading",
			"Loading notifications",
			"Carregando notificações"
		],
		[
			"notify.new",
			"{n} new notifications",
			"{n} novas notificações"
		],
		[
			"notify.new.one",
			"1 new notification",
			"1 nova notificação"
		],
		[
			"form.required",
			"This field is required",
			"Este campo é obrigatório"
		],
		[
			"form.minLength",
			"Enter at least {n} characters",
			"Digite pelo menos {n} caracteres"
		],
		[
			"form.maxLength",
			"Enter at most {n} characters",
			"Digite no máximo {n} caracteres"
		],
		[
			"form.min",
			"Enter {n} or more",
			"Digite {n} ou mais"
		],
		[
			"form.max",
			"Enter {n} or less",
			"Digite {n} ou menos"
		],
		[
			"form.pattern",
			"Invalid format",
			"Formato inválido"
		],
		[
			"form.email",
			"Enter a valid email address",
			"Digite um e-mail válido"
		],
		[
			"form.invalid",
			"Invalid value",
			"Valor inválido"
		],
		[
			"form.checking",
			"Checking...",
			"Verificando..."
		],
		[
			"form.summary.title",
			"Fix {n} errors to continue",
			"Corrija {n} erros para continuar"
		],
		[
			"form.summary.title.one",
			"Fix 1 error to continue",
			"Corrija 1 erro para continuar"
		],
		[
			"form.error.generic",
			"Could not send the form. Try again.",
			"Não foi possível enviar o formulário. Tente novamente."
		],
		[
			"form.submit",
			"Submit",
			"Enviar"
		],
		[
			"form.reset",
			"Reset",
			"Limpar"
		],
		[
			"schedule.today",
			"Today",
			"Hoje"
		],
		[
			"schedule.previous",
			"Previous",
			"Anterior"
		],
		[
			"schedule.next",
			"Next",
			"Próximo"
		],
		[
			"schedule.day",
			"Day",
			"Dia"
		],
		[
			"schedule.week",
			"Week",
			"Semana"
		],
		[
			"schedule.month",
			"Month",
			"Mês"
		],
		[
			"schedule.agenda",
			"Agenda",
			"Agenda"
		],
		[
			"schedule.view",
			"View",
			"Visualização"
		],
		[
			"schedule.toolbar",
			"Calendar navigation",
			"Navegação do calendário"
		],
		[
			"schedule.allDay",
			"All day",
			"Dia inteiro"
		],
		[
			"schedule.pending",
			"Pending",
			"Pendente"
		],
		[
			"schedule.confirmed",
			"Confirmed",
			"Confirmado"
		],
		[
			"schedule.cancelled",
			"Cancelled",
			"Cancelado"
		],
		[
			"schedule.more",
			"+{n} more",
			"+{n} mais"
		],
		[
			"schedule.loadMore",
			"Load more",
			"Carregar mais"
		],
		[
			"schedule.empty",
			"No events",
			"Nenhum compromisso"
		],
		[
			"schedule.help",
			"Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.",
			"Use as setas para mover entre os eventos e Enter para abrir um. Alt e setas movem o evento; Shift, Alt e setas para cima ou para baixo mudam o fim."
		],
		[
			"schedule.changed",
			"{title} changed to {when}",
			"{title} alterado para {when}"
		],
		[
			"schedule.events",
			"{n} events",
			"{n} compromissos"
		],
		[
			"schedule.events.one",
			"1 event",
			"1 compromisso"
		],
		[
			"schedule.weekLabel",
			"Week schedule",
			"Agenda da semana"
		],
		[
			"schedule.dayLabel",
			"Day schedule",
			"Agenda do dia"
		],
		[
			"schedule.monthLabel",
			"Month calendar",
			"Calendário do mês"
		],
		[
			"schedule.agendaLabel",
			"Agenda",
			"Compromissos"
		]
	];
	function table(col) {
		const r = {};
		for (const row of STRINGS) r[row[0]] = row[col];
		return r;
	}
	const STR_EN = table(1);
	const gridStrings = {
		en: STR_EN,
		ptBR: table(2)
	};
	function gridFmt(str, vars) {
		return String(str).replace(/\{(\w+)\}/g, (m, k) => {
			const v = vars ? vars[k] : void 0;
			return v != null ? String(v) : m;
		});
	}
	function notifyPlural(t, key, n, one, other) {
		return gridFmt(n === 1 ? t(`${key}.one`, one) : t(key, other), { n });
	}
	// core/lib/icon-names.ts
	const fontIconNames = [
		"account_balance_wallet",
		"account_tree",
		"add",
		"add_box",
		"add_to_home_screen",
		"adjust",
		"airplay",
		"arrow_back",
		"arrow_downward",
		"arrow_drop_down",
		"arrow_forward",
		"arrow_left",
		"arrow_right",
		"arrow_upward",
		"attach_file",
		"bar_chart",
		"battery_alert",
		"battery_full",
		"block",
		"bluetooth",
		"bolt",
		"bookmark",
		"box",
		"browse",
		"business",
		"cable",
		"calendar_today",
		"call",
		"cameraswitch",
		"campaign",
		"cancel",
		"chat_bubble",
		"check_circle",
		"chevron_right",
		"code",
		"content_copy",
		"delete",
		"description",
		"desktop_windows",
		"directions_car",
		"dns",
		"done",
		"done_all",
		"download",
		"draft",
		"drag_indicator",
		"edit",
		"email",
		"enterprise",
		"error",
		"expand_less",
		"expand_more",
		"explore",
		"favorite",
		"fiber_manual_record",
		"files",
		"filter_list",
		"fitness_center",
		"folder_open",
		"forward_10",
		"function",
		"graphic_eq",
		"grid_view",
		"group",
		"headphones",
		"headset_mic",
		"help",
		"image",
		"input",
		"inventory_2",
		"ios_share",
		"key",
		"keyboard",
		"keyboard_arrow_down",
		"label",
		"lan",
		"laptop_mac",
		"layers",
		"list",
		"local_shipping",
		"lock",
		"logout",
		"mail",
		"memory",
		"menu_book",
		"mic",
		"mic_off",
		"mobile_2",
		"monitoring",
		"more_horiz",
		"more_vert",
		"movie",
		"music_note",
		"notifications",
		"notifications_active",
		"notifications_off",
		"output",
		"overview",
		"paid",
		"palette",
		"password",
		"pause",
		"person",
		"person_add",
		"photo_camera",
		"piano",
		"play_arrow",
		"podcasts",
		"power",
		"power_settings_new",
		"public",
		"radio",
		"receipt_long",
		"refresh",
		"remove",
		"repeat",
		"replay",
		"replay_10",
		"save",
		"schedule",
		"screen_share",
		"select",
		"send",
		"sensors",
		"share",
		"skip_next",
		"skip_previous",
		"sms",
		"speaker",
		"speed",
		"sports_esports",
		"star",
		"start",
		"step",
		"stop",
		"support_agent",
		"switch",
		"tab",
		"table",
		"terminal",
		"tooltip",
		"tune",
		"tv",
		"upcoming",
		"upload",
		"usb",
		"verified_user",
		"videocam",
		"visibility",
		"visibility_off",
		"volume_off",
		"volume_up",
		"web",
		"web_asset"
	];
	// core/lib/icons.ts
	const ICONS = {
		caret: "arrow_drop_down",
		left: "arrow_left",
		right: "arrow_right",
		check: "check",
		calendar: "calendar_today",
		clock: "schedule",
		info: "info",
		warning: "warning",
		success: "check_circle",
		danger: "error",
		plus: "add",
		close: "close",
		more: "more_horiz",
		search: "search",
		user: "person",
		home: "home",
		folder: "folder",
		chart: "bar_chart",
		inbox: "inbox",
		menu: "menu",
		settings: "tune",
		grip: "drag_indicator"
	};
	/** The names that autocomplete: the short Grid names and the ones in the icon font list of `core/base.css`. */
	const iconNames = [...Object.keys(ICONS), ...fontIconNames];
	const glyphs = ICONS;
	function iconGlyph(name) {
		var _glyphs$name;
		return (_glyphs$name = glyphs[name]) !== null && _glyphs$name !== void 0 ? _glyphs$name : name;
	}
	// core/lib/utils.ts
	function cx(...names) {
		return names.filter(Boolean).join(" ");
	}
	function omit(o, keys) {
		const skip = new Set(keys);
		const r = {};
		for (const k in o) if (!skip.has(k)) r[k] = o[k];
		return r;
	}
	function pad(n) {
		return (n < 10 ? "0" : "") + n;
	}
	function clamp(n) {
		return Math.max(0, Math.min(1, n));
	}
	function norm(s) {
		return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
	}
	// react/shared/react.ts
	const h = react.createElement;
	const useEffect = react.useEffect;
	const useId = react.useId;
	const useRef = react.useRef;
	const useState = react.useState;
	// react/shared/icon.ts
	/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
	function Icon(p) {
		return h("span", {
			className: cx("gds-icon", p.className),
			"aria-hidden": true,
			style: p.size ? { fontSize: p.size } : void 0
		}, iconGlyph(p.name));
	}
	// core/lib/forms.ts
	function formIsStandard(src) {
		return !!src && typeof src === "object" && "~standard" in src && !!src["~standard"] && typeof src["~standard"].validate === "function";
	}
	function formSource(src) {
		if (formIsStandard(src)) return {
			std: src["~standard"],
			shape: null
		};
		return {
			std: null,
			shape: src
		};
	}
	const FORM_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	const FORM_FOCUSABLE = "input:not([type=hidden]),select,textarea,button,[tabindex]:not([tabindex=\"-1\"])";
	const FORM_RULE_KEYS = [
		"required",
		"min",
		"max",
		"minLength",
		"maxLength",
		"pattern",
		"email",
		"validate"
	];
	const FORM_NONE = {
		error: "",
		checking: false,
		submitting: false
	};
	function formHas(o, k) {
		return Object.prototype.hasOwnProperty.call(o, k);
	}
	function formEmpty(v) {
		return v == null || v === false || typeof v === "string" && !v.trim() || Array.isArray(v) && !v.length;
	}
	function formJoin(prefix, name) {
		return prefix ? prefix + (name.charAt(0) === "[" ? "" : ".") + name : name;
	}
	function formParts(path) {
		return String(path).replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean).map((k) => /^\d+$/.test(k) ? Number(k) : k);
	}
	function formGet(obj, path) {
		const parts = formParts(path);
		for (let i = 0; i < parts.length; i++) {
			if (obj == null || typeof obj !== "object") return void 0;
			obj = Reflect.get(obj, parts[i]);
		}
		return obj;
	}
	function formPut(obj, path, value) {
		const parts = formParts(path);
		let cur = obj;
		for (let i = 0; i < parts.length - 1; i++) {
			if (Reflect.get(cur, parts[i]) == null) Reflect.set(cur, parts[i], typeof parts[i + 1] === "number" ? [] : {});
			cur = Reflect.get(cur, parts[i]);
		}
		Reflect.set(cur, parts[parts.length - 1], value);
	}
	function formRegExp(src) {
		if (src instanceof RegExp) return src;
		try {
			return new RegExp(src);
		} catch (x) {
			return null;
		}
	}
	function formRule(key, cfg) {
		if (cfg == null || cfg === false) return null;
		if (cfg === true) return {};
		if (key === "pattern") {
			const re = formRegExp(cfg && typeof cfg === "object" && !(cfg instanceof RegExp) ? cfg.value : cfg);
			return re ? {
				value: re,
				message: cfg && typeof cfg === "object" && "message" in cfg ? cfg.message : void 0
			} : null;
		}
		if (typeof cfg === "string") return key === "required" || key === "email" ? { message: cfg } : { value: cfg };
		if (typeof cfg === "number" || cfg instanceof RegExp) return { value: cfg };
		return cfg;
	}
	function formCompare(v, bound) {
		if (typeof bound === "string") return String(v) < bound ? -1 : String(v) > bound ? 1 : 0;
		const n = Number(v);
		return isNaN(n) ? 0 : n < bound ? -1 : n > bound ? 1 : 0;
	}
	function formSync(r, v, t) {
		if (!r) return "";
		const req = formRule("required", r.required);
		if (req && formEmpty(v)) return req.message || t("form.required", "This field is required");
		if (formEmpty(v)) return "";
		const len = Array.isArray(v) ? v.length : String(v).length;
		const minLen = formRule("minLength", r.minLength);
		if (minLen && len < minLen.value) return minLen.message || gridFmt(t("form.minLength", "Enter at least {n} characters"), { n: minLen.value });
		const maxLen = formRule("maxLength", r.maxLength);
		if (maxLen && len > maxLen.value) return maxLen.message || gridFmt(t("form.maxLength", "Enter at most {n} characters"), { n: maxLen.value });
		const min = formRule("min", r.min);
		if (min && formCompare(v, min.value) < 0) return min.message || gridFmt(t("form.min", "Enter {n} or more"), { n: min.value });
		const max = formRule("max", r.max);
		if (max && formCompare(v, max.value) > 0) return max.message || gridFmt(t("form.max", "Enter {n} or less"), { n: max.value });
		const pattern = formRule("pattern", r.pattern);
		if (pattern && !pattern.value.test(String(v))) return pattern.message || t("form.pattern", "Invalid format");
		const email = formRule("email", r.email);
		if (email && !FORM_EMAIL.test(String(v).trim())) return email.message || t("form.email", "Enter a valid email address");
		return "";
	}
	function formAsyncMsg(r, t) {
		if (typeof r === "string" && r) return r;
		return r === false ? t("form.invalid", "Invalid value") : "";
	}
	function formCopyRule(out, b, k) {
		out[k] = b[k];
	}
	function formMergeRules(a, b) {
		const out = { ...a };
		FORM_RULE_KEYS.forEach((k) => {
			if (b && b[k] !== void 0) formCopyRule(out, b, k);
		});
		return out;
	}
	function formIsLeaf(node) {
		return typeof node === "string" || !!node && typeof node === "object" && !Array.isArray(node) && "type" in node && typeof node.type === "string";
	}
	function formShapeAt(shape, path) {
		let node = shape;
		const parts = formParts(path);
		for (let i = 0; i < parts.length && node != null; i++) if (Array.isArray(node)) node = typeof parts[i] === "number" ? node[0] : void 0;
		else if (typeof node === "object" && !formIsLeaf(node) && formHas(node, parts[i])) node = Reflect.get(node, parts[i]);
		else return void 0;
		return node;
	}
	function formTypeEmpty(type) {
		if (type === "string") return "";
		if (type === "boolean") return false;
		if (type === "files" || type === "strings") return [];
		return null;
	}
	function formLeafType(node) {
		return typeof node === "string" ? node : node.type;
	}
	function formEntry() {
		return {
			path: "",
			id: "",
			label: "",
			value: void 0,
			rules: {},
			builtin: "",
			seenBuiltin: "",
			pick: false,
			dirty: false,
			touched: false,
			revealed: false,
			serverErr: "",
			asyncErr: null,
			validating: false,
			token: 0,
			timer: 0,
			set: null
		};
	}
	function formStore() {
		return {
			fields: {},
			lists: {},
			ruleCache: {},
			dead: false,
			structured: false,
			extraErr: null,
			schemaFailed: false,
			listeners: [],
			props: {},
			t: (key) => key,
			shape: null,
			std: null,
			form: null,
			onReset: null,
			warned: {},
			submitting: false,
			submitCount: 0,
			formError: "",
			slots: 0,
			busy: false,
			gen: 0,
			version: 0,
			extra: {},
			extraV: -1,
			schemaErr: {},
			schemaAsync: false,
			schemaTok: 0,
			schemaTimer: 0,
			focus: null,
			helpers: null
		};
	}
	function formEntries(s) {
		return Object.keys(s.fields).map((k) => s.fields[k]);
	}
	function formEl(s, e) {
		return s.form ? s.form.ownerDocument.getElementById(e.id) : null;
	}
	function formByDom(s, list) {
		return list.slice().sort((a, b) => {
			const x = formEl(s, a), y = formEl(s, b);
			if (!x || !y || x === y) return 0;
			return x.compareDocumentPosition(y) & 4 ? -1 : 1;
		});
	}
	function formValues(s) {
		const out = {};
		Object.keys(s.lists).sort((a, b) => a.length - b.length).forEach((p) => {
			if (!Array.isArray(formGet(out, p))) formPut(out, p, []);
		});
		formEntries(s).forEach((e) => {
			formPut(out, e.path, e.value);
		});
		return out;
	}
	function formNotify(s, e) {
		s.listeners.slice().forEach((l) => {
			if (!e || l.key === "*" || l.key === e) l.fn();
		});
	}
	function formClearTimers(s) {
		clearTimeout(s.schemaTimer);
		s.schemaTimer = 0;
		formEntries(s).forEach((e) => {
			clearTimeout(e.timer);
			e.timer = 0;
			e.token++;
		});
		s.schemaTok++;
	}
	function formExtra(s) {
		if (!s.props.validate) return {};
		if (s.extraV !== s.version) {
			s.extraErr = null;
			try {
				s.extra = s.props.validate(formValues(s)) || {};
			} catch (x) {
				s.extra = {};
				s.extraErr = x;
				if (typeof console !== "undefined") console.error(x);
			}
			s.extraV = s.version;
		}
		return s.extra;
	}
	function formRuleError(s, e) {
		const fromExtra = formExtra(s)[e.path];
		return formSync(e.rules, e.value, s.t) || e.builtin || (typeof fromExtra === "string" ? fromExtra : "");
	}
	function formMessage(s, e) {
		if (e.serverErr) return e.serverErr;
		const m = formRuleError(s, e) || s.schemaErr[e.path] || "";
		if (m) return m;
		return e.asyncErr && e.asyncErr.value === e.value ? e.asyncErr.msg : "";
	}
	function formView(s, e) {
		const m = formMessage(s, e), open = s.submitCount > 0 || e.revealed;
		const show = !!m && (open || !!e.serverErr);
		return {
			error: show ? m : "",
			checking: !!e.validating && open && !show,
			submitting: s.submitting
		};
	}
	function formShallow(a, b) {
		for (const k in a) if (a[k] !== b[k]) return false;
		for (const k in b) if (!(k in a)) return false;
		return true;
	}
	function formHasAsync(e) {
		return typeof e.rules.validate === "function";
	}
	function formRunAsync(s, e) {
		const v = e.value, tok = ++e.token;
		function done(msg) {
			if (e.token === tok) {
				e.asyncErr = {
					value: v,
					msg
				};
				e.validating = false;
				formNotify(s, e);
			}
			return msg;
		}
		return Promise.resolve().then(() => e.rules.validate(v, formValues(s))).then((r) => done(formAsyncMsg(r, s.t)), (x) => {
			const m = typeof x === "object" && x !== null && "message" in x ? x.message : "";
			return done(typeof m === "string" && m || s.t("form.invalid", "Invalid value"));
		});
	}
	function formSchedule(s, e, now) {
		clearTimeout(e.timer);
		e.timer = 0;
		if (!formHasAsync(e)) return;
		e.token++;
		if (formSync(e.rules, e.value, s.t)) {
			e.validating = false;
			return;
		}
		e.validating = true;
		function fire() {
			if (formSync(e.rules, e.value, s.t) || e.builtin) {
				e.validating = false;
				formNotify(s, e);
				return;
			}
			formRunAsync(s, e);
		}
		if (now) fire();
		else {
			const wait = s.props.validateDelay != null ? s.props.validateDelay : 300;
			e.timer = setTimeout(() => {
				e.timer = 0;
				fire();
			}, wait);
		}
	}
	function formIssueMap(issues) {
		const out = {};
		(issues || []).forEach((i) => {
			let path = "";
			(i.path || []).forEach((seg) => {
				const k = seg && typeof seg === "object" ? seg.key : seg;
				path += typeof k === "number" ? "[" + k + "]" : (path ? "." : "") + String(k);
			});
			if (!formHas(out, path)) out[path] = i.message;
		});
		return out;
	}
	function formCrash(s, x) {
		s.busy = false;
		s.submitting = false;
		s.formError = s.t("form.error.generic", "Could not send the form. Try again.");
		if (typeof console !== "undefined") console.error(x);
		formNotify(s, null);
	}
	function formStdRun(std, values) {
		return new Promise((resolve) => {
			resolve(std.validate(values));
		});
	}
	function formIsThenable(r) {
		return !!r && typeof r === "object" && "then" in r && typeof r.then === "function";
	}
	function formSchemaCheck(s, now) {
		const std = s.std;
		if (!std) return;
		clearTimeout(s.schemaTimer);
		s.schemaTimer = 0;
		const tok = ++s.schemaTok;
		function fail(x) {
			if (!s.schemaFailed) {
				s.schemaFailed = true;
				if (typeof console !== "undefined") console.error(x);
			}
			s.formError = s.t("form.error.generic", "Could not send the form. Try again.");
			formNotify(s, null);
		}
		function apply(res) {
			s.schemaFailed = false;
			s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
			formNotify(s, null);
		}
		function run() {
			s.schemaTimer = 0;
			let r;
			try {
				r = std.validate(formValues(s));
			} catch (x) {
				fail(x);
				return;
			}
			if (formIsThenable(r)) {
				s.schemaAsync = true;
				r.then((res) => {
					if (tok === s.schemaTok) apply(res);
				}, (x) => {
					if (tok === s.schemaTok) fail(x);
				});
			} else apply(r);
		}
		if (s.schemaAsync && !now) s.schemaTimer = setTimeout(run, s.props.validateDelay != null ? s.props.validateDelay : 300);
		else run();
	}
	function formStructure(s) {
		s.version++;
		if (s.structured) return;
		s.structured = true;
		Promise.resolve().then(() => {
			s.structured = false;
			if (s.dead) return;
			formSchemaCheck(s, true);
			formNotify(s, null);
		});
	}
	function formChanged(s, e, reveal) {
		s.version++;
		e.dirty = true;
		e.serverErr = "";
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
		let el = formEl(s, e);
		if (el && !el.matches(FORM_FOCUSABLE)) el = el.querySelector(FORM_FOCUSABLE);
		if (el && el.focus) el.focus();
	}
	function formSetFieldError(s, path, msg) {
		const e = s.fields[path];
		if (!e) return;
		e.serverErr = msg || "";
		formNotify(s, e);
	}
	function formSetValue(s, path, v) {
		const e = s.fields[path];
		if (!e || !e.set) return;
		e.set(v);
		formChanged(s, e, false);
	}
	function formReset(s) {
		formClearTimers(s);
		s.gen++;
		s.busy = false;
		s.fields = {};
		s.submitting = false;
		s.submitCount = 0;
		s.formError = "";
		s.schemaErr = {};
		s.version++;
		s.focus = null;
		if (s.onReset) s.onReset();
		formNotify(s, null);
	}
	function formHelpers(s) {
		if (!s.helpers) s.helpers = {
			setFieldError: (path, msg) => {
				formSetFieldError(s, path, msg);
			},
			setFormError: (msg) => {
				s.formError = msg || "";
				formNotify(s, null);
			},
			setValue: (path, v) => {
				formSetValue(s, path, v);
			},
			getValues: () => formValues(s),
			reset: () => {
				formReset(s);
			}
		};
		return s.helpers;
	}
	function formFinish(s, r, thrown, g) {
		if (s.gen !== g) return;
		s.busy = false;
		s.submitting = false;
		const obj = r && typeof r === "object" ? r : null;
		const fe = obj && obj.fieldErrors, ge = obj && typeof obj.formError === "string" ? obj.formError : "";
		if (fe || ge) {
			const known = [], rest = [];
			Object.keys(fe || {}).forEach((p) => {
				if (s.fields[p]) {
					s.fields[p].serverErr = fe[p];
					known.push(s.fields[p]);
				} else rest.push(fe[p]);
			});
			s.formError = ge || rest.join(" ");
			s.focus = formByDom(s, known)[0] || null;
		} else if (thrown) s.formError = s.t("form.error.generic", "Could not send the form. Try again.");
		formNotify(s, null);
	}
	function formSend(s, values, g) {
		return new Promise((resolve) => {
			resolve(s.props.onSubmit && s.props.onSubmit(values, formHelpers(s)));
		}).then((r) => {
			formFinish(s, r, false, g);
		}, (x) => {
			formFinish(s, x, true, g);
		});
	}
	function formSubmit(s, ev) {
		if (ev && ev.preventDefault) ev.preventDefault();
		if (s.busy) return Promise.resolve();
		s.busy = true;
		const g = s.gen;
		function crash(x) {
			if (s.gen === g) formCrash(s, x);
		}
		try {
			formClearTimers(s);
			s.submitCount++;
			s.formError = "";
			s.submitting = true;
			s.extraV = -1;
			const entries = formEntries(s), snap = formValues(s), sync = {};
			entries.forEach((e) => {
				e.serverErr = "";
				const m = formRuleError(s, e);
				if (m) sync[e.path] = m;
			});
			if (s.extraErr) throw s.extraErr;
			formNotify(s, null);
			const jobs = entries.filter((e) => !sync[e.path] && formHasAsync(e)).map((e) => {
				return formRunAsync(s, e).then((msg) => ({
					e,
					msg
				}));
			});
			const schema = s.std ? formStdRun(s.std, snap) : Promise.resolve(null);
			return Promise.all([Promise.all(jobs), schema]).then((r) => {
				if (s.gen !== g) return;
				const bad = { ...sync }, rest = [], res = r[1];
				r[0].forEach((x) => {
					if (x.msg) bad[x.e.path] = x.msg;
				});
				s.schemaErr = res && res.issues ? formIssueMap(res.issues) : {};
				Object.keys(s.schemaErr).forEach((p) => {
					if (!s.fields[p]) rest.push(s.schemaErr[p]);
					else if (!bad[p]) bad[p] = s.schemaErr[p];
				});
				const list = Object.keys(bad).map((p) => s.fields[p]).filter(Boolean);
				if (list.length || rest.length) {
					s.busy = false;
					s.submitting = false;
					if (rest.length) s.formError = rest.join(" ");
					s.focus = formByDom(s, list)[0] || null;
					formNotify(s, null);
					return;
				}
				return formSend(s, res && res.issues === void 0 && "value" in res ? res.value : snap, g);
			}).then(void 0, crash);
		} catch (x) {
			crash(x);
			return Promise.resolve();
		}
	}
	function formErrorList(s) {
		const out = [];
		formByDom(s, formEntries(s)).forEach((e) => {
			const v = formView(s, e);
			if (v.error) out.push({
				e,
				msg: v.error
			});
		});
		return out;
	}
	// react/shared/forms.ts
	const FormCtx = react.createContext(null);
	const FormScopeCtx = react.createContext(null);
	function formDev() {
		if (typeof window !== "undefined" && window.__GRID_DEV !== void 0) return !!window.__GRID_DEV;
		return Object.isFrozen(react.createElement("i", null).props);
	}
	function formWarn(s, key, text) {
		if (!formDev() || s.warned[key]) return;
		s.warned[key] = true;
		if (typeof console !== "undefined") console.warn("Grid Form: " + text);
	}
	function formLeafRules(s, path, node) {
		if (!node || typeof node !== "object") return {};
		const hit = s.ruleCache[path];
		if (hit && hit.node === node) return hit.rules;
		const out = {};
		FORM_RULE_KEYS.forEach(function(k) {
			if (node[k] === void 0) return;
			if (k !== "pattern") {
				out[k] = node[k];
				return;
			}
			const c = formRule("pattern", node[k]);
			if (c) out[k] = c;
			else formWarn(s, "pattern:" + path, "the pattern of \"" + path + "\" is not a valid regular expression.");
		});
		s.ruleCache[path] = {
			node,
			rules: out
		};
		return out;
	}
	function formUse(s, select, key) {
		const bump = useState(0)[1];
		const sel = useRef(select);
		sel.current = select;
		const now = select();
		const last = useRef(now);
		last.current = now;
		useEffect(function() {
			if (!s) return;
			function fn() {
				const n = sel.current();
				if (!formShallow(last.current, n)) {
					last.current = n;
					bump(function(x) {
						return x + 1;
					});
				}
			}
			const l = {
				key,
				fn
			};
			s.listeners.push(l);
			fn();
			return function() {
				s.listeners.splice(s.listeners.indexOf(l), 1);
			};
		}, [s, key]);
		return now;
	}
	function useFormField(o) {
		const s = react.useContext(FormCtx), sc = react.useContext(FormScopeCtx);
		const auto = useId(), id = o.id || auto;
		const path = s && sc ? formJoin(sc.prefix, o.name) : o.name;
		const box = useRef(null);
		if (!box.current) box.current = formEntry();
		const e = box.current;
		const vs = useState(function() {
			let init = s && sc ? formGet(sc.initial, o.name) : void 0;
			if (init === void 0) init = o.defaultValue;
			if (init === void 0 && o.empty !== void 0) init = typeof o.empty === "function" ? o.empty() : o.empty;
			if (init === void 0 && s && s.shape) {
				const node = formShapeAt(s.shape, path);
				if (formIsLeaf(node)) init = formTypeEmpty(formLeafType(node));
			}
			return init;
		});
		const controlled = o.value !== void 0;
		const value = o.value !== void 0 ? o.value : vs[0];
		const node = s && s.shape ? formShapeAt(s.shape, path) : void 0;
		e.path = path;
		e.id = id;
		e.value = value;
		e.pick = !!o.pick;
		e.label = typeof o.label === "string" ? o.label : o.name;
		e.rules = formMergeRules(s ? formLeafRules(s, path, formIsLeaf(node) ? node : null) : {}, o.rules);
		e.set = function(v) {
			e.value = v;
			vs[1](v);
		};
		useEffect(function() {
			if (!s) return;
			s.fields[path] = e;
			if (s.shape && !formIsLeaf(formShapeAt(s.shape, path))) formWarn(s, path, "the field \"" + o.name + "\" is not in the schema at \"" + path + "\". Check the name and the Scope or List around it.");
			formStructure(s);
			formNotify(s, null);
			return function() {
				if (s.fields[path] === e) delete s.fields[path];
				formStructure(s);
				formNotify(s, null);
			};
		}, [s, path]);
		useEffect(function() {
			return function() {
				clearTimeout(e.timer);
				e.token++;
			};
		}, []);
		const view = formUse(s, function() {
			return s ? formView(s, e) : FORM_NONE;
		}, e);
		useEffect(function() {
			if (s && s.focus === e && !s.submitting) {
				s.focus = null;
				formFocus(s, e);
			}
			if (s && e.seenBuiltin !== e.builtin) {
				e.seenBuiltin = e.builtin;
				formNotify(s, e);
			}
		});
		return {
			id,
			name: path,
			value,
			error: view.error || void 0,
			checking: view.checking,
			disabled: view.submitting,
			invalid: !!view.error,
			entry: e,
			setValue: function(v) {
				if (!controlled) e.set && e.set(v);
				else e.value = v;
				if (s) formChanged(s, e, e.pick);
			},
			onBlur: function() {
				if (s) formBlur(s, e);
			}
		};
	}
	function useField(name, options) {
		const o = options || {};
		const f = useFormField({
			name,
			id: o.id,
			defaultValue: o.defaultValue,
			rules: o.rules,
			label: o.label,
			pick: o.pick
		});
		return {
			id: f.id,
			name: f.name,
			value: f.value,
			setValue: f.setValue,
			onBlur: f.onBlur,
			error: f.error,
			checking: f.checking,
			disabled: f.disabled,
			invalid: f.invalid
		};
	}
	function useForm() {
		const s = react.useContext(FormCtx);
		if (!s) throw new Error("useForm must be used inside Form");
		const v = formUse(s, function() {
			return {
				submitting: s.submitting,
				submitCount: s.submitCount,
				formError: s.formError
			};
		}, "*");
		return {
			submit: function() {
				return formSubmit(s);
			},
			...formHelpers(s),
			...v
		};
	}
	// core/lib/brazil.ts
	const BR_TOKENS = {
		"0": /[0-9]/,
		"A": /[A-Za-z]/,
		"*": /[0-9A-Za-z]/
	};
	function brToken(tokens, c) {
		if (tokens && Object.prototype.hasOwnProperty.call(tokens, c)) return tokens[c];
		return BR_TOKENS[c];
	}
	function brIsSlot(c, tokens) {
		return !!brToken(tokens, c);
	}
	function brAccepts(slot, ch, tokens) {
		var _brToken;
		return !!((_brToken = brToken(tokens, slot)) === null || _brToken === void 0 ? void 0 : _brToken.test(ch));
	}
	function brResolve(mask, s) {
		return typeof mask === "function" ? mask(s) : mask;
	}
	function brSlots(m, tokens) {
		return m.split("").filter((c) => brIsSlot(c, tokens));
	}
	function brCleanWith(m, text, upper, tokens) {
		const slots = brSlots(m, tokens);
		let raw = "";
		for (let i = 0; i < text.length; i++) {
			const ch = text.charAt(i);
			if (raw.length < slots.length && brAccepts(slots[raw.length], ch, tokens)) raw += upper ? ch.toUpperCase() : ch;
		}
		return raw;
	}
	function brClean(mask, text, upper, tokens) {
		const m = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ""));
		const raw = brCleanWith(m, text, upper, tokens);
		const m2 = brResolve(mask, raw);
		return m2 === m ? raw : brCleanWith(m2, text, upper, tokens);
	}
	function brFormat(mask, text, upper, tokens) {
		const raw = brClean(mask, text, upper, tokens), m = brResolve(mask, raw);
		let out = "", k = 0;
		for (let i = 0; i < m.length && k < raw.length; i++) {
			const c = m.charAt(i);
			if (brIsSlot(c, tokens)) out += raw.charAt(k++);
			else out += c;
		}
		return out;
	}
	function brDigits(s) {
		return String(s == null ? "" : s).replace(/\D/g, "");
	}
	const BR_CPF_MASK = "000.000.000-00";
	function isCpf(value) {
		const d = brDigits(value);
		if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
		for (let t = 9; t < 11; t++) {
			let s = 0;
			for (let i = 0; i < t; i++) s += +d.charAt(i) * (t + 1 - i);
			if (s * 10 % 11 % 10 !== +d.charAt(t)) return false;
		}
		return true;
	}
	function formatCpf(value) {
		return brFormat(BR_CPF_MASK, String(value == null ? "" : value));
	}
	const BR_CNPJ_MASK = "**.***.***/****-00";
	const BR_CNPJ_W1 = [
		5,
		4,
		3,
		2,
		9,
		8,
		7,
		6,
		5,
		4,
		3,
		2
	];
	const BR_CNPJ_W2 = [
		6,
		5,
		4,
		3,
		2,
		9,
		8,
		7,
		6,
		5,
		4,
		3,
		2
	];
	function brCnpjDv(chars, weights) {
		let s = 0;
		for (let i = 0; i < weights.length; i++) s += (chars.charCodeAt(i) - 48) * weights[i];
		const r = s % 11;
		return r < 2 ? 0 : 11 - r;
	}
	function isCnpj(value) {
		const c = String(value == null ? "" : value).toUpperCase().replace(/[^0-9A-Z]/g, "");
		if (!/^[0-9A-Z]{12}[0-9]{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
		return brCnpjDv(c, BR_CNPJ_W1) === +c.charAt(12) && brCnpjDv(c, BR_CNPJ_W2) === +c.charAt(13);
	}
	function formatCnpj(value) {
		return brFormat(BR_CNPJ_MASK, String(value == null ? "" : value), true);
	}
	const BR_CEP_MASK = "00000-000";
	function formatCep(value) {
		return brFormat(BR_CEP_MASK, String(value == null ? "" : value));
	}
	function brPhoneMask(raw) {
		return raw.length > 10 ? "(00) 00000-0000" : "(00) 0000-0000";
	}
	function brPhoneStrip(text, paste) {
		const t = String(text == null ? "" : text), d = brDigits(t);
		if (/^\s*\+\s*55/.test(t) || paste && d.length > 11 && d.slice(0, 2) === "55") return d.slice(2);
		return t;
	}
	function formatPhone(value) {
		return brFormat(brPhoneMask, brPhoneStrip(value, true));
	}
	// core/lib/pwa.ts
	let pwaDeferred = null;
	let pwaListening = false;
	let pwaSubs = [];
	function pwaWin() {
		return typeof window !== "undefined" ? window : null;
	}
	function pwaEmit() {
		pwaSubs.slice().forEach((f) => {
			f();
		});
	}
	function pwaSubscribe(f) {
		pwaSubs.push(f);
		return () => {
			pwaSubs = pwaSubs.filter((x) => x !== f);
		};
	}
	function pwaB64(key) {
		const pad = "=".repeat((4 - key.length % 4) % 4);
		const raw = atob((key + pad).replace(/-/g, "+").replace(/_/g, "/"));
		const out = new Uint8Array(raw.length);
		for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
		return out;
	}
	function pwaWhenReady(url) {
		const sw = navigator.serviceWorker;
		return sw.getRegistration().then((r) => r || pwa.registerServiceWorker(url)).then(() => sw.ready);
	}
	const pwa = {
		init() {
			const w = pwaWin();
			if (!w || pwaListening) return;
			pwaListening = true;
			w.addEventListener("beforeinstallprompt", (e) => {
				e.preventDefault();
				pwaDeferred = e;
				pwaEmit();
			});
			w.addEventListener("appinstalled", () => {
				pwaDeferred = null;
				pwaEmit();
			});
		},
		isStandalone() {
			const w = pwaWin();
			if (!w) return false;
			const mq = (q) => !!(w.matchMedia && w.matchMedia(q).matches);
			return mq("(display-mode: standalone)") || mq("(display-mode: fullscreen)") || "standalone" in w.navigator && w.navigator.standalone === true;
		},
		platform() {
			const w = pwaWin();
			if (!w) return "desktop";
			const n = w.navigator, ua = n.userAgent || "";
			if (/iPhone|iPad|iPod/.test(ua) || n.platform === "MacIntel" && n.maxTouchPoints > 1) return "ios";
			if (/Android/i.test(ua)) return "android";
			return "desktop";
		},
		canPromptInstall() {
			return !!pwaDeferred;
		},
		promptInstall() {
			const e = pwaDeferred;
			if (!e) return Promise.resolve("unavailable");
			pwaDeferred = null;
			pwaEmit();
			return Promise.resolve(e.prompt()).then(() => e.userChoice).then((c) => c && c.outcome || "dismissed");
		},
		notificationsSupported() {
			const w = pwaWin();
			return !!w && "Notification" in w;
		},
		notificationPermission() {
			const w = pwaWin();
			return w && "Notification" in w ? w.Notification.permission : "unsupported";
		},
		requestNotifications() {
			const w = pwaWin();
			if (!w || !("Notification" in w)) return Promise.resolve("unsupported");
			return new Promise((resolve) => {
				const r = w.Notification.requestPermission(resolve);
				if (r && typeof r.then === "function") r.then(resolve);
			});
		},
		registerServiceWorker(url, options) {
			const w = pwaWin();
			if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
			return w.navigator.serviceWorker.register(url || "/sw.js", options);
		},
		subscribePush(opts) {
			const w = pwaWin();
			if (!w || !w.navigator.serviceWorker || !("PushManager" in w)) return Promise.reject(/* @__PURE__ */ new Error("Push is not supported in this browser"));
			if (!opts || !opts.vapidPublicKey) return Promise.reject(/* @__PURE__ */ new Error("vapidPublicKey is required"));
			return pwaWhenReady(opts.serviceWorkerUrl).then((reg) => {
				return reg.pushManager.getSubscription().then((sub) => {
					return sub || reg.pushManager.subscribe({
						userVisibleOnly: true,
						applicationServerKey: pwaB64(opts.vapidPublicKey)
					});
				});
			}).then((sub) => sub.toJSON());
		},
		unsubscribePush() {
			const w = pwaWin();
			if (!w || !w.navigator.serviceWorker) return Promise.resolve(null);
			return w.navigator.serviceWorker.getRegistration().then((reg) => {
				return reg ? reg.pushManager.getSubscription() : null;
			}).then((sub) => {
				if (!sub) return null;
				const json = sub.toJSON();
				return sub.unsubscribe().then(() => json);
			});
		},
		showNotification(title, options) {
			const w = pwaWin();
			if (!w || !("Notification" in w) || w.Notification.permission !== "granted") return Promise.resolve(false);
			const sw = w.navigator.serviceWorker;
			return (sw ? sw.getRegistration() : Promise.resolve(null)).then((reg) => {
				if (reg) return reg.showNotification(title, options).then(() => true);
				new w.Notification(title, options);
				return true;
			});
		}
	};
	function pwaRecall(key, days) {
		try {
			const at = Number(localStorage.getItem(key));
			return !!at && Date.now() - at < days * 864e5;
		} catch (e) {
			return false;
		}
	}
	function pwaRemember(key) {
		try {
			localStorage.setItem(key, String(Date.now()));
		} catch (e) {}
	}
	// react/shared/hooks.ts
	const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : react.useLayoutEffect;
	function useDismiss(ref, open, close) {
		useEffect(function() {
			if (!open) return;
			function onDown(e) {
				if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) close();
			}
			document.addEventListener("pointerdown", onDown);
			return function() {
				document.removeEventListener("pointerdown", onDown);
			};
		}, [open]);
	}
	function useControlled(value, initial) {
		const st = useState(initial);
		const ctl = value !== void 0;
		return [ctl ? value : st[0], function(v) {
			if (!ctl) st[1](v);
		}];
	}
	function useRoving(items, value, pick) {
		return function(e) {
			const en = items.filter(function(t) {
				return !t.disabled;
			});
			const i = en.findIndex(function(t) {
				return t.value === value;
			});
			let n;
			if (e.key === "ArrowRight" || e.key === "ArrowDown") n = en[(i + 1) % en.length];
			else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = en[(i - 1 + en.length) % en.length];
			else if (e.key === "Home") n = en[0];
			else if (e.key === "End") n = en[en.length - 1];
			if (!n) return;
			e.preventDefault();
			pick(n.value);
			const b = e.currentTarget.querySelector("[data-v=\"" + n.value + "\"]");
			if (b) b.focus();
		};
	}
	// react/components/Accordion/Accordion.ts
	function Accordion(p) {
		const multi = p.type === "multiple", auto = useId();
		const [value, setValue] = useControlled(p.value, p.defaultValue != null ? p.defaultValue : multi ? [] : null);
		function isOpen(v) {
			return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v;
		}
		function toggle(v) {
			if (p.type === "multiple") {
				const cur = Array.isArray(value) ? value : [];
				const nv = isOpen(v) ? cur.filter(function(x) {
					return x !== v;
				}) : cur.concat(v);
				setValue(nv);
				if (p.onChange) p.onChange(nv);
			} else {
				const nv = isOpen(v) ? null : v;
				setValue(nv);
				if (p.onChange) p.onChange(nv);
			}
		}
		return h("div", { className: cx("gds-accordion", p.className) }, (p.items || []).map(function(it) {
			const open = isOpen(it.value), id = auto + it.value;
			return h("div", {
				key: it.value,
				className: cx("gds-acc-item", open && "is-open")
			}, h("h3", { className: "gds-acc-h" }, h("button", {
				type: "button",
				id: id + "b",
				className: "gds-acc-trigger",
				"aria-expanded": open,
				"aria-controls": id + "p",
				disabled: it.disabled,
				onClick: function() {
					toggle(it.value);
				}
			}, h("span", null, it.title), h(Icon, {
				name: "caret",
				className: "gds-acc-icon"
			}))), h(AccordionPanel, {
				id: id + "p",
				labelledBy: id + "b",
				open
			}, it.content));
		}));
	}
	function AccordionPanel(p) {
		const ref = useRef(null);
		useEffect(function() {
			if (ref.current) ref.current.inert = !p.open;
		}, [p.open]);
		return h("div", {
			ref,
			id: p.id,
			role: "region",
			"aria-labelledby": p.labelledBy,
			className: "gds-acc-panel"
		}, h("div", { className: "gds-acc-inner" }, h("div", { className: "gds-acc-content" }, p.children)));
	}
	// core/lib/layout.ts
	function mobileSnapPx(s, H, auto) {
		const px = s === "auto" ? auto : typeof s === "number" ? s : /%$/.test(s) ? H * parseFloat(s) / 100 : parseFloat(s);
		return Math.max(0, Math.min(H, px));
	}
	function resizableInit(panels, given) {
		let free = 0, fixed = 0;
		const sizes = panels.map((c, i) => {
			const v = given && given[i] != null ? given[i] : c.props.defaultSize;
			if (v == null) free++;
			else fixed += v;
			return v == null ? null : v;
		});
		const each = free ? Math.max(0, 100 - fixed) / free : 0;
		const filled = sizes.map((v) => v == null ? each : v);
		const sum = filled.reduce((a, b) => a + b, 0) || 1;
		return filled.map((v) => v * 100 / sum);
	}
	function resizableRange(base, lims, i) {
		const sum = base[i] + base[i + 1];
		const lo = Math.max(lims[i].min, sum - lims[i + 1].max), hi = Math.min(lims[i].max, sum - lims[i + 1].min);
		return hi < lo ? {
			lo: base[i],
			hi: base[i]
		} : {
			lo,
			hi
		};
	}
	function resizableSplit(base, lims, i, want) {
		const r = resizableRange(base, lims, i), sum = base[i] + base[i + 1];
		const a = Math.max(r.lo, Math.min(r.hi, want)), next = base.slice();
		next[i] = a;
		next[i + 1] = sum - a;
		return next;
	}
	// react/shared/i18n.ts
	const StringsCtx = react.createContext({
		strings: null,
		locale: void 0
	});
	function useT() {
		const s = react.useContext(StringsCtx).strings;
		const en = STR_EN;
		return function(key, arg) {
			const own = !!s && s[key] != null, src = own && s ? s : en;
			let v = own && s ? s[key] : typeof arg === "string" ? arg : en[key];
			if (v == null) return key;
			if (!arg || typeof arg !== "object") return v;
			const one = src[key + ".one"];
			if (arg.n === 1 && one != null) v = one;
			return gridFmt(v, arg);
		};
	}
	function useLocale(prop) {
		return prop || react.useContext(StringsCtx).locale;
	}
	// react/components/Spinner/Spinner.ts
	function Spinner(p) {
		const t = useT();
		const label = p.label === void 0 ? t("spinner.loading") : p.label;
		return h("span", {
			className: cx("gds-spinner", "gds-spinner--" + (p.size || "md"), p.className),
			role: label ? "status" : void 0,
			"aria-label": label || void 0,
			"aria-hidden": label ? void 0 : true
		}, h("i"), h("i"), h("i"), h("i"));
	}
	// react/components/Button/Button.ts
	function Button(p) {
		const rest = omit(p, [
			"variant",
			"size",
			"loading",
			"icon",
			"className",
			"children",
			"disabled"
		]);
		return h("button", {
			type: "button",
			...rest,
			className: cx("gds-btn", "gds-btn--" + (p.variant || "secondary"), "gds-btn--" + (p.size || "md"), p.loading && "is-loading", p.className),
			disabled: p.disabled || p.loading,
			"aria-busy": p.loading || void 0
		}, p.loading ? h(Spinner, {
			size: "sm",
			label: null
		}) : p.icon ? h(Icon, { name: p.icon }) : null, p.children);
	}
	// react/components/IconButton/IconButton.ts
	function IconButton(p) {
		const rest = omit(p, ["icon"]);
		return h(Button, {
			...rest,
			className: cx("gds-btn--icon", p.className)
		}, h(Icon, { name: p.icon }));
	}
	// react/components/BottomSheet/BottomSheet.ts
	function BottomSheet(p) {
		const t = useT();
		const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
		const [snap, setSnapRaw] = useControlled(p.snap, p.defaultSnap || 0);
		const [dragH, setDragH] = useState(null);
		const overlay = useRef(null), panel = useRef(null), back = useRef(null), drag = useRef(null), moved = useRef(false), dragEnd = useRef(0), auto = useId();
		const snaps = p.snapPoints && p.snapPoints.length ? p.snapPoints : ["50%"];
		const idx = Math.max(0, Math.min(snaps.length - 1, snap));
		function setOpen(v) {
			setOpenRaw(v);
			if (p.onOpenChange) p.onOpenChange(v);
		}
		function setSnap(i) {
			setSnapRaw(i);
			if (p.onSnapChange) p.onSnapChange(i);
		}
		function close() {
			setOpen(false);
		}
		useEffect(function() {
			const pn = panel.current;
			if (!open || !pn) return;
			const active = document.activeElement;
			back.current = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
			(pn.querySelector("[data-autofocus]") || pn).focus({ preventScroll: true });
			const root = document.documentElement, prev = root.style.overflow;
			if (!p.contained) root.style.overflow = "hidden";
			return function() {
				root.style.overflow = prev;
				if (back.current && back.current.focus) back.current.focus();
			};
		}, [open]);
		function onKey(e) {
			if (e.key === "Escape") {
				e.stopPropagation();
				close();
				return;
			}
			if (e.key !== "Tab" || !panel.current) return;
			const f = panel.current.querySelectorAll("button:not(:disabled), input:not(:disabled), select, textarea, a[href], [tabindex=\"0\"]");
			if (!f.length) return;
			const first = f[0], last = f[f.length - 1];
			if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
				e.preventDefault();
				last.focus();
			} else if (!e.shiftKey && document.activeElement === last) {
				e.preventDefault();
				first.focus();
			}
		}
		function px() {
			if (!overlay.current || !panel.current) return null;
			const H = overlay.current.clientHeight, nat = panel.current.offsetHeight;
			return {
				H,
				h: panel.current.offsetHeight,
				list: snaps.map(function(s) {
					return mobileSnapPx(s, H, nat);
				})
			};
		}
		function onDown(e) {
			const tg = e.target instanceof Element ? e.target : null;
			if (e.button > 0 || tg && tg.closest("button") && !tg.closest("[data-handle]")) return;
			const m = px();
			if (!m) return;
			drag.current = {
				y0: e.clientY,
				h0: m.h,
				list: m.list,
				lastY: e.clientY,
				lastT: e.timeStamp,
				v: 0
			};
			moved.current = false;
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch (err) {}
		}
		function onMove(e) {
			const d = drag.current;
			if (!d) return;
			const dy = e.clientY - d.y0;
			if (Math.abs(dy) >= 4) moved.current = true;
			if (!moved.current) return;
			const dt = Math.max(e.timeStamp - d.lastT, 1);
			d.v = Math.max(-3, Math.min(3, (e.clientY - d.lastY) / dt));
			d.lastY = e.clientY;
			d.lastT = e.timeStamp;
			setDragH(Math.max(0, Math.min(Math.max(...d.list), d.h0 - dy)));
		}
		function onUp(e) {
			const d = drag.current;
			drag.current = null;
			try {
				e.currentTarget.releasePointerCapture(e.pointerId);
			} catch (err) {}
			if (!d || !moved.current) {
				setDragH(null);
				return;
			}
			dragEnd.current = performance.now();
			const fin = Math.max(0, Math.min(Math.max(...d.list), d.h0 - (e.clientY - d.y0))) - d.v * 120;
			let best = -1, bd = Math.abs(fin);
			d.list.forEach(function(s, i) {
				if (Math.abs(fin - s) < bd) {
					bd = Math.abs(fin - s);
					best = i;
				}
			});
			setDragH(null);
			if (best < 0) {
				close();
				return;
			}
			if (best !== idx) setSnap(best);
		}
		function onCancel() {
			drag.current = null;
			setDragH(null);
		}
		function stepSnap(dir) {
			const n = Math.max(0, Math.min(snaps.length - 1, idx + dir));
			if (n !== idx) setSnap(n);
		}
		function onHandleKey(e) {
			if (e.key === "ArrowUp") {
				e.preventDefault();
				stepSnap(1);
			} else if (e.key === "ArrowDown") {
				e.preventDefault();
				stepSnap(-1);
			}
		}
		function onHandleClick() {
			if (performance.now() - dragEnd.current < 100) return;
			setSnap((idx + 1) % snaps.length);
		}
		const snapCss = snaps[idx];
		const height = dragH != null ? dragH + "px" : snapCss === "auto" ? "auto" : typeof snapCss === "number" ? snapCss + "px" : snapCss;
		const resizable = snaps.length > 1;
		return h(react.Fragment, null, p.trigger && react.cloneElement(p.trigger, {
			onClick: function() {
				setOpen(true);
			},
			"aria-haspopup": "dialog"
		}), open && h("div", {
			ref: overlay,
			className: cx("gds-mob-scrim", p.contained && "is-contained"),
			onPointerDown: function(e) {
				if (e.target === e.currentTarget) close();
			}
		}, h("div", {
			ref: panel,
			role: "dialog",
			"aria-modal": true,
			"aria-labelledby": p.title ? auto + "t" : void 0,
			"aria-label": p.title ? void 0 : p.label,
			tabIndex: -1,
			className: cx("gds-mob-sheet", dragH != null && "is-drag", p.className),
			style: { height },
			onKeyDown: onKey
		}, h("div", {
			className: "gds-mob-sheet-head",
			onPointerDown: onDown,
			onPointerMove: onMove,
			onPointerUp: onUp,
			onPointerCancel: onCancel
		}, resizable ? h("button", {
			type: "button",
			className: "gds-mob-grab",
			"data-handle": true,
			"aria-label": t("mobile.sheet.resize", "Resize sheet"),
			onClick: onHandleClick,
			onKeyDown: onHandleKey
		}, h("span", { className: "gds-mob-grab-bar" })) : h("div", {
			className: "gds-mob-grab",
			"data-handle": true,
			"aria-hidden": true
		}, h("span", { className: "gds-mob-grab-bar" })), (p.title || p.hideClose !== true) && h("div", { className: "gds-mob-sheet-bar" }, p.title ? h("h2", {
			id: auto + "t",
			className: "gds-mob-sheet-title"
		}, p.title) : h("span", { className: "gds-mob-sheet-title" }), p.hideClose !== true && h(IconButton, {
			icon: "close",
			variant: "ghost",
			className: "gds-mob-act",
			"aria-label": t("mobile.sheet.close", "Close"),
			onClick: close
		}))), h("div", { className: cx("gds-mob-sheet-body", p.padded && "is-padded") }, typeof p.children === "function" ? p.children(close) : p.children), p.footer && h("footer", { className: "gds-mob-sheet-foot" }, typeof p.footer === "function" ? p.footer(close) : p.footer))));
	}
	// react/components/ActionSheet/ActionSheet.ts
	function ActionSheet(p) {
		const t = useT();
		const actions = p.actions || [];
		const first = actions.findIndex(function(a) {
			return !a.disabled;
		});
		return h(BottomSheet, {
			open: p.open,
			defaultOpen: p.defaultOpen,
			onOpenChange: p.onOpenChange,
			trigger: p.trigger,
			contained: p.contained,
			title: p.title,
			label: p.label,
			snapPoints: ["auto"],
			hideClose: true,
			className: cx("gds-mob-actions", p.className),
			children: function(close) {
				return [
					p.description && h("p", {
						key: "d",
						className: "gds-mob-actions-desc"
					}, p.description),
					h("ul", {
						key: "a",
						className: "gds-mob-actions-list"
					}, actions.map(function(a, i) {
						const props = {
							type: "button",
							disabled: a.disabled,
							"data-autofocus": i === first ? true : void 0,
							className: cx("gds-mob-action", a.tone === "danger" && "is-danger"),
							onClick: function() {
								close();
								if (a.onSelect) a.onSelect();
								else if (p.onSelect) p.onSelect(a);
							}
						};
						return h("li", { key: i }, h("button", props, a.icon && h(Icon, {
							name: a.icon,
							size: 20
						}), a.label));
					})),
					h("button", {
						key: "c",
						type: "button",
						className: "gds-mob-action gds-mob-cancel",
						onClick: close
					}, p.cancelLabel || t("mobile.action.cancel", "Cancel"))
				];
			}
		});
	}
	// core/lib/dates.ts
	function chatTime(d, locale) {
		return d.toLocaleTimeString(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
	}
	function dateRangeIndex(d) {
		return d.getFullYear() * 12 + d.getMonth();
	}
	function dateRangeFirst(d) {
		return new Date(d.getFullYear(), d.getMonth(), 1);
	}
	function dateRangePresets(t) {
		const now = /* @__PURE__ */ new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		return [
			{
				label: t("dateRange.today"),
				value: {
					start: toISO(today),
					end: toISO(today)
				}
			},
			{
				label: t("dateRange.last7"),
				value: {
					start: toISO(addDays(today, -6)),
					end: toISO(today)
				}
			},
			{
				label: t("dateRange.last30"),
				value: {
					start: toISO(addDays(today, -29)),
					end: toISO(today)
				}
			},
			{
				label: t("dateRange.thisMonth"),
				value: {
					start: toISO(dateRangeFirst(today)),
					end: toISO(new Date(today.getFullYear(), today.getMonth() + 1, 0))
				}
			},
			{
				label: t("dateRange.lastMonth"),
				value: {
					start: toISO(new Date(today.getFullYear(), today.getMonth() - 1, 1)),
					end: toISO(new Date(today.getFullYear(), today.getMonth(), 0))
				}
			}
		];
	}
	function timeMinutes(s) {
		const m = /^(\d\d):(\d\d)$/.exec(s || "");
		return m ? +m[1] * 60 + +m[2] : null;
	}
	function schedCount(t, n) {
		return n === 1 ? t("schedule.events.one", "1 event") : gridFmt(t("schedule.events", "{n} events"), { n });
	}
	const NOTIFY_KEYS = [
		"ArrowDown",
		"ArrowUp",
		"ArrowRight",
		"ArrowLeft",
		"Home",
		"End"
	];
	function notifyDate(v) {
		if (v == null) return null;
		const d = v instanceof Date ? v : new Date(v);
		return isNaN(d.getTime()) ? null : d;
	}
	function notifyAgo(d, now, locale) {
		const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
		const s = (d.getTime() - now.getTime()) / 1e3, a = Math.abs(s), sign = s < 0 ? -1 : 1;
		function span(div) {
			return sign * Math.max(1, Math.floor(a / div));
		}
		if (a < 45) return rtf.format(0, "second");
		if (a < 3600) return rtf.format(span(60), "minute");
		if (a < 86400) return rtf.format(span(3600), "hour");
		if (a < 604800) return rtf.format(span(86400), "day");
		return d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? {
			day: "numeric",
			month: "short"
		} : {
			day: "numeric",
			month: "short",
			year: "numeric"
		});
	}
	function notifyGroups(items, now, locale, t) {
		const groups = [];
		items.forEach((it) => {
			const d = notifyDate(it.time), key = d ? toISO(d) : "";
			let last = groups[groups.length - 1];
			if (!last || last.key !== key) {
				let label = "";
				if (d) label = sameDay(d, now) ? t("notify.today", "Today") : sameDay(d, addDays(now, -1)) ? t("notify.yesterday", "Yesterday") : d.toLocaleDateString(locale, d.getFullYear() === now.getFullYear() ? {
					day: "numeric",
					month: "long"
				} : {
					day: "numeric",
					month: "long",
					year: "numeric"
				});
				last = {
					key,
					label,
					items: []
				};
				groups.push(last);
			}
			last.items.push(it);
		});
		return groups;
	}
	const SCHED_SLOT_PX = {
		15: 18,
		30: 28,
		60: 44
	};
	const NUDGE_KEYS = [
		"ArrowUp",
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight"
	];
	const SCHED_ICON = {
		warning: "schedule",
		danger: "cancel"
	};
	function schedDate(v) {
		if (!v) return null;
		if (v instanceof Date) return new Date(v.getTime());
		const m = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(v);
		return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
	}
	function schedStr(d) {
		return toISO(d) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
	}
	function schedDay(d) {
		return new Date(d.getFullYear(), d.getMonth(), d.getDate());
	}
	function schedAt(day, min) {
		return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, min);
	}
	function schedWall(d) {
		return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes());
	}
	function schedDiff(a, b) {
		return Math.round((schedWall(a) - schedWall(b)) / 6e4);
	}
	function schedMin(d, day) {
		return Math.round((schedWall(d) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 6e4);
	}
	function schedAdd(d, min) {
		return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes() + min);
	}
	function schedKey(id, col) {
		return id + "@" + col.key;
	}
	function schedNorm(events) {
		return (events || []).map((ev) => {
			const s = schedDate(ev.start), e = schedDate(ev.end) || s;
			return s && e && {
				ev,
				id: String(ev.id),
				s,
				e: e < s ? s : e,
				allDay: !!ev.allDay,
				rid: ev.resourceId
			};
		}).filter((x) => !!x);
	}
	function schedCmp(a, b) {
		return +b.allDay - +a.allDay || a.s.getTime() - b.s.getTime() || a.e.getTime() - b.e.getTime();
	}
	function schedLast(it) {
		const d = schedDay(it.e);
		return !it.allDay && it.e > it.s && it.e.getTime() === d.getTime() ? addDays(d, -1) : d;
	}
	function schedOn(it, day) {
		return schedDay(it.s) <= day && day <= schedLast(it);
	}
	function schedStatus(t, ev, neutral) {
		const tone = ev.tone || "neutral";
		if (ev.status) return ev.status;
		if (tone === "warning") return t("schedule.pending", "Pending");
		if (tone === "danger") return t("schedule.cancelled", "Cancelled");
		return neutral ? t("schedule.confirmed", "Confirmed") : "";
	}
	function schedRange(tf, it) {
		if (it.allDay) return "";
		return it.e > it.s ? tf.format(it.s) + " - " + tf.format(it.e) : tf.format(it.s);
	}
	function schedLayout(segs) {
		const list = segs.slice().sort((a, b) => a.s - b.s || b.e - a.e);
		let cluster = [], ends = [], clusterEnd = 0;
		function flush() {
			cluster.forEach((x) => {
				x.cols = ends.length;
			});
			cluster = [];
			ends = [];
		}
		list.forEach((x) => {
			if (cluster.length && x.s >= clusterEnd) flush();
			let c = 0;
			while (c < ends.length && ends[c] > x.s) c++;
			ends[c] = x.e;
			x.col = c;
			cluster.push(x);
			clusterEnd = cluster.length === 1 ? x.e : Math.max(clusterEnd, x.e);
		});
		flush();
	}
	function schedSegs(items, col, r0, r1) {
		const out = [];
		items.forEach((it) => {
			if (it.allDay || col.rid !== void 0 && it.rid !== col.rid) return;
			const s = schedMin(it.s, col.date), e = Math.max(schedMin(it.e, col.date), s + 15);
			if (e <= r0 || s >= r1) return;
			out.push({
				it,
				s: Math.max(s, r0),
				e: Math.min(e, r1),
				bot: e > r1
			});
		});
		return out;
	}
	function schedOff(col, p, r0, r1) {
		const out = [];
		function pct(m) {
			return Math.max(0, Math.min(100, (m - r0) / (r1 - r0) * 100));
		}
		if (p.workDays && p.workDays.indexOf(col.date.getDay()) < 0) return [[0, 100]];
		if (p.workStart != null && p.workStart * 60 > r0) out.push([0, pct(p.workStart * 60)]);
		if (p.workEnd != null && p.workEnd * 60 < r1) out.push([pct(p.workEnd * 60), 100]);
		return out;
	}
	function toISO(d) {
		return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
	}
	function fromISO(s) {
		if (!s) return null;
		const a = s.split("-");
		return new Date(+a[0], +a[1] - 1, +a[2]);
	}
	function sameDay(a, b) {
		return !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
	}
	function addDays(d, n) {
		return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
	}
	function addMonths(d, n) {
		const x = new Date(d.getFullYear(), d.getMonth() + n, 1);
		const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate();
		return new Date(x.getFullYear(), x.getMonth(), Math.min(d.getDate(), last));
	}
	// react/components/Badge/Badge.ts
	function Badge(p) {
		return h("span", { className: cx("gds-badge", "gds-badge--" + (p.tone || "neutral"), p.className) }, p.dot && h("span", {
			className: "gds-badge-dot",
			"aria-hidden": true
		}), p.children);
	}
	// core/lib/hold.ts
	const HOLD_MS = 300;
	const HOLD_SLOP = 8;
	let activeHold = null;
	function holdBlock(ev) {
		if (activeHold && activeHold.armed && ev.cancelable) ev.preventDefault();
	}
	function dragHold(e, card, immediate) {
		const el = e.target, x = e.clientX, y = e.clientY;
		const hold = {
			armed: immediate || e.pointerType !== "touch",
			t: 0,
			slipped(ev) {
				const dx = ev.clientX - x, dy = ev.clientY - y;
				return !hold.armed && Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP;
			},
			end() {
				clearTimeout(hold.t);
				card.classList.remove("is-armed");
				if (el) el.removeEventListener("touchmove", holdBlock);
				if (activeHold === hold) activeHold = null;
			}
		};
		activeHold = hold;
		if (!hold.armed) hold.t = setTimeout(() => {
			hold.armed = true;
			card.classList.add("is-armed");
			if (el) el.addEventListener("touchmove", holdBlock, { passive: false });
		}, HOLD_MS);
		return hold;
	}
	// react/shared/hold.ts
	function useHoldGuard(ref) {
		useEffect(function() {
			const el = ref.current;
			if (!el) return;
			el.addEventListener("touchmove", holdBlock, { passive: false });
			return function() {
				el.removeEventListener("touchmove", holdBlock);
			};
		}, []);
	}
	// react/shared/dates.ts
	const schedIcons = SCHED_ICON;
	function useSchedNow(prop) {
		const cs = useState(function() {
			return /* @__PURE__ */ new Date();
		}), clock = cs[0], setClock = cs[1], fixed = !!prop;
		useEffect(function() {
			if (fixed) return;
			const id = setInterval(function() {
				setClock(/* @__PURE__ */ new Date());
			}, 6e4);
			return function() {
				clearInterval(id);
			};
		}, [fixed]);
		return schedDate(prop) || clock;
	}
	function SchedGrid(p) {
		const t = useT(), locale = useLocale(p.locale), auto = useId();
		const slot = p.slot || 30, canEdit = !p.readOnly;
		const r0 = (p.startHour == null ? 8 : p.startHour) * 60, r1 = Math.min(24, p.endHour == null ? 18 : p.endHour) * 60, range = r1 - r0;
		const slotPx = SCHED_SLOT_PX[slot] || 28, hourPx = slotPx * 60 / slot;
		const tf = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const df = new Intl.DateTimeFormat(locale, {
			weekday: "short",
			day: "numeric",
			month: "short"
		});
		const cols = p.cols, now = p.now;
		const ds = useState(null), drag = ds[0], setDrag = ds[1];
		const as = useState(null), active = as[0], setActive = as[1];
		const ms = useState(""), msg = ms[0], setMsg = ms[1];
		const rootRef = useRef(null), colEls = useRef([]), els = useRef({}), nav = useRef([]);
		const focusId = useRef(null), dragged = useRef(false), latest = useRef(null), stopDrag = useRef(null);
		useHoldGuard(rootRef);
		useEffect(function() {
			return function() {
				if (stopDrag.current) stopDrag.current();
			};
		}, []);
		useIsoLayoutEffect(function() {
			const id = focusId.current;
			if (id == null) return;
			focusId.current = null;
			const k = Object.keys(els.current).find(function(x) {
				return els.current[x].getAttribute("data-eid") === id;
			});
			if (k) els.current[k].focus({ preventScroll: true });
		});
		const shown = drag && drag.kind !== "create" ? p.items.map(function(it) {
			return it.id === drag.id ? {
				...it,
				s: drag.s,
				e: drag.e,
				rid: drag.rid
			} : it;
		}) : p.items;
		const data = cols.map(function(col) {
			const segs = schedSegs(shown, col, r0, r1);
			schedLayout(segs);
			return {
				col,
				segs,
				all: shown.filter(function(it) {
					return it.allDay && schedOn(it, col.date) && (col.rid === void 0 || it.rid === col.rid);
				}).sort(schedCmp),
				off: schedOff(col, p, r0, r1)
			};
		});
		const hasAll = p.allDayRow || data.some(function(c) {
			return c.all.length;
		});
		nav.current = data.map(function(c) {
			const timed = c.segs.slice().sort(function(a, b) {
				return a.s - b.s || a.e - b.e;
			});
			return c.all.map(function(it) {
				return {
					key: schedKey(it.id, c.col),
					s: -1
				};
			}).concat(timed.map(function(sg) {
				return {
					key: schedKey(sg.it.id, c.col),
					s: sg.s
				};
			}));
		});
		let activeKey = "";
		if (nav.current.some(function(l) {
			return l.some(function(x) {
				return x.key === active;
			});
		})) activeKey = active || "";
		else nav.current.some(function(l) {
			if (l.length) {
				activeKey = l[0].key;
				return true;
			}
			return false;
		});
		function openEv(ev) {
			if (p.onOpen) p.onOpen(ev);
		}
		function rect(ci) {
			return colEls.current[ci].getBoundingClientRect();
		}
		function rawAt(ci, y) {
			const r = rect(ci);
			return r0 + clamp((y - r.top) / r.height) * range;
		}
		function snap(m) {
			return Math.round(m / slot) * slot;
		}
		function floorSlot(m) {
			return Math.min(Math.floor(m / slot) * slot, r1 - slot);
		}
		function nearest(x) {
			let ci = 0, best = 1e400;
			colEls.current.forEach(function(el, i) {
				const r = el.getBoundingClientRect(), d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
				if (d < best) {
					best = d;
					ci = i;
				}
			});
			return ci;
		}
		function track(e, el, handlers) {
			const pid = e.pointerId, sx = e.clientX, sy = e.clientY;
			let started = false;
			const hold = dragHold(e, el, false);
			dragged.current = false;
			function stop() {
				window.removeEventListener("pointermove", move);
				window.removeEventListener("pointerup", up);
				window.removeEventListener("pointercancel", up);
				window.removeEventListener("keydown", key);
				hold.end();
				document.body.classList.remove("gds-dragging");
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
					try {
						if (rootRef.current) rootRef.current.setPointerCapture(pid);
					} catch (err) {}
					document.body.classList.add("gds-dragging");
				}
				ev.preventDefault();
				handlers.move(ev.clientX, ev.clientY);
			}
			function up(ev) {
				if (ev.pointerId !== pid) return;
				stop();
				handlers.end(ev.type === "pointercancel", started);
			}
			function key(ev) {
				if (ev.key !== "Escape") return;
				stop();
				handlers.end(true, started);
			}
			window.addEventListener("pointermove", move, { passive: false });
			window.addEventListener("pointerup", up);
			window.addEventListener("pointercancel", up);
			window.addEventListener("keydown", key);
			stopDrag.current = stop;
		}
		function onColDown(e, ci) {
			if (e.button !== 0 || !canEdit || e.target instanceof Element && e.target.closest(".gds-sched-ev, .gds-sched-chip")) return;
			const col = cols[ci], a = floorSlot(rawAt(ci, e.clientY));
			track(e, colEls.current[ci], {
				move: function(x, y) {
					const b = floorSlot(rawAt(ci, y));
					const l = {
						kind: "create",
						ci,
						s: Math.min(a, b),
						e: Math.min(Math.max(a, b) + slot, r1)
					};
					latest.current = l;
					setDrag(l);
				},
				end: function(cancelled, started) {
					const l = latest.current;
					latest.current = null;
					setDrag(null);
					if (cancelled) return;
					if (!started || !l || l.kind !== "create") {
						if (p.onSlotClick) p.onSlotClick(schedStr(schedAt(col.date, a)), col.rid);
						return;
					}
					if (p.onCreate) p.onCreate(schedStr(schedAt(col.date, l.s)), schedStr(schedAt(col.date, l.e)), col.rid);
				}
			});
		}
		function onEvDown(e, sg, ci, kind) {
			dragged.current = false;
			if (e.button !== 0 || !canEdit) return;
			const it = sg.it, col = cols[ci], el = e.currentTarget.closest(".gds-sched-ev");
			if (!el) return;
			const dur = Math.max(schedDiff(it.e, it.s), 15), startMin = schedMin(it.s, col.date);
			const grab = rawAt(ci, e.clientY) - startMin;
			track(e, el, {
				move: function(x, y) {
					let l;
					if (kind === "move") {
						const k = nearest(x), m = Math.max(r0, Math.min(r1 - slot, snap(rawAt(k, y) - grab))), s = schedAt(cols[k].date, m);
						l = {
							kind: "move",
							id: it.id,
							s,
							e: schedAdd(s, dur),
							rid: cols[k].rid !== void 0 ? cols[k].rid : it.rid
						};
					} else {
						const em = Math.max(startMin + slot, Math.min(r1, snap(rawAt(ci, y))));
						l = {
							kind: "resize",
							id: it.id,
							s: it.s,
							e: schedAt(col.date, em),
							rid: it.rid
						};
					}
					latest.current = l;
					setDrag(l);
				},
				end: function(cancelled, started) {
					const l = latest.current;
					latest.current = null;
					setDrag(null);
					if (cancelled || !started || !l || l.kind === "create") return;
					commit(it, l);
				}
			});
		}
		function commit(it, l) {
			if (l.s.getTime() === it.s.getTime() && l.e.getTime() === it.e.getTime() && l.rid === it.rid) return;
			focusId.current = it.id;
			if (p.onChange) p.onChange(it.ev, {
				start: schedStr(l.s),
				end: schedStr(l.e),
				resourceId: l.rid
			});
			setMsg(gridFmt(t("schedule.changed", "{title} changed to {when}"), {
				title: it.ev.title,
				when: df.format(l.s) + ", " + tf.format(l.s) + " - " + tf.format(l.e)
			}));
		}
		function nudge(e, sg, ci) {
			const it = sg.it, col = cols[ci], startMin = schedMin(it.s, col.date), dur = Math.max(schedDiff(it.e, it.s), 15);
			const up = e.key === "ArrowUp", down = e.key === "ArrowDown";
			let l;
			if (e.shiftKey) {
				if (!up && !down) return;
				const em = Math.max(startMin + slot, Math.min(r1, (down ? Math.floor(schedMin(it.e, col.date) / slot) + 1 : Math.ceil(schedMin(it.e, col.date) / slot) - 1) * slot));
				l = {
					id: it.id,
					s: it.s,
					e: schedAt(col.date, em),
					rid: it.rid
				};
			} else if (up || down) {
				const sm = Math.max(r0, Math.min(r1 - slot, (down ? Math.floor(startMin / slot) + 1 : Math.ceil(startMin / slot) - 1) * slot)), s = schedAt(col.date, sm);
				l = {
					id: it.id,
					s,
					e: schedAdd(s, dur),
					rid: it.rid
				};
			} else {
				const k = ci + (e.key === "ArrowRight" ? 1 : -1);
				if (k < 0 || k >= cols.length) return;
				const s2 = schedAt(cols[k].date, startMin);
				l = {
					id: it.id,
					s: s2,
					e: schedAdd(s2, dur),
					rid: cols[k].rid !== void 0 ? cols[k].rid : it.rid
				};
			}
			commit(it, l);
		}
		function onEvKey(e, key, ev, sg, ci) {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				openEv(ev);
				return;
			}
			if (e.altKey && !e.ctrlKey && !e.metaKey && sg && ci !== void 0 && NUDGE_KEYS.indexOf(e.key) >= 0) {
				e.preventDefault();
				if (canEdit) nudge(e, sg, ci);
				return;
			}
			const dir = {
				ArrowDown: [0, 1],
				ArrowUp: [0, -1],
				ArrowRight: [1, 0],
				ArrowLeft: [-1, 0]
			}[e.key];
			if (!dir) return;
			let cur = -1, i = -1;
			nav.current.forEach(function(l, c) {
				l.forEach(function(x, j) {
					if (x.key === key) {
						cur = c;
						i = j;
					}
				});
			});
			if (cur < 0) return;
			let target = null;
			if (dir[1]) target = nav.current[cur][i + dir[1]];
			else {
				let c = cur + dir[0];
				const from = nav.current[cur][i].s;
				while (c >= 0 && c < nav.current.length && !nav.current[c].length) c += dir[0];
				if (c >= 0 && c < nav.current.length) target = nav.current[c].reduce(function(b, x) {
					return !b || Math.abs(x.s - from) < Math.abs(b.s - from) ? x : b;
				}, null);
			}
			if (!target) return;
			e.preventDefault();
			els.current[target.key].focus();
		}
		function ref(key) {
			return function(el) {
				if (el) els.current[key] = el;
				else delete els.current[key];
			};
		}
		function renderSeg(sg, ci) {
			const it = sg.it, ev = it.ev, tone = ev.tone || "neutral", key = schedKey(it.id, cols[ci]);
			const mins = sg.e - sg.s, status = schedStatus(t, ev), time = schedRange(tf, it);
			const isDrag = drag && drag.kind !== "create" && drag.id === it.id;
			return h("div", {
				key,
				ref: ref(key),
				role: "button",
				tabIndex: key === activeKey ? 0 : -1,
				"data-eid": it.id,
				"aria-label": [
					ev.title,
					time,
					status
				].filter(Boolean).join(", "),
				className: cx("gds-sched-ev", "gds-sched-ev--" + tone, mins <= 30 && "is-short", mins >= 60 && "is-tall", (sg.col || 0) > 0 && "is-sub", isDrag && "is-dragging", canEdit && "gds-sched-grab"),
				style: {
					top: (sg.s - r0) / range * 100 + "%",
					height: mins / range * 100 + "%",
					left: (sg.col || 0) / (sg.cols || 1) * 100 + "%",
					width: 100 / (sg.cols || 1) + "%"
				},
				onFocus: function() {
					setActive(key);
				},
				onPointerDown: function(e) {
					onEvDown(e, sg, ci, "move");
				},
				onClick: function() {
					if (dragged.current) dragged.current = false;
					else openEv(ev);
				},
				onKeyDown: function(e) {
					onEvKey(e, key, ev, sg, ci);
				}
			}, p.renderEvent ? p.renderEvent(ev) : h(react.Fragment, null, h("span", { className: "gds-sched-ev-main" }, schedIcons[tone] && h(Icon, {
				name: schedIcons[tone],
				size: 12
			}), h("span", { className: "gds-sched-ev-title" }, ev.title)), h("span", { className: "gds-sched-ev-time" }, time), ev.location && h("span", { className: "gds-sched-ev-loc" }, ev.location)), status && h("span", { className: "gds-sr" }, ", " + status), canEdit && !sg.bot && h("span", {
				className: "gds-sched-resize",
				"aria-hidden": true,
				onPointerDown: function(e) {
					e.stopPropagation();
					onEvDown(e, sg, ci, "resize");
				}
			}));
		}
		function renderAll(it, ci) {
			const ev = it.ev, tone = ev.tone || "neutral", key = schedKey(it.id, cols[ci]), status = schedStatus(t, ev);
			return h("div", {
				key,
				ref: ref(key),
				role: "button",
				tabIndex: key === activeKey ? 0 : -1,
				"data-eid": it.id,
				"aria-label": [
					ev.title,
					t("schedule.allDay", "All day"),
					status
				].filter(Boolean).join(", "),
				className: cx("gds-sched-chip", "gds-sched-chip--" + tone),
				onFocus: function() {
					setActive(key);
				},
				onClick: function() {
					openEv(ev);
				},
				onKeyDown: function(e) {
					onEvKey(e, key, ev);
				}
			}, schedIcons[tone] && h(Icon, {
				name: schedIcons[tone],
				size: 12
			}), h("span", { className: "gds-sched-chip-title" }, ev.title));
		}
		const hours = [], rules = [], hourRules = [];
		for (let hr = Math.ceil(r0 / 60); hr * 60 < r1; hr++) hours.push(hr);
		for (let rm = r0; rm < r1; rm += slot) {
			const isHour = (rm - r0) % 60 === 0, ln = h("div", {
				key: rm,
				className: cx("gds-sched-ln", isHour && "is-hour"),
				style: { top: (rm - r0) / range * 100 + "%" }
			});
			rules.push(ln);
			if (isHour) hourRules.push(ln);
		}
		const colRules = h("div", {
			className: "gds-sched-lines",
			"aria-hidden": true
		}, rules), gutterRules = h("div", { className: "gds-sched-lines" }, hourRules);
		const rootStyle = {
			"--sched-n": cols.length,
			"--sched-hours": range / 60,
			"--sched-hour": hourPx + "px",
			"--sched-slot": slotPx + "px",
			maxHeight: p.height
		};
		return h(react.Fragment, null, h("div", {
			ref: rootRef,
			role: "grid",
			"aria-label": p.label,
			"aria-describedby": auto + "h",
			"aria-readonly": p.readOnly || void 0,
			className: cx("gds-sched", p.className),
			style: rootStyle
		}, h("p", {
			id: auto + "h",
			className: "gds-sr",
			"aria-hidden": true
		}, t("schedule.help", "Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.")), h("div", {
			className: "gds-sched-inner",
			role: "presentation"
		}, h("div", {
			role: "row",
			className: "gds-sched-row gds-sched-head"
		}, h("div", {
			className: "gds-sched-gutter",
			"aria-hidden": true
		}), cols.map(function(col) {
			return h("div", {
				key: col.key,
				role: "columnheader",
				"aria-current": col.today ? "date" : void 0,
				className: cx("gds-sched-colhead", col.today && "is-today")
			}, col.head);
		})), hasAll && h("div", {
			role: "row",
			className: "gds-sched-row gds-sched-allday"
		}, h("div", {
			role: "rowheader",
			className: "gds-sched-gutter gds-sched-alldaylabel"
		}, t("schedule.allDay", "All day")), data.map(function(c, ci) {
			return h("div", {
				key: c.col.key,
				role: "gridcell",
				"aria-label": c.col.aria,
				className: "gds-sched-adcell"
			}, c.all.map(function(it) {
				return renderAll(it, ci);
			}));
		})), h("div", {
			role: "row",
			className: "gds-sched-row gds-sched-body"
		}, h("div", {
			className: "gds-sched-gutter gds-sched-hours",
			"aria-hidden": true
		}, gutterRules, hours.map(function(hrs) {
			return h("span", {
				key: hrs,
				className: "gds-sched-hr",
				style: { top: (hrs * 60 - r0) / range * 100 + "%" }
			}, tf.format(new Date(2e3, 0, 1, hrs)));
		})), data.map(function(c, ci) {
			const nm = now && sameDay(now, c.col.date) ? schedMin(now, c.col.date) : -1;
			return h("div", {
				key: c.col.key,
				role: "gridcell",
				"aria-label": c.col.aria,
				"data-col": ci,
				ref: function(el) {
					if (el) colEls.current[ci] = el;
				},
				className: cx("gds-sched-col", canEdit && "gds-sched-grab"),
				onPointerDown: function(e) {
					onColDown(e, ci);
				}
			}, colRules, c.off.map(function(o, i) {
				return h("div", {
					key: "o" + i,
					className: "gds-sched-off",
					style: {
						top: o[0] + "%",
						height: o[1] - o[0] + "%"
					}
				});
			}), c.segs.map(function(sg) {
				return renderSeg(sg, ci);
			}), nm >= r0 && nm <= r1 && h("div", {
				className: "gds-sched-now",
				style: { top: (nm - r0) / range * 100 + "%" }
			}), drag && drag.kind === "create" && drag.ci === ci && h("div", {
				className: "gds-sched-ghost",
				"aria-hidden": true,
				style: {
					top: (drag.s - r0) / range * 100 + "%",
					height: (drag.e - drag.s) / range * 100 + "%"
				}
			}, tf.format(schedAt(c.col.date, drag.s)) + " - " + tf.format(schedAt(c.col.date, drag.e))));
		})))), h("div", {
			className: "gds-sr",
			"aria-live": "polite"
		}, msg));
	}
	// react/components/Agenda/Agenda.ts
	function Agenda(p) {
		const t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
		const step = p.pageSize || 8;
		const ls = useState(step), limit = ls[0], setLimit = ls[1];
		const tf = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const df = new Intl.DateTimeFormat(locale, {
			weekday: "short",
			day: "numeric",
			month: "short"
		});
		const date = schedDate(p.date);
		const from = date && schedDay(date), to = from && p.days ? addDays(from, p.days) : null;
		const names = {};
		(p.resources || []).forEach(function(r) {
			names[r.id] = r.name;
		});
		const items = schedNorm(p.events).filter(function(it) {
			const d = schedDay(it.s);
			return !from || d >= from && (!to || d < to);
		}).sort(function(a, b) {
			return schedDay(a.s).getTime() - schedDay(b.s).getTime() || schedCmp(a, b);
		});
		const shown = items.slice(0, limit), groups = [];
		shown.forEach(function(it) {
			const day = schedDay(it.s);
			let g = groups[groups.length - 1];
			if (!g || g.day.getTime() !== day.getTime()) groups.push(g = {
				day,
				items: []
			});
			g.items.push(it);
		});
		const Row = p.onOpen ? "button" : "div";
		const onOpen = p.onOpen;
		return h("section", {
			"aria-label": p.label || t("schedule.agendaLabel", "Agenda"),
			className: cx("gds-agenda", p.className)
		}, groups.map(function(g) {
			return h("div", {
				key: toISO(g.day),
				className: "gds-agenda-day"
			}, h("h3", {
				className: "gds-agenda-head",
				"aria-current": sameDay(g.day, now) ? "date" : void 0
			}, df.format(g.day)), h("ul", { className: "gds-agenda-list" }, g.items.map(function(it) {
				const ev = it.ev, tone = ev.tone || "neutral";
				const sub = [ev.location, names[String(it.rid)]].filter(Boolean).join(", ");
				return h("li", { key: it.id }, h(Row, {
					className: "gds-agenda-row",
					...onOpen ? {
						type: "button",
						onClick: function() {
							onOpen(ev);
						}
					} : {}
				}, h("span", { className: "gds-agenda-time" }, it.allDay ? t("schedule.allDay", "All day") : schedRange(tf, it)), h("span", { className: "gds-agenda-main" }, h("span", { className: cx("gds-agenda-title", tone === "danger" && "is-cancelled") }, ev.title), sub && h("span", { className: "gds-agenda-sub" }, sub)), h(Badge, { tone }, schedStatus(t, ev, true))));
			})));
		}), !items.length && h("div", { className: "gds-agenda-empty" }, t("schedule.empty", "No events")), items.length > shown.length && h("div", { className: "gds-agenda-foot" }, h(Button, { onClick: function() {
			setLimit(limit + step);
			if (p.onLoadMore) p.onLoadMore();
		} }, t("schedule.loadMore", "Load more"))));
	}
	// react/shared/feedback.ts
	const ALERT_ICON = {
		neutral: "info",
		info: "info",
		success: "success",
		warning: "warning",
		danger: "danger"
	};
	// react/components/Alert/Alert.ts
	function Alert(p) {
		const tone = p.tone || "neutral";
		const role = p.role !== void 0 ? p.role : tone === "danger" || tone === "warning" ? "alert" : "status";
		return h("div", {
			role: role !== null && role !== void 0 ? role : void 0,
			className: cx("gds-alert", "gds-alert--" + tone, p.className)
		}, h(Icon, { name: ALERT_ICON[tone] }), h("div", { className: "gds-alert-body" }, p.title && h("strong", { className: "gds-alert-title" }, p.title), p.children && h("div", { className: "gds-alert-text" }, p.children)), p.action && h("div", { className: "gds-alert-action" }, p.action));
	}
	// core/lib/focus.ts
	const OVERLAY_FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), summary, iframe, [contenteditable]:not([contenteditable=\"false\"]), [tabindex]:not([tabindex^=\"-\"])";
	const overlayInertState = /* @__PURE__ */ new WeakMap();
	function overlayChain(trigger, run) {
		return (e) => {
			if (trigger.props.onClick) trigger.props.onClick(e);
			if (!e || !e.defaultPrevented) run();
		};
	}
	function overlayFocusables(panel) {
		return Array.from(panel.querySelectorAll(OVERLAY_FOCUSABLE)).filter((el) => {
			return !el.closest("[inert], [hidden]") && el.getClientRects().length > 0;
		});
	}
	function overlayTrap(e, panel) {
		const f = overlayFocusables(panel), a = document.activeElement;
		if (!f.length) {
			e.preventDefault();
			panel.focus();
			return;
		}
		const first = f[0], last = f[f.length - 1];
		if (e.shiftKey && (a === first || a === panel)) {
			e.preventDefault();
			last.focus();
		} else if (!e.shiftKey && a === last) {
			e.preventDefault();
			first.focus();
		}
	}
	function overlayInert(root) {
		const held = [];
		function cover(el) {
			if (el.tagName === "SCRIPT" || el.tagName === "STYLE" || el.classList.contains("gds-toaster")) return;
			if (el.querySelector(".gds-toaster")) {
				Array.prototype.forEach.call(el.children, cover);
				return;
			}
			const s = overlayInertState.get(el);
			if (s) s.n++;
			else {
				overlayInertState.set(el, {
					n: 1,
					was: el.inert
				});
				el.inert = true;
			}
			held.push(el);
		}
		for (let node = root; node && node !== document.body; node = node.parentNode) {
			const kids = node.parentNode ? node.parentNode.children : [];
			for (let i = 0; i < kids.length; i++) if (kids[i] !== node) cover(kids[i]);
		}
		return () => {
			held.forEach((el) => {
				const s = overlayInertState.get(el);
				if (!s || --s.n) return;
				overlayInertState.delete(el);
				el.inert = s.was;
			});
		};
	}
	// react/components/Dialog/Dialog.ts
	function Dialog(p) {
		const t = useT();
		const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
		const panel = useRef(null), back = useRef(null), auto = useId();
		function setOpen(v) {
			setOpenRaw(v);
			if (p.onOpenChange) p.onOpenChange(v);
		}
		useEffect(function() {
			const pn = panel.current;
			if (!open || !pn) return;
			const active = document.activeElement;
			back.current = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
			const f = pn.querySelector("[data-autofocus], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), .gds-dialog-foot button");
			const release = overlayInert(pn.parentNode);
			(f || pn).focus({ preventScroll: true });
			return function() {
				release();
				if (back.current && back.current.focus) back.current.focus();
			};
		}, [open]);
		function onKey(e) {
			if (e.key === "Escape") {
				e.stopPropagation();
				setOpen(false);
				return;
			}
			if (e.key !== "Tab" || !panel.current) return;
			overlayTrap(e, panel.current);
		}
		function close() {
			setOpen(false);
		}
		const trigger = p.trigger;
		return h(react.Fragment, null, trigger && react.cloneElement(trigger, {
			onClick: overlayChain(trigger, function() {
				setOpen(true);
			}),
			"aria-haspopup": "dialog"
		}), open && h("div", {
			className: cx("gds-overlay", p.side && "gds-overlay--" + p.side),
			onPointerDown: function(e) {
				if (e.target === e.currentTarget && !p.alert) close();
			}
		}, h("div", {
			ref: panel,
			role: p.alert ? "alertdialog" : "dialog",
			"aria-modal": true,
			"aria-labelledby": auto + "t",
			"aria-describedby": p.description ? auto + "d" : void 0,
			tabIndex: -1,
			className: cx("gds-dialog", p.side && "gds-sheet gds-sheet--" + p.side),
			style: p.width ? { width: p.width } : void 0,
			onKeyDown: onKey
		}, h("header", { className: "gds-dialog-head" }, h("h2", {
			id: auto + "t",
			className: "gds-dialog-title"
		}, p.title), !p.alert && h("button", {
			type: "button",
			className: "gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x",
			"aria-label": t("dialog.close"),
			onClick: close
		}, h(Icon, { name: "close" }))), (p.description || p.children) && h("div", { className: "gds-dialog-body" }, p.description && h("p", {
			id: auto + "d",
			className: "gds-dialog-desc"
		}, p.description), p.children), p.footer && h("footer", { className: "gds-dialog-foot" }, typeof p.footer === "function" ? p.footer(close) : p.footer))));
	}
	// react/components/AlertDialog/AlertDialog.ts
	function AlertDialog(p) {
		const t = useT();
		const [open, setOpen] = useControlled(p.open, !!p.defaultOpen);
		const [busy, setBusy] = useState(false);
		const [err, setErr] = useState(null);
		const busyRef = useRef(false), auto = useId();
		function change(v) {
			if (busyRef.current && !v) return;
			setOpen(v);
			if (!v) setErr(null);
			if (p.onOpenChange) p.onOpenChange(v);
		}
		function fail(e) {
			busyRef.current = false;
			setBusy(false);
			setErr(e instanceof Error && e.message || t("extras.alertDialog.error", "Something went wrong. Try again."));
		}
		function run() {
			let r;
			setErr(null);
			try {
				r = p.onAction ? p.onAction() : void 0;
			} catch (e) {
				fail(e);
				return;
			}
			if (r && typeof r.then === "function") {
				busyRef.current = true;
				setBusy(true);
				r.then(function() {
					busyRef.current = false;
					setBusy(false);
					change(false);
				}, fail);
			} else change(false);
		}
		useEffect(function() {
			const c = err && document.getElementById(auto + "c");
			if (c) c.focus();
		}, [err]);
		const cancelProps = {
			id: auto + "c",
			"data-autofocus": true,
			disabled: busy,
			onClick: function() {
				change(false);
			}
		};
		return h(Dialog, {
			alert: true,
			open,
			onOpenChange: change,
			trigger: p.trigger,
			title: p.title,
			description: p.description,
			width: p.width,
			footer: h(react.Fragment, null, h(Button, cancelProps, p.cancelLabel || t("extras.alertDialog.cancel", "Cancel")), h(Button, {
				variant: p.destructive ? "danger" : "primary",
				loading: busy,
				onClick: run
			}, p.actionLabel || t("extras.alertDialog.confirm", "Confirm")))
		}, p.children, err && h(Alert, {
			tone: "danger",
			className: "gds-ad-error"
		}, err));
	}
	// react/components/AppBar/AppBar.ts
	function AppBar(p) {
		const t = useT();
		const bar = useRef(null), large = useRef(null);
		const [collapsed, setCollapsed] = useState(false);
		const actions = (p.actions || []).slice(0, 2);
		const isLarge = !!p.large;
		useEffect(function() {
			if (!isLarge) {
				setCollapsed(false);
				return;
			}
			const target = p.scrollRef && p.scrollRef.current || window;
			function update() {
				if (!large.current || !bar.current) return;
				setCollapsed(large.current.getBoundingClientRect().bottom <= bar.current.getBoundingClientRect().bottom + 8);
			}
			update();
			target.addEventListener("scroll", update, { passive: true });
			return function() {
				target.removeEventListener("scroll", update);
			};
		}, [isLarge, p.scrollRef]);
		return h(react.Fragment, null, h("header", {
			ref: bar,
			className: cx("gds-mob-appbar", isLarge && "has-large", collapsed && "is-collapsed", p.className)
		}, h("div", { className: "gds-mob-appbar-row" }, p.onBack && h(IconButton, {
			icon: "arrow_back",
			variant: "ghost",
			className: "gds-mob-act gds-mob-back",
			"aria-label": p.backLabel || t("mobile.back", "Back"),
			onClick: p.onBack
		}), isLarge ? h("span", {
			className: "gds-mob-appbar-title",
			"aria-hidden": true
		}, p.title) : h("h1", { className: "gds-mob-appbar-title" }, p.title), h("div", { className: "gds-mob-appbar-actions" }, actions.map(function(a, i) {
			return h(IconButton, {
				key: i,
				icon: a.icon,
				variant: "ghost",
				className: "gds-mob-act",
				"aria-label": a.label,
				onClick: a.onClick
			});
		})))), isLarge && h("div", {
			ref: large,
			className: "gds-mob-large"
		}, h("h1", { className: "gds-mob-large-title" }, p.title)));
	}
	// react/components/Breadcrumb/Breadcrumb.ts
	function Breadcrumb(p) {
		const t = useT();
		const items = p.items || [];
		return h("nav", {
			"aria-label": p.label || t("breadcrumb.label"),
			className: cx("gds-crumbs", p.className)
		}, h("ol", null, items.map(function(it, i) {
			const last = i === items.length - 1;
			return h("li", { key: i }, last ? h("span", { "aria-current": "page" }, it.label) : h("a", {
				href: it.href,
				onClick: it.onClick,
				className: "gds-crumb-link"
			}, it.label), !last && h("span", {
				className: "gds-crumb-sep",
				"aria-hidden": true
			}, "/"));
		})));
	}
	// react/components/Sheet/Sheet.ts
	function Sheet(p) {
		return h(Dialog, {
			...p,
			side: p.side || "right"
		});
	}
	// react/components/Sidebar/Sidebar.ts
	function Sidebar(p) {
		const t = useT();
		return h("nav", {
			"aria-label": p.label || t("sidebar.label"),
			className: cx("gds-sidebar", p.className)
		}, p.header && h("div", { className: "gds-sidebar-head" }, p.header), h("div", { className: "gds-sidebar-body gds-scroll" }, (p.sections || []).map(function(s, si) {
			return h("div", {
				key: si,
				className: "gds-sidebar-section"
			}, s.label && h("div", { className: "gds-menu-label" }, s.label), h("ul", null, s.items.map(function(it, i) {
				return h("li", { key: i }, h(it.href ? "a" : "button", {
					type: it.href ? void 0 : "button",
					href: it.href,
					onClick: it.onClick,
					"aria-current": it.active ? "page" : void 0,
					className: "gds-side-item"
				}, it.icon && h(Icon, { name: it.icon }), h("span", { className: "gds-menu-text" }, it.label), it.badge != null && h("span", { className: "gds-side-badge" }, it.badge), it.shortcut && h("kbd", { className: "gds-kbd gds-side-kbd" }, it.shortcut)));
			})));
		})), p.footer && h("div", { className: "gds-sidebar-foot" }, p.footer));
	}
	// react/components/AppShell/AppShell.ts
	function AppShell(p) {
		const t = useT();
		const [open, setOpen] = useState(false);
		const nav = {
			sections: p.sections || [],
			header: p.header,
			footer: p.footer,
			label: p.label
		};
		return h("div", {
			className: cx("gds-shell", p.className),
			style: p.height ? { height: p.height } : void 0
		}, h("div", { className: "gds-shell-side" }, h(Sidebar, nav)), h(Sheet, {
			open,
			onOpenChange: setOpen,
			side: "left",
			title: p.menuTitle || t("appShell.menu"),
			children: h("div", { className: "gds-shell-nav" }, h(Sidebar, nav))
		}), h("div", { className: "gds-shell-main" }, h("div", { className: "gds-shell-bar" }, h(IconButton, {
			icon: "menu",
			variant: "ghost",
			className: "gds-shell-menu",
			"aria-label": t("appShell.openMenu"),
			"aria-haspopup": "dialog",
			onClick: function() {
				setOpen(true);
			}
		}), p.breadcrumb && h(Breadcrumb, {
			items: p.breadcrumb,
			className: "gds-shell-crumbs"
		}), h("div", { className: "gds-shell-search" }, p.search), p.actions && h("div", { className: "gds-shell-actions" }, p.actions)), h("main", { className: "gds-shell-content gds-scroll" }, p.children)));
	}
	// react/components/Avatar/Avatar.ts
	function Avatar(p) {
		const t = useT();
		const fs = useState(false), failed = fs[0], setFailed = fs[1];
		const initials = (p.name || "").split(/\s+/).filter(Boolean).slice(0, 2).map(function(s) {
			return s.charAt(0);
		}).join("").toUpperCase();
		return h("span", {
			className: cx("gds-avatar", "gds-avatar--" + (p.size || "md"), p.className),
			role: "img",
			"aria-label": p.name || t("avatar.label")
		}, p.src && !failed ? h("img", {
			src: p.src,
			alt: "",
			onError: function() {
				setFailed(true);
			}
		}) : initials || h(Icon, { name: "user" }));
	}
	// react/components/Banner/Banner.ts
	const BANNER_ICON = {
		neutral: "info",
		info: "info",
		warning: "warning",
		danger: "danger"
	};
	function Banner(p) {
		const t = useT();
		const [hidden, setHidden] = useState(false);
		const tone = p.tone || "neutral";
		if (hidden) return null;
		return h("div", {
			role: tone === "danger" || tone === "warning" ? "alert" : "status",
			className: cx("gds-banner", "gds-banner--" + tone, p.sticky && "is-sticky", p.className)
		}, h(Icon, { name: p.icon || BANNER_ICON[tone] }), h("div", { className: "gds-banner-text" }, p.title && h("strong", { className: "gds-banner-title" }, p.title), p.children), p.action && h("div", { className: "gds-banner-action" }, p.action), p.dismissible && h(IconButton, {
			icon: "close",
			variant: "ghost",
			size: "sm",
			"aria-label": t("extras.banner.dismiss", "Dismiss"),
			onClick: function() {
				setHidden(true);
				if (p.onDismiss) p.onDismiss();
			}
		}));
	}
	// core/lib/charts.ts
	function chartsPoint(x) {
		if (typeof x === "number") return x;
		const s = String(x);
		if (s.length > 10) return new Date(s).getTime();
		const d = fromISO(s), a = s.split("-");
		return d && d.getMonth() === +a[1] - 1 && d.getDate() === +a[2] ? d.getTime() : NaN;
	}
	function chartsDateTicks(lo, hi, max, locale) {
		const plans = [
			{ d: 1 },
			{ d: 2 },
			{ d: 7 },
			{ d: 14 },
			{ m: 1 },
			{ m: 2 },
			{ m: 3 },
			{ m: 6 },
			{ m: 12 },
			{ m: 24 },
			{ m: 60 }
		];
		const start = new Date(lo);
		let out = [], plan = plans[0];
		if (!isFinite(lo) || !isFinite(hi)) return [];
		for (let i = 0; i < plans.length; i++) {
			plan = plans[i];
			out = [];
			for (let k = 0;; k++) {
				var _plan$m;
				const t = plan.d ? addDays(start, k * plan.d) : addMonths(start, k * ((_plan$m = plan.m) !== null && _plan$m !== void 0 ? _plan$m : 0));
				if (t.getTime() > hi) break;
				out.push(t.getTime());
			}
			if (out.length <= max) break;
		}
		const opts = plan.d ? {
			day: "numeric",
			month: "short"
		} : {
			month: "short",
			year: "2-digit"
		};
		return out.map((t) => ({
			t,
			label: new Date(t).toLocaleDateString(locale, opts)
		}));
	}
	const CHARTS_SERIES = [
		{
			c: "var(--gds-ink)",
			d: null
		},
		{
			c: "var(--gds-ink-muted)",
			d: "5 3"
		},
		{
			c: "var(--gds-ink-subtle)",
			d: "1.5 3"
		}
	];
	const CHARTS_TONE = {
		danger: "var(--gds-danger)",
		warning: "var(--gds-warning)",
		success: "var(--gds-success)"
	};
	const CHARTS_STEPS = [
		1,
		2,
		2.5,
		5,
		10
	];
	function chartsStyle(i) {
		return CHARTS_SERIES[i % CHARTS_SERIES.length];
	}
	function chartsFormat(locale) {
		return (v) => Number(v).toLocaleString(locale);
	}
	function chartsTicks(lo, hi, count) {
		if (hi === lo) hi = lo + 1;
		const raw = (hi - lo) / Math.max(1, count - 1);
		const mag = Math.pow(10, Math.floor(Math.log10(raw)));
		let step = mag;
		for (let i = 0; i < CHARTS_STEPS.length; i++) {
			step = CHARTS_STEPS[i] * mag;
			if (step >= raw) break;
		}
		const dec = Math.max(0, -Math.floor(Math.log10(step)) + 1);
		const a = Math.floor(lo / step + 1e-9) * step, b = Math.ceil(hi / step - 1e-9) * step;
		const ticks = [];
		for (let v = a; v <= b + step / 2; v += step) ticks.push(Number(v.toFixed(dec)));
		return {
			ticks,
			lo: ticks[0],
			hi: ticks[ticks.length - 1]
		};
	}
	function chartsKey(e, i, n) {
		const k = e.key;
		let j = null;
		if (k === "ArrowRight" || k === "ArrowDown") j = Math.min(n - 1, i + 1);
		else if (k === "ArrowLeft" || k === "ArrowUp") j = Math.max(0, i - 1);
		else if (k === "Home") j = 0;
		else if (k === "End") j = n - 1;
		if (j !== null) e.preventDefault();
		return j;
	}
	// react/shared/charts.ts
	function chartsWidth(ref) {
		const st = useState(0);
		useEffect(function() {
			const el = ref.current;
			if (!el) return;
			function measure() {
				if (el) st[1](Math.round(el.getBoundingClientRect().width));
			}
			measure();
			if (window.ResizeObserver) {
				const ro = new window.ResizeObserver(measure);
				ro.observe(el);
				return function() {
					ro.disconnect();
				};
			}
			window.addEventListener("resize", measure);
			return function() {
				window.removeEventListener("resize", measure);
			};
		}, []);
		return st[0];
	}
	function chartsSwatch(i, kind) {
		const s = chartsStyle(i);
		return kind === "bar" ? h("svg", {
			width: 8,
			height: 8,
			"aria-hidden": true,
			className: "gds-chart-sw"
		}, h("rect", {
			width: 8,
			height: 8,
			fill: s.c
		})) : h("svg", {
			width: 16,
			height: 8,
			"aria-hidden": true,
			className: "gds-chart-sw"
		}, h("line", {
			x1: 0,
			x2: 16,
			y1: 4,
			y2: 4,
			stroke: s.c,
			strokeWidth: 2,
			strokeDasharray: s.d || void 0
		}));
	}
	function chartsLegend(series, kind) {
		return h("ul", { className: "gds-chart-legend" }, series.map(function(s, i) {
			return h("li", { key: i }, chartsSwatch(i, kind), s.name);
		}));
	}
	function chartsTip(title, rows, x, y, w, kind) {
		const flip = x > w / 2;
		return h("div", {
			className: "gds-chart-tip",
			"aria-hidden": true,
			style: {
				left: flip ? x - 10 : x + 10,
				top: Math.max(0, y),
				transform: flip ? "translateX(-100%)" : void 0
			}
		}, h("div", { className: "gds-chart-tip-t" }, title), rows.map(function(r, i) {
			return h("div", {
				className: "gds-chart-tip-r",
				key: i
			}, chartsSwatch(r.i, kind), h("span", { className: "gds-chart-tip-n" }, r.name), h("span", { className: "gds-chart-tip-v" }, r.value));
		}));
	}
	function chartsTable(label, head, rows) {
		return h("table", { className: "gds-sr" }, h("caption", null, label), h("thead", null, h("tr", null, head.map(function(c, i) {
			return h("th", {
				key: i,
				scope: "col"
			}, c);
		}))), h("tbody", null, rows.map(function(r, i) {
			return h("tr", { key: i }, r.map(function(c, j) {
				return j === 0 ? h("th", {
					key: j,
					scope: "row"
				}, c) : h("td", { key: j }, c);
			}));
		})));
	}
	function chartsThresholds(list, sc, horiz, x0, x1, y0, y1, fmt) {
		return (list || []).map(function(t, i) {
			const col = CHARTS_TONE[t.tone || "danger"], p = sc(t.value), txt = t.label || fmt(t.value);
			if (horiz) {
				const end = p > x1 - txt.length * 7 - 8;
				return h("g", {
					key: "t" + i,
					className: "gds-chart-thr"
				}, h("line", {
					x1: p,
					x2: p,
					y1: y0,
					y2: y1,
					stroke: col,
					strokeDasharray: "4 3"
				}), h("text", {
					x: end ? p - 4 : p + 4,
					y: y0 - 6,
					textAnchor: end ? "end" : "start",
					fill: col
				}, txt));
			}
			const below = p < y0 + 14;
			return h("g", {
				key: "t" + i,
				className: "gds-chart-thr"
			}, h("line", {
				x1: x0,
				x2: x1,
				y1: p,
				y2: p,
				stroke: col,
				strokeDasharray: "4 3"
			}), h("text", {
				x: x1 - 4,
				y: below ? p + 13 : p - 5,
				textAnchor: "end",
				fill: col
			}, txt));
		});
	}
	// react/components/BarChart/BarChart.ts
	function BarChart(p) {
		const t = useT(), locale = useLocale(p.locale);
		const ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
		const hs = useState(null), hov = hs[0], setHov = hs[1];
		const fs = useState(null), foc = fs[0], setFoc = fs[1];
		const cs = useState(false), closed = cs[0], setClosed = cs[1];
		const horiz = p.orientation === "horizontal", height = p.height || 240;
		const cats = p.categories || [];
		const series = p.series || [{
			name: p.name || t("charts.value"),
			data: p.data || []
		}];
		const ns = series.length, n = cats.length;
		const fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
		let vals = [0];
		series.forEach(function(s) {
			vals = vals.concat(s.data);
		});
		(p.thresholds || []).forEach(function(t) {
			vals.push(t.value);
		});
		let maxLen = 0;
		cats.forEach(function(c) {
			maxLen = Math.max(maxLen, String(c).length);
		});
		const mt = horiz && (p.thresholds || []).length ? 22 : 10, mr = 14, mb = 26;
		const plotH0 = height - mt - mb;
		const tk = chartsTicks(Math.min(...vals), Math.max(...vals), horiz ? 5 : Math.max(3, Math.min(6, Math.floor(plotH0 / 44) + 1)));
		let tickW = 0;
		tk.ticks.forEach(function(t) {
			tickW = Math.max(tickW, afmt(t).length);
		});
		const ml = horiz ? Math.min(150, Math.max(48, maxLen * 6.6 + 16)) : tickW * 7.2 + 14;
		const x0 = ml, x1 = w - mr, y0 = mt, y1 = height - mb;
		const sc = horiz ? function(v) {
			return x0 + (v - tk.lo) / (tk.hi - tk.lo) * (x1 - x0);
		} : function(v) {
			return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0);
		};
		const band = (horiz ? y1 - y0 : x1 - x0) / Math.max(1, n);
		const barW = Math.min(horiz ? 28 : 56, band * .72 / ns), total = barW * ns + (ns - 1);
		const rects = [];
		cats.forEach(function(c, ci) {
			const off = (horiz ? y0 : x0) + band * ci + (band - total) / 2;
			series.forEach(function(s, si) {
				const b = sc(s.data[ci]), o = off + si * (barW + 1), z = sc(0);
				rects.push(horiz ? {
					c: ci,
					s: si,
					x: Math.min(z, b),
					y: o,
					w: Math.abs(b - z),
					h: barW
				} : {
					c: ci,
					s: si,
					x: o,
					y: Math.min(z, b),
					w: barW,
					h: Math.abs(b - z)
				});
			});
		});
		const step = Math.max(1, Math.ceil((horiz ? 18 : maxLen * 6.6 + 10) / Math.max(1, band)));
		const act = closed ? null : hov !== null ? hov : foc ? foc.c : null;
		const focI = foc ? foc.c * ns + foc.s : 0;
		const title = p.label || t("charts.bar");
		const summary = ns > 1 ? t("charts.barSummaryMulti", {
			label: title,
			n,
			names: series.map(function(s) {
				return s.name;
			}).join(" " + t("charts.and") + " ")
		}) : t("charts.barSummary", {
			label: title,
			n
		});
		function focusBar(i) {
			if (refs.current[i]) refs.current[i].focus();
		}
		function onKey(e, i) {
			if (e.key === "Escape") {
				setClosed(true);
				setHov(null);
				return;
			}
			const j = chartsKey(e, i, n * ns);
			if (j !== null) {
				setClosed(false);
				focusBar(j);
			}
		}
		let body = null;
		if (w > 0) {
			const grid = tk.ticks.map(function(t) {
				const q = sc(t);
				return horiz ? h("g", { key: "g" + t }, h("line", {
					x1: q,
					x2: q,
					y1: y0,
					y2: y1,
					className: "gds-chart-grid"
				}), h("text", {
					x: q,
					y: y1 + 16,
					textAnchor: "middle",
					className: "gds-chart-tick"
				}, afmt(t))) : h("g", { key: "g" + t }, h("line", {
					x1: x0,
					x2: x1,
					y1: q,
					y2: q,
					className: "gds-chart-grid"
				}), h("text", {
					x: x0 - 8,
					y: q + 4,
					textAnchor: "end",
					className: "gds-chart-tick"
				}, afmt(t)));
			});
			const labels = cats.map(function(c, ci) {
				if (ci % step) return null;
				const m = (horiz ? y0 : x0) + band * (ci + .5);
				let txt = String(c);
				if (horiz && txt.length * 6.6 > ml - 16) txt = txt.slice(0, Math.floor((ml - 16) / 6.6) - 1) + "…";
				return horiz ? h("text", {
					key: "c" + ci,
					x: x0 - 8,
					y: m + 4,
					textAnchor: "end",
					className: "gds-chart-cat"
				}, txt) : h("text", {
					key: "c" + ci,
					x: m,
					y: y1 + 16,
					textAnchor: "middle",
					className: "gds-chart-cat"
				}, txt);
			});
			const hl = act !== null && (horiz ? h("rect", {
				x: x0,
				y: y0 + band * act,
				width: x1 - x0,
				height: band,
				className: "gds-chart-hl"
			}) : h("rect", {
				x: x0 + band * act,
				y: y0,
				width: band,
				height: y1 - y0,
				className: "gds-chart-hl"
			}));
			const z = sc(0);
			const svg = h("svg", {
				className: "gds-chart-svg",
				width: w,
				height,
				role: "img",
				"aria-label": summary
			}, hl, grid, horiz ? h("line", {
				x1: z,
				x2: z,
				y1: y0,
				y2: y1,
				className: "gds-chart-axis"
			}) : h("line", {
				x1: x0,
				x2: x1,
				y1: z,
				y2: z,
				className: "gds-chart-axis"
			}), rects.map(function(r) {
				return h("rect", {
					key: r.c + "-" + r.s,
					x: r.x,
					y: r.y,
					width: r.w,
					height: r.h,
					fill: chartsStyle(r.s).c
				});
			}), labels, chartsThresholds(p.thresholds, sc, horiz, x0, x1, y0, y1, fmt));
			let tip = null;
			if (act !== null) {
				let tx, ty;
				const ext = rects.slice(act * ns, act * ns + ns);
				if (horiz) {
					tx = Math.max(...ext.map(function(r) {
						return r.x + r.w;
					}));
					ty = y0 + band * act;
				} else {
					tx = x0 + band * (act + .5);
					ty = Math.min(...ext.map(function(r) {
						return r.y;
					})) - 8;
				}
				tip = chartsTip(String(cats[act]), series.map(function(s, si) {
					return {
						i: si,
						name: s.name,
						value: fmt(s.data[act])
					};
				}), tx, ty, w, "bar");
			}
			body = h(react.Fragment, null, svg, h("div", {
				className: "gds-chart-hit",
				role: "group",
				"aria-label": t("charts.barValues", { label: title }),
				onPointerLeave: function(e) {
					if (e.pointerType === "mouse") setHov(null);
				}
			}, cats.map(function(c, ci) {
				return h("div", {
					key: "b" + ci,
					className: "gds-chart-band",
					style: horiz ? {
						left: x0,
						top: y0 + band * ci,
						width: x1 - x0,
						height: band
					} : {
						left: x0 + band * ci,
						top: y0,
						width: band,
						height: y1 - y0
					},
					onPointerMove: function() {
						setClosed(false);
						setHov(ci);
					},
					onPointerDown: function() {
						setClosed(false);
						setHov(ci);
					}
				});
			}), rects.map(function(r, i) {
				return h("div", {
					key: "f" + i,
					ref: function(el) {
						refs.current[i] = el;
					},
					className: "gds-chart-focus",
					role: "img",
					tabIndex: i === focI ? 0 : -1,
					"aria-label": cats[r.c] + (ns > 1 ? ", " + series[r.s].name : "") + ": " + fmt(series[r.s].data[r.c]),
					style: {
						left: r.x - 2,
						top: r.y - 2,
						width: Math.max(r.w, 1) + 4,
						height: Math.max(r.h, 1) + 4
					},
					onFocus: function() {
						setClosed(false);
						setFoc({
							c: r.c,
							s: r.s
						});
					},
					onBlur: function() {
						setFoc(null);
					},
					onKeyDown: function(e) {
						onKey(e, i);
					}
				});
			})), tip);
		}
		return h("div", { className: cx("gds-chart", p.className) }, ns > 1 && chartsLegend(series, "bar"), h("div", {
			ref,
			className: "gds-chart-plot",
			style: { height }
		}, body), chartsTable(title, [t("charts.category")].concat(series.map(function(s) {
			return s.name;
		})), cats.map(function(c, ci) {
			return [String(c)].concat(series.map(function(s) {
				return fmt(s.data[ci]);
			}));
		})));
	}
	// react/components/Calendar/Calendar.ts
	function Calendar(p) {
		const t = useT(), locale = useLocale(p.locale);
		const focus = p.focus, ws = p.weekStart || 0;
		const y = focus.getFullYear(), m = focus.getMonth();
		const first = new Date(y, m, 1);
		const start = addDays(first, -((first.getDay() - ws + 7) % 7));
		const days = [];
		for (let i = 0; i < 42; i++) days.push(addDays(start, i));
		const wd = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const full = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
		const title = new Intl.DateTimeFormat(locale, {
			month: "long",
			year: "numeric"
		}).format(first);
		const today = /* @__PURE__ */ new Date();
		const grid = useRef(null);
		useEffect(function() {
			const g = grid.current;
			if (!g) return;
			if (!p.autoFocus && !g.contains(document.activeElement)) return;
			const b = g.querySelector("[tabindex=\"0\"]");
			if (b) b.focus({ preventScroll: true });
		}, [focus.getTime()]);
		function blocked(d) {
			return !!(p.min && d < p.min || p.max && d > p.max);
		}
		function onKey(e) {
			const steps = {
				ArrowLeft: -1,
				ArrowRight: 1,
				ArrowUp: -7,
				ArrowDown: 7
			};
			const dow = (focus.getDay() - ws + 7) % 7;
			let d = null;
			if (steps[e.key] !== void 0) d = addDays(focus, steps[e.key]);
			else if (e.key === "PageUp") d = addMonths(focus, -1);
			else if (e.key === "PageDown") d = addMonths(focus, 1);
			else if (e.key === "Home") d = addDays(focus, -dow);
			else if (e.key === "End") d = addDays(focus, 6 - dow);
			else if (e.key === "Escape") {
				e.preventDefault();
				p.onClose();
				return;
			}
			if (d) {
				e.preventDefault();
				p.setFocus(d);
			}
		}
		return h("div", { className: "gds-cal" }, h("div", { className: "gds-cal-head" }, h("button", {
			type: "button",
			className: "gds-btn gds-btn--ghost gds-cal-nav",
			"aria-label": t("calendar.previous"),
			onClick: function() {
				p.setFocus(addMonths(focus, -1));
			}
		}, h(Icon, { name: "left" })), h("div", {
			className: "gds-cal-title",
			"aria-live": "polite"
		}, title), h("button", {
			type: "button",
			className: "gds-btn gds-btn--ghost gds-cal-nav",
			"aria-label": t("calendar.next"),
			onClick: function() {
				p.setFocus(addMonths(focus, 1));
			}
		}, h(Icon, { name: "right" }))), h("div", {
			className: "gds-cal-grid",
			ref: grid,
			onKeyDown: onKey
		}, days.slice(0, 7).map(function(d, j) {
			return h("div", {
				key: "w" + j,
				className: "gds-cal-wd",
				"aria-hidden": true
			}, wd.format(d));
		}), days.map(function(d) {
			const isToday = sameDay(d, today);
			return h("button", {
				key: toISO(d),
				type: "button",
				tabIndex: sameDay(d, focus) ? 0 : -1,
				className: cx("gds-day", d.getMonth() !== m && "is-out", isToday && "is-today"),
				"aria-pressed": sameDay(d, p.value),
				"aria-current": isToday ? "date" : void 0,
				"aria-label": full.format(d),
				disabled: blocked(d),
				onClick: function() {
					p.onSelect(d);
				}
			}, d.getDate());
		})));
	}
	function CalendarBox(p) {
		const vs = useControlled(p.value, p.defaultValue || ""), value = vs[0], setValue = vs[1];
		const selected = fromISO(value);
		const fs = useState(selected || /* @__PURE__ */ new Date()), focus = fs[0], setFocus = fs[1];
		return h("div", { className: cx("gds-cal-box", p.className) }, h(Calendar, {
			value: selected,
			focus,
			setFocus,
			locale: p.locale,
			weekStart: p.weekStart,
			min: fromISO(p.min),
			max: fromISO(p.max),
			onClose: function() {},
			onSelect: function(d) {
				const v = toISO(d);
				setValue(v);
				setFocus(d);
				if (p.onChange) p.onChange(v);
			}
		}));
	}
	// react/components/Card/Card.ts
	function Card(p) {
		return h("section", { className: cx("gds-card", p.className) }, (p.title || p.actions) && h("header", { className: "gds-card-head" }, h("div", null, p.title && h("h" + (p.headingLevel || 3), { className: "gds-card-title" }, p.title), p.description && h("p", { className: "gds-card-desc" }, p.description)), p.actions), h("div", { className: "gds-card-body" }, p.children), p.footer && h("footer", { className: "gds-card-foot" }, p.footer));
	}
	// react/components/CardGrid/CardGrid.ts
	function CardGrid(p) {
		const style = p.minWidth ? { "--gds-min": p.minWidth + "px" } : void 0;
		return h("div", {
			className: cx("gds-cardgrid", p.className),
			style
		}, p.children);
	}
	// react/components/Carousel/Carousel.ts
	function Carousel(p) {
		const t = useT();
		const track = useRef(null);
		const kids = react.Children.toArray(p.children);
		function step(dir) {
			const t = track.current;
			if (!t || !(t.firstChild instanceof Element)) return;
			const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			t.scrollBy({
				left: dir * t.firstChild.getBoundingClientRect().width,
				behavior: smooth ? "smooth" : "auto"
			});
		}
		const trackStyle = { "--gds-slide": p.slideWidth || "80%" };
		return h("section", {
			className: cx("gds-carousel", p.className),
			"aria-roledescription": "carousel",
			"aria-label": p.label,
			onKeyDown: function(e) {
				if (e.key === "ArrowRight") {
					e.preventDefault();
					step(1);
				} else if (e.key === "ArrowLeft") {
					e.preventDefault();
					step(-1);
				}
			}
		}, h("div", {
			className: "gds-carousel-track",
			ref: track,
			tabIndex: 0,
			style: trackStyle
		}, kids.map(function(k, i) {
			return h("div", {
				key: i,
				className: "gds-carousel-slide",
				role: "group",
				"aria-roledescription": "slide",
				"aria-label": t("carousel.slide", {
					i: i + 1,
					n: kids.length
				})
			}, k);
		})), h("div", { className: "gds-carousel-nav gds-group" }, h(IconButton, {
			icon: "left",
			"aria-label": t("carousel.previous"),
			onClick: function() {
				step(-1);
			}
		}), h(IconButton, {
			icon: "right",
			"aria-label": t("carousel.next"),
			onClick: function() {
				step(1);
			}
		})));
	}
	// core/lib/audio.ts
	function audioStops(min, max, ticks) {
		const mid = ticks.filter((t) => t > min && t < max).sort((a, b) => b - a);
		return [max].concat(mid, [min]);
	}
	function audioToFrac(v, s) {
		v = audioClamp(v, s[s.length - 1], s[0]);
		let i = 0;
		for (; i < s.length - 2 && v < s[i + 1]; i++);
		return 1 - (i + (s[i] - v) / (s[i] - s[i + 1])) / (s.length - 1);
	}
	function audioFromFrac(f, s) {
		const g = (1 - audioClamp(f, 0, 1)) * (s.length - 1), i = Math.min(Math.floor(g), s.length - 2);
		return s[i] - (g - i) * (s[i] - s[i + 1]);
	}
	function audioSendMeter(level, v, unit, min) {
		const gain = unit === "percent" ? v <= 0 ? min : 20 * Math.log(v / 100) / Math.LN10 : v;
		const add = (x) => audioClamp(x + gain, min, 0);
		return Array.isArray(level) ? [add(level[0]), add(level[1])] : add(level);
	}
	function audioVisible(ref, cb) {
		let seen = false;
		function sync() {
			cb(seen && !document.hidden);
		}
		const io = new IntersectionObserver((e) => {
			seen = e[0].isIntersecting;
			sync();
		});
		io.observe(ref);
		document.addEventListener("visibilitychange", sync);
		return () => {
			io.disconnect();
			document.removeEventListener("visibilitychange", sync);
			cb(false);
		};
	}
	function audioBands(bins, rate, n, fmin, fmax, min) {
		const N = bins.length, bw = rate / 2 / N, out = [], ratio = fmax / fmin;
		for (let k = 0; k < n; k++) {
			const lo = fmin * Math.pow(ratio, k / n) / bw, hi = fmin * Math.pow(ratio, (k + 1) / n) / bw;
			let v = -1e400;
			if (hi - lo < 1) {
				const x = (lo + hi) / 2, i = Math.min(N - 2, Math.max(0, Math.floor(x))), a = bins[i];
				v = a + (bins[i + 1] - a) * Math.min(1, Math.max(0, x - i));
			} else for (let j = Math.max(0, Math.floor(lo)); j <= Math.min(N - 1, Math.floor(hi)); j++) if (bins[j] > v) v = bins[j];
			out.push(isFinite(v) ? v : min);
		}
		return out;
	}
	function audioClamp(v, lo, hi) {
		return Math.min(hi, Math.max(lo, v));
	}
	function audioSnap(v, lo, hi, step) {
		const r = Math.round((v - lo) / step) * step + lo;
		return audioClamp(Math.round(r * 1e4) / 1e4, lo, hi);
	}
	function audioDb(v, min) {
		if (v <= min) return "-inf";
		return (Math.abs(v) < .05 ? "0.0" : (v > 0 ? "+" : "") + v.toFixed(1)) + " dB";
	}
	function audioKey(e, v, lo, hi, step) {
		const k = e.key;
		let n;
		if (k === "ArrowUp" || k === "ArrowRight") n = v + step;
		else if (k === "ArrowDown" || k === "ArrowLeft") n = v - step;
		else if (k === "PageUp") n = v + step * 10;
		else if (k === "PageDown") n = v - step * 10;
		else if (k === "Home") n = lo;
		else if (k === "End") n = hi;
		else return null;
		return audioClamp(n, lo, hi);
	}
	function audioPan(v, t) {
		return v === 0 ? t("audio.center") : t(v < 0 ? "audio.left" : "audio.right") + Math.abs(v);
	}
	function audioTime(t, ms, total) {
		t = Math.max(0, t || 0);
		let m = Math.floor(t / 60), hr = 0;
		const sec = t - m * 60;
		if ((total != null ? total : t) >= 3600) {
			hr = Math.floor(m / 60);
			m -= hr * 60;
		}
		return (hr ? hr + ":" + pad(m) : pad(m)) + ":" + (ms ? pad(Math.floor(sec)) + "." + String(Math.floor(sec % 1 * 1e3 + 1e-6)).padStart(3, "0") : pad(Math.floor(sec + 1e-6)));
	}
	// react/components/Meter/Meter.ts
	function Meter(p) {
		const t = useT();
		const db = p.unit !== "linear";
		const min = p.min != null ? p.min : db ? -60 : 0, max = p.max != null ? p.max : db ? 0 : 1;
		const vert = p.orientation !== "horizontal";
		const n = p.segments || (vert ? 24 : 32);
		const vals = Array.isArray(p.value) ? p.value : [p.value == null ? min : p.value];
		const fmt = (v) => db ? audioDb(v, min) : v.toFixed(2);
		const frac = (v) => audioClamp((v - min) / (max - min), 0, 1);
		const fracs = vals.map(frac);
		const warn = frac(p.warnAt != null ? p.warnAt : db ? -12 : .7), clip = frac(p.clipAt != null ? p.clipAt : db ? -3 : .92);
		const peakOn = p.peak !== false, tick = p.peakStyle === "tick";
		const [clipped, setClipped] = useState(false);
		const [peaks, setPeaks] = useState([]);
		const pk = useRef({
			v: [],
			t: [],
			last: 0,
			raf: 0,
			fracs,
			n,
			hold: 0,
			decay: 0,
			tick: false,
			set: null
		});
		const key = fracs.join(",");
		pk.current.fracs = fracs;
		pk.current.n = n;
		pk.current.set = setPeaks;
		pk.current.hold = p.peakHold != null ? p.peakHold : tick ? 1500 : 1200;
		pk.current.tick = tick;
		pk.current.decay = p.peakDecay != null ? p.peakDecay : .5;
		useEffect(() => {
			if (!peakOn) return;
			const s = pk.current, now = performance.now();
			fracs.forEach((f, i) => {
				if (s.v[i] == null || f >= s.v[i]) {
					s.v[i] = f;
					s.t[i] = now;
				}
			});
			if (s.raf) return;
			s.last = now;
			function tick(t) {
				const dt = (t - s.last) / 1e3, idx = [];
				let busy = false;
				s.last = t;
				s.fracs.forEach((f, i) => {
					if (s.v[i] > f) {
						busy = true;
						if (t - s.t[i] > s.hold) s.v[i] = Math.max(f, s.v[i] - s.decay * dt);
					}
					const cell = Math.ceil(s.v[i] * s.n - 1e-9) - 1;
					if (s.tick) idx.push(s.v[i] > f + .004 ? Math.round(s.v[i] * 1e3) / 1e3 : -1);
					else idx.push(s.v[i] > f && cell >= Math.ceil(f * s.n - 1e-9) ? cell : -1);
				});
				if (s.set) s.set((old) => old.join() === idx.join() ? old : idx);
				s.raf = busy ? requestAnimationFrame(tick) : 0;
			}
			s.raf = requestAnimationFrame(tick);
		}, [
			key,
			peakOn,
			tick
		]);
		useEffect(() => () => {
			cancelAnimationFrame(pk.current.raf);
			pk.current.raf = 0;
		}, []);
		const top = Math.max(...vals);
		const hit = p.clip && top >= max - (max - min) * .002;
		useEffect(() => {
			if (hit && !clipped) setClipped(true);
		}, [hit, clipped]);
		const names = vals.length > 1 ? [t("audio.left"), t("audio.right")] : [];
		const text = vals.map((v, i) => (names[i] ? names[i] + " " : "") + fmt(v)).join(", ");
		const style = {
			"--len": (p.length || (vert ? 160 : 200)) + "px",
			"--th": (p.thickness || 10) + "px"
		};
		const meter = h("div", {
			role: "meter",
			className: cx("gds-meter", vert ? "gds-meter--v" : "gds-meter--h", p.className),
			"aria-label": p.label || t("meter.label"),
			"aria-valuemin": min,
			"aria-valuemax": max,
			"aria-valuenow": Math.round(audioClamp(top, min, max) * 100) / 100,
			"aria-valuetext": text,
			style
		}, vals.map((v, c) => {
			const lit = Math.ceil(fracs[c] * n - 1e-9), cells = [];
			for (let i = 0; i < n; i++) {
				const up = (i + 1) / n;
				cells.push(h("i", {
					key: i,
					className: cx(up > clip + 1e-9 ? "is-clip" : up > warn + 1e-9 ? "is-warn" : null, i < lit && "is-on", peakOn && !tick && peaks[c] === i && "is-peak")
				}));
			}
			const tickStyle = { "--pk": peaks[c] };
			return h("div", {
				key: c,
				className: "gds-meter-c",
				"aria-hidden": true
			}, p.labels && names[c] && h("span", { className: "gds-meter-lab" }, names[c]), h("span", { className: "gds-meter-ch" }, cells, peakOn && tick && peaks[c] >= 0 && h("b", {
				className: "gds-meter-tick",
				style: tickStyle
			})));
		}));
		if (!p.clip) return meter;
		return h("div", { className: cx("gds-meter-wrap", vert ? "is-v" : "is-h") }, meter, h("button", {
			type: "button",
			className: cx("gds-meter-clip", clipped && "is-on"),
			"aria-label": t(clipped ? "meter.clipped" : "meter.clip", { label: p.label || t("meter.label") }),
			onClick: () => {
				setClipped(false);
				if (p.onClipReset) p.onClipReset();
			}
		}));
	}
	// react/components/Fader/Fader.ts
	function Fader(p) {
		const t = useT();
		const vert = p.orientation !== "horizontal";
		const pct = p.unit === "percent";
		const min = p.min == null ? pct ? 0 : -60 : p.min, max = p.max == null ? pct ? 100 : 6 : p.max, step = p.step || (pct ? 1 : .5);
		const def = p.defaultValue != null ? p.defaultValue : audioClamp(0, min, max);
		const [value, setValue] = useControlled(p.value, def);
		const stops = audioStops(min, max, p.ticks || (pct ? [
			0,
			25,
			50,
			75,
			100
		] : [
			0,
			-6,
			-12,
			-24,
			-40
		]));
		const len = p.length || (vert ? 200 : 240);
		const track = useRef(null), drag = useRef(null);
		const fmt = p.format || ((v) => pct ? v + "%" : audioDb(v, min));
		function commit(v) {
			v = audioSnap(v, min, max, step);
			if (v === value) return;
			setValue(v);
			if (p.onChange) p.onChange(v);
		}
		function at(e) {
			const r = track.current.getBoundingClientRect();
			return vert ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
		}
		const fr = audioToFrac(value, stops);
		const meter = p.meter != null && h(Meter, {
			unit: "db",
			orientation: vert ? "vertical" : "horizontal",
			length: len,
			label: t("fader.level", { label: p.label || t("fader.label") }),
			...p.meterProps,
			value: p.meter
		});
		const bodyStyle = { "--len": len + "px" };
		const trackStyle = { "--p": fr * 100 + "%" };
		return h("div", { className: cx("gds-fader", vert ? "gds-fader--v" : "gds-fader--h", p.disabled && "is-disabled", p.className) }, h("div", {
			className: "gds-fader-body",
			style: bodyStyle
		}, h("div", {
			className: "gds-fader-scale",
			"aria-hidden": true
		}, stops.map((t, i) => {
			const tickStyle = { "--p": audioToFrac(t, stops) * 100 + "%" };
			return h("span", {
				key: i,
				className: cx("gds-fader-tick", !pct && t === 0 && "is-zero"),
				style: tickStyle
			}, h("span", null, pct ? t + "%" : t <= min ? "-inf" : t > 0 ? "+" + t : String(t)), h("i"));
		})), h("div", {
			ref: track,
			role: "slider",
			tabIndex: p.disabled ? -1 : 0,
			className: "gds-fader-track",
			id: p.id,
			"aria-label": p.label || t("fader.volume"),
			"aria-orientation": vert ? "vertical" : "horizontal",
			"aria-valuemin": min,
			"aria-valuemax": max,
			"aria-valuenow": value,
			"aria-valuetext": String(fmt(value)),
			"aria-disabled": p.disabled || void 0,
			style: trackStyle,
			onPointerDown: (e) => {
				if (p.disabled || e.button !== 0) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				const onCap = e.target instanceof Element && e.target.classList.contains("gds-fader-cap");
				const d = {
					at: at(e),
					fr: onCap ? fr : at(e)
				};
				drag.current = d;
				if (!onCap) commit(audioFromFrac(d.fr, stops));
			},
			onPointerMove: (e) => {
				const d = drag.current;
				if (!d) return;
				const a = at(e);
				d.fr = audioClamp(d.fr + (a - d.at) * (e.shiftKey ? .1 : 1), 0, 1);
				d.at = a;
				commit(audioFromFrac(d.fr, stops));
			},
			onPointerUp: () => {
				drag.current = null;
			},
			onPointerCancel: () => {
				drag.current = null;
			},
			onKeyDown: (e) => {
				if (p.disabled) return;
				const v = audioKey(e, value, min, max, step);
				if (v == null) return;
				e.preventDefault();
				commit(v);
			},
			onDoubleClick: () => {
				if (!p.disabled) commit(def);
			}
		}, h("span", { className: "gds-fader-cap" })), meter), p.showValue !== false && h("output", { className: "gds-fader-val" }, fmt(value)));
	}
	// react/components/Group/Group.ts
	function Group(p) {
		return h("div", {
			role: "group",
			"aria-label": p.label,
			className: cx("gds-group", p.orientation === "vertical" && "gds-group--v", p.className)
		}, p.children);
	}
	// react/components/Knob/Knob.ts
	function Knob(p) {
		var _arc, _arc2;
		const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max, step = p.step || 1;
		const bipolar = !!p.bipolar && min < 0 && max > 0;
		const def = p.defaultValue != null ? p.defaultValue : bipolar ? 0 : min;
		const [value, setValue] = useControlled(p.value, def);
		const [drag, setDrag] = useState(false);
		const dial = useRef(null), wheel = useRef(null), dragRef = useRef(null);
		function commit(v) {
			v = audioSnap(v, min, max, step);
			if (v === value) return;
			setValue(v);
			if (p.onChange) p.onChange(v);
		}
		wheel.current = (e) => {
			if (document.activeElement !== dial.current || !e.deltaY) return;
			if (e.deltaY > 0 ? value <= min : value >= max) return;
			e.preventDefault();
			commit(value + (e.deltaY < 0 ? 1 : -1) * step * (e.shiftKey ? 1 : 5));
		};
		useEffect(() => {
			const el = dial.current;
			function onWheel(e) {
				if (!p.disabled && wheel.current) wheel.current(e);
			}
			el.addEventListener("wheel", onWheel, { passive: false });
			return () => {
				el.removeEventListener("wheel", onWheel);
			};
		}, [p.disabled]);
		const f = (value - min) / (max - min), c = bipolar ? -min / (max - min) : 0;
		const pt = (fr, r) => {
			const a = (-135 + 270 * fr) * Math.PI / 180;
			return [24 + r * Math.sin(a), 24 - r * Math.cos(a)];
		};
		const arc = (a, b) => {
			const lo = Math.min(a, b), hi = Math.max(a, b);
			if (hi - lo < .002) return null;
			const s = pt(lo, 17), e = pt(hi, 17);
			return "M" + s[0].toFixed(2) + " " + s[1].toFixed(2) + "A17 17 0 " + ((hi - lo) * 270 > 180 ? 1 : 0) + " 1 " + e[0].toFixed(2) + " " + e[1].toFixed(2);
		};
		const tip = pt(f, 14), root = pt(f, 5);
		const shown = p.format ? p.format(value) : String(value);
		const text = typeof shown === "string" ? shown : String(value);
		return h("div", { className: cx("gds-knob", "gds-knob--" + (p.size || "md"), p.layout === "inline" && "gds-knob--inline", p.disabled && "is-disabled", p.className) }, h("div", {
			ref: dial,
			id: p.id,
			role: "slider",
			tabIndex: p.disabled ? -1 : 0,
			className: cx("gds-knob-dial", drag && "is-drag"),
			"aria-label": p["aria-label"] || p.label,
			"aria-valuemin": min,
			"aria-valuemax": max,
			"aria-valuenow": value,
			"aria-valuetext": text,
			"aria-disabled": p.disabled || void 0,
			onPointerDown: (e) => {
				if (p.disabled || e.button !== 0) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				dragRef.current = {
					y: e.clientY,
					raw: value
				};
				setDrag(true);
			},
			onPointerMove: (e) => {
				const d = dragRef.current;
				if (!d) return;
				d.raw = audioClamp(d.raw + (d.y - e.clientY) * (max - min) / (e.shiftKey ? 1500 : 150), min, max);
				d.y = e.clientY;
				commit(d.raw);
			},
			onPointerUp: () => {
				dragRef.current = null;
				setDrag(false);
			},
			onPointerCancel: () => {
				dragRef.current = null;
				setDrag(false);
			},
			onKeyDown: (e) => {
				if (p.disabled) return;
				const v = audioKey(e, value, min, max, step);
				if (v == null) return;
				e.preventDefault();
				commit(v);
			},
			onDoubleClick: () => {
				if (!p.disabled) commit(def);
			}
		}, h("svg", {
			viewBox: "0 0 48 48",
			"aria-hidden": true,
			focusable: "false"
		}, h("rect", {
			className: "gds-knob-body",
			x: .5,
			y: .5,
			width: 47,
			height: 47
		}), h("path", {
			className: "gds-knob-track",
			d: (_arc = arc(0, 1)) !== null && _arc !== void 0 ? _arc : void 0
		}), bipolar && h("line", {
			className: "gds-knob-mid",
			x1: 24,
			y1: 3.5,
			x2: 24,
			y2: 8
		}), arc(c, f) && h("path", {
			className: "gds-knob-arc",
			d: (_arc2 = arc(c, f)) !== null && _arc2 !== void 0 ? _arc2 : void 0
		}), h("line", {
			className: "gds-knob-ind",
			x1: root[0],
			y1: root[1],
			x2: tip[0],
			y2: tip[1]
		}))), (p.label || p.showValue !== false) && h("div", { className: "gds-knob-txt" }, p.label && h("span", { className: "gds-knob-lab" }, p.label), p.showValue !== false && h("output", { className: "gds-knob-val" }, shown)));
	}
	// react/components/Toggle/Toggle.ts
	function Toggle(p) {
		const [on, setOn] = useControlled(p.pressed, !!p.defaultPressed);
		const rest = omit(p, [
			"pressed",
			"defaultPressed",
			"onChange",
			"icon",
			"className",
			"children",
			"size"
		]);
		return h("button", {
			type: "button",
			...rest,
			"aria-pressed": on,
			className: cx("gds-btn gds-toggle", "gds-btn--" + (p.size || "md"), !p.children && "gds-btn--icon", p.className),
			onClick: () => {
				setOn(!on);
				if (p.onChange) p.onChange(!on);
			}
		}, p.icon && h(Icon, { name: p.icon }), p.children);
	}
	// react/components/ChannelStrip/ChannelStrip.ts
	function ChannelStrip(p) {
		const t = useT();
		const vol = useControlled(p.volume, p.defaultVolume != null ? p.defaultVolume : 0);
		const pan = useControlled(p.pan, p.defaultPan || 0);
		const mute = useControlled(p.muted, !!p.defaultMuted);
		const solo = useControlled(p.solo, !!p.defaultSolo);
		const name = p.label;
		return h("div", {
			role: "group",
			"aria-label": name,
			className: cx("gds-strip", mute[0] && "is-muted", p.className)
		}, h("div", {
			className: "gds-strip-name",
			title: name
		}, name), h("div", { className: "gds-strip-pan" }, h(Knob, {
			size: "sm",
			label: t("strip.pan"),
			"aria-label": t("strip.panOf", { name }),
			min: -100,
			max: 100,
			bipolar: true,
			disabled: p.disabled,
			value: pan[0],
			format: (v) => audioPan(v, t),
			onChange: (v) => {
				pan[1](v);
				if (p.onPanChange) p.onPanChange(v);
			}
		})), h("div", { className: "gds-strip-fader" }, h(Fader, {
			label: t("strip.volume", { name }),
			length: p.length || 160,
			meter: p.level,
			disabled: p.disabled,
			meterProps: {
				thickness: 8,
				label: t("strip.level", { name })
			},
			value: vol[0],
			onChange: (v) => {
				vol[1](v);
				if (p.onVolumeChange) p.onVolumeChange(v);
			}
		})), h(Group, {
			label: t("strip.switches", { name }),
			className: "gds-strip-btns"
		}, h(Toggle, {
			size: "sm",
			disabled: p.disabled,
			"aria-label": t("strip.mute", { name }),
			pressed: mute[0],
			onChange: (v) => {
				mute[1](v);
				if (p.onMutedChange) p.onMutedChange(v);
			}
		}, t("strip.muteShort")), h(Toggle, {
			size: "sm",
			disabled: p.disabled,
			"aria-label": t("strip.solo", { name }),
			pressed: solo[0],
			onChange: (v) => {
				solo[1](v);
				if (p.onSoloChange) p.onSoloChange(v);
			}
		}, t("strip.soloShort"))));
	}
	// react/components/ChatComposer/ChatComposer.ts
	function ChatComposerLeading(p) {
		return h(react.Fragment, null, p.children);
	}
	function ChatComposerTrailing(p) {
		return h(react.Fragment, null, p.children);
	}
	function ChatComposerAction(p) {
		return h(react.Fragment, null, typeof p.children === "function" ? null : p.children);
	}
	function ChatComposer(p) {
		const t = useT();
		const slots = {};
		react.Children.toArray(p.children).forEach(function(c) {
			if (!react.isValidElement(c)) return;
			if (c.type === ChatComposerLeading) slots.leading = c;
			else if (c.type === ChatComposerTrailing) slots.trailing = c;
			else if (c.type === ChatComposerAction) slots.action = c;
		});
		const vs = useControlled(p.value, p.defaultValue || ""), value = vs[0], setValue = vs[1];
		const ref = useRef(null);
		const empty = !value.trim();
		const blocked = !!p.disabled || empty || !p.onSend;
		function setRefs(el) {
			ref.current = el;
			const r = p.textareaRef;
			if (typeof r === "function") r(el);
			else if (r) r.current = el;
		}
		useIsoLayoutEffect(function() {
			const el = ref.current;
			if (!el) return;
			const cs = getComputedStyle(el);
			const frame = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
			const max = (parseFloat(cs.lineHeight) || 20) * (p.maxRows || 6) + frame;
			el.style.height = "auto";
			const full = el.scrollHeight + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
			el.style.height = Math.min(full, max) + "px";
			el.style.overflowY = full > max ? "auto" : "hidden";
		}, [value]);
		function send() {
			const text = value.trim();
			if (blocked || !p.onSend) return;
			p.onSend(text);
			setValue("");
		}
		const custom = slots.action && slots.action.props.children;
		const action = !slots.action ? h(IconButton, {
			icon: "send",
			variant: "primary",
			"aria-label": t("extras.chat.send", "Send"),
			disabled: blocked,
			onClick: send
		}) : typeof custom === "function" ? custom({
			send,
			value,
			empty,
			disabled: !!p.disabled
		}) : custom;
		return h("div", { className: cx("gds-chat-composer", p.className) }, p.onAttach && h(IconButton, {
			icon: "attach_file",
			"aria-label": t("extras.chat.attach", "Attach file"),
			disabled: p.disabled,
			onClick: p.onAttach
		}), slots.leading && h("div", { className: "gds-chat-slot" }, slots.leading.props.children), h("textarea", {
			ref: setRefs,
			rows: 1,
			value,
			disabled: p.disabled,
			autoFocus: p.autoFocus,
			className: "gds-input gds-textarea gds-chat-input",
			placeholder: p.placeholder || t("extras.chat.placeholder", "Write a message"),
			"aria-label": p.label || t("extras.chat.message", "Message"),
			onChange: function(e) {
				setValue(e.target.value);
				if (p.onChange) p.onChange(e.target.value);
			},
			onKeyDown: function(e) {
				if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
					e.preventDefault();
					send();
				}
			}
		}), slots.trailing && h("div", { className: "gds-chat-slot" }, slots.trailing.props.children), action);
	}
	const ChatComposerExport = Object.assign(ChatComposer, {
		Leading: ChatComposerLeading,
		Trailing: ChatComposerTrailing,
		Action: ChatComposerAction
	});
	// react/components/ChatMessage/ChatMessage.ts
	const CHAT_STATE = {
		sent: "check",
		delivered: "done_all",
		read: "done_all"
	};
	function ChatMessageActions(p) {
		return h(react.Fragment, null, p.children);
	}
	function ChatMessage(p) {
		const t = useT(), locale = useLocale(p.locale);
		let actions = null;
		const content = [];
		react.Children.toArray(p.children).forEach(function(c) {
			if (react.isValidElement(c) && c.type === ChatMessageActions) actions = c;
			else content.push(c);
		});
		const d = p.time == null ? null : new Date(p.time);
		const stateLabel = {
			sent: t("extras.chat.sent", "Sent"),
			delivered: t("extras.chat.delivered", "Delivered"),
			read: t("extras.chat.read", "Read")
		};
		return h("div", { className: cx("gds-chat-msg", p.own && "is-own", p.grouped && "is-grouped", p.className) }, !p.grouped && h("div", { className: "gds-chat-meta" }, !p.own && p.author && h("strong", { className: "gds-chat-author" }, p.author), d && h("time", {
			className: "gds-chat-time",
			dateTime: d.toISOString()
		}, chatTime(d, locale))), h("div", { className: "gds-chat-bubble" }, content.length > 0 && h("div", { className: "gds-chat-text" }, content), p.attachments && p.attachments.length > 0 && h("ul", { className: "gds-chat-files" }, p.attachments.map(function(a, i) {
			const inner = [
				h(Icon, {
					key: "i",
					name: "description"
				}),
				h("span", {
					key: "n",
					className: "gds-chat-file-name"
				}, a.name),
				a.size && h("span", {
					key: "s",
					className: "gds-chat-file-size"
				}, a.size)
			];
			return h("li", { key: i }, a.href ? h("a", {
				className: "gds-chat-file",
				href: a.href,
				download: a.name
			}, inner) : h("span", { className: "gds-chat-file" }, inner));
		})), p.own && p.status && h("span", {
			className: cx("gds-chat-state", "is-" + p.status),
			role: "img",
			"aria-label": stateLabel[p.status]
		}, h(Icon, {
			name: CHAT_STATE[p.status],
			size: 14
		}))), actions && h("div", { className: "gds-chat-actions" }, actions.props.children));
	}
	const ChatMessageExport = Object.assign(ChatMessage, { Actions: ChatMessageActions });
	// react/components/ChatThread/ChatThread.ts
	function ChatThread(p) {
		const t = useT(), locale = useLocale(p.locale);
		const msgs = p.messages || [];
		const box = useRef(null), seen = useRef(null), near = useRef(true);
		const as = useState(""), said = as[0], setSaid = as[1];
		const last = msgs[msgs.length - 1];
		const lastId = last && last.id;
		useIsoLayoutEffect(function() {
			const el = box.current;
			if (el && (near.current || last && last.own)) el.scrollTop = el.scrollHeight;
		}, [msgs.length]);
		useEffect(function() {
			if (seen.current !== null && lastId !== seen.current && last && !last.own) {
				const msg = p.announce ? p.announce(last) : last.text == null ? null : t("extras.chat.newMessage", "New message from {author}").replace("{author}", last.author || "") + ": " + last.text;
				if (msg != null) setSaid(msg);
			}
			seen.current = lastId == null ? "" : lastId;
		}, [lastId]);
		function dayLabel(d) {
			const now = /* @__PURE__ */ new Date();
			if (sameDay(d, now)) return t("extras.chat.today", "Today");
			if (sameDay(d, addDays(now, -1))) return t("extras.chat.yesterday", "Yesterday");
			return d.toLocaleDateString(locale, {
				day: "numeric",
				month: "long",
				year: d.getFullYear() === now.getFullYear() ? void 0 : "numeric"
			});
		}
		let prev = null;
		const rows = [];
		msgs.forEach(function(m, i) {
			const d = new Date(m.time), newDay = !prev || !sameDay(prev.d, d);
			if (newDay) rows.push(h("div", {
				key: "day" + m.id,
				role: "separator",
				className: "gds-chat-day"
			}, h("span", null, dayLabel(d))));
			const grouped = !!prev && !newDay && prev.m.author === m.author && !!prev.m.own === !!m.own && d.getTime() - prev.d.getTime() < 3e5;
			if (p.renderMessage) rows.push(h(react.Fragment, { key: m.id }, p.renderMessage(m, {
				grouped,
				newDay,
				locale,
				index: i
			})));
			else rows.push(h(ChatMessageExport, {
				key: m.id,
				author: m.author,
				own: m.own,
				time: m.time,
				status: m.status,
				attachments: m.attachments,
				grouped,
				locale
			}, m.text));
			prev = {
				m,
				d
			};
		});
		return h("div", { className: cx("gds-chat", p.className) }, h("div", {
			ref: box,
			role: "log",
			"aria-live": "off",
			"aria-label": p.label || t("extras.chat.messages", "Messages"),
			tabIndex: 0,
			className: "gds-chat-list gds-scroll",
			style: p.height ? { height: p.height } : void 0,
			onScroll: function(e) {
				const el = e.currentTarget;
				near.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
			}
		}, rows), h("div", {
			className: "gds-sr",
			"aria-live": "polite",
			role: "status"
		}, said));
	}
	// core/lib/clipboard.ts
	function copyText(text) {
		function legacy() {
			const ta = document.createElement("textarea");
			ta.value = text;
			ta.setAttribute("readonly", "");
			ta.style.cssText = "position:fixed;top:0;opacity:0";
			document.body.appendChild(ta);
			ta.select();
			let ok = false;
			try {
				ok = document.execCommand("copy");
			} catch (e) {
				ok = false;
			}
			document.body.removeChild(ta);
			return ok;
		}
		if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => legacy());
		return Promise.resolve(legacy());
	}
	// react/components/CodeBlock/CodeBlock.ts
	function CodeBlock(p) {
		const t = useT();
		const cs = useState(false), copied = cs[0], setCopied = cs[1];
		const timer = useRef(void 0);
		useEffect(function() {
			return function() {
				clearTimeout(timer.current);
			};
		}, []);
		const code = p.code || "";
		const lines = code.replace(/\n$/, "").split("\n");
		function copy() {
			copyText(code).then(function(ok) {
				if (!ok) return;
				setCopied(true);
				clearTimeout(timer.current);
				timer.current = setTimeout(function() {
					setCopied(false);
				}, 1500);
			});
		}
		const copyOn = p.copy !== false;
		return h("figure", { className: cx("gds-cb", p.lineNumbers && "has-lines", p.className) }, (p.title || copyOn) && h("figcaption", { className: "gds-cb-head" }, h("span", { className: "gds-cb-title" }, p.title), copyOn && h(Button, {
			size: "sm",
			variant: "ghost",
			icon: copied ? "check" : "content_copy",
			onClick: copy
		}, copied ? t("extras.code.copied", "Copied") : t("extras.code.copy", "Copy")), h("span", {
			className: "gds-sr",
			role: "status"
		}, copied ? t("extras.code.copied", "Copied") : "")), h("div", {
			className: "gds-cb-scroll gds-scroll",
			tabIndex: 0,
			role: "region",
			"aria-label": p.title || t("extras.code.label", "Code")
		}, h("pre", {
			className: "gds-cb-pre",
			style: { "--gds-ln": String(lines.length).length }
		}, h("code", { className: p.language ? "language-" + p.language : void 0 }, lines.map(function(l, i) {
			return h("span", {
				key: i,
				className: "gds-cb-line"
			}, l || " ");
		})))));
	}
	// react/components/Command/Command.ts
	function Command(p) {
		const t = useT();
		const auto = useId();
		const [query, setQuery] = useState(p.defaultQuery || "");
		const [active, setActive] = useState(0);
		const list = useRef(null), input = useRef(null);
		const q = norm(query.trim()), flat = [];
		const groups = (p.groups || []).map(function(g) {
			const items = g.items.filter(function(it) {
				return !q || norm(it.label + " " + (it.keywords || "")).indexOf(q) >= 0;
			});
			return {
				label: g.label,
				items: items.map(function(it) {
					flat.push(it);
					return {
						it,
						i: flat.length - 1
					};
				})
			};
		}).filter(function(g) {
			return g.items.length;
		});
		useEffect(function() {
			if (p.autoFocus && input.current) input.current.focus({ preventScroll: true });
		}, []);
		useEffect(function() {
			const l = list.current, el = l && l.querySelector("[data-i=\"" + active + "\"]");
			if (!l || !el) return;
			if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
			else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
		}, [active]);
		function run(it) {
			if (!it || it.disabled) return;
			if (it.onSelect) it.onSelect();
			if (p.onSelect) p.onSelect(it);
		}
		function onKey(e) {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				setActive(Math.min(active + 1, flat.length - 1));
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setActive(Math.max(active - 1, 0));
			} else if (e.key === "Enter") {
				e.preventDefault();
				run(flat[active]);
			} else if (e.key === "Escape" && p.onClose) {
				e.preventDefault();
				p.onClose();
			}
		}
		return h("div", { className: cx("gds-command", p.className) }, h("div", { className: "gds-command-search" }, h(Icon, { name: "search" }), h("input", {
			ref: input,
			className: "gds-command-input",
			role: "combobox",
			"aria-expanded": true,
			"aria-controls": auto + "l",
			"aria-activedescendant": flat[active] ? auto + "o" + active : void 0,
			"aria-label": p.label || t("command.search"),
			placeholder: p.placeholder || t("command.placeholder"),
			value: query,
			onChange: function(e) {
				setQuery(e.target.value);
				setActive(0);
			},
			onKeyDown: onKey
		})), h("div", {
			id: auto + "l",
			role: "listbox",
			ref: list,
			className: "gds-command-list",
			"aria-label": p.label || t("command.list")
		}, groups.length ? groups.map(function(g, gi) {
			return h("div", {
				key: gi,
				role: "group",
				"aria-label": g.label,
				className: "gds-command-group"
			}, g.label && h("div", {
				className: "gds-menu-label",
				"aria-hidden": true
			}, g.label), g.items.map(function(x) {
				return h("div", {
					key: x.i,
					id: auto + "o" + x.i,
					"data-i": x.i,
					role: "option",
					"aria-selected": x.i === active,
					"aria-disabled": x.it.disabled || void 0,
					className: cx("gds-menu-item", x.i === active && "is-active"),
					onPointerMove: function() {
						setActive(x.i);
					},
					onClick: function() {
						run(x.it);
					}
				}, x.it.icon && h(Icon, { name: x.it.icon }), h("span", { className: "gds-menu-text" }, x.it.label), x.it.shortcut && h("kbd", { className: "gds-menu-kbd" }, x.it.shortcut));
			}));
		}) : h("div", { className: "gds-command-empty" }, p.emptyText || t("command.empty"))));
	}
	function CommandDialog(p) {
		const t = useT();
		const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
		function setOpen(v) {
			setOpenRaw(v);
			if (p.onOpenChange) p.onOpenChange(v);
		}
		useEffect(function() {
			if (!p.hotkey) return;
			function onKey(e) {
				if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === p.hotkey) {
					e.preventDefault();
					setOpen(!open);
				}
			}
			document.addEventListener("keydown", onKey);
			return function() {
				document.removeEventListener("keydown", onKey);
			};
		}, [open, p.hotkey]);
		if (!open) return null;
		return h("div", {
			className: "gds-overlay gds-overlay--top",
			onPointerDown: function(e) {
				if (e.target === e.currentTarget) setOpen(false);
			}
		}, h("div", {
			role: "dialog",
			"aria-modal": true,
			"aria-label": p.label || t("command.dialog"),
			className: "gds-dialog gds-command-dialog"
		}, h(Command, {
			...p,
			autoFocus: true,
			onClose: function() {
				setOpen(false);
			},
			onSelect: function(it) {
				setOpen(false);
				if (p.onSelect) p.onSelect(it);
			}
		})));
	}
	// react/shared/menu.ts
	const MENU_ITEM = "[role=\"menuitem\"]:not([aria-disabled=\"true\"])";
	function Menu(p) {
		const ref = useRef(null);
		useEffect(function() {
			if (!p.autoFocus || !ref.current) return;
			const f = ref.current.querySelector(MENU_ITEM);
			if (f) f.focus();
		}, []);
		function onKey(e) {
			if (!ref.current) return;
			const list = Array.from(ref.current.querySelectorAll(MENU_ITEM));
			const i = list.findIndex(function(el) {
				return el === document.activeElement;
			});
			let n;
			if (e.key === "ArrowDown") n = list[(i + 1) % list.length];
			else if (e.key === "ArrowUp") n = list[(i - 1 + list.length) % list.length];
			else if (e.key === "Home") n = list[0];
			else if (e.key === "End") n = list[list.length - 1];
			else if (e.key === "Escape") {
				e.preventDefault();
				p.onClose(true);
				return;
			} else if (e.key === "Tab") {
				p.onClose(false);
				return;
			}
			if (n) {
				e.preventDefault();
				n.focus();
			}
		}
		return h("div", {
			className: cx("gds-pop gds-menu", p.className),
			role: "menu",
			ref,
			style: p.style,
			"aria-label": p.label,
			onKeyDown: onKey
		}, p.items.map(function(it, i) {
			if (it.type === "separator") return h("div", {
				key: i,
				role: "separator",
				className: "gds-menu-sep"
			});
			if (it.type === "label") return h("div", {
				key: i,
				className: "gds-menu-label"
			}, it.label);
			return h("button", {
				key: i,
				type: "button",
				role: "menuitem",
				tabIndex: -1,
				"aria-disabled": it.disabled || void 0,
				className: cx("gds-menu-item", it.danger && "is-danger"),
				onClick: function() {
					if (it.disabled) return;
					if (it.onSelect) it.onSelect();
					p.onClose(true);
				}
			}, it.icon && h(Icon, { name: it.icon }), h("span", { className: "gds-menu-text" }, it.label), it.shortcut && h("kbd", { className: "gds-menu-kbd" }, it.shortcut));
		}));
	}
	// react/components/ContextMenu/ContextMenu.ts
	function ContextMenu(p) {
		const [pos, setPos] = useState(p.defaultPosition || null);
		const anchor = useRef(null), area = useRef(null);
		useDismiss(anchor, !!pos, () => {
			setPos(null);
		});
		return h("div", {
			className: cx("gds-context", p.className),
			ref: area,
			onContextMenu: (e) => {
				e.preventDefault();
				const r = area.current.getBoundingClientRect();
				setPos({
					x: e.clientX - r.left,
					y: e.clientY - r.top,
					user: true
				});
			}
		}, p.children, pos && h("div", {
			className: "gds-context-anchor",
			ref: anchor,
			style: {
				left: pos.x,
				top: pos.y
			}
		}, h(Menu, {
			items: p.items,
			autoFocus: !!pos.user,
			label: p.label,
			style: {
				top: 0,
				left: 0
			},
			onClose: () => {
				setPos(null);
			}
		})));
	}
	// react/components/DataList/DataList.ts
	function DataList(p) {
		return h("dl", { className: cx("gds-datalist", p.className) }, (p.items || []).map(function(it, i) {
			return h("div", {
				key: i,
				className: "gds-datalist-row"
			}, h("dt", null, it.label), h("dd", null, it.value));
		}));
	}
	// react/components/DayView/DayView.ts
	function DayView(p) {
		const t = useT(), locale = useLocale(p.locale), now = useSchedNow(p.now);
		const d = schedDay(schedDate(p.date) || /* @__PURE__ */ new Date());
		const wd = new Intl.DateTimeFormat(locale, { weekday: "short" }), dn = new Intl.DateTimeFormat(locale, { day: "numeric" });
		const full = new Intl.DateTimeFormat(locale, {
			weekday: "long",
			day: "numeric",
			month: "long"
		}).format(d);
		const today = sameDay(d, now), resources = p.resources;
		const cols = resources && resources.length ? resources.map(function(r) {
			return {
				key: String(r.id),
				date: d,
				rid: r.id,
				today,
				aria: r.name + ", " + full,
				head: h("span", { className: "gds-sched-res" }, h("span", { className: "gds-sched-res-name" }, r.name), r.sub && h("span", { className: "gds-sched-res-sub" }, r.sub))
			};
		}) : [{
			key: toISO(d),
			date: d,
			today,
			aria: full,
			head: h(react.Fragment, null, h("span", { className: "gds-sched-wd" }, wd.format(d)), h("span", { className: "gds-sched-dn gds-tnum" }, dn.format(d)))
		}];
		return h(SchedGrid, {
			...p,
			cols,
			items: schedNorm(p.events),
			now,
			label: p.label || t("schedule.dayLabel", "Day schedule")
		});
	}
	// core/lib/files.ts
	function saveFile(data, filename) {
		const url = typeof data === "string" ? data : URL.createObjectURL(data);
		const a = document.createElement("a");
		a.href = url;
		a.download = filename || "";
		a.rel = "noopener";
		a.style.display = "none";
		document.body.appendChild(a);
		a.click();
		a.remove();
		if (typeof data !== "string") setTimeout(() => {
			URL.revokeObjectURL(url);
		}, 1e3);
	}
	function fileSize(b) {
		if (b < 1024) return b + " B";
		if (b < 1048576) return (b / 1024).toFixed(b < 10240 ? 1 : 0) + " KB";
		return (b / 1048576).toFixed(1) + " MB";
	}
	function fileAccept(accept) {
		const rules = Array.isArray(accept) ? accept.map((s) => String(s).trim().toLowerCase()).filter((r) => r && r !== "*" && r !== "*/*") : [];
		return {
			attr: rules.length ? rules.join(",") : void 0,
			allows(file) {
				if (!rules.length) return true;
				const name = file.name.toLowerCase(), type = (file.type || "").toLowerCase();
				return rules.some((r) => {
					if (r.charAt(0) === ".") return name.slice(-r.length) === r;
					if (r.slice(-2) === "/*") return type.indexOf(r.slice(0, -1)) === 0;
					return type === r;
				});
			}
		};
	}
	function fileSame(a, b) {
		return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
	}
	function fileList(v) {
		return v == null ? [] : Array.isArray(v) ? v : [v];
	}
	// react/components/DownloadButton/DownloadButton.ts
	function DownloadButton(p) {
		const t = useT();
		const auto = useId();
		const [status, setStatus] = useState("idle");
		const alive = useRef(true), timer = useRef(0);
		useEffect(() => {
			alive.current = true;
			return () => {
				alive.current = false;
				clearTimeout(timer.current);
			};
		}, []);
		function finish() {
			setStatus("done");
			clearTimeout(timer.current);
			timer.current = setTimeout(() => {
				if (alive.current) setStatus("idle");
			}, 2e3);
		}
		function run() {
			if (status === "working") return;
			if (p.onDownload) {
				setStatus("working");
				Promise.resolve().then(p.onDownload).then((data) => {
					if (data != null) saveFile(data, p.filename);
					if (alive.current) finish();
				}, () => {
					if (alive.current) setStatus("error");
				});
			} else if (p.href) {
				saveFile(p.href, p.filename);
				finish();
			}
		}
		const working = status === "working", pr = p.progress;
		const label = status === "done" ? t("download.done") : status === "error" ? t("download.retry") : working && pr != null ? t("download.progress", { n: Math.round(pr) }) : p.children || t("download.label");
		return h("span", { className: cx("gds-dl", p.className) }, h(Button, {
			variant: p.variant,
			size: p.size,
			disabled: p.disabled,
			loading: working,
			onClick: run,
			icon: status === "done" ? "check" : status === "error" ? "refresh" : "download",
			className: "gds-dl-btn",
			"aria-describedby": status === "error" ? auto + "-e" : void 0
		}, h("span", null, label), status === "idle" && p.sizeLabel && h("span", { className: "gds-dl-size gds-mono" }, p.sizeLabel), working && pr != null && h("span", {
			className: "gds-dl-bar",
			"aria-hidden": true,
			style: { width: Math.max(0, Math.min(100, pr)) + "%" }
		})), status === "error" && h("span", {
			id: auto + "-e",
			className: "gds-error",
			role: "alert"
		}, p.errorText || t("download.failed")), h("span", {
			className: "gds-sr",
			"aria-live": "polite"
		}, status === "done" ? t("download.done") : ""));
	}
	// react/components/DropdownMenu/DropdownMenu.ts
	function DropdownMenu(p) {
		const [open, setOpen] = useState(!!p.defaultOpen);
		const wrap = useRef(null), btn = useRef(null), userOpen = useRef(false);
		useDismiss(wrap, open, () => {
			setOpen(false);
		});
		function close(refocus) {
			setOpen(false);
			if (refocus && btn.current) btn.current.focus();
		}
		function show() {
			userOpen.current = true;
			setOpen(true);
		}
		return h("div", {
			className: "gds-pop-wrap gds-inline",
			ref: wrap
		}, h("button", {
			type: "button",
			ref: btn,
			className: cx("gds-btn", "gds-btn--" + (p.variant || "secondary"), "gds-btn--" + (p.size || "md"), !p.label && "gds-btn--icon"),
			"aria-haspopup": "menu",
			"aria-expanded": open,
			"aria-label": p.label ? void 0 : p["aria-label"],
			onClick: () => {
				if (open) setOpen(false);
				else show();
			},
			onKeyDown: (e) => {
				if (!open && [
					"ArrowDown",
					"Enter",
					" "
				].indexOf(e.key) >= 0) {
					e.preventDefault();
					show();
				}
			}
		}, p.icon && h(Icon, { name: p.icon }), p.label, p.label && h(Icon, { name: "caret" })), open && h(Menu, {
			items: p.items,
			onClose: close,
			autoFocus: userOpen.current,
			label: p.label || p["aria-label"],
			className: p.align === "end" ? "is-end" : ""
		}));
	}
	// react/components/EmptyState/EmptyState.ts
	function EmptyState(p) {
		return h("div", { className: cx("gds-empty-state", p.className) }, h("span", {
			className: "gds-empty-icon",
			"aria-hidden": true
		}, h(Icon, {
			name: p.icon || "inbox",
			size: 20
		})), h("p", { className: "gds-empty-title" }, p.title), p.description && h("p", { className: "gds-empty-desc" }, p.description), p.action && h("div", { className: "gds-empty-action" }, p.action));
	}
	// core/lib/flow.ts
	function flowTrace(edges, from, dir) {
		const seen = {}, hit = {}, stack = [from], a = dir === "down" ? "from" : "to", b = dir === "down" ? "to" : "from";
		seen[from] = true;
		while (stack.length) {
			const cur = stack.pop();
			edges.forEach((e, i) => {
				if (e[a] !== cur) return;
				hit[i] = true;
				if (!seen[e[b]]) {
					seen[e[b]] = true;
					stack.push(e[b]);
				}
			});
		}
		return {
			nodes: seen,
			edges: hit
		};
	}
	function flowPath(x1, y1, x2, y2) {
		const dx = Math.max(24, Math.abs(x2 - x1) / 2);
		return "M" + x1 + "," + y1 + "C" + (x1 + dx) + "," + y1 + " " + (x2 - dx) + "," + y2 + " " + x2 + "," + y2;
	}
	function flowEdgeClass(style, tone) {
		return "gds-flow-edge gds-flow-edge--" + (style || "solid") + " gds-flow-tone--" + (tone || "ink");
	}
	// react/components/FlowGraph/FlowGraph.ts
	function FlowGraph(p) {
		const t = useT();
		const columns = p.columns || [], nodes = p.nodes || [], edges = p.edges || [];
		const sv = useControlled(p.selected, p.defaultSelected), sel = sv[0] == null ? null : sv[0], setSel = sv[1];
		const curS = useState(null), cur = curS[0], setCur = curS[1];
		const geoS = useState(null), geo = geoS[0], setGeo = geoS[1];
		const msgS = useState(""), msg = msgS[0], setMsg = msgS[1];
		const inner = useRef(null), els = useRef({}), lastKey = useRef(""), prevSel = useRef(null);
		const uid = useId();
		const byId = {};
		nodes.forEach(function(n) {
			byId[n.id] = n;
		});
		const colNodes = columns.map(function(c) {
			return nodes.filter(function(n) {
				return n.column === c.id;
			});
		});
		const nodeKey = nodes.map(function(n) {
			return n.id;
		}).join("|");
		function select(id) {
			setSel(id);
			if (p.onSelect) p.onSelect(id);
		}
		function measure() {
			const root = inner.current;
			if (!root) return;
			const r = root.getBoundingClientRect(), pos = {};
			Object.keys(els.current).forEach(function(id) {
				const el = els.current[id];
				if (!el) return;
				const b = el.getBoundingClientRect();
				pos[id] = {
					x1: Math.round((b.left - r.left) * 10) / 10,
					x2: Math.round((b.right - r.left) * 10) / 10,
					y: Math.round(((b.top + b.bottom) / 2 - r.top) * 10) / 10
				};
			});
			const next = {
				w: root.offsetWidth,
				h: root.offsetHeight,
				pos
			}, key = JSON.stringify(next);
			if (key === lastKey.current) return;
			lastKey.current = key;
			setGeo(next);
		}
		useIsoLayoutEffect(measure);
		useEffect(function() {
			const root = inner.current;
			if (typeof ResizeObserver === "undefined" || !root) return;
			const ro = new ResizeObserver(measure);
			ro.observe(root);
			Object.keys(els.current).forEach(function(id) {
				const el = els.current[id];
				if (el) ro.observe(el);
			});
			if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
			return function() {
				ro.disconnect();
			};
		}, [nodeKey]);
		let path = null;
		if (sel != null && byId[sel]) {
			const up = flowTrace(edges, sel, "up"), down = flowTrace(edges, sel, "down");
			path = {
				nodes: {
					...up.nodes,
					...down.nodes
				},
				edges: {
					...up.edges,
					...down.edges
				}
			};
		}
		useEffect(function() {
			if (sel === prevSel.current) return;
			prevSel.current = sel;
			const n = sel != null ? byId[sel] : null;
			if (!n) {
				setMsg(t("flow.cleared"));
				return;
			}
			const col = columns.filter(function(c) {
				return c.id === n.column;
			})[0];
			const fed = [], feeds = [];
			edges.forEach(function(e) {
				if (e.to === n.id && byId[e.from]) fed.push(byId[e.from].title);
				if (e.from === n.id && byId[e.to]) feeds.push(byId[e.to].title);
			});
			setMsg(t(col ? "flow.selectedIn" : "flow.selected", {
				title: n.title,
				column: col && col.label
			}) + " " + (fed.length ? t("flow.fedBy", { list: fed.join(", ") }) : t("flow.noInputs")) + " " + (feeds.length ? t("flow.feeds", { list: feeds.join(", ") }) : t("flow.noOutputs")));
		}, [sel]);
		const tabId = cur != null && byId[cur] ? cur : sel != null && byId[sel] ? sel : nodes[0] && nodes[0].id;
		function focusNode(id) {
			const el = els.current[id];
			if (el) el.focus();
		}
		function onKeyDown(e) {
			if (e.key === "Escape") {
				if (sel != null) {
					e.preventDefault();
					select(null);
				}
				return;
			}
			const t = e.target instanceof Element ? e.target.closest("[data-flow-node]") : null;
			if (!t) return;
			const id = t.getAttribute("data-flow-node") || "", n = byId[id];
			if (!n) return;
			const ci = columns.map(function(c) {
				return c.id;
			}).indexOf(n.column);
			let next;
			if (e.key === "ArrowUp" || e.key === "ArrowDown") {
				const list = colNodes[ci], i = list.indexOf(n) + (e.key === "ArrowDown" ? 1 : -1);
				next = list[Math.max(0, Math.min(list.length - 1, i))];
			} else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
				const step = e.key === "ArrowRight" ? 1 : -1;
				let j = ci + step;
				while (j >= 0 && j < columns.length && !colNodes[j].length) j += step;
				if (j < 0 || j >= columns.length) {
					e.preventDefault();
					return;
				}
				const linked = {};
				edges.forEach(function(ed) {
					if (ed.from === id) linked[ed.to] = true;
					if (ed.to === id) linked[ed.from] = true;
				});
				const near = colNodes[j].filter(function(c) {
					return linked[c.id];
				});
				const pool = near.length ? near : colNodes[j];
				const y = geo && geo.pos[id] ? geo.pos[id].y : 0;
				next = pool.slice().sort(function(a, b) {
					const ya = geo && geo.pos[a.id] ? geo.pos[a.id].y : 0, yb = geo && geo.pos[b.id] ? geo.pos[b.id].y : 0;
					return Math.abs(ya - y) - Math.abs(yb - y);
				})[0];
			} else if (e.key === "Home" || e.key === "End") {
				const l2 = colNodes[ci];
				next = e.key === "Home" ? l2[0] : l2[l2.length - 1];
			}
			if (!next) return;
			e.preventDefault();
			focusNode(next.id);
		}
		function onRootClick(e) {
			if (sel != null && !(e.target instanceof Element && e.target.closest("[data-flow-node]"))) select(null);
		}
		const minW = columns.length * 160 + Math.max(0, columns.length - 1) * 40;
		const head = (p.title || p.description || p.actions) && h("header", { className: "gds-flow-head" }, h("div", { className: "gds-flow-headtext" }, p.title && h("h3", {
			className: "gds-card-title",
			id: uid + "-t"
		}, p.title), p.description && h("p", { className: "gds-card-desc" }, p.description)), p.actions);
		return h("section", {
			className: cx("gds-flow", p.className),
			"aria-labelledby": p.title ? uid + "-t" : void 0,
			"aria-label": p.title ? void 0 : p.label || t("flow.label")
		}, head, h("div", { className: "gds-flow-scroll gds-scroll" }, h("div", {
			ref: inner,
			className: "gds-flow-inner",
			style: { minWidth: minW },
			onClick: onRootClick,
			onKeyDown
		}, geo && h("svg", {
			className: "gds-flow-svg",
			width: geo.w,
			height: geo.h,
			viewBox: "0 0 " + geo.w + " " + geo.h,
			"aria-hidden": true,
			focusable: "false"
		}, edges.map(function(e, i) {
			const a = geo.pos[e.from], b = geo.pos[e.to];
			if (!a || !b) return null;
			const d = flowPath(a.x2, a.y, b.x1, b.y), solid = (e.style || "solid") === "solid";
			return h("g", {
				key: i,
				className: cx("gds-flow-edgeg", path && !path.edges[i] && "is-dim")
			}, h("path", {
				d,
				className: flowEdgeClass(e.style, e.tone)
			}), e.animated && solid && h("path", {
				d,
				className: "gds-flow-flow gds-flow-tone--" + (e.tone || "ink")
			}));
		})), h("div", { className: "gds-flow-cols" }, columns.map(function(c, ci) {
			return h("div", {
				key: c.id,
				role: "group",
				"aria-label": c.label,
				className: "gds-flow-col"
			}, h("div", { className: "gds-flow-colhead" }, c.icon && h(Icon, { name: c.icon }), h("span", null, c.label)), h("div", { className: cx("gds-flow-colbody", c.align === "start" && "is-start") }, colNodes[ci].map(function(n) {
				const on = sel === n.id;
				return h("button", {
					key: n.id,
					type: "button",
					ref: function(el) {
						els.current[n.id] = el;
					},
					"data-flow-node": n.id,
					tabIndex: n.id === tabId ? 0 : -1,
					"aria-pressed": on,
					className: cx("gds-flow-node", "gds-flow-tone--" + (n.tone || "ink"), on && "is-on", path && !path.nodes[n.id] && "is-dim"),
					onFocus: function() {
						setCur(n.id);
					},
					onClick: function() {
						select(on ? null : n.id);
					}
				}, n.icon && h(Icon, {
					name: n.icon,
					className: "gds-flow-nodeicon"
				}), h("span", { className: "gds-flow-nodetext" }, h("span", { className: "gds-flow-nodetitle" }, n.title), n.subtitle && h("span", { className: "gds-flow-nodesub" }, n.subtitle)));
			})));
		})))), p.legend && p.legend.length > 0 && h("ul", { className: "gds-flow-legend" }, p.legend.map(function(l, i) {
			return h("li", {
				key: i,
				className: "gds-flow-legenditem"
			}, h("svg", {
				width: 28,
				height: 8,
				viewBox: "0 0 28 8",
				"aria-hidden": true,
				focusable: "false"
			}, h("path", {
				d: "M0,4H28",
				className: flowEdgeClass(l.style, l.tone)
			})), h("span", null, l.label));
		})), h("div", {
			className: "gds-sr",
			role: "status",
			"aria-live": "polite"
		}, msg));
	}
	// react/shared/field.ts
	function Field(p) {
		const desc = p.error || p.hint;
		return h("div", {
			className: cx("gds-field", p.error && "is-invalid", p.className),
			style: p.style
		}, p.label && h("label", {
			className: "gds-label",
			id: p.id && p.id + "-label",
			htmlFor: p.id
		}, p.label), p.children, desc && h("div", {
			className: p.error ? "gds-error" : "gds-hint",
			id: p.id + "-d"
		}, desc));
	}
	// react/shared/input.ts
	function inputId(p) {
		const auto = useId();
		return p.id || auto;
	}
	function inputDefined(o) {
		const r = {};
		for (const k in o) if (o[k] !== void 0) r[k] = o[k];
		return r;
	}
	function inputCall(p, name, e) {
		const top = p;
		const n = (p.nativeProps || {})[name], own = top[name];
		if (n) n(e);
		if (own) own(e);
	}
	function inputBoth(p, name) {
		const top = p, native = p.nativeProps || {};
		if (!top[name] && !native[name]) return void 0;
		return function(e) {
			inputCall(p, name, e);
		};
	}
	function inputChain(p, name, fn) {
		const native = p.nativeProps || {};
		return function(e) {
			const n = native[name];
			if (n) n(e);
			if (!e.defaultPrevented) fn(e);
		};
	}
	const INPUT_KEYS_MOVE = [
		"ArrowUp",
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight",
		"Home",
		"End",
		"PageUp",
		"PageDown",
		" "
	];
	function inputLockKeys(e, typeahead) {
		if (e.ctrlKey || e.metaKey || e.altKey) return;
		if (INPUT_KEYS_MOVE.indexOf(e.key) >= 0 || typeahead && e.key.length === 1) e.preventDefault();
	}
	function inputDescribedBy(p, id) {
		const ids = [];
		(p.nativeProps && p.nativeProps["aria-describedby"] || "").split(/\s+/).concat(p.error || p.hint ? [id + "-d"] : []).forEach(function(x) {
			if (x && ids.indexOf(x) < 0) ids.push(x);
		});
		return ids.length ? ids.join(" ") : void 0;
	}
	function inputAttrs(p, id, defaults) {
		return {
			...defaults,
			...p.nativeProps,
			...inputDefined({
				id,
				name: p.name,
				placeholder: p.placeholder,
				autoFocus: p.autoFocus,
				autoComplete: p.autoComplete,
				maxLength: p.maxLength,
				minLength: p.minLength,
				required: p.required || void 0,
				disabled: p.disabled || void 0,
				readOnly: p.locked || void 0,
				"aria-readonly": p.locked || void 0,
				"aria-label": p["aria-label"],
				"data-testid": p["data-testid"],
				"aria-invalid": p.error ? true : void 0,
				"aria-describedby": inputDescribedBy(p, id),
				onBlur: inputBoth(p, "onBlur"),
				onFocus: inputBoth(p, "onFocus"),
				onKeyDown: inputBoth(p, "onKeyDown")
			})
		};
	}
	function inputGroupAttrs(p, id) {
		return {
			...inputAttrs(p, id),
			name: void 0,
			placeholder: void 0,
			autoComplete: void 0,
			autoFocus: void 0,
			required: void 0,
			readOnly: void 0,
			"aria-readonly": void 0
		};
	}
	function inputGroupStop(opts, isOn) {
		let first = -1;
		for (let i = 0; i < opts.length; i++) {
			if (opts[i].disabled) continue;
			if (isOn(opts[i].value)) return i;
			if (first < 0) first = i;
		}
		return first;
	}
	function inputWrap(p, id, body, cls) {
		return h(Field, {
			id,
			label: p.label,
			hint: p.hint,
			error: p.error,
			style: p.style,
			className: cx(cls, p.size === "sm" && "gds-size-sm", p.size === "lg" && "gds-size-lg", p.locked && "is-locked", p.className)
		}, body);
	}
	function inputAddon(node) {
		return h("span", { className: "gds-addon" }, node);
	}
	function inputBox(p, control, lead, trail) {
		const l = p.prefix ? inputAddon(p.prefix) : lead, r = p.suffix ? inputAddon(p.suffix) : null;
		if (!l && !r && !trail) return control;
		return h("div", { className: "gds-affix" }, l, control, r, trail);
	}
	function inputHidden(name, value, disabled) {
		if (!name) return null;
		return (Array.isArray(value) ? value : [value]).map(function(v, i) {
			return h("input", {
				key: i,
				type: "hidden",
				name,
				value: v == null ? "" : String(v),
				disabled: disabled || void 0
			});
		});
	}
	function inputRef(ref, own) {
		return react.useCallback(function(el) {
			own.current = el;
			if (typeof ref === "function") ref(el);
			else if (ref) ref.current = el;
		}, [ref]);
	}
	function inputText(p, ref, cfg) {
		const id = inputId(p);
		const vs = useControlled(p.value, p.defaultValue == null ? "" : p.defaultValue), value = vs[0], setValue = vs[1];
		const bs = useState(false), blurred = bs[0], setBlurred = bs[1];
		const own = useRef(null), setRef = inputRef(ref, own);
		const bad = cfg.check && value && !p.locked && !cfg.check(value) ? cfg.message : "";
		inputReport(p, bad);
		const q = bad && blurred && !p.error ? {
			...p,
			error: bad
		} : p;
		const ctx = {
			value,
			set: function(v) {
				setValue(v);
				if (p.onValueChange) p.onValueChange(v);
			},
			focus: function() {
				if (own.current) own.current.focus();
			}
		};
		const el = h(cfg.tag || "input", {
			...inputAttrs(q, id, cfg.attrs),
			ref: setRef,
			value,
			className: cx("gds-input", cfg.cls),
			onChange: function(e) {
				if (p.locked) return;
				setValue(e.target.value);
				inputCall(p, "onChange", e);
				if (p.onValueChange) p.onValueChange(e.target.value);
			},
			onBlur: function(e) {
				setBlurred(true);
				inputCall(p, "onBlur", e);
			},
			onKeyDown: function(e) {
				inputCall(p, "onKeyDown", e);
				if (cfg.keydown && !p.locked && !p.disabled) cfg.keydown(e, ctx);
			}
		});
		return inputWrap(q, id, cfg.tag === "textarea" ? el : inputBox(q, el, cfg.lead && cfg.lead(ctx), cfg.trail && cfg.trail(ctx)), cfg.wrap);
	}
	function inputRules(p) {
		const r = {};
		function on(v) {
			return v != null && v !== false;
		}
		if (on(p.required)) r.required = p.required;
		if (on(p.minLength)) r.minLength = p.minLength;
		if (on(p.maxLength)) r.maxLength = p.maxLength;
		if (on(p.min)) r.min = p.min;
		if (on(p.max)) r.max = p.max;
		if (on(p.validate)) r.validate = p.validate;
		return r;
	}
	function inputReport(p, message) {
		if (p.formEntry) p.formEntry.builtin = message || "";
	}
	function inputField(render, cfg) {
		const o = cfg || {};
		const empty = o.empty;
		const Plain = react.forwardRef(function(p, ref) {
			return render(p, ref);
		});
		const Bound = react.forwardRef(function InputBound(props, ref) {
			const p = props;
			const t = useT();
			const f = useFormField({
				name: p.name || "",
				id: p.id,
				value: p.value,
				defaultValue: p.defaultValue,
				rules: inputRules(p),
				label: typeof p.label === "string" ? p.label : void 0,
				pick: o.pick,
				empty: typeof empty === "function" ? function() {
					return empty(p);
				} : empty
			});
			return render({
				...p,
				id: f.id,
				name: f.name,
				value: f.value,
				defaultValue: void 0,
				validate: void 0,
				formEntry: f.entry,
				error: f.error || p.error,
				hint: f.checking ? t("form.checking", "Checking...") : p.hint,
				disabled: f.disabled || p.disabled,
				onValueChange: function(v) {
					f.setValue(v);
					if (p.onValueChange) p.onValueChange(v);
				},
				onBlur: function(e) {
					f.onBlur();
					if (p.onBlur) p.onBlur(e);
				}
			}, ref);
		});
		return react.forwardRef(function InputField(p, ref) {
			const bound = !!react.useContext(FormCtx) && !!p.name;
			return h(bound ? Bound : Plain, {
				...p,
				ref
			});
		});
	}
	// react/components/Input/Input.ts
	const Input = inputField(function Input(p, ref) {
		return inputText(p, ref, { attrs: { type: "text" } });
	}, { empty: "" });
	// react/components/Form/Form.ts
	function formNeed(name) {
		const s = react.useContext(FormCtx);
		if (!s) throw new Error(name + " must be used inside Form");
		return s;
	}
	function formKit() {
		return {
			Input,
			Scope: FormScope,
			List: FormList,
			useField
		};
	}
	function FormSummary(p) {
		const s = p.s, t = useT();
		formUse(s, function() {
			const l = formErrorList(s);
			return {
				n: l.length,
				key: l.map(function(x) {
					return x.e.path + x.msg;
				}).join("|"),
				formError: s.formError,
				slots: s.slots,
				submitCount: s.submitCount
			};
		}, "*");
		const list = formErrorList(s);
		const showList = s.submitCount > 0 && list.length >= 3;
		if (!(showList || !!s.formError && s.slots === 0)) return null;
		return h(Alert, {
			tone: "danger",
			className: "gds-form-summary",
			title: showList ? gridFmt(t("form.summary.title", "Fix {n} errors to continue"), { n: list.length }) : void 0
		}, showList && s.formError && s.slots === 0 && h("p", { className: "gds-form-summary-msg" }, s.formError), showList && h("ul", { className: "gds-form-summary-list" }, list.map(function(x) {
			return h("li", { key: x.e.path }, h("a", {
				className: "gds-link",
				href: "#" + x.e.id,
				onClick: function(ev) {
					ev.preventDefault();
					formFocus(s, x.e);
				}
			}, x.e.label + ": " + x.msg));
		})), !showList && s.formError);
	}
	function Form(p) {
		const t = useT();
		const box = useRef(null);
		if (!box.current) box.current = formStore();
		const s = box.current;
		const ks = useState(0), key = ks[0], setKey = ks[1];
		if (!s.setForm) s.setForm = function(el) {
			s.form = el;
		};
		s.props = p;
		s.t = t;
		s.shape = p.schema ? p.schema.shape : null;
		s.std = p.schema ? p.schema.std : null;
		s.onReset = function() {
			setKey(function(n) {
				return n + 1;
			});
		};
		useEffect(function() {
			s.dead = false;
			return function() {
				s.dead = true;
				formClearTimers(s);
				s.gen++;
			};
		}, []);
		const rest = omit(p, [
			"initialValues",
			"validate",
			"onSubmit",
			"validateDelay",
			"children",
			"className",
			"schema"
		]);
		return h(FormCtx.Provider, { value: s }, h(FormScopeCtx.Provider, { value: {
			prefix: "",
			initial: p.initialValues || {}
		} }, h("form", {
			noValidate: true,
			...rest,
			className: cx("gds-form", p.className),
			onSubmit: function(e) {
				formSubmit(s, e);
			},
			ref: s.setForm
		}, h(FormSummary, { s }), h(react.Fragment, { key }, p.children))));
	}
	function FormSubmit(p) {
		const s = formNeed("Form.Submit"), t = useT();
		const st = formUse(s, function() {
			return { submitting: s.submitting };
		}, "*");
		return h(Button, {
			type: "submit",
			variant: "primary",
			...omit(p, ["children", "disabled"]),
			loading: st.submitting || p.loading,
			disabled: p.disabled
		}, p.children == null ? t("form.submit", "Submit") : p.children);
	}
	function FormResetButton(p) {
		const s = formNeed("Form.Reset"), t = useT();
		const st = formUse(s, function() {
			return { submitting: s.submitting };
		}, "*");
		return h(Button, {
			type: "button",
			...omit(p, [
				"children",
				"onClick",
				"disabled"
			]),
			disabled: st.submitting || p.disabled,
			onClick: function(e) {
				if (p.onClick) p.onClick(e);
				formReset(s);
			}
		}, p.children == null ? t("form.reset", "Reset") : p.children);
	}
	function FormError(p) {
		const s = formNeed("Form.Error");
		const st = formUse(s, function() {
			return { formError: s.formError };
		}, "*");
		useEffect(function() {
			s.slots++;
			formNotify(s, null);
			return function() {
				s.slots--;
				formNotify(s, null);
			};
		}, []);
		return st.formError ? h(Alert, {
			tone: "danger",
			className: cx("gds-form-error", p.className)
		}, st.formError) : null;
	}
	const FormScope = function FormScope(p) {
		const sc = react.useContext(FormScopeCtx) || {
			prefix: "",
			initial: {}
		};
		const inner = {
			prefix: formJoin(sc.prefix, p.name),
			initial: formGet(sc.initial, p.name) || {}
		};
		return h(FormScopeCtx.Provider, { value: inner }, typeof p.children === "function" ? p.children(formKit()) : p.children);
	};
	const FormList = function FormList(p) {
		const s = react.useContext(FormCtx), sc = react.useContext(FormScopeCtx) || {
			prefix: "",
			initial: {}
		};
		const path = formJoin(sc.prefix, p.name);
		const seq = useRef(0);
		const ls = useState(function() {
			const arr = formGet(sc.initial, p.name);
			return (Array.isArray(arr) ? arr : []).map(function(item) {
				return {
					key: ++seq.current,
					initial: item || {}
				};
			});
		}), items = ls[0], setItems = ls[1];
		useEffect(function() {
			if (!s) return;
			s.lists[path] = true;
			if (s.shape) {
				const node = formShapeAt(s.shape, path);
				if (!Array.isArray(node)) formWarn(s, "list:" + path, "the list \"" + p.name + "\" is not in the schema at \"" + path + "\".");
			}
			formStructure(s);
			return function() {
				delete s.lists[path];
				formStructure(s);
			};
		}, [s, path]);
		function add(initial) {
			if (p.max != null && items.length >= p.max) return;
			setItems(function(a) {
				return a.concat([{
					key: ++seq.current,
					initial: initial || {}
				}]);
			});
		}
		function removeKey(key) {
			if (s) s.schemaErr = {};
			setItems(function(a) {
				return a.filter(function(x) {
					return x.key !== key;
				});
			});
		}
		function moveKey(key, to) {
			if (s) s.schemaErr = {};
			setItems(function(a) {
				const i = a.findIndex(function(x) {
					return x.key === key;
				});
				if (i < 0 || to < 0 || to >= a.length) return a;
				const b = a.slice(), x = b.splice(i, 1)[0];
				b.splice(to, 0, x);
				return b;
			});
		}
		const full = p.max != null && items.length >= p.max;
		const control = typeof p.add === "function" ? p.add(add, {
			count: items.length,
			full
		}) : p.add ? h(Button, {
			type: "button",
			variant: "secondary",
			disabled: full,
			onClick: function() {
				add();
			}
		}, p.add) : null;
		return h(react.Fragment, null, items.map(function(item, i) {
			const helpers = {
				index: i,
				count: items.length,
				remove: function() {
					removeKey(item.key);
				},
				move: function(to) {
					moveKey(item.key, to);
				}
			};
			return h(FormScopeCtx.Provider, {
				key: item.key,
				value: {
					prefix: path + "[" + i + "]",
					initial: item.initial
				}
			}, typeof p.children === "function" ? p.children(formKit(), helpers) : p.children);
		}), control);
	};
	function createForm(source) {
		const schema = formSource(source);
		return {
			Form: Object.assign(function SchemaForm(p) {
				return h(Form, {
					...p,
					schema
				});
			}, {
				Submit: FormSubmit,
				Reset: FormResetButton,
				Error: FormError,
				Scope: FormScope,
				List: FormList
			}),
			Input,
			Scope: FormScope,
			List: FormList,
			Submit: FormSubmit,
			Reset: FormResetButton,
			Error: FormError,
			useField
		};
	}
	const FormExport = Object.assign(Form, {
		Submit: FormSubmit,
		Reset: FormResetButton,
		Error: FormError,
		Scope: FormScope,
		List: FormList
	});
	// react/shared/brazil.ts
	const MasksCtx = react.createContext(null);
	// react/components/GridProvider/GridProvider.ts
	function GridProvider(p) {
		const value = react.useMemo(() => ({
			strings: p.strings || null,
			locale: p.locale
		}), [p.strings, p.locale]);
		const parent = react.useContext(MasksCtx);
		const masks = react.useMemo(() => p.masks ? {
			...parent,
			...p.masks
		} : parent, [p.masks, parent]);
		return h(MasksCtx.Provider, { value: masks }, h(StringsCtx.Provider, { value }, p.children));
	}
	// react/components/HoldButton/HoldButton.ts
	function HoldButton(p) {
		const t = useT(), auto = useId();
		const [on, setOn] = useControlled(p.pressed, !!p.defaultPressed);
		const s = useRef({
			on,
			down: false,
			was: false,
			at: 0,
			skip: false,
			rel: 0,
			wait: false,
			end: null,
			p
		}).current;
		s.on = on;
		s.p = p;
		const threshold = p.holdThreshold != null ? p.holdThreshold : 300, delay = p.releaseDelay || 0;
		function set(v, how) {
			s.on = v;
			setOn(v);
			if (p.onPressedChange) p.onPressedChange(v, how);
		}
		function start() {
			if (s.down) return;
			clearTimeout(s.rel);
			s.wait = false;
			s.down = true;
			s.was = s.on;
			s.at = Date.now();
			if (!s.on) set(true, "press");
		}
		function end(cancel) {
			if (!s.down) return;
			s.down = false;
			if (s.was) {
				if (!cancel) set(false, "latch");
				return;
			}
			if (cancel) {
				set(false, "cancel");
				return;
			}
			if (Date.now() - s.at < threshold) {
				if (p.onPressedChange) p.onPressedChange(true, "latch");
				return;
			}
			if (delay > 0) {
				s.wait = true;
				s.rel = setTimeout(() => {
					s.wait = false;
					set(false, "hold");
				}, delay);
			} else set(false, "hold");
		}
		s.end = end;
		useEffect(() => {
			function release() {
				if (s.down && s.end) s.end(true);
			}
			function hidden() {
				if (document.visibilityState === "hidden") release();
			}
			window.addEventListener("blur", release);
			document.addEventListener("visibilitychange", hidden);
			return () => {
				window.removeEventListener("blur", release);
				document.removeEventListener("visibilitychange", hidden);
				clearTimeout(s.rel);
				const cb = s.p.onPressedChange;
				if (cb && s.wait) cb(false, "hold");
				else if (cb && s.down && !s.was) cb(false, "cancel");
			};
		}, []);
		function chain(name, user, fn) {
			return (e) => {
				if (user) user(e);
				if (!e.defaultPrevented || name !== "onPointerDown" && name !== "onKeyDown") fn(e);
			};
		}
		const props = {
			type: "button",
			...omit(p, [
				"pressed",
				"defaultPressed",
				"onPressedChange",
				"holdThreshold",
				"releaseDelay",
				"icon",
				"variant",
				"size",
				"className",
				"children",
				"disabled",
				"onPointerDown",
				"onPointerUp",
				"onPointerCancel",
				"onKeyDown",
				"onKeyUp",
				"onBlur"
			]),
			className: cx("gds-btn gds-hold", "gds-btn--" + (p.variant || "secondary"), "gds-btn--" + (p.size || "md"), p.className, !p.children && "gds-btn--icon"),
			disabled: p.disabled,
			"aria-pressed": on,
			"aria-describedby": auto,
			onPointerDown: chain("onPointerDown", p.onPointerDown, (e) => {
				if (e.button !== 0 || p.disabled) return;
				if (e.currentTarget.setPointerCapture) try {
					e.currentTarget.setPointerCapture(e.pointerId);
				} catch (x) {}
				start();
			}),
			onPointerUp: chain("onPointerUp", p.onPointerUp, () => {
				if (s.down) {
					s.skip = true;
					setTimeout(() => {
						s.skip = false;
					}, 0);
				}
				end(false);
			}),
			onPointerCancel: chain("onPointerCancel", p.onPointerCancel, () => {
				end(true);
			}),
			onKeyDown: chain("onKeyDown", p.onKeyDown, (e) => {
				if (e.key !== " " && e.key !== "Enter") return;
				e.preventDefault();
				if (!e.repeat && !p.disabled) start();
			}),
			onKeyUp: chain("onKeyUp", p.onKeyUp, (e) => {
				if (e.key !== " " && e.key !== "Enter") return;
				e.preventDefault();
				end(false);
			}),
			onBlur: chain("onBlur", p.onBlur, () => {
				if (s.down) end(true);
			}),
			onClick: () => {
				if (s.skip) {
					s.skip = false;
					return;
				}
				if (!p.disabled) set(!s.on, "latch");
			}
		};
		return h(react.Fragment, null, h("button", props, p.icon && h(Icon, { name: p.icon }), p.children), h("span", {
			id: auto,
			className: "gds-sr"
		}, t("hold.help")));
	}
	// react/components/HoverCard/HoverCard.ts
	function HoverCard(p) {
		const [open, setOpen] = useControlled(p.open, !!p.defaultOpen);
		const wrap = useRef(null), timer = useRef(0), auto = useId();
		useEffect(function() {
			return function() {
				clearTimeout(timer.current);
			};
		}, []);
		function set(v) {
			setOpen(v);
			if (p.onOpenChange) p.onOpenChange(v);
		}
		function later(v, ms) {
			clearTimeout(timer.current);
			timer.current = setTimeout(function() {
				set(v);
			}, ms);
		}
		const openDelay = p.openDelay == null ? 700 : p.openDelay, closeDelay = p.closeDelay == null ? 300 : p.closeDelay;
		function mouse(e, v) {
			if (e.pointerType !== "touch") later(v, v ? openDelay : closeDelay);
		}
		return h("span", {
			ref: wrap,
			className: "gds-pop-wrap gds-inline",
			onPointerEnter: function(e) {
				mouse(e, true);
			},
			onPointerLeave: function(e) {
				mouse(e, false);
			},
			onFocus: function() {
				later(true, openDelay);
			},
			onBlur: function(e) {
				if (wrap.current && !wrap.current.contains(e.relatedTarget instanceof Node ? e.relatedTarget : null)) later(false, closeDelay);
			},
			onKeyDown: function(e) {
				if (e.key === "Escape" && open) {
					e.stopPropagation();
					clearTimeout(timer.current);
					set(false);
				}
			}
		}, react.cloneElement(p.trigger, { "aria-describedby": open ? auto : void 0 }), open && h("div", {
			id: auto,
			className: cx("gds-pop gds-hovercard", p.align === "end" && "is-end", p.className),
			style: p.width ? { width: p.width } : void 0
		}, p.children));
	}
	// react/components/InputCheckbox/InputCheckbox.ts
	const InputCheckbox = inputField(function InputCheckbox(p, ref) {
		const id = inputId(p);
		const vs = useControlled(p.value, p.defaultValue === void 0 ? false : p.defaultValue), value = vs[0], setValue = vs[1];
		const own = useRef(null), setRef = inputRef(ref, own);
		useEffect(function() {
			if (own.current) own.current.indeterminate = value == null;
		});
		const frozen = p.locked || p.disabled;
		const box = h("label", {
			className: cx("gds-check", p.disabled && "is-disabled"),
			htmlFor: id
		}, h("input", {
			...inputAttrs(p, id),
			type: "checkbox",
			ref: setRef,
			className: "gds-check-input",
			checked: value === true,
			placeholder: void 0,
			readOnly: void 0,
			"aria-checked": value == null ? "mixed" : void 0,
			onChange: inputChain(p, "onChange", function(e) {
				if (frozen) {
					e.target.indeterminate = value == null;
					return;
				}
				const next = value !== true;
				setValue(next);
				if (p.onValueChange) p.onValueChange(next);
			})
		}), h("span", {
			className: "gds-check-box",
			"aria-hidden": true
		}, h(Icon, {
			name: "check",
			className: "gds-check-mark",
			size: 12
		}), h("span", { className: "gds-check-dash" })), p.label && h("span", { className: "gds-check-label" }, p.label));
		return inputWrap({
			...p,
			label: null
		}, id, box);
	}, {
		empty: false,
		pick: true
	});
	Input.Checkbox = InputCheckbox;
	// react/components/InputChoice/InputChoice.ts
	const InputChoice = inputField(function InputChoice(p, ref) {
		const id = inputId(p), auto = useId(), name = p.name || auto;
		const multi = !!p.multiple, opts = p.options || [];
		const vs = useControlled(p.value, p.defaultValue != null ? p.defaultValue : multi ? [] : null), value = vs[0], setValue = vs[1];
		const frozen = p.locked || p.disabled;
		function isOn(v) {
			return Array.isArray(value) ? value.indexOf(v) >= 0 : value === v;
		}
		const stop = inputGroupStop(opts, isOn);
		function toggle(v) {
			if (frozen) return;
			const next = Array.isArray(value) ? isOn(v) ? value.filter(function(x) {
				return x !== v;
			}) : value.concat(v) : v;
			setValue(next);
			if (p.onValueChange) p.onValueChange(next);
		}
		function onKey(e) {
			inputCall(p, "onKeyDown", e);
			if (p.locked) inputLockKeys(e);
		}
		const style = p.minWidth ? { "--gds-min": p.minWidth + "px" } : void 0;
		const group = h("fieldset", {
			...inputGroupAttrs(p, id),
			className: "gds-choices",
			role: multi ? void 0 : "radiogroup",
			onKeyDown: onKey,
			"aria-required": !multi && p.required || void 0,
			"aria-readonly": !multi && p.locked || void 0
		}, p.label && h("legend", { className: "gds-label" }, p.label), h("div", {
			className: "gds-choices-grid",
			style
		}, opts.map(function(o, i) {
			const off = o.disabled || p.disabled;
			return h("label", {
				key: o.value,
				className: cx("gds-choice", off && "is-disabled")
			}, h("input", {
				type: multi ? "checkbox" : "radio",
				name,
				value: o.value,
				checked: isOn(o.value),
				disabled: off || void 0,
				ref: i === stop ? ref : void 0,
				autoFocus: i === stop ? p.autoFocus : void 0,
				"aria-readonly": multi && p.locked || void 0,
				className: "gds-check-input",
				onChange: function() {
					toggle(o.value);
				}
			}), h("span", {
				className: multi ? "gds-check-box" : "gds-radio-dot",
				"aria-hidden": true
			}, multi && h(Icon, {
				name: "check",
				className: "gds-check-mark",
				size: 12
			})), h("span", { className: "gds-choice-text" }, h("span", { className: "gds-choice-title" }, o.label), o.description && h("span", { className: "gds-choice-desc" }, o.description)));
		})));
		return inputWrap({
			...p,
			label: null
		}, id, group);
	}, {
		empty: function(p) {
			return p.multiple ? [] : null;
		},
		pick: true
	});
	Input.Choice = InputChoice;
	// core/lib/color.ts
	function colorHsv(x) {
		const n = parseInt(x.slice(1), 16);
		const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
		const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
		let hue = 0;
		if (d) {
			if (mx === r) hue = (g - b) / d % 6;
			else if (mx === g) hue = (b - r) / d + 2;
			else hue = (r - g) / d + 4;
			hue *= 60;
			if (hue < 0) hue += 360;
		}
		return {
			h: hue,
			s: mx ? d / mx : 0,
			v: mx
		};
	}
	function colorHex(c) {
		function f(n) {
			const k = (n + c.h / 60) % 6;
			return c.v - c.v * c.s * Math.max(0, Math.min(k, 4 - k, 1));
		}
		return "#" + [
			f(5),
			f(3),
			f(1)
		].map((v) => {
			const s = Math.round(v * 255).toString(16);
			return s.length < 2 ? "0" + s : s;
		}).join("");
	}
	const COLOR_HEX = /^#[0-9a-f]{6}$/i;
	function colorNorm(v, fallback) {
		let s = typeof v === "string" ? v.trim().toLowerCase() : "";
		if (/^#[0-9a-f]{3}$/.test(s)) s = "#" + s.charAt(1) + s.charAt(1) + s.charAt(2) + s.charAt(2) + s.charAt(3) + s.charAt(3);
		return COLOR_HEX.test(s) ? s : fallback;
	}
	const COLOR_PRESETS = [
		"#111111",
		"#5e5e5e",
		"#c62828",
		"#9a4a00",
		"#157030",
		"#1f5fbf",
		"#6b3fa0",
		"#ffffff"
	];
	// react/shared/pickers.ts
	function pickerState(p, ref, onShow, onShut) {
		const frozen = !!(p.locked || p.disabled);
		const os = useState(!!p.defaultOpen && !frozen), raw = os[0], setOpen = os[1];
		const wrap = useRef(null), btn = useRef(null), user = useRef(false), setRef = inputRef(ref, btn);
		const open = raw && !frozen;
		function shut() {
			setOpen(false);
			if (onShut) onShut();
		}
		useDismiss(wrap, open, shut);
		useEffect(function() {
			if (frozen && raw) shut();
		}, [frozen]);
		const st = {
			open,
			frozen,
			wrap,
			btn,
			setRef,
			user,
			shut,
			show: function() {
				if (frozen) return;
				user.current = true;
				if (onShow) onShow();
				setOpen(true);
			},
			close: function() {
				shut();
				if (btn.current) btn.current.focus();
			},
			toggle: function() {
				if (open) shut();
				else st.show();
			}
		};
		return st;
	}
	function pickerAttrs(p, id) {
		return {
			...inputAttrs(p, id, {}),
			required: void 0,
			"aria-required": p.required || void 0,
			name: void 0,
			placeholder: void 0,
			autoComplete: void 0,
			readOnly: void 0,
			maxLength: void 0,
			minLength: void 0
		};
	}
	function pickerTrigger(p, id, st, body, icon, clear) {
		const attrs = {
			...pickerAttrs(p, id),
			ref: st.setRef,
			type: "button",
			className: "gds-input gds-trigger",
			role: "combobox",
			"aria-haspopup": "dialog",
			"aria-expanded": st.open,
			"aria-controls": st.open ? id + "-pop" : void 0,
			onClick: inputChain(p, "onClick", st.toggle),
			onKeyDown: function(e) {
				inputCall(p, "onKeyDown", e);
				if (e.defaultPrevented || st.frozen) return;
				if (e.key === "ArrowDown" && !st.open) {
					e.preventDefault();
					st.show();
				} else if (clear && (e.key === "Delete" || e.key === "Backspace")) {
					e.preventDefault();
					clear();
				}
			}
		};
		return h("button", attrs, body, h(Icon, { name: icon }));
	}
	function pickerShell(p, id, st, trigger, pop, trail, hidden) {
		const box = h("div", {
			className: "gds-pop-wrap",
			ref: st.wrap,
			onKeyDown: function(e) {
				if (e.key === "Escape" && st.open) {
					e.preventDefault();
					e.stopPropagation();
					st.close();
				}
			}
		}, trigger, pop);
		const affix = h("div", { className: "gds-affix" }, p.prefix ? inputAddon(p.prefix) : null, box, p.suffix ? inputAddon(p.suffix) : null, trail);
		return inputWrap(p, id, h(react.Fragment, null, affix, hidden));
	}
	function pickerName(p, id, fallback) {
		if (p["aria-label"]) return { "aria-label": p["aria-label"] };
		return p.label ? { "aria-labelledby": id + "-label" } : { "aria-label": fallback };
	}
	function pickerClear(label, on) {
		return h(IconButton, {
			icon: "close",
			"aria-label": label,
			onClick: on
		});
	}
	// react/components/InputColor/InputColor.ts
	const InputColor = inputField(function InputColor(p, ref) {
		const t = useT();
		const id = inputId(p);
		const vs = useControlled(p.value, colorNorm(p.defaultValue, "#111111")), value = colorNorm(vs[0], "#111111"), setValue = vs[1];
		const hs = useState(function() {
			return colorHsv(value);
		}), hsv = hs[0], setHsv = hs[1];
		const ts = useState(value), text = ts[0], setText = ts[1];
		const st = pickerState(p, ref);
		const area = useRef(null), hue = useRef(null);
		useEffect(function() {
			if (value !== colorHex(hsv)) setHsv(colorHsv(value));
			setText(value);
		}, [value]);
		function commit(c) {
			if (p.locked) return;
			const x = colorHex(c);
			setHsv(c);
			setValue(x);
			setText(x);
			if (p.onValueChange) p.onValueChange(x);
		}
		function drag(r, fn) {
			return {
				onPointerDown: function(e) {
					if (!r.current) return;
					r.current.setPointerCapture(e.pointerId);
					fn(e, r.current.getBoundingClientRect());
				},
				onPointerMove: function(e) {
					if (r.current && e.buttons & 1) fn(e, r.current.getBoundingClientRect());
				}
			};
		}
		function onArea(e, r) {
			commit({
				h: hsv.h,
				s: clamp((e.clientX - r.left) / r.width),
				v: 1 - clamp((e.clientY - r.top) / r.height)
			});
		}
		function onHue(e, r) {
			commit({
				h: Math.min(359.9, clamp((e.clientX - r.left) / r.width) * 360),
				s: hsv.s,
				v: hsv.v
			});
		}
		function areaKey(e) {
			const d = {
				ArrowLeft: [-1, 0],
				ArrowRight: [1, 0],
				ArrowUp: [0, 1],
				ArrowDown: [0, -1]
			}[e.key];
			if (!d) return;
			e.preventDefault();
			const m = e.shiftKey ? .1 : .01;
			commit({
				h: hsv.h,
				s: clamp(hsv.s + d[0] * m),
				v: clamp(hsv.v + d[1] * m)
			});
		}
		function hueKey(e) {
			const d = {
				ArrowLeft: -1,
				ArrowDown: -1,
				ArrowRight: 1,
				ArrowUp: 1
			}[e.key];
			if (!d) return;
			e.preventDefault();
			commit({
				h: (hsv.h + d * (e.shiftKey ? 10 : 1) + 360) % 360,
				s: hsv.s,
				v: hsv.v
			});
		}
		const pure = colorHex({
			h: hsv.h,
			s: 1,
			v: 1
		});
		return pickerShell(p, id, st, pickerTrigger(p, id, st, h("span", { className: "gds-color-val" }, h("span", {
			className: "gds-swatch",
			style: { background: value }
		}), h("span", { className: "gds-mono" }, value)), "caret"), st.open && h("div", {
			id: id + "-pop",
			className: "gds-pop gds-color",
			role: "dialog",
			...pickerName(p, id, t("colorPicker.label"))
		}, h("div", {
			ref: area,
			className: "gds-color-area",
			role: "slider",
			tabIndex: 0,
			"aria-label": t("colorPicker.area"),
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": Math.round(hsv.s * 100),
			"aria-valuetext": t("colorPicker.areaValue", {
				s: Math.round(hsv.s * 100),
				v: Math.round(hsv.v * 100)
			}),
			style: { backgroundColor: pure },
			onKeyDown: areaKey,
			...drag(area, onArea)
		}, h("span", {
			className: "gds-color-thumb",
			style: {
				left: hsv.s * 100 + "%",
				top: (1 - hsv.v) * 100 + "%",
				background: value
			}
		})), h("div", {
			ref: hue,
			className: "gds-color-hue",
			role: "slider",
			tabIndex: 0,
			"aria-label": t("colorPicker.hue"),
			"aria-valuemin": 0,
			"aria-valuemax": 360,
			"aria-valuenow": Math.round(hsv.h),
			onKeyDown: hueKey,
			...drag(hue, onHue)
		}, h("span", {
			className: "gds-color-thumb gds-color-thumb--bar",
			style: {
				left: hsv.h / 360 * 100 + "%",
				background: pure
			}
		})), h("div", { className: "gds-color-presets" }, (p.presets || COLOR_PRESETS).map(function(c) {
			return h("button", {
				key: c,
				type: "button",
				className: "gds-color-preset",
				"aria-label": c,
				"aria-pressed": colorNorm(c, "") === value,
				style: { background: c },
				onClick: function() {
					commit(colorHsv(c));
				}
			});
		})), h("input", {
			className: "gds-input gds-mono",
			"aria-label": t("colorPicker.hex"),
			value: text,
			spellCheck: false,
			onChange: function(e) {
				const s = e.target.value, x = s.charAt(0) === "#" ? s : "#" + s;
				setText(s);
				if (COLOR_HEX.test(x)) commit(colorHsv(x));
			},
			onBlur: function() {
				setText(value);
			}
		})), null, inputHidden(p.name, value, p.disabled));
	}, {
		empty: "#111111",
		pick: true
	});
	Input.Color = InputColor;
	// react/components/InputCombobox/InputCombobox.ts
	const InputCombobox = inputField(function InputCombobox(p, ref) {
		const t = useT();
		const id = inputId(p);
		const opts = p.options || [];
		const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const selected = opts.find(function(o) {
			return o.value === value;
		});
		const qs = useState(p.defaultQuery != null ? p.defaultQuery : selected ? selected.label : ""), query = qs[0], setQuery = qs[1];
		const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
		const as = useState(0), active = as[0], setActive = as[1];
		const wrap = useRef(null), list = useRef(null), prev = useRef(value);
		const frozen = p.locked || p.disabled, show = open && !frozen;
		useDismiss(wrap, show, function() {
			setOpen(false);
		});
		useEffect(function() {
			if (frozen && open) setOpen(false);
		}, [frozen]);
		const q = norm(query.trim());
		const shown = !q || selected && query === selected.label ? opts : opts.filter(function(o) {
			return norm(o.label).indexOf(q) >= 0;
		});
		useEffect(function() {
			if (prev.current === value) return;
			prev.current = value;
			setQuery(selected ? selected.label : "");
		}, [value]);
		useEffect(function() {
			if (selected && !query && value === prev.current) setQuery(selected.label);
		}, [selected ? selected.label : null]);
		useEffect(function() {
			const l = list.current;
			if (!show || !l) return;
			const el = l.children[active];
			if (!(el instanceof HTMLElement)) return;
			if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
			else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
		}, [active, show]);
		function change(v) {
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
		}
		function choose(o) {
			if (!o || o.disabled) return;
			prev.current = o.value;
			if (o.value !== value) change(o.value);
			setQuery(o.label);
			setOpen(false);
		}
		function onKey(e) {
			inputCall(p, "onKeyDown", e);
			if (p.locked || p.disabled) return;
			if (e.key === "ArrowDown") {
				e.preventDefault();
				if (!open) {
					setOpen(true);
					setActive(0);
				} else setActive(Math.min(active + 1, shown.length - 1));
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				setActive(Math.max(active - 1, 0));
			} else if (e.key === "Enter") {
				if (open && shown[active]) {
					e.preventDefault();
					choose(shown[active]);
				}
			} else if (e.key === "Escape") {
				if (open) {
					e.preventDefault();
					e.stopPropagation();
					setOpen(false);
				} else setQuery("");
			}
		}
		function mark(o) {
			const i = q ? norm(o.label).indexOf(q) : -1;
			if (i < 0) return o.label;
			return [
				o.label.slice(0, i),
				h("mark", {
					key: "m",
					className: "gds-match"
				}, o.label.slice(i, i + q.length)),
				o.label.slice(i + q.length)
			];
		}
		const attrs = {
			...inputAttrs(p, id, {
				type: "text",
				autoComplete: "off"
			}),
			ref,
			name: void 0,
			className: "gds-input gds-combo-input",
			role: "combobox",
			"aria-autocomplete": "list",
			"aria-expanded": show,
			"aria-controls": id + "-l",
			"aria-activedescendant": show && shown[active] ? id + "-o" + active : void 0,
			value: query,
			onChange: inputChain(p, "onChange", function(e) {
				if (p.locked) return;
				setQuery(e.target.value);
				setOpen(true);
				setActive(0);
				if (!e.target.value && value != null) {
					prev.current = null;
					change(null);
				}
			}),
			onClick: inputChain(p, "onClick", function() {
				if (!frozen) setOpen(true);
			}),
			onBlur: function(e) {
				setQuery(selected ? selected.label : "");
				if (!wrap.current || !wrap.current.contains(e.relatedTarget)) setOpen(false);
				inputCall(p, "onBlur", e);
			},
			onKeyDown: onKey
		};
		const input = h("input", attrs);
		return inputWrap(p, id, h("div", {
			className: "gds-pop-wrap",
			ref: wrap
		}, inputBox(p, h("div", { className: "gds-combo" }, h(Icon, {
			name: "search",
			className: "gds-combo-icon"
		}), input)), show && h("ul", {
			id: id + "-l",
			role: shown.length ? "listbox" : "presentation",
			ref: list,
			className: "gds-pop gds-list"
		}, shown.length ? shown.map(function(o, i) {
			return h("li", {
				key: o.value,
				id: id + "-o" + i,
				role: "option",
				"aria-selected": o.value === value,
				"aria-disabled": o.disabled || void 0,
				className: cx("gds-option", i === active && "is-active"),
				onPointerMove: function() {
					if (!o.disabled) setActive(i);
				},
				onPointerDown: function(e) {
					e.preventDefault();
				},
				onClick: function() {
					choose(o);
				}
			}, h("span", null, mark(o)), o.value === value && h(Icon, { name: "check" }));
		}) : h("li", {
			className: "gds-option gds-empty",
			role: "presentation"
		}, p.emptyText || t("combobox.empty"))), inputHidden(p.name, value, p.disabled)));
	}, {
		empty: null,
		pick: true
	});
	Input.Combobox = InputCombobox;
	// react/components/InputDate/InputDate.ts
	const InputDate = inputField(function InputDate(p, ref) {
		const t = useT();
		const id = inputId(p), locale = useLocale(p.locale);
		const vs = useControlled(p.value, p.defaultValue === void 0 ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const selected = fromISO(value);
		const fs = useState(selected || /* @__PURE__ */ new Date()), focus = fs[0], setFocus = fs[1];
		const st = pickerState(p, ref, function() {
			setFocus(selected || /* @__PURE__ */ new Date());
		});
		const fmt = new Intl.DateTimeFormat(locale, {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
		function commit(v) {
			if (p.locked) return;
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
		}
		function clear() {
			commit(null);
		}
		return pickerShell(p, id, st, pickerTrigger(p, id, st, h("span", { className: selected ? "gds-value gds-tnum" : "gds-placeholder" }, selected ? fmt.format(selected) : p.placeholder || t("datePicker.placeholder")), "calendar", clear), st.open && h("div", {
			id: id + "-pop",
			className: "gds-pop gds-pop--fit",
			role: "dialog",
			...pickerName(p, id, t("datePicker.label"))
		}, h(Calendar, {
			value: selected,
			focus,
			setFocus,
			locale: p.locale,
			weekStart: p.weekStart,
			min: fromISO(p.min),
			max: fromISO(p.max),
			autoFocus: st.user.current,
			onClose: st.close,
			onSelect: function(d) {
				commit(toISO(d));
				st.close();
			}
		})), value != null && !st.frozen ? pickerClear(t("inputPicker.clear"), function() {
			clear();
			if (st.btn.current) st.btn.current.focus();
		}) : null, inputHidden(p.name, value, p.disabled));
	}, {
		empty: null,
		pick: true
	});
	Input.Date = InputDate;
	// react/components/InputDateRange/InputDateRange.ts
	function inputRangeWide() {
		return typeof window === "undefined" || !window.matchMedia || window.matchMedia("(min-width: 640px)").matches;
	}
	function InputDateRangeMonth(p) {
		const t = useT();
		const y = p.month.getFullYear(), m = p.month.getMonth();
		const first = new Date(y, m, 1), ws = p.weekStart || 0;
		const lead = (first.getDay() - ws + 7) % 7;
		const wd = new Intl.DateTimeFormat(p.locale, { weekday: "short" });
		const full = new Intl.DateTimeFormat(p.locale, { dateStyle: "full" });
		const title = new Intl.DateTimeFormat(p.locale, {
			month: "long",
			year: "numeric"
		}).format(first);
		const today = /* @__PURE__ */ new Date(), cells = [];
		for (let i = 0; i < 42; i++) cells.push(addDays(first, i - lead));
		function nav(dir, label, icon) {
			return h("button", {
				type: "button",
				className: "gds-btn gds-btn--ghost gds-cal-nav",
				"aria-label": label,
				onClick: function() {
					p.onNav(dir);
				}
			}, h(Icon, { name: icon }));
		}
		const spacer = h("span", {
			className: "gds-cal-nav",
			"aria-hidden": true
		});
		return h("div", { className: "gds-drp-month" }, h("div", { className: "gds-cal-head" }, p.showPrev ? nav(-1, t("calendar.previous"), "left") : spacer, h("div", {
			className: "gds-cal-title",
			"aria-live": "polite"
		}, title), p.showNext ? nav(1, t("calendar.next"), "right") : spacer), h("div", { className: "gds-cal-grid" }, cells.slice(0, 7).map(function(d, j) {
			return h("div", {
				key: "w" + j,
				className: "gds-cal-wd",
				"aria-hidden": true
			}, wd.format(d));
		}), cells.map(function(d) {
			if (d.getMonth() !== m) return h("div", {
				key: toISO(d),
				className: "gds-drp-pad",
				"aria-hidden": true
			});
			const isStart = sameDay(d, p.lo), isEnd = sameDay(d, p.hi);
			const inside = p.lo && p.hi && d > p.lo && d < p.hi;
			const isToday = sameDay(d, today);
			return h("button", {
				key: toISO(d),
				type: "button",
				tabIndex: sameDay(d, p.focus) ? 0 : -1,
				className: cx("gds-day", inside && "is-range", isToday && "is-today"),
				"aria-pressed": isStart || isEnd,
				"aria-current": isToday ? "date" : void 0,
				"aria-label": full.format(d),
				disabled: !!(p.min && d < p.min || p.max && d > p.max),
				onClick: function() {
					p.onPick(d);
				},
				onPointerEnter: function() {
					p.onHover(d);
				},
				onPointerLeave: function() {
					p.onHover(null);
				}
			}, d.getDate());
		})));
	}
	const InputDateRange = inputField(function InputDateRange(p, ref) {
		const t = useT(), locale = useLocale(p.locale);
		const id = inputId(p);
		const vs = useControlled(p.value, p.defaultValue === void 0 ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const start = value && fromISO(value.start), end = value && fromISO(value.end);
		const ws = useState(inputRangeWide), wide = ws[0], setWide = ws[1];
		const vw = useState(dateRangeFirst(start || /* @__PURE__ */ new Date())), view = vw[0], setView = vw[1];
		const fs = useState(start || /* @__PURE__ */ new Date()), focus = fs[0], setFocusRaw = fs[1];
		const as = useState(null), anchor = as[0], setAnchor = as[1];
		const hs = useState(null), hover = hs[0], setHover = hs[1];
		const months = useRef(null);
		const st = pickerState(p, ref, function() {
			const f = start || /* @__PURE__ */ new Date();
			setFocusRaw(f);
			setView(dateRangeFirst(f));
			setAnchor(null);
		}, function() {
			setAnchor(null);
			setHover(null);
		});
		const min = fromISO(p.min), max = fromISO(p.max);
		const presets = p.presets === false ? [] : p.presets || dateRangePresets(t);
		const span = wide ? 1 : 0;
		const fmt = new Intl.DateTimeFormat(locale, {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
		useEffect(function() {
			if (!window.matchMedia) return;
			const mq = window.matchMedia("(min-width: 640px)");
			function on() {
				setWide(mq.matches);
			}
			mq.addEventListener("change", on);
			return function() {
				mq.removeEventListener("change", on);
			};
		}, []);
		useEffect(function() {
			const box = months.current;
			if (!st.open || !box) return;
			if (!st.user.current && !(document.activeElement && box.contains(document.activeElement) && document.activeElement.classList.contains("gds-day"))) return;
			const b = box.querySelector(".gds-day[tabindex=\"0\"]");
			if (b) b.focus({ preventScroll: true });
		}, [focus.getTime(), st.open]);
		function reveal(d, v) {
			const i = dateRangeIndex(d), lo = dateRangeIndex(v);
			if (i < lo) return dateRangeFirst(d);
			if (i > lo + span) return dateRangeFirst(addMonths(d, -span));
			return v;
		}
		function setFocus(d) {
			if (min && d < min) d = min;
			if (max && d > max) d = max;
			setFocusRaw(d);
			setView(reveal(d, view));
		}
		function commit(v) {
			if (p.locked) return;
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
		}
		function pick(d) {
			setFocusRaw(d);
			if (!anchor) {
				setAnchor(d);
				return;
			}
			const a = anchor < d ? anchor : d, b = anchor < d ? d : anchor;
			commit({
				start: toISO(a),
				end: toISO(b)
			});
			st.close();
		}
		function nav(dir) {
			setView(addMonths(view, dir));
			let f = addMonths(focus, dir);
			if (min && f < min || max && f > max) f = focus;
			setFocusRaw(f);
		}
		function onKey(e) {
			const steps = {
				ArrowLeft: -1,
				ArrowRight: 1,
				ArrowUp: -7,
				ArrowDown: 7
			};
			const wk = p.weekStart || 0, dow = (focus.getDay() - wk + 7) % 7;
			let d = null;
			if (steps[e.key] !== void 0) d = addDays(focus, steps[e.key]);
			else if (e.key === "PageUp") d = addMonths(focus, -1);
			else if (e.key === "PageDown") d = addMonths(focus, 1);
			else if (e.key === "Home") d = addDays(focus, -dow);
			else if (e.key === "End") d = addDays(focus, 6 - dow);
			if (d && e.target instanceof Element && e.target.classList.contains("gds-day")) {
				e.preventDefault();
				setFocus(d);
			}
		}
		const shown = anchor ? hover || focus : null;
		let lo = start, hi = end;
		if (anchor && shown) {
			lo = shown < anchor ? shown : anchor;
			hi = shown < anchor ? anchor : shown;
		}
		const label = start && end ? t("dateRange.to", {
			start: fmt.format(start),
			end: fmt.format(end)
		}) : null;
		const panels = [view];
		if (wide) panels.push(addMonths(dateRangeFirst(view), 1));
		return pickerShell(p, id, st, pickerTrigger(p, id, st, h("span", { className: label ? "gds-value gds-tnum" : "gds-placeholder" }, label || p.placeholder || t("dateRange.placeholder")), "calendar", function() {
			commit(null);
		}), st.open && h("div", {
			id: id + "-pop",
			className: "gds-pop gds-pop--fit gds-drp",
			role: "dialog",
			onKeyDown: onKey,
			...pickerName(p, id, t("dateRange.label"))
		}, presets.length > 0 && h("div", { className: "gds-drp-presets" }, presets.map(function(pr) {
			const v = typeof pr.value === "function" ? pr.value() : pr.value;
			const vs0 = fromISO(v.start), ve = fromISO(v.end);
			const off = min && (!ve || ve < min) || max && vs0 && vs0 > max;
			const on = !!value && value.start === v.start && value.end === v.end;
			return h("button", {
				key: pr.label,
				type: "button",
				className: "gds-drp-preset",
				"aria-pressed": on,
				disabled: off,
				onClick: function() {
					commit(v);
					st.close();
				}
			}, pr.label);
		})), h("div", {
			className: "gds-drp-months",
			ref: months,
			onPointerLeave: function() {
				setHover(null);
			}
		}, panels.map(function(mo, i) {
			return h(InputDateRangeMonth, {
				key: i,
				month: mo,
				focus,
				lo,
				hi,
				min,
				max,
				locale,
				weekStart: p.weekStart,
				showPrev: i === 0,
				showNext: i === panels.length - 1,
				onNav: nav,
				onPick: pick,
				onHover: setHover
			});
		}))), value != null && !st.frozen ? pickerClear(t("inputPicker.clear"), function() {
			commit(null);
			if (st.btn.current) st.btn.current.focus();
		}) : null, p.name ? [h("input", {
			key: "s",
			type: "hidden",
			name: p.name + ".start",
			value: value ? value.start : "",
			disabled: p.disabled || void 0
		}), h("input", {
			key: "e",
			type: "hidden",
			name: p.name + ".end",
			value: value ? value.end : "",
			disabled: p.disabled || void 0
		})] : null);
	}, {
		empty: null,
		pick: true
	});
	Input.DateRange = InputDateRange;
	// react/components/InputEmail/InputEmail.ts
	function inputEmailValid(v, multiple) {
		return (multiple ? v.split(",") : [v]).every(function(x) {
			return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());
		});
	}
	const InputEmail = inputField(function InputEmail(p, ref) {
		const t = useT();
		return inputText(p, ref, {
			attrs: {
				type: "email",
				inputMode: "email",
				autoComplete: "email",
				multiple: p.multiple || void 0
			},
			check: function(v) {
				return inputEmailValid(v, p.multiple);
			},
			message: t("input.invalidEmail")
		});
	}, { empty: "" });
	Input.Email = InputEmail;
	// react/components/Progress/Progress.ts
	function Progress(p) {
		const ind = p.value == null;
		return h("div", {
			className: cx("gds-progress", ind && "is-indeterminate", p.tone && "gds-progress--" + p.tone, p.className),
			role: "progressbar",
			"aria-label": p.label,
			"aria-valuemin": 0,
			"aria-valuemax": 100,
			"aria-valuenow": p.value == null ? void 0 : p.value
		}, h("div", {
			className: "gds-progress-bar",
			style: p.value == null ? void 0 : { width: Math.max(0, Math.min(100, p.value)) + "%" }
		}));
	}
	// react/components/InputFile/InputFile.ts
	const InputFile = inputField(function InputFile(p, ref) {
		const t = useT();
		const id = inputId(p), multi = !!p.multiple;
		const vs = useControlled(p.value, p.defaultValue === void 0 ? multi ? [] : null : p.defaultValue), setValue = vs[1];
		const files = fileList(vs[0]);
		const rs = useState([]), rejected = rs[0], setRejected = rs[1];
		const os = useState(false), over = os[0], setOver = os[1];
		const input = useRef(null);
		const compact = p.variant === "button";
		const prog = p.progress || {};
		const accept = fileAccept(Array.isArray(p.accept) ? p.accept.slice() : void 0);
		const frozen = p.locked || p.disabled;
		function mirror(list) {
			const el = input.current;
			if (!el || typeof DataTransfer === "undefined") return;
			const cur = Array.from(el.files || []);
			if (cur.length === list.length && cur.every(function(f, i) {
				return f === list[i];
			})) return;
			const dt = new DataTransfer();
			list.forEach(function(f) {
				dt.items.add(f);
			});
			el.files = dt.files;
		}
		useEffect(function() {
			mirror(files);
		});
		function commit(next) {
			const v = multi ? next : next[0] || null;
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
		}
		function add(list) {
			if (frozen) return;
			const base = multi ? files.slice() : [];
			const limit = multi ? p.maxFiles : 1;
			const bad = [];
			let added = 0;
			Array.from(list).forEach(function(f) {
				if (!accept.allows(f)) bad.push(t("fileInput.rejectType", { name: f.name }));
				else if (p.maxSize != null && f.size > p.maxSize) bad.push(t("fileInput.rejectSize", {
					name: f.name,
					size: fileSize(p.maxSize)
				}));
				else if (base.some(function(x) {
					return fileSame(x, f);
				})) return;
				else if (limit != null && base.length >= limit) bad.push(limit === 1 ? t("fileInput.rejectOne", { name: f.name }) : t("fileInput.rejectLimit", {
					name: f.name,
					n: limit
				}));
				else {
					base.push(f);
					added++;
				}
			});
			setRejected(bad);
			if (added) commit(base);
		}
		function removeAt(i) {
			if (p.locked) return;
			setRejected([]);
			commit(files.filter(function(f, k) {
				return k !== i;
			}));
		}
		function browse() {
			if (!frozen && input.current) input.current.click();
		}
		function hasFiles(e) {
			return Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") >= 0;
		}
		const native = h("input", {
			type: "file",
			ref: input,
			className: "gds-file-native",
			tabIndex: -1,
			"aria-hidden": true,
			name: p.name,
			accept: accept.attr,
			multiple: multi,
			required: p.required || void 0,
			disabled: p.disabled || void 0,
			onChange: function(e) {
				const l = Array.from(e.target.files || []);
				e.target.value = "";
				add(l);
				mirror(files);
			}
		});
		const trigger = {
			...pickerAttrs(p, id),
			ref,
			"aria-readonly": void 0,
			"aria-disabled": p.locked || void 0,
			onClick: inputChain(p, "onClick", browse)
		};
		let top;
		if (compact) {
			const label = !files.length ? t("fileInput.none") : files.length === 1 ? files[0].name : t("fileInput.count", { n: files.length });
			top = h("div", { className: "gds-file-btn" }, native, h("button", {
				...trigger,
				type: "button",
				className: "gds-btn gds-btn--secondary gds-btn--md"
			}, h(Icon, { name: "upload" }), t(multi ? "fileInput.chooseMany" : "fileInput.chooseOne")), h("span", {
				className: cx("gds-file-btn-name", !files.length && "is-empty"),
				title: label
			}, label), files.length > 0 && !p.locked && h(IconButton, {
				icon: "close",
				variant: "ghost",
				size: "sm",
				disabled: p.disabled,
				"aria-label": files.length === 1 ? t("fileInput.remove", { name: files[0].name }) : t("fileInput.removeAll"),
				onClick: function() {
					setRejected([]);
					commit([]);
				}
			}));
		} else top = h("div", {
			className: cx("gds-drop", over && "is-over", p.disabled && "is-disabled"),
			onDragEnter: function(e) {
				if (!hasFiles(e)) return;
				e.preventDefault();
				if (!frozen) setOver(true);
			},
			onDragOver: function(e) {
				if (!hasFiles(e)) return;
				e.preventDefault();
				e.dataTransfer.dropEffect = frozen ? "none" : "copy";
				if (!frozen) setOver(true);
			},
			onDragLeave: function(e) {
				if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setOver(false);
			},
			onDrop: function(e) {
				e.preventDefault();
				setOver(false);
				add(e.dataTransfer.files);
			}
		}, native, h(Icon, {
			name: "upload",
			className: "gds-drop-icon"
		}), h("div", { className: "gds-drop-text" }, t("fileInput.drop") + " ", h("button", {
			...trigger,
			type: "button",
			className: "gds-drop-browse"
		}, t("fileInput.browse"))));
		return inputWrap(p, id, h(react.Fragment, null, top, rejected.length > 0 && h("div", {
			className: "gds-file-rejected gds-error",
			role: "alert"
		}, rejected.map(function(m, i) {
			return h("p", { key: i }, m);
		})), !compact && files.length > 0 && h("ul", {
			className: "gds-files",
			"aria-label": t("fileInput.list")
		}, files.map(function(f, i) {
			const s = prog[f.name], busy = s && (s.status === "uploading" || !s.status && s.value != null);
			return h("li", {
				key: f.name + i,
				className: "gds-file"
			}, h(Icon, {
				name: "description",
				className: "gds-file-icon"
			}), h("span", {
				className: "gds-file-name",
				title: f.name
			}, f.name), h("span", { className: "gds-file-size gds-mono" }, fileSize(f.size)), s && h("span", { className: cx("gds-file-status", s.status === "done" && "is-done", s.status === "error" && "is-error") }, busy && s.value != null && h("span", { className: "gds-mono gds-tnum" }, Math.round(s.value) + "%"), s.status === "done" && [h(Icon, {
				key: "i",
				name: "check"
			}), s.message || t("fileInput.uploaded")], s.status === "error" && (s.message || t("fileInput.failed"))), !p.locked && h(IconButton, {
				icon: "close",
				variant: "ghost",
				size: "sm",
				disabled: p.disabled,
				"aria-label": t("fileInput.remove", { name: f.name }),
				onClick: function() {
					removeAt(i);
				}
			}), busy && h(Progress, {
				className: "gds-file-bar",
				value: s.value,
				label: t("fileInput.uploading", { name: f.name })
			}));
		}))));
	}, {
		empty: function(p) {
			return p.multiple ? [] : null;
		},
		pick: true
	});
	Input.File = InputFile;
	// core/lib/masks.ts
	/** Returns the masks unchanged, typed so their names can be listed in `Register` */
	function defineMasks(defs) {
		return defs;
	}
	function maskPreset(name) {
		if (name === "phone") return {
			mask: brPhoneMask,
			sanitize: brPhoneStrip,
			placeholder: "(00) 00000-0000",
			validate: (raw, t) => {
				const n = brDigits(raw).length;
				return n === 10 || n === 11 || t("br.phone.invalid");
			}
		};
		if (name === "cpf") return {
			mask: "000.000.000-00",
			placeholder: "000.000.000-00",
			validate: (raw, t) => isCpf(raw) || t("br.cpf.invalid")
		};
		if (name === "cnpj") return {
			mask: "**.***.***/****-00",
			uppercase: true,
			placeholder: "00.000.000/0000-00",
			validate: (raw, t) => isCnpj(raw) || t("br.cnpj.invalid")
		};
		if (name === "cep") return {
			mask: "00000-000",
			placeholder: "00000-000",
			validate: (raw, t) => raw.length === 8 || t("br.cep.invalid")
		};
		return null;
	}
	function maskDef(mask, registry) {
		if (typeof mask === "function") return { mask };
		if (registry && Object.prototype.hasOwnProperty.call(registry, mask)) return registry[mask];
		return maskPreset(mask) || { mask };
	}
	function maskCaret(mask, raw, n, tokens) {
		if (n <= 0) return 0;
		const m = brResolve(mask, raw);
		let k = 0;
		for (let i = 0; i < m.length; i++) if (brIsSlot(m.charAt(i), tokens) && ++k === n) return i + 1;
		return brFormat(mask, raw, false, tokens).length;
	}
	// react/components/InputMask/InputMask.ts
	const InputMask = inputField(function InputMask(p, ref) {
		const id = inputId(p), t = useT();
		const def = maskDef(p.mask, react.useContext(MasksCtx));
		const mask = def.mask, tokens = def.tokens, upper = p.uppercase != null ? !!p.uppercase : !!def.uppercase;
		const sanitize = p.sanitize || def.sanitize;
		const vs = useControlled(p.value, p.defaultValue == null ? "" : p.defaultValue), setValue = vs[1];
		const ts = useState(0), tick = ts[0], setTick = ts[1];
		const bs = useState(false), blurred = bs[0], setBlurred = bs[1];
		const caret = useRef(null), own = useRef(null), setRef = inputRef(ref, own);
		const raw = brClean(mask, String(vs[0] == null ? "" : vs[0]), upper, tokens);
		const digitsOnly = brSlots(brResolve(mask, ""), tokens).every(function(s) {
			return brToken(tokens, s) === BR_TOKENS["0"];
		});
		const full = raw.length >= brSlots(brResolve(mask, raw), tokens).length;
		const found = raw && !p.locked && def.validate ? def.validate(raw, t) : true;
		inputReport(p, typeof found === "string" ? found : "");
		const error = p.error || (typeof found === "string" && (blurred || full) ? found : void 0);
		useIsoLayoutEffect(function() {
			const el = own.current;
			if (caret.current != null && el && document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
			caret.current = null;
		});
		function onChange(e) {
			if (p.locked) return;
			const el = e.target, text = el.value;
			const type = "inputType" in e.nativeEvent && typeof e.nativeEvent.inputType === "string" ? e.nativeEvent.inputType : "";
			const clean = sanitize ? sanitize(text, type === "insertFromPaste" || type === "insertFromDrop") : text;
			let next = brClean(mask, clean, upper, tokens), n;
			if (clean !== text) n = next.length;
			else {
				n = brClean(mask, text.slice(0, el.selectionStart || 0), upper, tokens).length;
				if (next === raw && type === "deleteContentBackward" && n > 0) {
					next = raw.slice(0, n - 1) + raw.slice(n);
					n--;
				} else if (next === raw && type === "deleteContentForward" && n < raw.length) next = raw.slice(0, n) + raw.slice(n + 1);
			}
			caret.current = maskCaret(mask, next, n, tokens);
			setTick(tick + 1);
			inputCall(p, "onChange", e);
			if (next === raw) return;
			setValue(next);
			if (p.onValueChange) p.onValueChange(next);
		}
		const q = {
			...p,
			error,
			onBlur: function(e) {
				setBlurred(true);
				if (p.onBlur) p.onBlur(e);
			}
		};
		const attrs = {
			...inputAttrs(q, id, {
				type: "text",
				inputMode: digitsOnly ? "numeric" : void 0,
				autoCapitalize: upper ? "characters" : void 0,
				placeholder: def.placeholder
			}),
			ref: setRef,
			className: "gds-input",
			name: void 0,
			value: brFormat(mask, raw, upper, tokens),
			onChange
		};
		const el = h("input", attrs);
		return inputWrap(q, id, h(react.Fragment, null, inputBox(q, el), inputHidden(p.name, raw, p.disabled)), "gds-masked");
	}, { empty: "" });
	Input.Mask = InputMask;
	// react/components/InputMultiSelect/InputMultiSelect.ts
	const InputMultiSelect = inputField(function InputMultiSelect(p, ref) {
		const t = useT();
		const id = inputId(p);
		const opts = p.options || [];
		const vs = useControlled(p.value, p.defaultValue || []), value = vs[0], setValue = vs[1];
		const qs = useState(""), query = qs[0], setQuery = qs[1];
		const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
		const as = useState(0), active = as[0], setActive = as[1];
		const ms = useState(""), msg = ms[0], setMsg = ms[1];
		const wrap = useRef(null), list = useRef(null), input = useRef(null), setRef = inputRef(ref, input);
		const frozen = p.locked || p.disabled;
		useDismiss(wrap, open, function() {
			setOpen(false);
		});
		function labelOf(v) {
			const o = opts.find(function(x) {
				return x.value === v;
			});
			return o ? o.label : v;
		}
		const raw = query.trim(), q = norm(raw);
		const full = p.max != null && value.length >= p.max;
		let items = opts.filter(function(o) {
			return value.indexOf(o.value) < 0 && (!q || norm(o.label).indexOf(q) >= 0);
		});
		if (p.creatable && raw) {
			if (!(opts.some(function(o) {
				return norm(o.label) === q || norm(o.value) === q;
			}) || value.some(function(v) {
				return norm(labelOf(v)) === q;
			}))) items = items.concat([{
				value: raw,
				label: raw,
				create: true
			}]);
		}
		const act = Math.min(active, items.length - 1);
		const show = open && !full && !frozen;
		useEffect(function() {
			const l = list.current;
			if (!show || !l) return;
			const el = l.children[act];
			if (!(el instanceof HTMLElement)) return;
			if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
			else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
		}, [act, show]);
		function change(next) {
			setValue(next);
			if (p.onValueChange) p.onValueChange(next);
		}
		function add(it) {
			if (!it || it.disabled || full || frozen) return;
			change(value.concat([it.value]));
			setMsg(t("multiSelect.added", { name: it.label }));
			setQuery("");
			setActive(0);
		}
		function remove(v) {
			if (frozen) return;
			change(value.filter(function(x) {
				return x !== v;
			}));
			setMsg(t("multiSelect.removed", { name: labelOf(v) }));
			if (input.current) input.current.focus();
		}
		function onKey(e) {
			inputCall(p, "onKeyDown", e);
			if (frozen) return;
			const k = e.key;
			if (k === "ArrowDown") {
				e.preventDefault();
				if (!show) {
					setOpen(true);
					setActive(0);
				} else setActive(Math.min(act + 1, items.length - 1));
			} else if (k === "ArrowUp") {
				e.preventDefault();
				setActive(Math.max(act - 1, 0));
			} else if (k === "Enter") {
				if (show && items[act]) {
					e.preventDefault();
					add(items[act]);
				} else if (raw) e.preventDefault();
			} else if (k === "," && p.creatable && raw) {
				e.preventDefault();
				add(items.filter(function(i) {
					return i.create;
				})[0]);
			} else if (k === "Backspace" && !query && value.length) remove(value[value.length - 1]);
			else if (k === "Escape") {
				if (open) {
					e.preventDefault();
					e.stopPropagation();
					setOpen(false);
				} else if (query) setQuery("");
			}
		}
		function mark(o) {
			const i = q ? norm(o.label).indexOf(q) : -1;
			if (i < 0) return o.label;
			return [
				o.label.slice(0, i),
				h("mark", {
					key: "m",
					className: "gds-match"
				}, o.label.slice(i, i + q.length)),
				o.label.slice(i + q.length)
			];
		}
		const attrs = {
			...inputAttrs(p, id, {
				type: "text",
				autoComplete: "off"
			}),
			ref: setRef,
			name: void 0,
			required: void 0,
			className: "gds-ms-input",
			role: "combobox",
			"aria-required": p.required || void 0,
			"aria-autocomplete": "list",
			"aria-expanded": show,
			"aria-controls": id + "-l",
			"aria-activedescendant": show && items[act] ? id + "-o" + act : void 0,
			placeholder: value.length ? void 0 : p.placeholder,
			value: query,
			onChange: inputChain(p, "onChange", function(e) {
				if (frozen) return;
				setQuery(e.target.value);
				setOpen(true);
				setActive(0);
			}),
			onKeyDown: onKey
		};
		return inputWrap(p, id, h("div", {
			className: "gds-pop-wrap",
			ref: wrap,
			onBlur: function(e) {
				if (wrap.current && !wrap.current.contains(e.relatedTarget)) setOpen(false);
			}
		}, h("div", {
			className: cx("gds-ms", p.error && "is-invalid", p.disabled && "is-disabled"),
			onClick: function(e) {
				if (frozen) return;
				if (!e.target.closest("button") && input.current) {
					input.current.focus();
					setOpen(true);
				}
			}
		}, value.map(function(v) {
			const label = labelOf(v);
			return h("span", {
				key: v,
				className: "gds-tag"
			}, h("span", {
				className: "gds-tag-label",
				title: label
			}, label), !p.locked && h("button", {
				type: "button",
				className: "gds-tag-x",
				disabled: p.disabled,
				"aria-label": t("multiSelect.remove", { name: label }),
				onClick: function() {
					remove(v);
				}
			}, h(Icon, {
				name: "close",
				size: 12
			})));
		}), h("input", attrs)), show && h("ul", {
			id: id + "-l",
			role: "listbox",
			"aria-multiselectable": true,
			"aria-label": p["aria-label"],
			"aria-labelledby": !p["aria-label"] && p.label ? id + "-label" : void 0,
			ref: list,
			className: "gds-pop gds-list"
		}, items.length ? items.map(function(o, i) {
			return h("li", {
				key: (o.create ? "new:" : "") + o.value,
				id: id + "-o" + i,
				role: "option",
				"aria-selected": false,
				"aria-disabled": o.disabled || void 0,
				className: cx("gds-option", i === act && "is-active"),
				onPointerMove: function() {
					if (!o.disabled) setActive(i);
				},
				onPointerDown: function(e) {
					e.preventDefault();
				},
				onClick: function() {
					add(o);
				}
			}, o.create ? h("span", null, t("multiSelect.create", { name: o.label })) : h("span", null, mark(o)), o.create && h(Icon, { name: "plus" }));
		}) : h("li", {
			className: "gds-option gds-empty",
			role: "presentation"
		}, p.emptyText || t("multiSelect.empty"))), h("div", {
			className: "gds-sr",
			"aria-live": "polite"
		}, msg), inputHidden(p.name, value, p.disabled)));
	}, {
		empty: [],
		pick: true
	});
	Input.MultiSelect = InputMultiSelect;
	// core/lib/numbers.ts
	function numberDecimals(n) {
		const m = String(n).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
		return (m[1] ? m[1].length : 0) + (m[2] ? +m[2] : 0);
	}
	function numberSeps(locale) {
		const seps = {
			dec: ".",
			group: ","
		};
		new Intl.NumberFormat(locale).formatToParts(1000000.1).forEach((x) => {
			if (x.type === "decimal") seps.dec = x.value;
			else if (x.type === "group") seps.group = x.value;
		});
		return seps;
	}
	function numberParse(text, seps) {
		let s = text.replace(/[\s  ]/g, "");
		if (!s) return null;
		if (s.indexOf(seps.dec) >= 0) s = s.split(seps.group).join("").replace(seps.dec, ".");
		else if (seps.group === ".") {
			if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.split(".").join("");
		} else s = s.split(seps.group).join("");
		return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN;
	}
	// react/components/InputNumber/InputNumber.ts
	const InputNumber = inputField(function InputNumber(p, ref) {
		const t = useT();
		const id = inputId(p);
		const step = p.step || 1, locale = useLocale(p.locale) || "en-US";
		const digits = p.precision != null ? p.precision : numberDecimals(step);
		const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const seps = numberSeps(locale);
		function fmt(n) {
			if (n == null) return "";
			return new Intl.NumberFormat(locale, {
				minimumFractionDigits: p.precision != null ? p.precision : 0,
				maximumFractionDigits: p.precision != null ? p.precision : Math.max(digits, 10)
			}).format(n);
		}
		const ts = useState(function() {
			return fmt(value);
		}), text = ts[0], setText = ts[1];
		const editing = useRef(false), cur = useRef(value), input = useRef(null), delay = useRef(0), tick = useRef(0);
		const setRef = inputRef(ref, input);
		const frozen = p.locked || p.disabled;
		cur.current = value;
		useEffect(function() {
			if (!editing.current) setText(fmt(value));
		}, [
			value,
			locale,
			p.precision,
			step
		]);
		useEffect(function() {
			return stop;
		}, []);
		function clampv(n) {
			if (p.min != null) n = Math.max(p.min, n);
			if (p.max != null) n = Math.min(p.max, n);
			return n;
		}
		function snap(n) {
			return +n.toFixed(digits);
		}
		function emit(n) {
			if (n === cur.current) return false;
			cur.current = n;
			setValue(n);
			if (p.onValueChange) p.onValueChange(n);
			return true;
		}
		function stepBy(k) {
			const n = clampv(snap((cur.current == null ? 0 : cur.current) + k * step));
			const changed = emit(n);
			setText(fmt(n));
			return changed;
		}
		function stop() {
			clearTimeout(delay.current);
			clearInterval(tick.current);
		}
		function start(dir, e) {
			if (e.button !== 0 || frozen) return;
			if (e.currentTarget.setPointerCapture) e.currentTarget.setPointerCapture(e.pointerId);
			if (input.current) input.current.focus();
			stop();
			stepBy(dir);
			delay.current = setTimeout(function() {
				tick.current = setInterval(function() {
					if (!stepBy(dir)) stop();
				}, 60);
			}, 400);
		}
		function onText(e) {
			if (p.locked) return;
			const s = e.target.value, n = numberParse(s, seps);
			setText(s);
			if (n === null) emit(null);
			else if (!isNaN(n)) emit(n);
		}
		function onBlur(e) {
			editing.current = false;
			if (!p.locked) {
				let n = numberParse(text, seps);
				if (n === null) {
					emit(null);
					setText("");
				} else if (isNaN(n)) setText(fmt(cur.current));
				else {
					n = clampv(p.precision != null ? snap(n) : n);
					emit(n);
					setText(fmt(n));
				}
			}
			inputCall(p, "onBlur", e);
		}
		function onKey(e) {
			inputCall(p, "onKeyDown", e);
			if (p.locked || e.altKey || e.ctrlKey || e.metaKey) return;
			const k = e.key;
			if (k === "ArrowUp" || k === "ArrowDown" || k === "PageUp" || k === "PageDown") {
				e.preventDefault();
				stepBy((k === "ArrowUp" || k === "PageUp" ? 1 : -1) * (k.charAt(0) === "P" ? 10 : 1));
			} else if (k === "Home" && p.min != null || k === "End" && p.max != null) {
				e.preventDefault();
				const n = k === "Home" ? p.min : p.max;
				if (n == null) return;
				emit(n);
				setText(fmt(n));
			}
		}
		const atMin = value != null && p.min != null && value <= p.min;
		const atMax = value != null && p.max != null && value >= p.max;
		function stepper(dir, icon, label, off) {
			return h(IconButton, {
				icon,
				"aria-label": label,
				className: "gds-num-btn",
				tabIndex: -1,
				disabled: p.disabled,
				"aria-disabled": off || p.locked || void 0,
				onMouseDown: function(e) {
					e.preventDefault();
				},
				onPointerDown: function(e) {
					start(dir, e);
				},
				onPointerUp: stop,
				onPointerCancel: stop,
				onLostPointerCapture: stop,
				onClick: function(e) {
					if (e.detail === 0 && !off && !p.locked) stepBy(dir);
				}
			});
		}
		const attrs = {
			...inputAttrs(p, id, {
				type: "text",
				inputMode: "decimal",
				autoComplete: "off"
			}),
			ref: setRef,
			className: "gds-input gds-num-input",
			role: "spinbutton",
			name: void 0,
			value: text,
			"aria-valuenow": value == null ? void 0 : value,
			"aria-valuemin": p.min,
			"aria-valuemax": p.max,
			"aria-valuetext": value == null ? void 0 : fmt(value),
			onFocus: function(e) {
				editing.current = true;
				inputCall(p, "onFocus", e);
			},
			onBlur,
			onChange: onText,
			onKeyDown: onKey
		};
		return inputWrap(p, id, h("div", { className: "gds-num" }, stepper(-1, "remove", p.decrementLabel || t("numberInput.decrease"), atMin), p.prefix && inputAddon(p.prefix), h("input", attrs), p.suffix && inputAddon(p.suffix), stepper(1, "add", p.incrementLabel || t("numberInput.increase"), atMax), inputHidden(p.name, value, p.disabled)));
	}, { empty: null });
	Input.Number = InputNumber;
	// react/components/InputOTP/InputOTP.ts
	const InputOTP = inputField(function InputOTP(p, ref) {
		const t = useT();
		const len = p.length || 6, id = inputId(p);
		const alnum = p.pattern === "alphanumeric";
		const vs = useControlled(p.value, p.defaultValue || ""), value = vs[0], setValue = vs[1];
		const refs = useRef([]), first = useRef(null), setFirst = inputRef(ref, first), pending = useRef(null);
		useEffect(function() {
			if (pending.current != null) {
				focusAt(pending.current);
				pending.current = null;
			}
		}, [value]);
		function clean(s) {
			return alnum ? s.replace(/[^0-9a-z]/gi, "").toUpperCase() : s.replace(/\D/g, "");
		}
		function update(v) {
			v = v.slice(0, len);
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
			if (v.length === len && p.onComplete) p.onComplete(v);
		}
		function focusAt(i) {
			const at = Math.max(0, Math.min(len - 1, i)), el = at === 0 ? first.current : refs.current[at];
			if (el) {
				el.focus();
				el.select();
			}
		}
		function onChange(i, e) {
			if (p.locked) return;
			let s = clean(e.target.value), old = value.charAt(i);
			if (!s) {
				if (!e.target.value && old) update(value.slice(0, i) + value.slice(i + 1));
				return;
			}
			if (old && s.length > 1 && s.charAt(0) === old) s = s.slice(1);
			const at = Math.min(i, value.length);
			pending.current = at + s.length;
			update(value.slice(0, at) + s + value.slice(at + s.length));
		}
		function onKey(i, e) {
			inputCall(p, "onKeyDown", e);
			if (e.key === "Backspace") {
				e.preventDefault();
				if (p.locked) return;
				if (i < value.length) update(value.slice(0, i) + value.slice(i + 1));
				else if (i > 0) {
					pending.current = i - 1;
					update(value.slice(0, i - 1));
				}
			} else if (e.key === "ArrowLeft") {
				e.preventDefault();
				focusAt(i - 1);
			} else if (e.key === "ArrowRight") {
				e.preventDefault();
				focusAt(Math.min(i + 1, value.length));
			}
		}
		const size = p.groupSize || len, cells = [];
		for (let i = 0; i < len; i++) cells.push(i);
		const groups = [];
		for (let g = 0; g < len; g += size) groups.push(cells.slice(g, g + size));
		return inputWrap(p, id, h("div", {
			className: "gds-otp",
			role: "group",
			"aria-label": p["aria-label"] || (p.label ? void 0 : t("otp.label")),
			"aria-labelledby": !p["aria-label"] && p.label ? id + "-label" : void 0,
			"aria-describedby": p.error || p.hint ? id + "-d" : void 0,
			"data-testid": p["data-testid"]
		}, groups.map(function(cellsOf, gi) {
			return h(react.Fragment, { key: gi }, gi > 0 && h("span", {
				className: "gds-otp-sep",
				"aria-hidden": true
			}), h("div", { className: "gds-otp-group" }, cellsOf.map(function(ci) {
				const attrs = {
					...inputAttrs(p, id, { inputMode: alnum ? "text" : "numeric" }),
					id: ci === 0 ? id : void 0,
					key: ci,
					ref: ci === 0 ? setFirst : function(el) {
						refs.current[ci] = el;
					},
					className: "gds-input gds-otp-cell",
					value: value.charAt(ci),
					name: void 0,
					placeholder: void 0,
					autoComplete: ci === 0 ? "one-time-code" : "off",
					"aria-label": t("otp.character", {
						i: ci + 1,
						n: len
					}),
					"data-testid": void 0,
					"aria-describedby": void 0,
					onFocus: function(e) {
						if (ci > value.length) focusAt(value.length);
						else e.target.select();
						inputCall(p, "onFocus", e);
					},
					onChange: function(e) {
						onChange(ci, e);
					},
					onKeyDown: function(e) {
						onKey(ci, e);
					}
				};
				return h("input", attrs);
			})));
		}), inputHidden(p.name, value, p.disabled)));
	}, { empty: "" });
	Input.OTP = InputOTP;
	// react/components/InputPassword/InputPassword.ts
	const InputPassword = inputField(function InputPassword(p, ref) {
		const t = useT();
		const ss = useState(false), shown = ss[0], setShown = ss[1];
		return inputText(p, ref, {
			attrs: { type: shown ? "text" : "password" },
			trail: function() {
				return h(IconButton, {
					icon: shown ? "visibility_off" : "visibility",
					"aria-label": t("input.showPassword"),
					"aria-pressed": shown,
					disabled: p.disabled,
					onClick: function() {
						setShown(!shown);
					}
				});
			}
		});
	}, { empty: "" });
	Input.Password = InputPassword;
	// core/lib/camera.ts
	function cameraConstraints(camera) {
		if (camera === "front") return {
			video: { facingMode: { ideal: "user" } },
			audio: false
		};
		if (camera === "back" || !camera) return {
			video: { facingMode: { ideal: "environment" } },
			audio: false
		};
		return {
			video: { deviceId: { exact: camera } },
			audio: false
		};
	}
	function cameraError(e, custom) {
		const n = typeof e === "object" && e !== null && "name" in e ? e.name : void 0;
		if (n === "NotAllowedError" || n === "SecurityError") return "photo.denied";
		if (n === "NotReadableError" || n === "TrackStartError" || n === "AbortError") return "photo.busy";
		if (n === "OverconstrainedError" || n === "NotFoundError" || n === "DevicesNotFoundError") return custom ? "photo.gone" : "photo.noCamera";
		return "photo.failed";
	}
	function cameraStop(stream) {
		if (stream) stream.getTracks().forEach((tr) => {
			tr.stop();
		});
	}
	// react/components/InputPhoto/InputPhoto.ts
	const InputPhoto = inputField(function InputPhoto(p, ref) {
		const t = useT();
		const id = inputId(p);
		const vs = useControlled(p.value, p.defaultValue === void 0 ? null : p.defaultValue), file = vs[0], setValue = vs[1];
		const ss = useState("idle"), stage = ss[0], setStage = ss[1];
		const es = useState(null), err = es[0], setErr = es[1];
		const cs = useState([]), cams = cs[0], setCams = cs[1];
		const as = useState(""), active = as[0], setActive = as[1];
		const shs = useState(null), shot = shs[0], setShot = shs[1];
		const us = useState(null), url = us[0], setUrl = us[1];
		const rs = useState(false), ready = rs[0], setReady = rs[1];
		const ms = useState(false), mirror = ms[0], setMirror = ms[1];
		const frozen = !!(p.locked || p.disabled);
		const input = useRef(null), main = useRef(null), video = useRef(null), stream = useRef(null);
		const run = useRef(0), focusNext = useRef(false), seen = useRef("");
		const cam = useRef(p.camera), running = useRef(null), track = useRef({
			id: "",
			label: ""
		});
		const setMain = inputRef(ref, main);
		const onCams = useRef(void 0);
		onCams.current = p.onCamerasChange;
		function stop() {
			run.current++;
			cameraStop(stream.current);
			stream.current = null;
		}
		function reset() {
			stop();
			setStage("idle");
			setShot(null);
		}
		useEffect(function() {
			return stop;
		}, []);
		useEffect(function() {
			if (frozen) reset();
		}, [frozen]);
		useEffect(function() {
			if (!file) {
				setUrl(null);
				return;
			}
			const u = URL.createObjectURL(file);
			setUrl(u);
			return function() {
				URL.revokeObjectURL(u);
			};
		}, [file]);
		useEffect(function() {
			if (!shot) return void 0;
			return function() {
				URL.revokeObjectURL(shot.url);
			};
		}, [shot]);
		useEffect(function() {
			const el = input.current;
			if (!el || typeof DataTransfer === "undefined") return;
			const cur = Array.from(el.files || []);
			const list = file ? [file] : [];
			if (cur.length === list.length && cur.every(function(f, i) {
				return f === list[i];
			})) return;
			const dt = new DataTransfer();
			list.forEach(function(f) {
				dt.items.add(f);
			});
			el.files = dt.files;
		});
		useEffect(function() {
			if (!focusNext.current) return;
			focusNext.current = false;
			if (main.current) main.current.focus();
		}, [
			stage,
			shot,
			file
		]);
		function listCameras(mine) {
			const md = navigator.mediaDevices;
			if (!md || !md.enumerateDevices) return;
			md.enumerateDevices().then(function(all) {
				if (mine !== run.current) return;
				const list = all.filter(function(d) {
					return d.kind === "videoinput";
				}).map(function(d, i) {
					return {
						id: d.deviceId,
						label: d.label || t("photo.camera", { n: i + 1 })
					};
				});
				setCams(list);
				if (!track.current.id && track.current.label) {
					const hit = list.filter(function(c) {
						return c.label === track.current.label;
					})[0];
					if (hit) setActive(hit.id);
				}
				const key = JSON.stringify(list);
				if (key !== seen.current) {
					seen.current = key;
					if (onCams.current) onCams.current(list);
				}
			}, function() {});
		}
		function lost(mine, key) {
			if (mine !== run.current) return;
			stop();
			setShot(null);
			setStage("idle");
			setErr(key);
		}
		function start(camera) {
			if (frozen) return;
			const md = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
			stop();
			setShot(null);
			setReady(false);
			if (!md || !md.getUserMedia) {
				setErr(window.isSecureContext === false ? "photo.insecure" : "photo.noCamera");
				setStage("idle");
				return;
			}
			const want = camera === void 0 ? cam.current : camera;
			const custom = want !== "front" && want !== "back" && !!want;
			cam.current = want;
			const mine = ++run.current;
			setErr(null);
			setStage("starting");
			let req;
			try {
				req = md.getUserMedia(cameraConstraints(want));
			} catch (e) {
				req = Promise.reject(e);
			}
			req.then(function(s) {
				if (mine !== run.current) {
					cameraStop(s);
					return;
				}
				stream.current = s;
				running.current = want;
				const tr = s.getVideoTracks()[0], st = tr && tr.getSettings ? tr.getSettings() : {};
				track.current = {
					id: st.deviceId || "",
					label: tr && tr.label || ""
				};
				setActive(track.current.id);
				setMirror(st.facingMode === "user");
				if (tr && tr.addEventListener) tr.addEventListener("ended", function() {
					lost(mine, "photo.noCamera");
				});
				setStage("live");
				listCameras(mine);
			}, function(e) {
				if (mine !== run.current) return;
				if (custom) cam.current = p.camera;
				setErr(cameraError(e, custom));
				setStage("idle");
			});
		}
		const camProp = useRef(p.camera);
		useEffect(function() {
			if (camProp.current === p.camera) return;
			camProp.current = p.camera;
			cam.current = p.camera;
			if ((stage === "live" || stage === "starting") && !shot) start(p.camera);
		}, [p.camera]);
		useEffect(function() {
			const md = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
			if (stage !== "live" || !md || !md.addEventListener) return void 0;
			function changed() {
				listCameras(run.current);
			}
			md.addEventListener("devicechange", changed);
			return function() {
				md.removeEventListener("devicechange", changed);
			};
		}, [stage]);
		function attach(el) {
			video.current = el;
			if (el && stream.current && el.srcObject !== stream.current) {
				el.srcObject = stream.current;
				const pl = el.play && el.play();
				if (pl && pl.catch) pl.catch(function() {});
			}
		}
		function capture() {
			const v = video.current;
			if (frozen || !ready) return;
			if (!v || !v.videoWidth) {
				setErr("photo.failed");
				return;
			}
			const mine = run.current;
			const cv = document.createElement("canvas");
			cv.width = v.videoWidth;
			cv.height = v.videoHeight;
			const ctx = cv.getContext("2d");
			if (ctx) ctx.drawImage(v, 0, 0, cv.width, cv.height);
			cv.toBlob(function(blob) {
				if (mine !== run.current) return;
				if (!blob) {
					setErr("photo.failed");
					return;
				}
				const now = Date.now();
				const f = new File([blob], "photo-" + now + ".jpg", {
					type: "image/jpeg",
					lastModified: now
				});
				focusNext.current = true;
				setErr(null);
				setShot({
					file: f,
					url: URL.createObjectURL(f)
				});
			}, "image/jpeg", .92);
		}
		function confirm() {
			if (frozen || !shot) return;
			const f = shot.file;
			stop();
			focusNext.current = true;
			setShot(null);
			setStage("idle");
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
		const trigger = {
			...pickerAttrs(p, id),
			ref: setMain,
			type: "button",
			"aria-readonly": void 0,
			"aria-disabled": p.locked || void 0
		};
		function btn(cls, onClick) {
			return {
				...trigger,
				className: "gds-btn gds-btn--" + cls + " gds-btn--md",
				onClick: inputChain(p, "onClick", onClick)
			};
		}
		function plain(cls, label, icon, onClick, extra) {
			return h("button", {
				type: "button",
				className: "gds-btn gds-btn--" + cls + " gds-btn--md",
				disabled: p.disabled || void 0,
				"aria-disabled": p.locked || void 0,
				onClick: function() {
					if (!frozen) onClick();
				},
				...extra
			}, h(Icon, { name: icon }), label);
		}
		const say = err ? t(err) : stage !== "idle" && !ready && !shot ? t("photo.starting") : shot ? t("photo.alt") : "";
		let frame, bar;
		if (stage === "live" || stage === "starting") {
			frame = [
				h("video", {
					key: "v",
					ref: attach,
					className: cx("gds-photo-media", mirror && "gds-photo-mirror"),
					playsInline: true,
					muted: true,
					autoPlay: true,
					"aria-hidden": true,
					onLoadedMetadata: function() {
						setReady(true);
					},
					onPlaying: function() {
						setReady(true);
					}
				}),
				shot && h("img", {
					key: "i",
					className: "gds-photo-media gds-photo-shot",
					src: shot.url,
					alt: t("photo.alt")
				}),
				!ready && h("div", {
					key: "s",
					className: "gds-photo-status",
					"aria-hidden": true
				}, h(Spinner, {
					size: "sm",
					label: null
				}), t("photo.starting"))
			];
			bar = shot ? [h("button", {
				...btn("primary", confirm),
				key: "u"
			}, h(Icon, { name: "check" }), t("photo.use")), plain("secondary", t("photo.retake"), "replay", retake, { key: "r" })] : [
				h("button", {
					...btn("primary", capture),
					key: "c",
					"aria-disabled": p.locked || !ready || void 0
				}, h(Icon, { name: "photo_camera" }), t("photo.capture")),
				cams.length > 1 && h("div", {
					key: "w",
					className: "gds-native gds-photo-switch"
				}, h("select", {
					className: "gds-input gds-native-select",
					value: active,
					"aria-label": t("photo.switch"),
					onChange: function(e) {
						start(e.target.value);
					}
				}, cams.map(function(c) {
					return h("option", {
						key: c.id,
						value: c.id
					}, c.label);
				})), h(Icon, {
					name: "cameraswitch",
					className: "gds-native-icon"
				})),
				plain("ghost", t("photo.cancel"), "close", cancel, { key: "x" })
			];
		} else if (file) {
			frame = url && h("img", {
				className: "gds-photo-media",
				src: url,
				alt: t("photo.alt")
			});
			bar = [h("button", {
				...btn("secondary", retake),
				key: "r"
			}, h(Icon, { name: "replay" }), t("photo.retake")), !p.locked && plain("ghost", t("photo.remove"), "delete", remove, { key: "d" })];
		} else {
			frame = h("div", { className: "gds-photo-empty" }, h(Icon, {
				name: "photo_camera",
				className: "gds-photo-icon"
			}), h("button", btn("secondary", function() {
				focusNext.current = true;
				start();
			}), t("photo.take")));
			bar = null;
		}
		return inputWrap(p, id, h("div", { className: cx("gds-photo", p.disabled && "is-disabled") }, h("input", {
			type: "file",
			ref: input,
			className: "gds-file-native",
			tabIndex: -1,
			"aria-hidden": true,
			name: p.name,
			accept: "image/jpeg",
			disabled: p.disabled || void 0
		}), h("div", { className: cx("gds-photo-frame", stage !== "idle" && "is-live", stage === "idle" && !file && "is-empty") }, frame), bar && h("div", { className: "gds-photo-bar" }, bar), h("p", {
			className: cx("gds-photo-msg", err ? "gds-error" : "gds-sr"),
			"aria-live": "polite"
		}, say)));
	}, {
		empty: null,
		pick: true
	});
	Input.Photo = InputPhoto;
	// react/components/InputRadio/InputRadio.ts
	const InputRadio = inputField(function InputRadio(p, ref) {
		const id = inputId(p), auto = useId(), name = p.name || auto;
		const opts = p.options || [];
		const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const stop = inputGroupStop(opts, function(v) {
			return v === value;
		});
		const frozen = p.locked || p.disabled;
		function onKey(e) {
			inputCall(p, "onKeyDown", e);
			if (p.locked) inputLockKeys(e);
		}
		const group = h("fieldset", {
			...inputGroupAttrs(p, id),
			className: cx("gds-radios", p.orientation === "horizontal" && "is-row"),
			role: "radiogroup",
			"aria-required": p.required || void 0,
			"aria-readonly": p.locked || void 0,
			onKeyDown: onKey
		}, p.label && h("legend", { className: "gds-label" }, p.label), opts.map(function(o, i) {
			return h("label", {
				key: o.value,
				className: cx("gds-check", (o.disabled || p.disabled) && "is-disabled")
			}, h("input", {
				type: "radio",
				name,
				value: o.value,
				checked: value === o.value,
				disabled: o.disabled || p.disabled || void 0,
				ref: i === stop ? ref : void 0,
				autoFocus: i === stop ? p.autoFocus : void 0,
				className: "gds-check-input",
				onChange: function() {
					if (frozen) return;
					setValue(o.value);
					if (p.onValueChange) p.onValueChange(o.value);
				}
			}), h("span", {
				className: "gds-radio-dot",
				"aria-hidden": true
			}), h("span", { className: "gds-check-label" }, o.label));
		}));
		return inputWrap({
			...p,
			label: null
		}, id, group);
	}, {
		empty: null,
		pick: true
	});
	Input.Radio = InputRadio;
	// react/components/InputSearch/InputSearch.ts
	const InputSearch = inputField(function InputSearch(p, ref) {
		const t = useT();
		return inputText(p, ref, {
			attrs: {
				type: "search",
				inputMode: "search",
				enterKeyHint: "search"
			},
			cls: "gds-search",
			lead: function() {
				return inputAddon(h(Icon, { name: "search" }));
			},
			trail: function(c) {
				return c.value && !p.locked && !p.disabled ? h(IconButton, {
					icon: "close",
					"aria-label": t("input.clearSearch"),
					onClick: function() {
						c.set("");
						c.focus();
					}
				}) : null;
			},
			keydown: function(e, c) {
				if (e.key === "Escape" && c.value) {
					e.preventDefault();
					e.stopPropagation();
					c.set("");
				}
			}
		});
	}, { empty: "" });
	Input.Search = InputSearch;
	// react/components/InputSelect/InputSelect.ts
	const InputSelectNative = react.forwardRef(function InputSelectNative(p, ref) {
		const id = inputId(p);
		const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const attrs = {
			...inputAttrs(p, id),
			ref,
			className: "gds-input gds-native-select",
			value: value == null ? "" : value,
			placeholder: void 0,
			onChange: inputChain(p, "onChange", function(e) {
				if (p.locked) return;
				const v = e.target.value === "" ? null : e.target.value;
				setValue(v);
				if (p.onValueChange) p.onValueChange(v);
			}),
			onMouseDown: function(e) {
				const n = p.nativeProps && p.nativeProps.onMouseDown;
				if (n) n(e);
				if (!e.defaultPrevented && p.locked) {
					e.preventDefault();
					e.currentTarget.focus();
				}
			},
			onKeyDown: function(e) {
				inputCall(p, "onKeyDown", e);
				if (p.locked) inputLockKeys(e, true);
			}
		};
		const el = h("select", attrs, (p.placeholder || value == null) && h("option", {
			value: "",
			disabled: !!p.placeholder
		}, p.placeholder), (p.options || []).map(function(o) {
			return h("option", {
				key: o.value,
				value: o.value,
				disabled: o.disabled
			}, o.label);
		}));
		return inputWrap(p, id, inputBox(p, h("div", { className: "gds-native" }, el, h(Icon, {
			name: "caret",
			className: "gds-native-icon"
		}))));
	});
	const InputSelectList = react.forwardRef(function InputSelectList(p, ref) {
		const t = useT();
		const id = inputId(p);
		const opts = p.options || [];
		const vs = useControlled(p.value, p.defaultValue == null ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const os = useState(!!p.defaultOpen), open = os[0], setOpen = os[1];
		const as = useState(0), active = as[0], setActive = as[1];
		const wrap = useRef(null), btn = useRef(null), list = useRef(null), userOpen = useRef(false);
		const setRef = inputRef(ref, btn);
		const frozen = p.locked || p.disabled, show = open && !frozen;
		useDismiss(wrap, show, function() {
			setOpen(false);
		});
		useEffect(function() {
			if (frozen && open) setOpen(false);
		}, [frozen]);
		const selected = opts.find(function(o) {
			return o.value === value;
		});
		useEffect(function() {
			if (show && userOpen.current && list.current) list.current.focus({ preventScroll: true });
		}, [show]);
		useEffect(function() {
			const l = list.current;
			if (!show || !l) return;
			const el = l.children[active];
			if (!(el instanceof HTMLElement)) return;
			if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
			else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
		}, [active, show]);
		function openList() {
			const i = opts.findIndex(function(o) {
				return o.value === value;
			});
			setActive(i < 0 ? 0 : i);
			userOpen.current = true;
			setOpen(true);
		}
		function close() {
			setOpen(false);
			if (btn.current) btn.current.focus();
		}
		function choose(o) {
			if (!o || o.disabled) return;
			if (o.value !== value) {
				setValue(o.value);
				if (p.onValueChange) p.onValueChange(o.value);
			}
			close();
		}
		function move(dir) {
			let i = active;
			for (let k = 0; k < opts.length; k++) {
				i = (i + dir + opts.length) % opts.length;
				if (!opts[i].disabled) break;
			}
			setActive(i);
		}
		function edge(dir) {
			let i = dir > 0 ? 0 : opts.length - 1;
			while (i >= 0 && i < opts.length && opts[i].disabled) i += dir;
			return i >= 0 && i < opts.length ? i : active;
		}
		function onTrigKey(e) {
			inputCall(p, "onKeyDown", e);
			if (!frozen && [
				"ArrowDown",
				"ArrowUp",
				"Enter",
				" "
			].indexOf(e.key) >= 0) {
				e.preventDefault();
				openList();
			}
		}
		function onListKey(e) {
			if (e.key === "ArrowDown") {
				e.preventDefault();
				move(1);
			} else if (e.key === "ArrowUp") {
				e.preventDefault();
				move(-1);
			} else if (e.key === "Home") {
				e.preventDefault();
				setActive(edge(1));
			} else if (e.key === "End") {
				e.preventDefault();
				setActive(edge(-1));
			} else if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				choose(opts[active]);
			} else if (e.key === "Escape") {
				e.preventDefault();
				e.stopPropagation();
				close();
			} else if (e.key === "Tab") setOpen(false);
		}
		const attrs = {
			...inputAttrs(p, id, { type: "button" }),
			ref: setRef,
			name: void 0,
			placeholder: void 0,
			autoComplete: void 0,
			required: void 0,
			readOnly: void 0,
			className: "gds-input gds-trigger",
			role: "combobox",
			"aria-required": p.required || void 0,
			"aria-haspopup": "listbox",
			"aria-expanded": show,
			"aria-controls": show ? id + "-l" : void 0,
			onClick: inputChain(p, "onClick", function() {
				if (frozen) return;
				if (open) setOpen(false);
				else openList();
			}),
			onKeyDown: onTrigKey
		};
		const trigger = h("button", attrs, h("span", { className: selected ? "gds-value" : "gds-placeholder" }, selected ? selected.label : p.placeholder || t("select.placeholder")), h(Icon, { name: "caret" }));
		return inputWrap(p, id, h("div", {
			className: "gds-pop-wrap",
			ref: wrap
		}, inputBox(p, trigger), show && h("ul", {
			className: "gds-pop gds-list",
			id: id + "-l",
			role: "listbox",
			ref: list,
			tabIndex: -1,
			"aria-labelledby": id,
			"aria-activedescendant": id + "-o" + active,
			onKeyDown: onListKey
		}, opts.map(function(o, i) {
			return h("li", {
				key: o.value,
				id: id + "-o" + i,
				role: "option",
				"aria-selected": o.value === value,
				"aria-disabled": o.disabled || void 0,
				className: cx("gds-option", i === active && "is-active"),
				onPointerMove: function() {
					if (!o.disabled) setActive(i);
				},
				onClick: function() {
					choose(o);
				}
			}, h("span", null, o.label), o.value === value && h(Icon, { name: "check" }));
		})), inputHidden(p.name, value, p.disabled)));
	});
	const InputSelect = inputField(function InputSelect(p, ref) {
		return p.native ? h(InputSelectNative, {
			...p,
			native: true,
			ref
		}) : h(InputSelectList, {
			...p,
			native: false,
			ref
		});
	}, {
		empty: null,
		pick: true
	});
	Input.Select = InputSelect;
	// react/components/InputSlider/InputSlider.ts
	const InputSlider = inputField(function InputSlider(p, ref) {
		const id = inputId(p);
		const min = p.min == null ? 0 : p.min, max = p.max == null ? 100 : p.max;
		const vs = useControlled(p.value, p.defaultValue == null ? min : p.defaultValue), value = vs[0], setValue = vs[1];
		const pct = max > min ? (value - min) / (max - min) * 100 : 0;
		const head = (p.label || p.showValue !== false) && h("div", { className: "gds-slider-head" }, p.label && h("label", {
			className: "gds-label",
			htmlFor: id
		}, p.label), p.showValue !== false && h("output", {
			className: "gds-slider-val",
			htmlFor: id
		}, p.format ? p.format(value) : value));
		const style = { "--p": pct + "%" };
		const el = h("input", {
			...inputAttrs(p, id),
			type: "range",
			ref,
			min,
			max,
			step: p.step || 1,
			value,
			className: "gds-slider",
			style,
			placeholder: void 0,
			autoComplete: void 0,
			required: void 0,
			readOnly: void 0,
			"aria-valuetext": p.format ? String(p.format(value)) : void 0,
			onChange: inputChain(p, "onChange", function(e) {
				if (p.locked) return;
				const v = +e.target.value;
				setValue(v);
				if (p.onValueChange) p.onValueChange(v);
			}),
			onMouseDown: function(e) {
				const n = p.nativeProps && p.nativeProps.onMouseDown;
				if (n) n(e);
				if (!e.defaultPrevented && p.locked) {
					e.preventDefault();
					e.currentTarget.focus();
				}
			},
			onKeyDown: function(e) {
				inputCall(p, "onKeyDown", e);
				if (p.locked) inputLockKeys(e);
			}
		});
		return inputWrap({
			...p,
			label: null
		}, id, h(react.Fragment, null, head, el));
	}, {
		empty: function(p) {
			return p.min == null ? 0 : p.min;
		},
		pick: true
	});
	Input.Slider = InputSlider;
	// react/components/InputSwitch/InputSwitch.ts
	const InputSwitch = inputField(function InputSwitch(p, ref) {
		const id = inputId(p);
		const vs = useControlled(p.value, !!p.defaultValue), on = vs[0], setOn = vs[1];
		const frozen = p.locked || p.disabled;
		const attrs = {
			...inputAttrs(p, id, { type: "button" }),
			ref,
			role: "switch",
			className: "gds-switch",
			name: void 0,
			placeholder: void 0,
			autoComplete: void 0,
			required: void 0,
			readOnly: void 0,
			"aria-required": p.required || void 0,
			"aria-checked": on,
			onClick: inputChain(p, "onClick", function() {
				if (frozen) return;
				setOn(!on);
				if (p.onValueChange) p.onValueChange(!on);
			})
		};
		const row = h("div", { className: cx("gds-switch-row", p.disabled && "is-disabled") }, h("button", attrs, h("span", { className: "gds-switch-thumb" })), p.label && h("label", {
			htmlFor: id,
			className: "gds-check-label"
		}, p.label));
		const native = p.nativeProps && p.nativeProps.value;
		return inputWrap({
			...p,
			label: null
		}, id, h(react.Fragment, null, row, on && inputHidden(p.name, native || "on", p.disabled)));
	}, {
		empty: false,
		pick: true
	});
	Input.Switch = InputSwitch;
	// react/components/InputTel/InputTel.ts
	const InputTel = react.forwardRef(function InputTel(p, ref) {
		const native = {
			type: "tel",
			inputMode: "tel",
			...p.nativeProps
		};
		return h(InputMask, {
			autoComplete: "tel-national",
			...omit(p, ["showCountryCode", "nativeProps"]),
			ref,
			mask: p.mask || "phone",
			prefix: p.showCountryCode ? "+55" : p.prefix,
			nativeProps: native
		});
	});
	Input.Tel = InputTel;
	// react/components/InputTextArea/InputTextArea.ts
	const InputTextArea = inputField(function InputTextArea(p, ref) {
		return inputText(p, ref, {
			tag: "textarea",
			attrs: { rows: 4 },
			cls: "gds-textarea"
		});
	}, { empty: "" });
	Input.TextArea = InputTextArea;
	// react/components/InputTime/InputTime.ts
	const InputTime = inputField(function InputTime(p, ref) {
		const t = useT();
		const id = inputId(p);
		const step = p.step || 15;
		const vs = useControlled(p.value, p.defaultValue === void 0 ? null : p.defaultValue), value = vs[0], setValue = vs[1];
		const st = pickerState(p, ref);
		const pop = useRef(null);
		const parts = value ? value.split(":") : [], hh = parts[0], mm = parts[1];
		const lo = timeMinutes(p.min), hi = timeMinutes(p.max);
		const hours = [], mins = [];
		for (let i = 0; i < 24; i++) hours.push(pad(i));
		for (let j = 0; j < 60; j += step) mins.push(pad(j));
		function ok(h24, m) {
			const n = +h24 * 60 + +m;
			return (lo == null || n >= lo) && (hi == null || n <= hi);
		}
		function firstMin(h24) {
			return mins.filter(function(m) {
				return ok(h24, m);
			})[0];
		}
		function hourOff(x) {
			return firstMin(x) === void 0;
		}
		useEffect(function() {
			if (!st.open || !pop.current) return;
			pop.current.querySelectorAll(".gds-time-col").forEach(function(col) {
				const s = col.querySelector("[aria-pressed=\"true\"]"), hd = col.querySelector(".gds-time-head");
				if (!s || !hd) return;
				const head = hd.offsetHeight, row = s.offsetHeight;
				const rows = Math.floor((col.clientHeight - head) / row);
				col.scrollTop = Math.max(0, (s.offsetTop - head) / row - Math.floor((rows - 1) / 2)) * row;
			});
			if (st.user.current) {
				const f = pop.current.querySelector("[aria-pressed=\"true\"]") || pop.current.querySelector(".gds-time-opt:not(:disabled)");
				if (f) f.focus({ preventScroll: true });
			}
		}, [st.open]);
		function commit(v) {
			if (p.locked) return;
			setValue(v);
			if (p.onValueChange) p.onValueChange(v);
		}
		function pickHour(x) {
			commit(x + ":" + (mm && ok(x, mm) ? mm : firstMin(x)));
		}
		function pickMinute(x) {
			commit((hh || hours.filter(function(k) {
				return ok(k, x);
			})[0]) + ":" + x);
			st.close();
		}
		function onKey(e) {
			const el = e.target;
			if (e.key === "Escape") {
				e.preventDefault();
				st.close();
				return;
			}
			if (el.classList.contains("gds-time-opt") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
				e.preventDefault();
				let n = e.key === "ArrowDown" ? el.nextElementSibling : el.previousElementSibling;
				while (n instanceof HTMLButtonElement && n.disabled) n = e.key === "ArrowDown" ? n.nextElementSibling : n.previousElementSibling;
				if (n instanceof HTMLElement && n.classList.contains("gds-time-opt")) n.focus();
			}
		}
		function column(label, items, current, off, pick) {
			return h("div", {
				className: "gds-time-col",
				role: "group",
				"aria-label": label
			}, h("div", {
				className: "gds-time-head",
				"aria-hidden": true
			}, label), items.map(function(x) {
				return h("button", {
					key: x,
					type: "button",
					className: "gds-time-opt",
					"aria-pressed": x === current,
					disabled: off(x),
					onClick: function() {
						pick(x);
					}
				}, x);
			}));
		}
		return pickerShell(p, id, st, pickerTrigger(p, id, st, h("span", { className: value ? "gds-value gds-mono" : "gds-placeholder" }, value || p.placeholder || "--:--"), "clock", function() {
			commit(null);
		}), st.open && h("div", {
			id: id + "-pop",
			className: "gds-pop gds-time",
			ref: pop,
			role: "dialog",
			onKeyDown: onKey,
			...pickerName(p, id, t("timePicker.label"))
		}, column(p.hourLabel || t("timePicker.hour"), hours, hh, hourOff, pickHour), column(p.minuteLabel || t("timePicker.minute"), mins, mm, function(x) {
			return hh ? !ok(hh, x) : hours.every(function(k) {
				return !ok(k, x);
			});
		}, pickMinute)), value != null && !st.frozen ? pickerClear(t("inputPicker.clear"), function() {
			commit(null);
			if (st.btn.current) st.btn.current.focus();
		}) : null, inputHidden(p.name, value, p.disabled));
	}, {
		empty: null,
		pick: true
	});
	Input.Time = InputTime;
	// react/components/InputUrl/InputUrl.ts
	const InputUrl = inputField(function InputUrl(p, ref) {
		return inputText(p, ref, {
			attrs: {
				type: "url",
				inputMode: "url"
			},
			check: function(v) {
				return /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i.test(v.trim());
			},
			message: useT()("input.invalidUrl")
		});
	}, { empty: "" });
	Input.Url = InputUrl;
	// react/shared/pwa.ts
	function PwaCard(p) {
		return h("div", {
			role: "region",
			"aria-label": p.title,
			className: cx("gds-pwa", p.sheet && "is-sheet", p.className)
		}, h(Icon, {
			name: p.icon,
			className: "gds-pwa-icon"
		}), h("div", { className: "gds-pwa-text" }, h("strong", { className: "gds-pwa-title" }, p.title), h("div", { className: "gds-pwa-body" }, p.children), p.action && h("div", { className: "gds-pwa-action" }, p.action)), p.onDismiss && h(IconButton, {
			icon: "close",
			variant: "ghost",
			size: "sm",
			"aria-label": p.dismissLabel,
			onClick: p.onDismiss
		}));
	}
	// react/components/InstallPrompt/InstallPrompt.ts
	function pwaUse() {
		const set = useState(0)[1];
		useEffect(function() {
			return pwaSubscribe(function() {
				set(function(n) {
					return n + 1;
				});
			});
		}, []);
	}
	function InstallPrompt(p) {
		const t = useT();
		const [mounted, setMounted] = useState(false);
		const [hidden, setHidden] = useState(false);
		const key = p.storageKey || "grid-pwa-install-dismissed", days = p.dismissDays == null ? 30 : p.dismissDays;
		pwaUse();
		useEffect(function() {
			pwa.init();
			setMounted(true);
		}, []);
		if (!mounted || hidden) return null;
		const plat = p.platform || pwa.platform();
		if (!p.demo && (pwa.isStandalone() || pwaRecall(key, days))) return null;
		const ios = plat === "ios";
		if (!ios && !p.demo && !pwa.canPromptInstall()) return null;
		function close() {
			if (!p.demo) pwaRemember(key);
			setHidden(true);
			if (p.onDismiss) p.onDismiss();
		}
		function install() {
			pwa.promptInstall().then(function(outcome) {
				if (outcome === "accepted") setHidden(true);
				if (p.onInstall) p.onInstall(outcome);
			});
		}
		const name = p.name ? gridFmt(t("pwa.install.titleNamed", "Install {name}"), { name: p.name }) : t("pwa.install.title", "Install the app");
		if (ios) return h(PwaCard, {
			className: p.className,
			sheet: p.variant === "sheet",
			icon: "add_to_home_screen",
			title: p.name ? name : t("pwa.install.ios.title", "Install on your iPhone"),
			onDismiss: close,
			dismissLabel: t("pwa.install.dismiss", "Dismiss")
		}, h("ol", { className: "gds-pwa-steps" }, h("li", null, t("pwa.install.ios.step1", "Tap the Share button in the browser bar."), " ", h(Icon, {
			name: "ios_share",
			className: "gds-pwa-inline"
		})), h("li", null, t("pwa.install.ios.step2", "Choose Add to Home Screen."), " ", h(Icon, {
			name: "add_box",
			className: "gds-pwa-inline"
		})), h("li", null, t("pwa.install.ios.step3", "Tap Add."))));
		return h(PwaCard, {
			className: p.className,
			sheet: p.variant === "sheet",
			icon: "add_to_home_screen",
			title: name,
			onDismiss: close,
			dismissLabel: t("pwa.install.dismiss", "Dismiss"),
			action: h(Button, {
				variant: "primary",
				size: "sm",
				onClick: install
			}, t("pwa.install.button", "Install"))
		}, t("pwa.install.body", "Add it to your home screen for quicker access and a full-screen view."));
	}
	// core/lib/lists.ts
	function kanbanView(cols, d) {
		if (!d) return cols.map((c) => c.items);
		const item = cols[d.fromCol].items[d.fromIdx];
		return cols.map((c, ci) => {
			const a = c.items.filter((x) => x.id !== d.id);
			if (ci === d.col) a.splice(d.over, 0, item);
			return a;
		});
	}
	function pageList(page, count) {
		const out = [];
		let i;
		if (count <= 7) {
			for (i = 1; i <= count; i++) out.push(i);
			return out;
		}
		const s = page <= 3 ? 2 : page >= count - 2 ? count - 4 : page - 1;
		const e = page <= 3 ? 5 : page >= count - 2 ? count - 1 : page + 1;
		out.push(1);
		if (s > 2) out.push("gap-s");
		for (i = s; i <= e; i++) out.push(i);
		if (e < count - 1) out.push("gap-e");
		out.push(count);
		return out;
	}
	function moveItem(arr, from, to) {
		const a = arr.slice();
		a.splice(to, 0, a.splice(from, 1)[0]);
		return a;
	}
	function treeFlat(nodes, open, level, parentId, out) {
		nodes.forEach((n, i) => {
			const folder = Array.isArray(n.children), on = folder && open.indexOf(n.id) >= 0;
			out.push({
				node: n,
				level,
				parentId,
				pos: i + 1,
				size: nodes.length,
				folder,
				open: on
			});
			if (on && n.children) treeFlat(n.children, open, level + 1, n.id, out);
		});
		return out;
	}
	// react/components/Kanban/Kanban.ts
	const KANBAN_ZONE = 48;
	function kanbanRamp(depth) {
		return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE));
	}
	function Kanban(p) {
		const t = useT();
		const vs = useControlled(p.columns, p.defaultColumns || []), cols = vs[0], setCols = vs[1];
		const ds = useState(null), drag = ds[0], setDrag = ds[1];
		const ms = useState(""), msg = ms[0], setMsg = ms[1];
		const auto = useId();
		const boardRef = useRef(null), colEls = useRef([]), listEls = useRef([]);
		const els = useRef({}), prev = useRef({}), latest = useRef(null), focusId = useRef(null);
		useHoldGuard(boardRef);
		const name = p.cardLabel || function(it) {
			const o = it;
			return String(o.title || o.label || o.id);
		};
		const view = kanbanView(cols, drag);
		useIsoLayoutEffect(function() {
			const board = boardRef.current;
			if (!board) return;
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const next = {}, br = board.getBoundingClientRect(), sy = window.scrollY;
			Object.keys(els.current).forEach(function(id) {
				const el = els.current[id];
				const r = el.getBoundingClientRect();
				next[id] = {
					x: r.left - br.left + board.scrollLeft,
					y: r.top + sy
				};
				const o = prev.current[id];
				if (!o || reduce || drag && !drag.kb && String(drag.id) === id) return;
				const dx = o.x - next[id].x, dy = o.y - next[id].y;
				if (!dx && !dy) return;
				el.style.transition = "none";
				el.style.transform = "translate(" + dx + "px," + dy + "px)";
				el.getBoundingClientRect();
				el.style.transition = "transform 150ms cubic-bezier(.2,0,0,1)";
				el.style.transform = "";
			});
			prev.current = next;
			if (focusId.current != null) {
				const f = els.current[String(focusId.current)], t = f && (f.querySelector(".gds-sort-handle") || f);
				focusId.current = null;
				if (t && document.activeElement !== t) t.focus({ preventScroll: true });
			}
		});
		function locate(id, px, py) {
			let col = 0, bd = 1e400, over = 0;
			colEls.current.forEach(function(el, i) {
				const r = el.getBoundingClientRect();
				const d = px < r.left ? r.left - px : px > r.right ? px - r.right : 0;
				if (d < bd) {
					bd = d;
					col = i;
				}
			});
			const ul = listEls.current[col], y = py - ul.getBoundingClientRect().top;
			Array.from(ul.children).forEach(function(li) {
				if (!(li instanceof HTMLElement)) return;
				if (li.getAttribute("data-id") === String(id)) return;
				if (li.offsetTop + li.offsetHeight / 2 < y) over++;
			});
			return {
				col,
				over
			};
		}
		function commit(d, item) {
			const from = {
				column: cols[d.fromCol].id,
				index: d.fromIdx
			}, to = {
				column: cols[d.col].id,
				index: d.over
			};
			if (d.fromCol === d.col && d.fromIdx === d.over) {
				setMsg(t("sortable.dropped", { name: name(item) }));
				return;
			}
			const items = kanbanView(cols, d);
			const next = cols.map(function(c, ci) {
				return {
					...c,
					items: items[ci]
				};
			});
			setCols(next);
			if (p.onChange) p.onChange(next, {
				itemId: item.id,
				from,
				to
			});
			setMsg(t("kanban.moved", {
				name: name(item),
				column: cols[d.col].title,
				pos: d.over + 1,
				n: items[d.col].length
			}));
		}
		function onPointerDown(e, item, ci, idx) {
			if (e.button !== 0 || p.disabled) return;
			if (!p.handle && e.target instanceof Element && e.target.closest("button, a, input, select, textarea, [data-no-drag]")) return;
			const startX = e.clientX, startY = e.clientY, pid = e.pointerId;
			let started = false, raf = 0, last = null;
			const r = els.current[String(item.id)].getBoundingClientRect();
			const hold = dragHold(e, els.current[String(item.id)], !!p.handle);
			function update(x, y) {
				const loc = locate(item.id, x, y);
				const d = {
					id: item.id,
					fromCol: ci,
					fromIdx: idx,
					col: loc.col,
					over: loc.over,
					x,
					y,
					offX: startX - r.left,
					offY: startY - r.top,
					w: r.width,
					h: r.height
				};
				latest.current = d;
				setDrag(d);
			}
			function tick() {
				raf = 0;
				const board = boardRef.current;
				if (!started || !last || !board) return;
				const br = board.getBoundingClientRect();
				let moved = false;
				if (last.y < KANBAN_ZONE) {
					window.scrollBy(0, -kanbanRamp(KANBAN_ZONE - last.y));
					moved = true;
				} else if (last.y > window.innerHeight - KANBAN_ZONE) {
					window.scrollBy(0, kanbanRamp(last.y - window.innerHeight + KANBAN_ZONE));
					moved = true;
				}
				const sl = board.scrollLeft;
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
					const board = boardRef.current;
					if (board && board.setPointerCapture) board.setPointerCapture(pid);
					document.body.classList.add("gds-dragging");
					setMsg(t("sortable.picked", { name: name(item) }));
				}
				ev.preventDefault();
				last = {
					x: ev.clientX,
					y: ev.clientY
				};
				update(last.x, last.y);
				if (!raf) raf = requestAnimationFrame(tick);
			}
			function stop() {
				window.removeEventListener("pointermove", move);
				window.removeEventListener("pointerup", up);
				window.removeEventListener("pointercancel", up);
				hold.end();
				if (raf) cancelAnimationFrame(raf);
			}
			function up(ev) {
				if (ev.pointerId !== pid) return;
				stop();
				document.body.classList.remove("gds-dragging");
				if (!started) return;
				const d = latest.current;
				if (d) commit(ev.type === "pointercancel" ? {
					...d,
					col: d.fromCol,
					over: d.fromIdx
				} : d, item);
				setDrag(null);
			}
			window.addEventListener("pointermove", move, { passive: false });
			window.addEventListener("pointerup", up);
			window.addEventListener("pointercancel", up);
		}
		function onKey(e, item, ci, idx) {
			const d = drag;
			if (e.key === " " || e.key === "Enter") {
				if (e.target !== e.currentTarget) return;
				e.preventDefault();
				focusId.current = item.id;
				if (d && d.kb) {
					commit(d, item);
					setDrag(null);
				} else {
					setDrag({
						id: item.id,
						fromCol: ci,
						fromIdx: idx,
						col: ci,
						over: idx,
						kb: true
					});
					setMsg(t("kanban.pickedKeyboard", {
						name: name(item),
						column: cols[ci].title,
						pos: idx + 1,
						n: cols[ci].items.length
					}));
				}
				return;
			}
			if (!d || !d.kb) return;
			if (e.key === "Escape" || e.key === "Tab") {
				if (e.key === "Escape") {
					e.preventDefault();
					focusId.current = item.id;
				}
				setDrag(null);
				setMsg(t("sortable.cancelled"));
				return;
			}
			const dc = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
			const dr = e.key === "ArrowUp" ? -1 : e.key === "ArrowDown" ? 1 : 0;
			if (!dc && !dr) return;
			e.preventDefault();
			const col = Math.max(0, Math.min(cols.length - 1, d.col + dc));
			const size = view[col].length - (col === d.col ? 1 : 0);
			let over = col === d.col ? d.over + dr : Math.min(d.over, size);
			over = Math.max(0, Math.min(size, over));
			if (col === d.col && over === d.over) return;
			focusId.current = item.id;
			setDrag({
				...d,
				col,
				over
			});
			setMsg(t("kanban.position", {
				name: name(item),
				column: cols[col].title,
				pos: over + 1,
				n: size + 1
			}));
		}
		function content(it) {
			return h("div", { className: "gds-kanban-content" }, p.renderCard ? p.renderCard(it) : name(it));
		}
		const ptr = drag && !drag.kb ? drag : null;
		const ghostItem = ptr ? cols[ptr.fromCol].items[ptr.fromIdx] : null;
		return h("div", { className: cx("gds-kanban", p.className) }, h("p", {
			id: auto + "help",
			className: "gds-sr"
		}, t("kanban.help")), h("div", {
			className: "gds-kanban-board",
			ref: boardRef
		}, cols.map(function(col, ci) {
			const items = view[ci], n = items.length, over = col.limit != null && n > col.limit;
			return h("section", {
				key: col.id,
				className: "gds-kanban-col",
				"aria-label": col.title,
				ref: function(el) {
					if (el) colEls.current[ci] = el;
				}
			}, h("header", { className: "gds-kanban-head" }, h("h3", { className: "gds-kanban-title" }, col.title), over ? h(Badge, {
				tone: "warning",
				dot: true
			}, n + " / " + col.limit, h("span", { className: "gds-sr" }, t("kanban.overLimit"))) : h("span", { className: "gds-kanban-count" }, n, col.limit != null && " / " + col.limit)), h("ul", {
				className: "gds-kanban-list",
				"aria-label": t("kanban.cards", { title: col.title }),
				ref: function(el) {
					if (el) listEls.current[ci] = el;
				}
			}, items.map(function(it) {
				const id = String(it.id);
				const idx = col.items.findIndex(function(x) {
					return x.id === it.id;
				});
				const isDrag = drag && drag.id === it.id;
				const fromIdx = isDrag ? drag.fromIdx : idx, fromCol = isDrag ? drag.fromCol : ci;
				const handlers = {
					tabIndex: p.disabled ? -1 : 0,
					"aria-roledescription": t("kanban.card"),
					"aria-describedby": auto + "help",
					"aria-pressed": isDrag && drag.kb ? true : void 0,
					onPointerDown: function(e) {
						onPointerDown(e, it, fromCol, fromIdx);
					},
					onKeyDown: function(e) {
						onKey(e, it, fromCol, fromIdx);
					}
				};
				return h("li", {
					key: id,
					"data-id": id,
					ref: function(el) {
						if (el) els.current[id] = el;
						else delete els.current[id];
					},
					className: cx("gds-kanban-card", isDrag && (drag.kb ? "is-lifted" : "is-placeholder"), !p.handle && !p.disabled && "gds-kanban-grab"),
					...p.handle ? {} : handlers
				}, p.handle && h("button", {
					type: "button",
					className: "gds-sort-handle",
					"aria-label": t("kanban.move", { name: name(it) }),
					...handlers
				}, h(Icon, { name: "grip" })), content(it));
			})), n === 0 && h("div", { className: "gds-kanban-empty" }, t("kanban.empty")), p.footer && h("div", { className: "gds-kanban-foot" }, p.footer(col)));
		})), ghostItem && ptr && h("div", {
			className: "gds-sort-ghost",
			"aria-hidden": true,
			style: {
				left: ptr.x - ptr.offX,
				top: ptr.y - ptr.offY,
				width: ptr.w,
				height: ptr.h
			}
		}, h("div", { className: "gds-kanban-card" }, p.handle && h("span", { className: "gds-sort-handle" }, h(Icon, { name: "grip" })), content(ghostItem))), h("div", {
			className: "gds-sr",
			"aria-live": "assertive"
		}, msg));
	}
	// react/components/LineChart/LineChart.ts
	function LineChart(p) {
		const t = useT();
		const ref = useRef(null), w = chartsWidth(ref), refs = useRef([]);
		const hs = useState(null), hov = hs[0], setHov = hs[1];
		const fs = useState(null), foc = fs[0], setFoc = fs[1];
		const cs = useState(false), closed = cs[0], setClosed = cs[1];
		const height = p.height || 240, locale = useLocale(p.locale);
		const series = (p.series || []).map(function(s) {
			return {
				name: s.name,
				data: s.data.filter(function(d) {
					return isFinite(chartsPoint(d.x)) && isFinite(d.y);
				})
			};
		});
		const fmt = p.format || chartsFormat(locale), afmt = p.axisFormat || fmt;
		const isDate = series.length > 0 && series[0].data.length > 0 && typeof series[0].data[0].x === "string";
		const xs = [], seen = {};
		series.forEach(function(s) {
			s.data.forEach(function(d) {
				const t = chartsPoint(d.x);
				if (!seen[t]) {
					seen[t] = true;
					xs.push(t);
				}
			});
		});
		xs.sort(function(a, b) {
			return a - b;
		});
		const n = xs.length;
		const lookup = series.map(function(s) {
			const m = {};
			s.data.forEach(function(d) {
				m[chartsPoint(d.x)] = d.y;
			});
			return m;
		});
		const ys = [];
		series.forEach(function(s) {
			s.data.forEach(function(d) {
				ys.push(d.y);
			});
		});
		(p.thresholds || []).forEach(function(t) {
			ys.push(t.value);
		});
		if (p.yMin != null) ys.push(p.yMin);
		if (p.yMax != null) ys.push(p.yMax);
		const mt = 10, mr = 16, mb = 26;
		const tk = chartsTicks(Math.min(...ys), Math.max(...ys), Math.max(3, Math.min(6, Math.floor((height - mt - mb) / 44) + 1)));
		let tickW = 0;
		tk.ticks.forEach(function(t) {
			tickW = Math.max(tickW, afmt(t).length);
		});
		const x0 = tickW * 7.2 + 14, x1 = w - mr, y0 = mt, y1 = height - mb;
		const xlo = xs[0], xhi = xs[n - 1], xspan = xhi - xlo || 1;
		const px = function(t) {
			return n < 2 ? (x0 + x1) / 2 : x0 + (t - xlo) / xspan * (x1 - x0);
		};
		const py = function(v) {
			return y1 - (v - tk.lo) / (tk.hi - tk.lo) * (y1 - y0);
		};
		const xfmt = p.xFormat || function(t, full) {
			if (isDate) return new Date(t).toLocaleDateString(locale, full ? {
				day: "numeric",
				month: "short",
				year: "numeric"
			} : {
				day: "numeric",
				month: "short"
			});
			return Number(t).toLocaleString(locale);
		};
		const act = closed ? null : hov !== null ? hov : foc;
		const title = p.label || t("charts.line");
		const summary = t(series.length === 1 ? "charts.lineSummary" : "charts.lineSummaryMulti", {
			label: title,
			count: series.length,
			names: series.map(function(s) {
				return s.name;
			}).join(", "),
			n,
			from: n ? xfmt(xlo, true) : "",
			to: n ? xfmt(xhi, true) : ""
		});
		const tabI = foc !== null ? foc : 0;
		function onKey(e, i) {
			if (e.key === "Escape") {
				setClosed(true);
				setHov(null);
				return;
			}
			const j = chartsKey(e, i, n);
			if (j !== null && j !== i) {
				setClosed(false);
				if (refs.current[j]) refs.current[j].focus();
			}
		}
		let body = null;
		if (w > 0 && n > 0) {
			let xt;
			if (isDate) xt = chartsDateTicks(xlo, xhi, Math.max(2, Math.floor((x1 - x0) / 88)), locale);
			else xt = chartsTicks(xlo, xhi, Math.max(2, Math.min(8, Math.floor((x1 - x0) / 72)))).ticks.filter(function(t) {
				return t >= xlo && t <= xhi;
			}).map(function(t) {
				return {
					t,
					label: xfmt(t)
				};
			});
			const grid = tk.ticks.map(function(t) {
				const q = py(t);
				return h("g", { key: "g" + t }, h("line", {
					x1: x0,
					x2: x1,
					y1: q,
					y2: q,
					className: "gds-chart-grid"
				}), h("text", {
					x: x0 - 8,
					y: q + 4,
					textAnchor: "end",
					className: "gds-chart-tick"
				}, afmt(t)));
			});
			const xl = xt.map(function(t, i) {
				const q = px(t.t), anchor = i === 0 && q - t.label.length * 3.6 < x0 - 8 ? "start" : q + t.label.length * 3.6 > w + 8 ? "end" : "middle";
				return h("text", {
					key: "x" + i,
					x: q,
					y: y1 + 16,
					textAnchor: anchor,
					className: "gds-chart-tick"
				}, t.label);
			});
			const many = n > 16;
			const lines = series.map(function(s, si) {
				const st = chartsStyle(si);
				const pts = s.data.slice().sort(function(a, b) {
					return chartsPoint(a.x) - chartsPoint(b.x);
				});
				const d = pts.map(function(q, i) {
					return (i ? "L" : "M") + px(chartsPoint(q.x)).toFixed(1) + " " + py(q.y).toFixed(1);
				}).join("");
				return h("g", { key: "s" + si }, h("path", {
					d,
					className: "gds-chart-line",
					stroke: st.c,
					strokeDasharray: st.d || void 0
				}), !many && pts.map(function(q, i) {
					return h("rect", {
						key: i,
						x: px(chartsPoint(q.x)) - 2,
						y: py(q.y) - 2,
						width: 4,
						height: 4,
						fill: st.c
					});
				}));
			});
			const cross = act !== null && h("g", { key: "cross" }, h("line", {
				x1: px(xs[act]),
				x2: px(xs[act]),
				y1: y0,
				y2: y1,
				className: "gds-chart-cross"
			}), series.map(function(s, si) {
				const v = lookup[si][xs[act]];
				return v == null ? null : h("rect", {
					key: si,
					x: px(xs[act]) - 4,
					y: py(v) - 4,
					width: 8,
					height: 8,
					fill: "var(--gds-bg)",
					stroke: chartsStyle(si).c,
					strokeWidth: 2
				});
			}));
			const svg = h("svg", {
				className: "gds-chart-svg",
				width: w,
				height,
				role: "img",
				"aria-label": summary
			}, grid, xl, h("line", {
				x1: x0,
				x2: x1,
				y1,
				y2: y1,
				className: "gds-chart-axis"
			}), chartsThresholds(p.thresholds, py, false, x0, x1, y0, y1, fmt), lines, cross);
			let tip = null;
			if (act !== null) {
				const rows = series.map(function(s, si) {
					const v = lookup[si][xs[act]];
					return {
						i: si,
						name: s.name,
						value: v == null ? "-" : fmt(v)
					};
				});
				tip = chartsTip(xfmt(xs[act], true), rows, px(xs[act]), y0, w, "line");
			}
			const bw = n < 2 ? x1 - x0 : (x1 - x0) / (n - 1);
			body = h(react.Fragment, null, svg, h("div", {
				className: "gds-chart-hit",
				role: "group",
				"aria-label": t("charts.linePoints", { label: title }),
				onPointerLeave: function(e) {
					if (e.pointerType === "mouse") setHov(null);
				}
			}, xs.map(function(t, i) {
				const left = Math.max(x0 - 4, px(t) - bw / 2), right = Math.min(x1 + 4, px(t) + bw / 2);
				return h("div", {
					key: i,
					ref: function(el) {
						refs.current[i] = el;
					},
					className: "gds-chart-focus gds-chart-focus--col",
					role: "img",
					tabIndex: i === tabI ? 0 : -1,
					"aria-label": xfmt(t, true) + ": " + series.map(function(s, si) {
						const v = lookup[si][t];
						return s.name + " " + (v == null ? "-" : fmt(v));
					}).join(", "),
					style: {
						left,
						top: y0,
						width: right - left,
						height: y1 - y0
					},
					onPointerMove: function() {
						setClosed(false);
						setHov(i);
					},
					onPointerDown: function() {
						setClosed(false);
						setHov(i);
					},
					onFocus: function() {
						setClosed(false);
						setFoc(i);
					},
					onBlur: function() {
						setFoc(null);
					},
					onKeyDown: function(e) {
						onKey(e, i);
					}
				});
			})), tip);
		}
		const head = [t("charts.point")].concat(series.map(function(s) {
			return s.name;
		}));
		return h("div", { className: cx("gds-chart", p.className) }, series.length > 1 && chartsLegend(series, "line"), h("div", {
			ref,
			className: "gds-chart-plot",
			style: { height }
		}, body), chartsTable(title, head, xs.map(function(t, i) {
			return [xfmt(t, true)].concat(series.map(function(s, si) {
				const v = lookup[si][t];
				return v == null ? "-" : fmt(v);
			}));
		})));
	}
	// react/components/List/List.ts
	function List(p) {
		return h("ul", {
			className: cx("gds-listview", p.className),
			"aria-label": p.label
		}, (p.items || []).map(function(it, i) {
			const inner = [
				it.leading && h("span", {
					key: "l",
					className: "gds-li-lead"
				}, it.leading),
				h("span", {
					key: "t",
					className: "gds-li-text"
				}, h("span", { className: "gds-li-title" }, it.title), it.description && h("span", { className: "gds-li-desc" }, it.description)),
				it.trailing && h("span", {
					key: "r",
					className: "gds-li-trail"
				}, it.trailing)
			];
			return h("li", { key: it.id != null ? it.id : i }, it.onClick || it.href ? h(it.href ? "a" : "button", {
				type: it.href ? void 0 : "button",
				href: it.href,
				onClick: it.onClick,
				className: "gds-li gds-li--action"
			}, inner) : h("div", { className: "gds-li" }, inner));
		}));
	}
	// react/components/Menubar/Menubar.ts
	function Menubar(p) {
		const menus = p.menus || [];
		const [open, setOpen] = useState(p.defaultOpen != null ? p.defaultOpen : -1);
		const [cur, setCur] = useState(0);
		const root = useRef(null), btns = useRef([]), viaKey = useRef(false);
		useDismiss(root, open >= 0, function() {
			setOpen(-1);
		});
		function show(i, kb) {
			viaKey.current = !!kb;
			setCur(i);
			setOpen(i);
		}
		function onBlur(e) {
			if (open >= 0 && e.relatedTarget instanceof Node && root.current && !root.current.contains(e.relatedTarget)) setOpen(-1);
		}
		function onKeyDown(e) {
			const k = e.key;
			if ([
				"ArrowLeft",
				"ArrowRight",
				"Home",
				"End"
			].indexOf(k) < 0) return;
			const inMenu = e.target instanceof Element && !!e.target.closest("[role=\"menu\"]");
			if (inMenu && (k === "Home" || k === "End")) return;
			const i = inMenu ? open : btns.current.indexOf(e.target), n = menus.length;
			if (i < 0) return;
			const to = k === "ArrowRight" ? (i + 1) % n : k === "ArrowLeft" ? (i - 1 + n) % n : k === "Home" ? 0 : n - 1;
			e.preventDefault();
			if (open >= 0) show(to, true);
			else {
				setCur(to);
				const b = btns.current[to];
				if (b) b.focus();
			}
		}
		return h("div", {
			role: "menubar",
			"aria-label": p.label,
			className: cx("gds-menubar", p.className),
			ref: root,
			onKeyDown,
			onBlur
		}, menus.map(function(m, i) {
			return h("div", {
				key: i,
				className: "gds-pop-wrap gds-menubar-menu"
			}, h("button", {
				type: "button",
				role: "menuitem",
				"aria-haspopup": "menu",
				"aria-expanded": open === i,
				tabIndex: cur === i ? 0 : -1,
				className: "gds-menubar-trigger",
				ref: function(el) {
					btns.current[i] = el;
				},
				onFocus: function() {
					setCur(i);
				},
				onClick: function() {
					if (open === i) setOpen(-1);
					else show(i, false);
				},
				onPointerEnter: function(e) {
					if (open >= 0 && open !== i && e.pointerType === "mouse") show(i, false);
				},
				onKeyDown: function(e) {
					if ([
						"ArrowDown",
						"ArrowUp",
						"Enter",
						" "
					].indexOf(e.key) < 0) return;
					e.preventDefault();
					if (open !== i) {
						show(i, true);
						return;
					}
					const parent = e.currentTarget.parentElement;
					const list = parent ? parent.querySelectorAll("[role=\"menu\"] [role=\"menuitem\"]:not([aria-disabled=\"true\"])") : [];
					const t = list[e.key === "ArrowUp" ? list.length - 1 : 0];
					if (t) t.focus();
				}
			}, m.label), open === i && h(Menu, {
				items: m.items,
				label: m.label,
				autoFocus: viaKey.current,
				className: "gds-menubar-pop",
				onClose: function(refocus) {
					setOpen(-1);
					const b = btns.current[i];
					if (refocus && b) b.focus();
				}
			}));
		}));
	}
	// react/components/Popover/Popover.ts
	function Popover(p) {
		const [open, setOpen] = useState(!!p.defaultOpen);
		const wrap = useRef(null), panel = useRef(null), timer = useRef(0), fresh = useRef(!!p.defaultOpen), entered = useRef(false), auto = useId();
		const hover = p.openOn === "hover";
		useDismiss(wrap, open, function() {
			setOpen(false);
		});
		useEffect(function() {
			return function() {
				clearTimeout(timer.current);
			};
		}, []);
		useEffect(function() {
			if (!open) fresh.current = false;
			if (!open || hover || !wrap.current || !panel.current) return;
			const first = wrap.current.firstElementChild;
			const trig = first instanceof HTMLElement || first instanceof SVGElement ? first : null;
			const pn = panel.current;
			if (!fresh.current) (pn.querySelector("a[href], button:not(:disabled), input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), summary, iframe, [contenteditable]:not([contenteditable=\"false\"]), [tabindex]:not([tabindex^=\"-\"])") || pn).focus({ preventScroll: true });
			return function() {
				const a = document.activeElement;
				if (entered.current && trig && trig.isConnected && (!a || a === document.body || wrap.current && wrap.current.contains(a))) trig.focus({ preventScroll: true });
				entered.current = false;
			};
		}, [open]);
		function later(v, ms) {
			clearTimeout(timer.current);
			timer.current = setTimeout(function() {
				setOpen(v);
			}, ms);
		}
		const source = p.trigger;
		const trigger = react.cloneElement(source, hover ? { "aria-describedby": open ? auto : void 0 } : {
			onClick: overlayChain(source, function() {
				setOpen(!open);
			}),
			"aria-expanded": open,
			"aria-controls": auto,
			"aria-haspopup": "dialog"
		});
		return h("div", {
			className: "gds-pop-wrap gds-inline",
			ref: wrap,
			onMouseEnter: hover ? function() {
				later(true, 300);
			} : void 0,
			onMouseLeave: hover ? function() {
				later(false, 150);
			} : void 0,
			onFocus: hover ? function() {
				later(true, 0);
			} : void 0,
			onBlur: hover ? function() {
				later(false, 0);
			} : function(e) {
				if (open && e.relatedTarget instanceof Node && wrap.current && !wrap.current.contains(e.relatedTarget)) setOpen(false);
			},
			onKeyDown: function(e) {
				if (e.key === "Escape" && open) {
					e.stopPropagation();
					setOpen(false);
				}
			}
		}, trigger, open && h("div", {
			id: auto,
			ref: panel,
			role: hover ? void 0 : "dialog",
			"aria-label": hover ? void 0 : p.label,
			tabIndex: hover ? void 0 : -1,
			onFocus: function() {
				entered.current = true;
			},
			className: cx("gds-pop gds-popover", p.align === "end" && "is-end"),
			style: p.width ? { width: p.width } : void 0
		}, p.children));
	}
	// react/components/MonthView/MonthView.ts
	function MonthView(p) {
		const t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now), max = p.maxEvents || 3;
		const base = schedDay(schedDate(p.date) || /* @__PURE__ */ new Date()), y = base.getFullYear(), m = base.getMonth();
		const first = new Date(y, m, 1), last = new Date(y, m + 1, 0);
		const start = addDays(first, -((first.getDay() - ws + 7) % 7)), end = addDays(last, 6 - (last.getDay() - ws + 7) % 7);
		const count = Math.round((end.getTime() - start.getTime()) / 864e5) + 1, weeks = [];
		for (let i = 0; i < count; i += 7) weeks.push(Array.from({ length: 7 }, function(_, j) {
			return addDays(start, i + j);
		}));
		const wdf = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const full = new Intl.DateTimeFormat(locale, {
			weekday: "long",
			day: "numeric",
			month: "long"
		});
		const tf = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const items = schedNorm(p.events).sort(schedCmp);
		const fs = useState(null), focusIso = fs[0], setFocus = fs[1];
		const rootRef = useRef(null);
		const roving = focusIso && focusIso >= toISO(start) && focusIso <= toISO(end) ? focusIso : toISO(base);
		function onDayKey(e, d) {
			const step = {
				ArrowLeft: -1,
				ArrowRight: 1,
				ArrowUp: -7,
				ArrowDown: 7
			}[e.key];
			if (!step) return;
			const n = addDays(d, step);
			if (n < start || n > end) return;
			e.preventDefault();
			const b = rootRef.current && rootRef.current.querySelector("[data-iso=\"" + toISO(n) + "\"]");
			if (b) b.focus();
		}
		function chip(it, tab, wide) {
			const ev = it.ev, tone = ev.tone || "neutral", status = schedStatus(t, ev);
			const icon = SCHED_ICON[tone];
			return h("button", {
				key: it.id,
				type: "button",
				tabIndex: tab ? 0 : -1,
				className: cx("gds-sched-chip", "gds-sched-chip--" + tone, wide && "is-wide"),
				"aria-label": [
					ev.title,
					it.allDay ? t("schedule.allDay", "All day") : schedRange(tf, it),
					status
				].filter(Boolean).join(", "),
				onClick: function() {
					if (p.onOpen) p.onOpen(ev);
				}
			}, icon && h(Icon, {
				name: icon,
				size: 12
			}), !it.allDay && h("span", { className: "gds-sched-chip-time" }, wide ? schedRange(tf, it) : tf.format(it.s)), h("span", { className: "gds-sched-chip-title" }, ev.title));
		}
		return h("div", {
			ref: rootRef,
			role: "grid",
			"aria-label": p.label || t("schedule.monthLabel", "Month calendar"),
			className: cx("gds-month", p.className)
		}, h("div", {
			role: "row",
			className: "gds-month-row gds-month-head"
		}, weeks[0].map(function(d) {
			return h("div", {
				key: d.getDay(),
				role: "columnheader",
				className: "gds-month-wd"
			}, wdf.format(d));
		})), weeks.map(function(week) {
			return h("div", {
				key: toISO(week[0]),
				role: "row",
				className: "gds-month-row"
			}, week.map(function(d, col) {
				const iso = toISO(d), evs = items.filter(function(it) {
					return schedOn(it, d);
				}), tab = iso === roving, today = sameDay(d, now);
				return h("div", {
					key: iso,
					role: "gridcell",
					className: cx("gds-month-cell", d.getMonth() !== m && "is-out")
				}, h("button", {
					type: "button",
					"data-iso": iso,
					tabIndex: tab ? 0 : -1,
					"aria-current": today ? "date" : void 0,
					className: cx("gds-month-day gds-tnum", today && "is-today"),
					"aria-label": full.format(d) + (evs.length ? ", " + schedCount(t, evs.length) : ""),
					onFocus: function() {
						setFocus(iso);
					},
					onClick: function() {
						if (p.onDayClick) p.onDayClick(iso);
					},
					onKeyDown: function(e) {
						onDayKey(e, d);
					}
				}, d.getDate()), evs.slice(0, max).map(function(it) {
					return chip(it, tab);
				}), evs.length > max && h(Popover, {
					label: full.format(d),
					align: col > 3 ? "end" : void 0,
					width: 280,
					trigger: h("button", {
						type: "button",
						tabIndex: tab ? 0 : -1,
						className: "gds-sched-more"
					}, gridFmt(t("schedule.more", "+{n} more"), { n: evs.length - max }))
				}, h("div", { className: "gds-month-pop" }, h("strong", { className: "gds-month-pop-title" }, full.format(d)), h("ul", { className: "gds-month-pop-list" }, evs.map(function(it) {
					return h("li", { key: it.id }, chip(it, true, true));
				})))));
			}));
		}));
	}
	// react/components/NavigationMenu/NavigationMenu.ts
	function NavigationMenu(p) {
		const t = useT();
		const items = p.items || [];
		const auto = useId();
		const [open, setOpen] = useState(p.defaultOpen != null ? p.defaultOpen : -1);
		const root = useRef(null), timer = useRef(0), pinned = useRef(false), wantFocus = useRef(false);
		function stop() {
			clearTimeout(timer.current);
		}
		function close() {
			stop();
			pinned.current = false;
			setOpen(-1);
		}
		function later(v, ms) {
			stop();
			timer.current = setTimeout(function() {
				if (v < 0) pinned.current = false;
				wantFocus.current = false;
				setOpen(v);
			}, ms);
		}
		useDismiss(root, open >= 0, close);
		useEffect(function() {
			return stop;
		}, []);
		function focusPanel() {
			const a = root.current && root.current.querySelector(".gds-navmenu-panel a");
			if (a) a.focus();
		}
		useEffect(function() {
			if (!wantFocus.current) return;
			wantFocus.current = false;
			focusPanel();
		}, [open]);
		function tops() {
			return root.current ? Array.from(root.current.querySelectorAll("[data-top]")) : [];
		}
		function onKeyDown(e) {
			const k = e.key, t = e.target;
			if (k === "Escape" && open >= 0) {
				e.preventDefault();
				const back = root.current && root.current.querySelector("[data-top=\"" + open + "\"]");
				close();
				if (back) back.focus();
				return;
			}
			const panel = t.closest(".gds-navmenu-panel");
			if (panel) {
				const links = Array.from(panel.querySelectorAll("a")), i = links.indexOf(t);
				let to = null;
				if (k === "ArrowDown" || k === "ArrowRight") to = links[(i + 1) % links.length];
				else if (k === "ArrowUp" || k === "ArrowLeft") to = links[(i - 1 + links.length) % links.length];
				else if (k === "Home") to = links[0];
				else if (k === "End") to = links[links.length - 1];
				if (to) {
					e.preventDefault();
					to.focus();
				}
				return;
			}
			const all = tops(), at = all.indexOf(t), n = all.length;
			if (at < 0) return;
			const next = k === "ArrowRight" ? (at + 1) % n : k === "ArrowLeft" ? (at - 1 + n) % n : k === "Home" ? 0 : k === "End" ? n - 1 : -1;
			if (next >= 0) {
				e.preventDefault();
				all[next].focus();
				if (open >= 0) {
					const ni = Number(all[next].getAttribute("data-top"));
					if (items[ni].links) setOpen(ni);
					else close();
				}
			} else if (k === "ArrowDown" && items[Number(t.getAttribute("data-top"))].links) {
				e.preventDefault();
				pinned.current = true;
				const ti = Number(t.getAttribute("data-top"));
				if (open === ti) focusPanel();
				else {
					wantFocus.current = true;
					setOpen(ti);
				}
			}
		}
		function onBlur(e) {
			if (open >= 0 && e.relatedTarget instanceof Node && root.current && !root.current.contains(e.relatedTarget)) close();
		}
		return h("nav", {
			"aria-label": p.label || t("navigationMenu.label"),
			className: cx("gds-navmenu", p.className),
			ref: root,
			onKeyDown,
			onBlur
		}, h("ul", { className: "gds-navmenu-list" }, items.map(function(it, i) {
			const links = it.links, on = open === i, pid = auto + "p" + i;
			const cols = links && (it.columns || (links.length > 3 ? 2 : 1));
			const panelStyle = { "--cols": cols };
			return h("li", {
				key: i,
				className: "gds-navmenu-item",
				onPointerEnter: function(e) {
					if (e.pointerType !== "mouse") return;
					if (links) {
						if (open >= 0 && !on) {
							stop();
							wantFocus.current = false;
							setOpen(i);
						} else if (!on) later(i, 100);
						else stop();
					} else if (open >= 0 && !pinned.current) later(-1, 150);
				},
				onPointerLeave: function(e) {
					if (e.pointerType === "mouse" && links && !pinned.current) later(-1, 150);
				}
			}, links ? h("button", {
				type: "button",
				"data-top": i,
				className: "gds-navmenu-top",
				"aria-expanded": on,
				"aria-controls": on ? pid : void 0,
				onClick: function(e) {
					stop();
					if (on && pinned.current) {
						close();
						return;
					}
					pinned.current = true;
					if (e.detail === 0 && on) {
						focusPanel();
						return;
					}
					wantFocus.current = e.detail === 0;
					setOpen(i);
				}
			}, it.label, h(Icon, { name: "caret" })) : h("a", {
				href: it.href,
				"data-top": i,
				className: "gds-navmenu-top",
				"aria-current": it.active ? "page" : void 0,
				onClick: it.onClick
			}, it.label), on && links && h("div", {
				id: pid,
				className: cx("gds-pop gds-navmenu-panel", it.align === "end" && "is-end"),
				"data-cols": cols,
				style: panelStyle
			}, h("ul", { className: "gds-navmenu-links" }, links.map(function(l, j) {
				return h("li", { key: j }, h("a", {
					href: l.href,
					className: "gds-navmenu-link",
					"aria-current": l.active ? "page" : void 0,
					onClick: l.onClick
				}, l.icon && h(Icon, { name: l.icon }), h("span", { className: "gds-navmenu-link-text" }, h("span", { className: "gds-navmenu-link-title" }, l.label), l.description && h("span", { className: "gds-navmenu-link-desc" }, l.description))));
			}))));
		})));
	}
	// react/components/NotificationBell/NotificationBell.ts
	function notifyCount(n) {
		return n > 99 ? "99+" : String(n);
	}
	function NotificationBell(p) {
		const t = useT();
		const n = p.count || 0;
		const label = p.label || (n > 0 ? notifyPlural(t, "notify.bell.unread", n, "Notifications, {n} unread", "Notifications, {n} unread") : t("notify.title", "Notifications"));
		const rest = omit(p, [
			"count",
			"label",
			"className"
		]);
		return h(Button, {
			variant: "ghost",
			...rest,
			className: cx("gds-btn--icon gds-nc-bell", p.className),
			"aria-label": label
		}, h(Icon, { name: "notifications" }), n > 0 && h("span", {
			className: "gds-nc-badge",
			"aria-hidden": true
		}, notifyCount(n)));
	}
	// react/components/SegmentedControl/SegmentedControl.ts
	function SegmentedControl(p) {
		const items = p.items || [];
		const [value, setValue] = useControlled(p.value, p.defaultValue || items[0] && items[0].value);
		function pick(v) {
			setValue(v);
			if (p.onChange) p.onChange(v);
		}
		return h("div", {
			role: "radiogroup",
			"aria-label": p.label,
			className: cx("gds-seg", p.className),
			onKeyDown: useRoving(items, value, pick)
		}, items.map((t) => {
			const on = t.value === value;
			return h("button", {
				key: t.value,
				type: "button",
				role: "radio",
				"aria-checked": on,
				tabIndex: on ? 0 : -1,
				"data-v": t.value,
				disabled: t.disabled,
				className: "gds-seg-item",
				onClick: () => {
					pick(t.value);
				}
			}, t.label);
		}));
	}
	// react/components/NotificationCenter/NotificationCenter.ts
	function notifyNarrow() {
		const mq = useRef(null);
		if (!mq.current && typeof window !== "undefined" && window.matchMedia) mq.current = window.matchMedia("(max-width: 639px)");
		const rerender = useState(0)[1];
		useEffect(function() {
			const q = mq.current;
			if (!q) return;
			function on() {
				rerender(function(n) {
					return n + 1;
				});
			}
			q.addEventListener("change", on);
			return function() {
				q.removeEventListener("change", on);
			};
		}, []);
		return !!mq.current && mq.current.matches;
	}
	function NotificationCenter(p) {
		const t = useT(), locale = useLocale(p.locale);
		const items = p.items || [];
		const [open, setOpenRaw] = useControlled(p.open, !!p.defaultOpen);
		const [filter, setFilterRaw] = useControlled(p.filter, p.defaultFilter || "all");
		const [activeId, setActiveId] = useState(null);
		const [live, setLive] = useState("");
		const narrow = notifyNarrow();
		const wrap = useRef(null), box = useRef(null), sentinel = useRef(null);
		const known = useRef(null), refocus = useRef(null), keepTimer = useRef(0), backToBell = useRef(false), auto = useId();
		const now = p.now != null ? new Date(p.now) : /* @__PURE__ */ new Date();
		const unread = p.unreadCount != null ? p.unreadCount : items.filter(function(it) {
			return !it.read;
		}).length;
		const shown = filter === "unread" ? items.filter(function(it) {
			return !it.read;
		}) : items;
		const tabId = shown.some(function(it) {
			return it.id === activeId;
		}) ? activeId : shown[0] && shown[0].id;
		const title = p.label || t("notify.title", "Notifications");
		const grid = typeof window !== "undefined" ? window : null;
		const Mobile = narrow && grid && grid.Grid && grid.Grid.BottomSheet;
		function setOpen(v, returnFocus) {
			setOpenRaw(v);
			if (!v && returnFocus) backToBell.current = true;
			if (!v) setLive("");
			if (p.onOpenChange) p.onOpenChange(v);
		}
		function setFilter(v) {
			if (v !== "all" && v !== "unread") return;
			setFilterRaw(v);
			if (p.onFilterChange) p.onFilterChange(v);
		}
		function keep(id, i) {
			refocus.current = {
				id,
				i
			};
			clearTimeout(keepTimer.current);
			keepTimer.current = setTimeout(function() {
				refocus.current = null;
			}, 300);
		}
		useEffect(function() {
			return function() {
				clearTimeout(keepTimer.current);
			};
		}, []);
		useDismiss(wrap, open && !narrow, function() {
			setOpen(false, false);
		});
		useEffect(function() {
			if (!open && backToBell.current) {
				backToBell.current = false;
				const b = wrap.current && wrap.current.querySelector(".gds-nc-bell");
				if (b) b.focus();
			}
		}, [open]);
		useEffect(function() {
			if (!open || narrow || !box.current) return;
			(box.current.querySelector(".gds-nc-main") || box.current).focus({ preventScroll: true });
		}, [open, narrow]);
		useEffect(function() {
			const ids = items.map(function(it) {
				return it.id;
			});
			const prev = known.current;
			if (prev && open) {
				const fresh = ids.filter(function(id) {
					return prev.indexOf(id) < 0;
				}).length;
				if (fresh) setLive(notifyPlural(t, "notify.new", fresh, "1 new notification", "{n} new notifications"));
			}
			known.current = ids;
			const r = refocus.current;
			if (r && open && box.current) {
				refocus.current = null;
				let el = null;
				if (r.id != null) {
					for (const b of box.current.querySelectorAll(".gds-nc-toggle")) if (b.dataset.id === String(r.id)) el = b;
				}
				if (!el) {
					const m = box.current.querySelectorAll(".gds-nc-main");
					el = m[Math.min(r.i, m.length - 1)] || box.current.querySelector(".gds-seg-item[aria-checked=true]");
				}
				if (el) el.focus({ preventScroll: true });
			}
		}, [p.items]);
		useEffect(function() {
			const more = p.onLoadMore;
			if (!open || !p.infinite || !more || p.loading || !sentinel.current || typeof IntersectionObserver === "undefined") return;
			const io = new IntersectionObserver(function(es) {
				if (es[0].isIntersecting) more();
			});
			io.observe(sentinel.current);
			return function() {
				io.disconnect();
			};
		}, [
			open,
			p.infinite,
			p.onLoadMore,
			p.loading,
			shown.length
		]);
		function openItem(it) {
			if (p.onOpen) p.onOpen(it);
			if (p.closeOnOpen !== false) setOpen(false, true);
		}
		function toggle(it, i) {
			keep(it.id, i);
			if (it.read) {
				if (p.onUnread) p.onUnread(it.id);
			} else if (p.onRead) p.onRead(it.id);
		}
		function markAll() {
			keep(null, 0);
			if (p.onReadAll) p.onReadAll();
		}
		function onKey(e) {
			if (NOTIFY_KEYS.indexOf(e.key) < 0 || !box.current) return;
			const tg = e.target;
			const li = tg.closest(".gds-nc-item");
			if (!li) return;
			const mains = Array.from(box.current.querySelectorAll(".gds-nc-main"));
			const main = li.querySelector(".gds-nc-main");
			const i = mains.findIndex(function(m) {
				return m === main;
			});
			let to = null;
			if (e.key === "ArrowDown") to = mains[Math.min(i + 1, mains.length - 1)];
			else if (e.key === "ArrowUp") to = mains[Math.max(i - 1, 0)];
			else if (e.key === "Home") to = mains[0];
			else if (e.key === "End") to = mains[mains.length - 1];
			else if (e.key === "ArrowRight" && tg.classList.contains("gds-nc-main")) to = li.querySelector(".gds-nc-toggle");
			else if (e.key === "ArrowLeft" && tg.classList.contains("gds-nc-toggle")) to = li.querySelector(".gds-nc-main");
			if (!to) return;
			e.preventDefault();
			to.focus();
		}
		function row(it, i, first) {
			const d = notifyDate(it.time), tab = it.id === tabId ? 0 : -1;
			return h("li", {
				key: it.id,
				className: cx("gds-nc-item", !it.read && "is-unread", it.tone && "is-" + it.tone)
			}, h("button", {
				type: "button",
				className: "gds-nc-main",
				tabIndex: tab,
				"data-autofocus": first ? true : void 0,
				onFocus: function() {
					setActiveId(it.id);
				},
				onClick: function() {
					openItem(it);
				}
			}, h("span", {
				className: "gds-nc-icon",
				"aria-hidden": true
			}, h(Icon, {
				name: it.icon || "notifications",
				size: 18
			})), h("span", { className: "gds-nc-text" }, h("span", { className: "gds-nc-name" }, !it.read && h("span", { className: "gds-sr" }, t("notify.unreadItem", "Unread") + ": "), it.title), it.body && h("span", { className: "gds-nc-desc" }, it.body), d && h("time", {
				className: "gds-nc-time",
				dateTime: d.toISOString(),
				title: d.toLocaleString(locale)
			}, notifyAgo(d, now, locale))), !it.read && h("span", {
				className: "gds-nc-dot",
				"aria-hidden": true
			})), h("button", {
				type: "button",
				className: "gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon gds-nc-toggle",
				tabIndex: tab,
				"data-id": it.id,
				"aria-label": it.read ? t("notify.markUnread", "Mark as unread") : t("notify.markRead", "Mark as read"),
				title: it.read ? t("notify.markUnread", "Mark as unread") : t("notify.markRead", "Mark as read"),
				onClick: function() {
					toggle(it, i);
				}
			}, h(Icon, { name: it.read ? "mail" : "done" })));
		}
		function content(kind) {
			const groups = notifyGroups(shown, now, locale, t);
			let idx = 0;
			return h("div", {
				ref: box,
				className: cx("gds-nc", "is-" + kind),
				tabIndex: -1,
				onKeyDown: onKey
			}, h("div", { className: "gds-nc-top" }, h("div", { className: "gds-nc-head" }, kind === "pop" && h("h2", { className: "gds-nc-h" }, title), h("span", { className: "gds-nc-count" }, notifyPlural(t, "notify.unread", unread, "1 unread", "{n} unread")), h(Button, {
				variant: "ghost",
				size: "sm",
				icon: "done_all",
				className: "gds-nc-all",
				disabled: unread === 0,
				onClick: markAll
			}, t("notify.markAll", "Mark all as read"))), h("div", { className: "gds-nc-filter" }, h(SegmentedControl, {
				label: t("notify.filter.label", "Filter notifications"),
				value: filter,
				onChange: setFilter,
				items: [{
					value: "all",
					label: t("notify.filter.all", "All")
				}, {
					value: "unread",
					label: t("notify.filter.unread", "Unread")
				}]
			}))), h("div", {
				className: "gds-nc-scroll gds-scroll",
				"aria-busy": p.loading || void 0
			}, shown.length === 0 && !p.loading && h(EmptyState, filter === "unread" ? {
				className: "gds-nc-empty",
				icon: "notifications",
				title: t("notify.emptyUnread.title", "No unread notifications"),
				description: t("notify.emptyUnread.desc", "Switch to All to see earlier ones.")
			} : {
				className: "gds-nc-empty",
				icon: "notifications",
				title: t("notify.empty.title", "You are all caught up"),
				description: t("notify.empty.desc", "New notifications will show up here.")
			}), groups.map(function(g, gi) {
				const hid = auto + "g" + gi;
				return h("section", {
					key: g.key || "none",
					className: "gds-nc-group",
					"aria-labelledby": g.label ? hid : void 0,
					"aria-label": g.label ? void 0 : title
				}, g.label && h("h3", {
					id: hid,
					className: "gds-nc-day"
				}, g.label), h("ul", { className: "gds-nc-list" }, g.items.map(function(it) {
					const n = idx++;
					return row(it, n, n === 0);
				})));
			}), p.loading && h("div", { className: "gds-nc-loading" }, h(Spinner, {
				size: "sm",
				label: null
			}), h("span", null, t("notify.loading", "Loading notifications"))), p.onLoadMore && !p.loading && (p.infinite ? h("div", {
				ref: sentinel,
				className: "gds-nc-sentinel",
				"aria-hidden": true
			}) : h("div", { className: "gds-nc-more" }, h(Button, {
				variant: "ghost",
				size: "sm",
				onClick: p.onLoadMore
			}, t("notify.loadMore", "Load more"))))));
		}
		const bell = h(NotificationBell, {
			count: unread,
			onClick: function() {
				setOpen(!open, false);
			},
			"aria-expanded": open,
			"aria-haspopup": "dialog",
			"aria-controls": open && !narrow ? auto : void 0
		});
		let layer = null;
		if (open && !narrow) layer = h("div", {
			id: auto,
			role: "dialog",
			"aria-label": title,
			className: "gds-pop gds-popover gds-nc-pop" + (p.align === "start" ? "" : " is-end"),
			style: p.width ? { width: p.width } : void 0,
			onKeyDown: function(e) {
				if (e.key === "Escape") {
					e.stopPropagation();
					setOpen(false, true);
				}
			}
		}, content("pop"));
		else if (open && Mobile) layer = h(Mobile, {
			open: true,
			title,
			snapPoints: ["85%"],
			onOpenChange: function(v) {
				setOpen(v, true);
			}
		}, content("mob"));
		else if (open) layer = h(Sheet, {
			open: true,
			side: "right",
			title,
			onOpenChange: function(v) {
				setOpen(v, true);
			}
		}, content("sheet"));
		return h("div", {
			className: cx("gds-pop-wrap gds-inline gds-nc-wrap", p.className),
			ref: wrap
		}, bell, h("div", {
			className: "gds-sr",
			role: "status",
			"aria-live": "polite"
		}, live), layer);
	}
	// react/components/NotificationPrompt/NotificationPrompt.ts
	const PWA_NOTIFY_ICON = {
		"default": "notifications",
		granted: "notifications_active",
		denied: "notifications_off",
		unsupported: "block",
		"needs-install": "add_to_home_screen"
	};
	function NotificationPrompt(p) {
		const t = useT();
		const [mounted, setMounted] = useState(false);
		const [perm, setPerm] = useState(null);
		const [busy, setBusy] = useState(false);
		const [failed, setFailed] = useState(false);
		const [hidden, setHidden] = useState(false);
		const key = p.storageKey || "grid-pwa-notify-dismissed", days = p.dismissDays == null ? 14 : p.dismissDays;
		useEffect(function() {
			setPerm(pwa.notificationPermission());
			setMounted(true);
		}, []);
		if (!mounted || hidden) return null;
		const plat = p.platform || pwa.platform();
		const state = p.state || (plat === "ios" && !pwa.isStandalone() ? "needs-install" : perm === "unsupported" ? "unsupported" : perm);
		if (state === "default" && !p.state && pwaRecall(key, days)) return null;
		function enable() {
			setBusy(true);
			setFailed(false);
			pwa.requestNotifications().then(function(r) {
				setPerm(r);
				if (p.onPermission) p.onPermission(r);
				if (r === "granted" && p.vapidPublicKey) return pwa.subscribePush({
					vapidPublicKey: p.vapidPublicKey,
					serviceWorkerUrl: p.serviceWorkerUrl
				}).then(function(sub) {
					if (p.onSubscribe) p.onSubscribe(sub);
				});
			}).catch(function(e) {
				setFailed(true);
				if (p.onError) p.onError(e);
			}).then(function() {
				setBusy(false);
			});
		}
		function later() {
			if (!p.state) pwaRemember(key);
			setHidden(true);
		}
		let title, body, action, dismiss;
		if (state === "granted") {
			title = t("pwa.notify.granted.title", "Notifications are on");
			body = t("pwa.notify.granted.body", "You will get notices on this device.");
		} else if (state === "denied") {
			title = t("pwa.notify.denied.title", "Notifications are blocked");
			body = [
				t("pwa.notify.denied.body", "To turn them back on, change the permission in your settings."),
				" ",
				plat === "ios" ? t("pwa.notify.denied.ios", "Open Settings, find this app, tap Notifications and allow them.") : plat === "android" ? t("pwa.notify.denied.android", "Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.") : t("pwa.notify.denied.desktop", "Click the lock icon next to the address and set Notifications to Allow.")
			].join("");
		} else if (state === "unsupported") {
			title = t("pwa.notify.unsupported.title", "Notifications are not available");
			body = t("pwa.notify.unsupported.body", "This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.");
		} else if (state === "needs-install") {
			title = t("pwa.notify.install.title", "Install the app first");
			body = t("pwa.notify.install.body", "On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there.");
		} else {
			title = p.title || t("pwa.notify.title", "Stay up to date");
			body = p.description || t("pwa.notify.body", "Get a notice when something needs your attention. You can turn it off at any time.");
			action = h(Button, {
				variant: "primary",
				size: "sm",
				loading: busy,
				onClick: enable
			}, t("pwa.notify.enable", "Turn on"));
			dismiss = later;
		}
		return h(PwaCard, {
			className: p.className,
			icon: state && PWA_NOTIFY_ICON[state] || PWA_NOTIFY_ICON["default"],
			title,
			action,
			onDismiss: dismiss,
			dismissLabel: t("pwa.notify.later", "Not now")
		}, body, failed && h("div", {
			role: "alert",
			className: "gds-pwa-error"
		}, t("pwa.notify.error", "Could not turn on notifications. Try again.")));
	}
	// core/lib/keyboard.ts
	function controlsMove(root, selector, e, wrap) {
		const els = Array.from(root.querySelectorAll(selector)).filter((x) => !x.disabled);
		const i = els.findIndex((x) => x === document.activeElement);
		let n = null;
		if (i < 0 || !els.length) return null;
		const k = e.key;
		if (k === "ArrowRight") n = els[wrap ? (i + 1) % els.length : Math.min(i + 1, els.length - 1)];
		else if (k === "ArrowLeft") n = els[wrap ? (i - 1 + els.length) % els.length : Math.max(i - 1, 0)];
		else if (k === "Home") n = els[0];
		else if (k === "End") n = els[els.length - 1];
		else if (k === "ArrowDown" || k === "ArrowUp") {
			const cur = els[i].getBoundingClientRect(), dir = k === "ArrowDown" ? 1 : -1;
			let best = null, bd = 1e400;
			els.forEach((x) => {
				const r = x.getBoundingClientRect(), dy = (r.top - cur.top) * dir;
				if (dy < 2) return;
				const d = dy * 1e3 + Math.abs(r.left - cur.left);
				if (d < bd) {
					bd = d;
					best = x;
				}
			});
			n = best;
		}
		if (!n) return null;
		e.preventDefault();
		n.focus();
		return n;
	}
	function controlsRove(root, selector, active) {
		const els = Array.from(root.querySelectorAll(selector));
		let cur = els.find((x) => x === active);
		if (!cur) cur = els.filter((x) => !x.disabled && x.getAttribute("aria-checked") === "true")[0] || els.filter((x) => !x.disabled)[0];
		els.forEach((x) => {
			x.tabIndex = x === cur ? 0 : -1;
		});
	}
	// react/components/Pad/Pad.ts
	function Pad(p) {
		const t = useT(), auto = useId();
		const hasState = p.active !== void 0;
		const rest = omit(p, [
			"label",
			"shortcut",
			"meta",
			"icon",
			"active",
			"progress",
			"selected",
			"onTrigger",
			"onSelect",
			"className",
			"disabled"
		]);
		function onClick(e) {
			if (p.disabled) return;
			if (e.shiftKey && p.onSelect) p.onSelect();
			else if (p.onTrigger) p.onTrigger();
		}
		return h("div", { className: cx("gds-pad-cell", p.className) }, h("button", {
			type: "button",
			...rest,
			className: cx("gds-pad", p.selected && "is-selected", p.active && "is-active"),
			disabled: p.disabled,
			"aria-pressed": hasState ? !!p.active : void 0,
			"aria-current": p.selected ? "true" : void 0,
			"aria-keyshortcuts": p.shortcut || void 0,
			"aria-describedby": p.onSelect ? auto : void 0,
			onClick,
			onKeyDown: (e) => {
				if (e.key === "Enter" && e.shiftKey && p.onSelect) {
					e.preventDefault();
					p.onSelect();
				}
			},
			onContextMenu: (e) => {
				if (!p.onSelect) return;
				e.preventDefault();
				if (!p.disabled) p.onSelect();
			}
		}, h("span", { className: "gds-pad-top" }, p.icon ? h(Icon, { name: p.icon }) : h("span"), p.shortcut && h("kbd", { className: "gds-kbd" }, p.shortcut)), h("span", { className: "gds-pad-text" }, h("span", { className: "gds-pad-label" }, p.label), p.meta && h("span", { className: "gds-pad-meta" }, p.meta))), p.onSelect && h("span", {
			id: auto,
			className: "gds-sr"
		}, t("pad.help")), p.active && h(Progress, {
			className: "gds-pad-bar",
			value: p.progress == null ? 0 : Math.max(0, Math.min(100, p.progress)),
			label: t("pad.progress", { name: String(p.label) })
		}));
	}
	function PadGrid(p) {
		const ref = useRef(null);
		const SEL = ".gds-pad";
		useEffect(() => {
			if (ref.current) controlsRove(ref.current, SEL, document.activeElement);
		});
		const style = { "--gds-min": (p.minWidth || 190) + "px" };
		return h("div", {
			ref,
			role: "group",
			"aria-label": p.label,
			className: cx("gds-padgrid", p.className),
			style,
			onFocus: (e) => {
				if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target);
			},
			onKeyDown: (e) => {
				if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsMove(ref.current, SEL, e, true);
			}
		}, p.children);
	}
	// react/components/Tabs/Tabs.ts
	function Tabs(p) {
		const items = p.items || [];
		const [value, setValue] = useControlled(p.value, p.defaultValue || items[0] && items[0].value);
		const auto = useId();
		function pick(v) {
			setValue(v);
			if (p.onChange) p.onChange(v);
		}
		const current = items.find(function(t) {
			return t.value === value;
		});
		return h("div", { className: cx("gds-tabs", p.className) }, h("div", {
			role: "tablist",
			"aria-label": p.label,
			className: "gds-tablist",
			onKeyDown: useRoving(items, value, pick)
		}, items.map(function(t) {
			const on = t.value === value;
			return h("button", {
				key: t.value,
				type: "button",
				role: "tab",
				id: auto + "t" + t.value,
				"data-v": t.value,
				"aria-selected": on,
				"aria-controls": on && current && current.content !== void 0 ? auto + "p" : void 0,
				tabIndex: on ? 0 : -1,
				disabled: t.disabled,
				className: "gds-tab",
				onClick: function() {
					pick(t.value);
				}
			}, t.label, t.count != null && h("span", { className: "gds-tab-count" }, t.count));
		})), current && current.content !== void 0 && h("div", {
			role: "tabpanel",
			id: auto + "p",
			"aria-labelledby": auto + "t" + value,
			tabIndex: 0,
			className: "gds-tabpanel"
		}, current.content));
	}
	// react/components/PageHeader/PageHeader.ts
	function PageHeader(p) {
		return h("header", { className: cx("gds-pageheader", p.className) }, p.breadcrumb && h(Breadcrumb, {
			items: p.breadcrumb,
			className: "gds-pageheader-crumbs"
		}), h("div", { className: "gds-pageheader-row" }, h("div", { className: "gds-pageheader-text" }, h("h1", { className: "gds-h1" }, p.title), p.description && h("p", { className: "gds-text gds-muted" }, p.description)), p.actions && h("div", { className: "gds-pageheader-actions" }, p.actions)), p.tabs && h(Tabs, {
			...p.tabs,
			className: "gds-pageheader-tabs"
		}));
	}
	// react/components/Pagination/Pagination.ts
	function Pagination(p) {
		const t = useT();
		const [page, setPage] = useControlled(p.page, p.defaultPage || 1);
		const count = p.pageCount || 1;
		function go(n) {
			if (n < 1 || n > count || n === page) return;
			setPage(n);
			if (p.onChange) p.onChange(n);
		}
		return h("nav", {
			"aria-label": p.label || t("pagination.label"),
			className: cx("gds-pagination", p.className)
		}, h("div", { className: "gds-group" }, h("button", {
			type: "button",
			className: "gds-btn gds-btn--md gds-btn--icon",
			"aria-label": p.previousLabel || t("pagination.previous"),
			disabled: page <= 1,
			onClick: function() {
				go(page - 1);
			}
		}, h(Icon, { name: "left" })), pageList(page, count).map(function(n) {
			if (typeof n === "string") return h("span", {
				key: n,
				className: "gds-btn gds-btn--md gds-page gds-page-gap",
				"aria-hidden": true
			}, "…");
			return h("button", {
				key: n,
				type: "button",
				"aria-current": n === page ? "page" : void 0,
				className: cx("gds-btn gds-btn--md gds-page gds-tnum", n === page && "gds-btn--primary"),
				onClick: function() {
					go(n);
				}
			}, n);
		}), h("button", {
			type: "button",
			className: "gds-btn gds-btn--md gds-btn--icon",
			"aria-label": p.nextLabel || t("pagination.next"),
			disabled: page >= count,
			onClick: function() {
				go(page + 1);
			}
		}, h(Icon, { name: "right" }))));
	}
	// core/lib/pix.ts
	function pixTlv(id, value) {
		const n = String(value.length);
		return id + (n.length < 2 ? "0" : "") + n + value;
	}
	function pixCrc16(text) {
		let crc = 65535;
		for (let i = 0; i < text.length; i++) {
			crc ^= text.charCodeAt(i) << 8;
			for (let b = 0; b < 8; b++) crc = crc & 32768 ? (crc << 1 ^ 4129) & 65535 : crc << 1 & 65535;
		}
		return ("000" + crc.toString(16).toUpperCase()).slice(-4);
	}
	function pixRound(v) {
		return Math.round(Number(v) * 100) / 100;
	}
	function pixAscii(value, field, max, upper) {
		let s = String(value == null ? "" : value).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();
		if (upper) s = s.toUpperCase();
		if (!s) throw new Error("pixPayload: \"" + field + "\" is required");
		if (upper) return s.slice(0, max).replace(/\s+$/, "");
		if (s.length > max) throw new Error("pixPayload: \"" + field + "\" has " + s.length + " characters, the maximum is " + max);
		return s;
	}
	function pixPayload(args) {
		const o = args || {};
		const key = String(o.key == null ? "" : o.key).trim();
		if (!key) throw new Error("pixPayload: \"key\" is required");
		if (!/^[\x21-\x7e]+$/.test(key)) throw new Error("pixPayload: \"key\" must be plain ASCII without spaces");
		const desc = o.description ? pixAscii(o.description, "description", 72) : "";
		const account = pixTlv("00", "br.gov.bcb.pix") + pixTlv("01", key) + (desc ? pixTlv("02", desc) : "");
		if (account.length > 99) throw new Error("pixPayload: \"key\" and \"description\" are too long together (the merchant account field holds 99 characters)");
		let amount = "";
		if (o.amount != null && o.amount !== "") {
			const n = pixRound(o.amount);
			if (!isFinite(n) || n <= 0) throw new Error("pixPayload: \"amount\" must be a number greater than zero");
			amount = n.toFixed(2);
			if (amount.length > 13) throw new Error("pixPayload: \"amount\" is too large");
		}
		const txid = o.txid == null || o.txid === "" ? "***" : String(o.txid);
		if (txid !== "***" && !/^[A-Za-z0-9]{1,25}$/.test(txid)) throw new Error("pixPayload: \"txid\" must be 1 to 25 letters or digits");
		const body = pixTlv("00", "01") + pixTlv("26", account) + pixTlv("52", "0000") + pixTlv("53", "986") + (amount ? pixTlv("54", amount) : "") + pixTlv("58", "BR") + pixTlv("59", pixAscii(o.name, "name", 25, true)) + pixTlv("60", pixAscii(o.city, "city", 15, true)) + pixTlv("62", pixTlv("05", txid)) + "6304";
		return body + pixCrc16(body);
	}
	function pixTime(v) {
		if (v == null || v === "") return null;
		const n = v instanceof Date ? v.getTime() : typeof v === "number" ? v : new Date(v).getTime();
		return isNaN(n) ? null : n;
	}
	function pixClock(sec) {
		const m = Math.floor(sec / 60), s = sec % 60;
		return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
	}
	const PIX_BRL = new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL"
	});
	// core/lib/qr.ts
	const QR_M = [
		[],
		[
			10,
			1,
			16,
			0,
			0
		],
		[
			16,
			1,
			28,
			0,
			0
		],
		[
			26,
			1,
			44,
			0,
			0
		],
		[
			18,
			2,
			32,
			0,
			0
		],
		[
			24,
			2,
			43,
			0,
			0
		],
		[
			16,
			4,
			27,
			0,
			0
		],
		[
			18,
			4,
			31,
			0,
			0
		],
		[
			22,
			2,
			38,
			2,
			39
		],
		[
			22,
			3,
			36,
			2,
			37
		],
		[
			26,
			4,
			43,
			1,
			44
		],
		[
			30,
			1,
			50,
			4,
			51
		],
		[
			22,
			6,
			36,
			2,
			37
		],
		[
			22,
			8,
			37,
			1,
			38
		],
		[
			24,
			4,
			40,
			5,
			41
		],
		[
			24,
			5,
			41,
			5,
			42
		]
	];
	const QR_ALIGN = [
		[],
		[],
		[6, 18],
		[6, 22],
		[6, 26],
		[6, 30],
		[6, 34],
		[
			6,
			22,
			38
		],
		[
			6,
			24,
			42
		],
		[
			6,
			26,
			46
		],
		[
			6,
			28,
			50
		],
		[
			6,
			30,
			54
		],
		[
			6,
			32,
			58
		],
		[
			6,
			34,
			62
		],
		[
			6,
			26,
			46,
			66
		],
		[
			6,
			26,
			48,
			70
		]
	];
	function qrUtf8(s) {
		const e = encodeURIComponent(s), out = [];
		for (let i = 0; i < e.length; i++) if (e.charAt(i) === "%") {
			out.push(parseInt(e.substr(i + 1, 2), 16));
			i += 2;
		} else out.push(e.charCodeAt(i));
		return out;
	}
	function qrGfMul(x, y) {
		let z = 0;
		for (let i = 7; i >= 0; i--) {
			z = z << 1 ^ (z >>> 7) * 285;
			z ^= (y >>> i & 1) * x;
		}
		return z;
	}
	function qrRsDivisor(degree) {
		const r = [];
		let root = 1;
		for (let i = 0; i < degree; i++) r.push(0);
		r[degree - 1] = 1;
		for (let i = 0; i < degree; i++) {
			for (let j = 0; j < degree; j++) {
				r[j] = qrGfMul(r[j], root);
				if (j + 1 < degree) r[j] ^= r[j + 1];
			}
			root = qrGfMul(root, 2);
		}
		return r;
	}
	function qrRsRemainder(data, div) {
		const r = div.map(() => 0);
		data.forEach((b) => {
			const f = b ^ r.shift();
			r.push(0);
			div.forEach((c, i) => {
				r[i] ^= qrGfMul(c, f);
			});
		});
		return r;
	}
	function qrCodewords(bytes) {
		let ver = 1, info = QR_M[1], dataCw = 0, cc = 8;
		for (ver = 1; ver <= 15; ver++) {
			info = QR_M[ver];
			dataCw = info[1] * info[2] + info[3] * info[4];
			cc = ver < 10 ? 8 : 16;
			if (4 + cc + 8 * bytes.length <= dataCw * 8) break;
		}
		if (ver > 15) throw new Error("QrCode: the value is too long (" + bytes.length + " bytes, the maximum is 412)");
		const bits = [];
		function put(v, len) {
			for (let i = len - 1; i >= 0; i--) bits.push(v >>> i & 1);
		}
		put(4, 4);
		put(bytes.length, cc);
		bytes.forEach((b) => {
			put(b, 8);
		});
		put(0, Math.min(4, dataCw * 8 - bits.length));
		while (bits.length % 8) bits.push(0);
		for (let pad = 236; bits.length < dataCw * 8; pad ^= 253) put(pad, 8);
		const data = [];
		let i = 0;
		for (; i < bits.length; i += 8) {
			let v = 0;
			for (let j = 0; j < 8; j++) v = v << 1 | bits[i + j];
			data.push(v);
		}
		const blocks = [];
		let k = 0;
		for (i = 0; i < info[1] + info[3]; i++) {
			const len = i < info[1] ? info[2] : info[4];
			blocks.push(data.slice(k, k + len));
			k += len;
		}
		const div = qrRsDivisor(info[0]);
		const ecc = blocks.map((b) => qrRsRemainder(b, div));
		const out = [], longest = info[3] ? info[4] : info[2];
		for (i = 0; i < longest; i++) blocks.forEach((b) => {
			if (i < b.length) out.push(b[i]);
		});
		for (i = 0; i < info[0]; i++) ecc.forEach((e) => {
			out.push(e[i]);
		});
		return {
			version: ver,
			codewords: out
		};
	}
	function qrMatrix(text) {
		const cw = qrCodewords(qrUtf8(text)), ver = cw.version, size = ver * 4 + 17;
		const m = [], fn = [];
		let x, y, i, j;
		for (y = 0; y < size; y++) {
			m.push([]);
			fn.push([]);
			for (x = 0; x < size; x++) {
				m[y].push(0);
				fn[y].push(false);
			}
		}
		function setFn(x, y, dark) {
			m[y][x] = dark ? 1 : 0;
			fn[y][x] = true;
		}
		function bit(v, i) {
			return v >>> i & 1;
		}
		function formatBits(mask) {
			const d = mask;
			let rem = d, i = 0;
			for (; i < 10; i++) rem = rem << 1 ^ (rem >>> 9) * 1335;
			const bits = (d << 10 | rem) ^ 21522;
			for (i = 0; i <= 5; i++) setFn(8, i, bit(bits, i));
			setFn(8, 7, bit(bits, 6));
			setFn(8, 8, bit(bits, 7));
			setFn(7, 8, bit(bits, 8));
			for (i = 9; i < 15; i++) setFn(14 - i, 8, bit(bits, i));
			for (i = 0; i < 8; i++) setFn(size - 1 - i, 8, bit(bits, i));
			for (i = 8; i < 15; i++) setFn(8, size - 15 + i, bit(bits, i));
			setFn(8, size - 8, true);
		}
		for (i = 0; i < size; i++) {
			setFn(6, i, i % 2 === 0);
			setFn(i, 6, i % 2 === 0);
		}
		[
			[3, 3],
			[size - 4, 3],
			[3, size - 4]
		].forEach((c) => {
			for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
				const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
				if (xx >= 0 && xx < size && yy >= 0 && yy < size) setFn(xx, yy, d !== 2 && d !== 4);
			}
		});
		const ap = QR_ALIGN[ver], na = ap.length;
		for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
			if (i === 0 && j === 0 || i === 0 && j === na - 1 || i === na - 1 && j === 0) continue;
			for (let ay = -2; ay <= 2; ay++) for (let ax = -2; ax <= 2; ax++) setFn(ap[i] + ax, ap[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
		}
		formatBits(0);
		if (ver >= 7) {
			let vr = ver;
			for (i = 0; i < 12; i++) vr = vr << 1 ^ (vr >>> 11) * 7973;
			const vbits = ver << 12 | vr;
			for (i = 0; i < 18; i++) {
				const a = size - 11 + i % 3, b = Math.floor(i / 3);
				setFn(a, b, bit(vbits, i));
				setFn(b, a, bit(vbits, i));
			}
		}
		let n = 0;
		for (let right = size - 1; right >= 1; right -= 2) {
			if (right === 6) right = 5;
			for (let vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
				x = right - j;
				y = (right + 1 & 2) === 0 ? size - 1 - vert : vert;
				if (!fn[y][x] && n < cw.codewords.length * 8) {
					m[y][x] = bit(cw.codewords[n >>> 3], 7 - (n & 7));
					n++;
				}
			}
		}
		function applyMask(mask) {
			for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
				let inv;
				switch (mask) {
					case 0:
						inv = (x + y) % 2 === 0;
						break;
					case 1:
						inv = y % 2 === 0;
						break;
					case 2:
						inv = x % 3 === 0;
						break;
					case 3:
						inv = (x + y) % 3 === 0;
						break;
					case 4:
						inv = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
						break;
					case 5:
						inv = x * y % 2 + x * y % 3 === 0;
						break;
					case 6:
						inv = (x * y % 2 + x * y % 3) % 2 === 0;
						break;
					default: inv = ((x + y) % 2 + x * y % 3) % 2 === 0;
				}
				if (inv && !fn[y][x]) m[y][x] ^= 1;
			}
		}
		function penalty() {
			let p = 0, x, y, run, line, dark = 0;
			function lines(get) {
				for (let a = 0; a < size; a++) {
					run = 1;
					line = [];
					let c = 0;
					for (; c < size; c++) {
						line.push(get(a, c));
						if (c > 0 && line[c] === line[c - 1]) {
							run++;
							if (run === 5) p += 3;
							else if (run > 5) p++;
						} else run = 1;
					}
					const s = line.join("");
					for (c = 0; c + 11 <= size; c++) {
						const w = s.substr(c, 11);
						if (w === "10111010000" || w === "00001011101") p += 40;
					}
				}
			}
			lines((a, c) => m[a][c]);
			lines((a, c) => m[c][a]);
			for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
				dark += m[y][x];
				if (x < size - 1 && y < size - 1 && m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1]) p += 3;
			}
			const total = size * size;
			return p + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
		}
		let best = 0, bestScore = 1e400;
		for (let mask = 0; mask < 8; mask++) {
			applyMask(mask);
			formatBits(mask);
			const score = penalty();
			if (score < bestScore) {
				best = mask;
				bestScore = score;
			}
			applyMask(mask);
		}
		applyMask(best);
		formatBits(best);
		return m;
	}
	function qrPath(m, quiet) {
		let d = "";
		for (let y = 0; y < m.length; y++) for (let x = 0; x < m.length; x++) {
			if (!m[y][x]) continue;
			const x0 = x;
			while (x + 1 < m.length && m[y][x + 1]) x++;
			d += "M" + (x0 + quiet) + " " + (y + quiet) + "h" + (x - x0 + 1) + "v1h-" + (x - x0 + 1) + "z";
		}
		return d;
	}
	// react/components/QrCode/QrCode.ts
	function QrCode(p) {
		const t = useT();
		const m = react.useMemo(() => {
			try {
				return p.value ? qrMatrix(String(p.value)) : null;
			} catch (e) {
				return null;
			}
		}, [p.value]);
		const size = p.size || 192;
		if (!m) return h("div", {
			className: cx("gds-qr gds-qr--error", p.className),
			role: "alert",
			style: {
				width: size,
				height: size
			}
		}, t("pix.qr.error", "Could not draw the QR code"));
		const n = m.length + 8;
		return h("svg", {
			className: cx("gds-qr", p.className),
			role: "img",
			"aria-label": p.label || t("pix.qr.label", "QR code"),
			width: size,
			height: size,
			viewBox: "0 0 " + n + " " + n,
			shapeRendering: "crispEdges"
		}, h("rect", {
			width: n,
			height: n,
			fill: "#fff"
		}), h("path", {
			d: qrPath(m, 4),
			fill: "#111"
		}));
	}
	// react/components/PixPayment/PixPayment.ts
	function PixPayment(p) {
		var _built$code;
		const t = useT();
		const built = react.useMemo(() => {
			if (p.payload) return { code: p.payload };
			try {
				var _p$pixKey, _p$name, _p$city;
				return { code: pixPayload({
					key: (_p$pixKey = p.pixKey) !== null && _p$pixKey !== void 0 ? _p$pixKey : "",
					name: (_p$name = p.name) !== null && _p$name !== void 0 ? _p$name : "",
					city: (_p$city = p.city) !== null && _p$city !== void 0 ? _p$city : "",
					amount: p.amount,
					txid: p.txid,
					description: p.description
				}) };
			} catch (e) {
				return { error: e instanceof Error ? e.message : String(e) };
			}
		}, [
			p.payload,
			p.pixKey,
			p.name,
			p.city,
			p.amount,
			p.txid,
			p.description
		]);
		const exp = pixTime(p.expiresAt), fixedNow = pixTime(p.now);
		const [tick, setTick] = useState(Date.now);
		const left = exp == null ? null : Math.max(0, Math.ceil((exp - (fixedNow != null ? fixedNow : tick)) / 1e3));
		const status = p.status === "paid" ? "paid" : p.status === "expired" || left === 0 ? "expired" : "waiting";
		const live = fixedNow == null && exp != null && status === "waiting";
		useEffect(() => {
			if (!live) return;
			setTick(Date.now());
			const id = setInterval(() => {
				setTick(Date.now());
			}, 1e3);
			return () => {
				clearInterval(id);
			};
		}, [live, exp]);
		const fired = useRef(null);
		const timedOut = left === 0 && p.status !== "paid";
		useEffect(() => {
			if (!timedOut) {
				fired.current = null;
				return;
			}
			if (fired.current === exp) return;
			fired.current = exp;
			if (p.onExpire) p.onExpire();
		}, [timedOut, exp]);
		const [copied, setCopied] = useState(false);
		const timer = useRef(0);
		useEffect(() => {
			return () => {
				clearTimeout(timer.current);
			};
		}, []);
		function copy() {
			const code = built.code;
			if (code === void 0) return;
			copyText(code).then((ok) => {
				if (!ok) return;
				setCopied(true);
				clearTimeout(timer.current);
				timer.current = setTimeout(() => {
					setCopied(false);
				}, 1500);
				if (p.onCopy) p.onCopy(code);
			});
		}
		const size = p.size || 192;
		const amount = p.amount != null && p.amount !== "" ? PIX_BRL.format(pixRound(p.amount)) : null;
		let media;
		if (built.error) media = null;
		else if (status === "paid") media = h("div", {
			className: "gds-pix-state is-paid",
			style: {
				width: size,
				height: size
			}
		}, h(Icon, {
			name: "check_circle",
			size: 48
		}));
		else if (status === "expired") media = h("div", {
			className: "gds-pix-state is-expired",
			style: {
				width: size,
				height: size
			}
		}, h(Icon, {
			name: "warning",
			size: 48
		}));
		else media = h(QrCode, {
			value: (_built$code = built.code) !== null && _built$code !== void 0 ? _built$code : "",
			size,
			label: t("pix.qr.label", "QR code")
		});
		const copyLabel = copied ? t("pix.copied", "Copied") : t("pix.copy", "Copy");
		return h("div", { className: cx("gds-pix", p.className) }, h("div", {
			className: "gds-pix-box is-" + status,
			role: "group",
			"aria-label": t("pix.title", "Pay with Pix")
		}, media && h("div", { className: "gds-pix-media" }, media), h("div", { className: "gds-pix-main" }, built.error && h(Alert, {
			tone: "danger",
			title: t("pix.error", "Could not build the Pix code")
		}, built.error), !built.error && h("div", { className: "gds-pix-head" }, amount && h("div", { className: "gds-pix-amountbox" }, h("span", { className: "gds-pix-label" }, t("pix.amount", "Amount to pay")), h("span", { className: "gds-pix-amount" }, amount)), status === "waiting" && left != null && h("div", { className: "gds-pix-countdown" }, h("span", { className: "gds-pix-label" }, t("pix.expiresIn", "Expires in")), h("span", {
			className: "gds-pix-time",
			role: "timer"
		}, pixClock(left)))), !built.error && status === "waiting" && h("div", {
			className: "gds-pix-status",
			role: "status"
		}, h(Spinner, {
			size: "sm",
			label: ""
		}), t("pix.waiting", "Waiting for payment")), !built.error && status === "paid" && h(Alert, {
			tone: "success",
			title: t("pix.paid", "Payment received")
		}, t("pix.paidHint", "Your Pix payment was confirmed.")), !built.error && status === "expired" && h(Alert, {
			tone: "warning",
			title: t("pix.expired", "This code expired"),
			action: h(Button, {
				size: "sm",
				onClick: p.onRegenerate
			}, t("pix.regenerate", "Generate new code"))
		}, t("pix.expiredHint", "Generate a new code to pay with Pix.")), !built.error && status === "waiting" && h("div", { className: "gds-pix-copy" }, h(InputTextArea, {
			label: t("pix.code.label", "Pix copy and paste code"),
			value: built.code,
			locked: true,
			nativeProps: { rows: 4 },
			className: "gds-pix-code",
			onFocus: (e) => {
				e.target.select();
			}
		}), h(Button, {
			icon: copied ? "check" : "content_copy",
			onClick: copy
		}, copyLabel), h("span", {
			className: "gds-sr",
			role: "status"
		}, copied ? t("pix.copied", "Copied") : "")), !built.error && status === "waiting" && h("div", { className: "gds-pix-steps" }, h("strong", { className: "gds-pix-label" }, t("pix.steps.title", "How to pay")), h("ol", null, h("li", null, t("pix.step1", "Open your bank app and choose Pix.")), h("li", null, t("pix.step2", "Scan the QR code, or choose Pix copy and paste and paste the code.")), h("li", null, t("pix.step3", "Check the amount and confirm the payment.")))))));
	}
	// react/components/Resizable/Resizable.ts
	function ResizablePanel(p) {
		return h(react.Fragment, null, p.children);
	}
	function Resizable(p) {
		const t = useT();
		const panels = react.Children.toArray(p.children).filter(react.isValidElement);
		const vertical = p.direction === "vertical", auto = useId();
		const [sizesProp, setSizes] = useControlled(p.sizes, null);
		const sizes = sizesProp && sizesProp.length === panels.length ? sizesProp : resizableInit(panels, p.defaultSizes);
		const [dragging, setDragging] = useState(-1);
		const root = useRef(null), drag = useRef(null);
		const step = p.step || 5;
		const lims = panels.map(function(c) {
			return {
				min: c.props.minSize == null ? 10 : c.props.minSize,
				max: c.props.maxSize == null ? 100 : c.props.maxSize
			};
		});
		function commit(next) {
			setSizes(next);
			if (p.onLayout) p.onLayout(next.map(function(v) {
				return Math.round(v * 100) / 100;
			}));
		}
		function onDown(i, e) {
			if (e.button !== 0 || !root.current) return;
			const r = root.current.getBoundingClientRect();
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch (err) {}
			e.currentTarget.focus();
			drag.current = {
				i,
				base: sizes.slice(),
				from: vertical ? e.clientY : e.clientX,
				avail: Math.max(1, (vertical ? r.height : r.width) - 2 - (panels.length - 1))
			};
			setDragging(i);
		}
		function onMove(e) {
			const d = drag.current;
			if (!d) return;
			const delta = ((vertical ? e.clientY : e.clientX) - d.from) / d.avail * 100;
			commit(resizableSplit(d.base, lims, d.i, d.base[d.i] + delta));
		}
		function onUp(e) {
			if (!drag.current) return;
			drag.current = null;
			setDragging(-1);
			try {
				e.currentTarget.releasePointerCapture(e.pointerId);
			} catch (err) {}
		}
		function onKey(i, e) {
			const dec = vertical ? "ArrowUp" : "ArrowLeft", inc = vertical ? "ArrowDown" : "ArrowRight";
			const r = resizableRange(sizes, lims, i);
			let want;
			if (e.key === dec) want = sizes[i] - step;
			else if (e.key === inc) want = sizes[i] + step;
			else if (e.key === "Home") want = r.lo;
			else if (e.key === "End") want = r.hi;
			else return;
			e.preventDefault();
			commit(resizableSplit(sizes, lims, i, want));
		}
		const kids = [];
		panels.forEach(function(c, i) {
			if (i) {
				const j = i - 1, r = resizableRange(sizes, lims, j);
				kids.push(h("div", {
					key: "h" + j,
					role: "separator",
					tabIndex: 0,
					"aria-orientation": vertical ? "horizontal" : "vertical",
					"aria-label": panels[j].props.label ? t("resizable.resize", { name: panels[j].props.label }) : t("resizable.resizePanels"),
					"aria-controls": auto + "p" + j,
					"aria-valuenow": Math.round(sizes[j]),
					"aria-valuemin": Math.round(r.lo),
					"aria-valuemax": Math.round(r.hi),
					className: cx("gds-resize-handle", dragging === j && "is-drag"),
					onPointerDown: function(e) {
						onDown(j, e);
					},
					onPointerMove: onMove,
					onPointerUp: onUp,
					onPointerCancel: onUp,
					onLostPointerCapture: onUp,
					onKeyDown: function(e) {
						onKey(j, e);
					}
				}));
			}
			kids.push(h("div", {
				key: "p" + i,
				id: auto + "p" + i,
				className: cx("gds-resize-panel", c.props.className),
				style: { flex: sizes[i] + " 1 0px" }
			}, c.props.children));
		});
		return h("div", {
			ref: root,
			className: cx("gds-resize", vertical ? "gds-resize--v" : "gds-resize--h", dragging >= 0 && "is-drag", p.className),
			style: p.style
		}, kids);
	}
	// react/components/ScheduleToolbar/ScheduleToolbar.ts
	function ScheduleToolbar(p) {
		const t = useT(), locale = useLocale(p.locale), view = p.view || "week", ws = p.weekStart || 0, span = p.agendaDays || 14;
		const d = schedDay(schedDate(p.date) || /* @__PURE__ */ new Date());
		const views = p.views || [
			"day",
			"week",
			"month",
			"agenda"
		];
		const labels = {
			day: t("schedule.day", "Day"),
			week: t("schedule.week", "Week"),
			month: t("schedule.month", "Month"),
			agenda: t("schedule.agenda", "Agenda")
		};
		const range = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "short",
			year: "numeric"
		});
		let title;
		if (view === "day") title = new Intl.DateTimeFormat(locale, {
			weekday: "long",
			day: "numeric",
			month: "long",
			year: "numeric"
		}).format(d);
		else if (view === "month") title = new Intl.DateTimeFormat(locale, {
			month: "long",
			year: "numeric"
		}).format(d);
		else {
			const a = view === "week" ? addDays(d, -((d.getDay() - ws + 7) % 7)) : d;
			title = range.formatRange(a, addDays(a, view === "week" ? 6 : span - 1));
		}
		function go(next) {
			if (p.onDateChange) p.onDateChange(toISO(next));
		}
		function move(n) {
			go(view === "day" ? addDays(d, n) : view === "week" ? addDays(d, 7 * n) : view === "month" ? addMonths(d, n) : addDays(d, span * n));
		}
		return h("div", { className: cx("gds-sched-bar", p.className) }, h(Group, { label: t("schedule.toolbar", "Calendar navigation") }, h(Button, { onClick: function() {
			go(schedDay(schedDate(p.now) || /* @__PURE__ */ new Date()));
		} }, t("schedule.today", "Today")), h(IconButton, {
			icon: "left",
			"aria-label": t("schedule.previous", "Previous"),
			onClick: function() {
				move(-1);
			}
		}), h(IconButton, {
			icon: "right",
			"aria-label": t("schedule.next", "Next"),
			onClick: function() {
				move(1);
			}
		})), h("h2", {
			className: "gds-sched-title gds-tnum",
			"aria-live": "polite"
		}, title), h(SegmentedControl, {
			label: t("schedule.view", "View"),
			value: view,
			items: views.map(function(v) {
				return {
					value: v,
					label: labels[v]
				};
			}),
			onChange: function(v) {
				const next = views.find(function(x) {
					return x === v;
				});
				if (next && p.onViewChange) p.onViewChange(next);
			}
		}));
	}
	// react/components/SendMatrix/SendMatrix.ts
	function SendMatrix(p) {
		const t = useT();
		const pct = (p.unit || "percent") === "percent", unit = pct ? "percent" : "db";
		const knob = p.control === "knob";
		const lo = pct ? 0 : -60, hi = pct ? 100 : 6, step = pct ? 1 : .5;
		const [value, setValue] = useControlled(p.value, p.defaultValue || {});
		const cols = p.columns, rows = p.rows;
		const fmt = (v) => pct ? v + "%" : audioDb(v, lo);
		const tpl = "minmax(208px,240px) " + cols.map((c) => c.hidden ? "48px" : "minmax(" + (knob ? 168 : 216) + "px,1fr)").join(" ");
		const minW = 208 + cols.reduce((n, c) => n + (c.hidden ? 48 : knob ? 168 : 216), 0);
		function cell(r, c) {
			return value[r.id] && value[r.id][c.id] || {
				level: 0,
				on: false
			};
		}
		function patch(r, c, d) {
			const next = { ...value }, row = { ...next[r.id] };
			row[c.id] = {
				...cell(r, c),
				...d
			};
			next[r.id] = row;
			setValue(next);
			if (p.onChange) p.onChange(next);
		}
		function control(label, v, off, onChange, meter) {
			if (knob) return h(Knob, {
				size: "sm",
				layout: "inline",
				"aria-label": label,
				min: lo,
				max: hi,
				step,
				value: v,
				disabled: off,
				format: fmt,
				onChange
			});
			return h(Fader, {
				orientation: "horizontal",
				unit,
				label,
				value: v,
				disabled: off,
				onChange,
				meter,
				meterProps: {
					thickness: 6,
					segments: 24,
					peak: false
				}
			});
		}
		function head(c) {
			const hid = !!c.hidden;
			const btn = h(IconButton, {
				variant: "ghost",
				size: "sm",
				icon: hid ? "visibility" : "visibility_off",
				title: t(hid ? "smx.show" : "smx.hide", { column: c.label }),
				"aria-label": t(hid ? "smx.show" : "smx.hide", { column: c.label }),
				onClick: () => {
					if (p.onHiddenChange) p.onHiddenChange(c.id, !hid);
				}
			});
			return h("div", {
				key: c.id,
				role: "columnheader",
				className: cx("gds-smx-c gds-smx-head", hid && "is-hidden")
			}, c.icon && h(Icon, { name: c.icon }), !hid && h("div", { className: "gds-smx-txt" }, h("span", { className: "gds-smx-lab" }, c.label), c.description && h("span", { className: "gds-smx-desc" }, c.description)), hid && h("span", { className: "gds-smx-sr" }, c.label), btn);
		}
		const master = p.master;
		const masterLabel = p.masterLabel || t("smx.master");
		const tableStyle = {
			gridTemplateColumns: tpl,
			minWidth: minW + "px",
			"--cols": tpl
		};
		return h("div", { className: cx("gds-smx", p.className) }, h("div", {
			role: "table",
			"aria-label": p.label,
			className: "gds-smx-t",
			style: tableStyle
		}, h("div", {
			role: "row",
			className: "gds-smx-r"
		}, h("div", {
			role: "columnheader",
			className: "gds-smx-c gds-smx-corner"
		}, t("smx.source")), cols.map(head)), rows.map((r) => {
			return h("div", {
				key: r.id,
				role: "row",
				className: cx("gds-smx-r", r.muted && "is-muted")
			}, h("div", {
				role: "rowheader",
				className: "gds-smx-c gds-smx-rowhead"
			}, r.icon && h("span", {
				className: "gds-smx-tile",
				"aria-hidden": true
			}, h(Icon, { name: r.icon })), h("div", { className: "gds-smx-txt" }, h("span", { className: "gds-smx-lab" }, r.label), r.description && h("span", { className: "gds-smx-desc" }, r.description), r.level != null && h(Meter, {
				value: r.level,
				orientation: "horizontal",
				thickness: 4,
				segments: 24,
				peak: false,
				label: t("strip.level", { name: r.label }),
				className: "gds-smx-lvl"
			})), p.rowActions && h("div", { className: "gds-smx-act" }, p.rowActions(r))), cols.map((c) => {
				if (c.hidden) return h("div", {
					key: c.id,
					role: "cell",
					className: "gds-smx-c gds-smx-off-col"
				});
				const v = cell(r, c), label = t("smx.send", {
					row: r.label,
					column: c.label
				}), off = !v.on || !!r.muted;
				const meter = !knob && r.level != null ? off ? lo : audioSendMeter(r.level, v.level, unit, -60) : void 0;
				return h("div", {
					key: c.id,
					role: "cell",
					className: "gds-smx-c gds-smx-cell"
				}, h("div", { className: cx("gds-smx-ctl", off && "is-off") }, control(label, v.level, off, (n) => {
					patch(r, c, { level: n });
				}, meter)), h(Toggle, {
					size: "sm",
					icon: v.on ? "volume_up" : "volume_off",
					"aria-label": label,
					pressed: v.on,
					onChange: (on) => {
						patch(r, c, { on });
					}
				}));
			}));
		}), master != null && h("div", {
			role: "row",
			className: "gds-smx-r gds-smx-master"
		}, h("div", {
			role: "rowheader",
			className: "gds-smx-c gds-smx-rowhead"
		}, h("span", { className: "gds-smx-lab" }, masterLabel)), cols.map((c) => {
			if (c.hidden) return h("div", {
				key: c.id,
				role: "cell",
				className: "gds-smx-c gds-smx-off-col"
			});
			return h("div", {
				key: c.id,
				role: "cell",
				className: "gds-smx-c gds-smx-cell"
			}, h("div", { className: "gds-smx-ctl" }, control(t("smx.masterOf", {
				column: c.label,
				master: masterLabel
			}), master[c.id] != null ? master[c.id] : 0, false, (n) => {
				const next = { ...master };
				next[c.id] = n;
				if (p.onMasterChange) p.onMasterChange(next);
			})));
		}))));
	}
	// react/components/Separator/Separator.ts
	function Separator(p) {
		const v = p.orientation === "vertical";
		return h(v ? "span" : "hr", {
			className: cx("gds-sep", v && "gds-sep--v", p.className),
			role: v ? "separator" : void 0,
			"aria-orientation": v ? "vertical" : void 0
		});
	}
	// react/components/Skeleton/Skeleton.ts
	function Skeleton(p) {
		return h("span", {
			className: cx("gds-skeleton", p.className),
			style: {
				width: p.width,
				height: p.height
			},
			"aria-hidden": true
		});
	}
	// react/components/Sortable/Sortable.ts
	function Sortable(p) {
		const t = useT();
		const vs = useControlled(p.items, p.defaultItems || []), list = vs[0], setList = vs[1];
		const ds = useState(null), drag = ds[0], setDrag = ds[1];
		const ms = useState(""), msg = ms[0], setMsg = ms[1];
		const auto = useId();
		const els = useRef({}), prev = useRef({}), slots = useRef([]), dragRef = useRef(null), rootRef = useRef(null);
		dragRef.current = drag;
		useHoldGuard(rootRef);
		const layout = p.layout || "vertical";
		const name = p.itemLabel || function(it) {
			const o = it;
			return String(o.label || o.title || o.id);
		};
		const isLocked = p.locked || function() {
			return false;
		};
		const firstLocked = list.findIndex(isLocked), maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1;
		const order = drag ? moveItem(list, drag.from, drag.over) : list;
		useIsoLayoutEffect(function() {
			const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const next = {}, sx = window.scrollX, sy = window.scrollY;
			Object.keys(els.current).forEach(function(id) {
				const el = els.current[id];
				const r = el.getBoundingClientRect();
				next[id] = {
					x: r.left + sx,
					y: r.top + sy
				};
				const o = prev.current[id];
				if (!o || reduce || drag && !drag.kb && String(drag.id) === id) return;
				const dx = o.x - next[id].x, dy = o.y - next[id].y;
				if (!dx && !dy) return;
				el.style.transition = "none";
				el.style.transform = "translate(" + dx + "px," + dy + "px)";
				el.getBoundingClientRect();
				el.style.transition = "transform 150ms cubic-bezier(.2,0,0,1)";
				el.style.transform = "";
			});
			prev.current = next;
			if (drag && drag.kb) {
				const f = els.current[String(drag.id)], t = f && (f.querySelector(".gds-sort-handle") || f);
				if (t && document.activeElement !== t) t.focus({ preventScroll: true });
			}
		});
		function measure() {
			const sx = window.scrollX, sy = window.scrollY;
			slots.current = list.map(function(it) {
				const r = els.current[String(it.id)].getBoundingClientRect();
				return {
					x: r.left + sx,
					y: r.top + sy,
					w: r.width,
					h: r.height
				};
			});
		}
		function target(px, py) {
			const s = slots.current;
			let best = 0, bd = 1e400;
			for (let i = 0; i < s.length; i++) {
				const cx = s[i].x + s[i].w / 2, cy = s[i].y + s[i].h / 2;
				const d = layout === "vertical" ? Math.abs(cy - py) : layout === "horizontal" ? Math.abs(cx - px) : (cx - px) * (cx - px) + (cy - py) * (cy - py);
				if (d < bd) {
					bd = d;
					best = i;
				}
			}
			return Math.min(best, maxOver);
		}
		function commit(from, to, item) {
			if (from !== to) {
				const next = moveItem(list, from, to);
				setList(next);
				if (p.onChange) p.onChange(next);
				setMsg(t("sortable.moved", {
					name: name(item),
					pos: to + 1,
					n: list.length
				}));
			} else setMsg(t("sortable.dropped", { name: name(item) }));
		}
		function onPointerDown(e, item, index) {
			if (e.button !== 0 || p.disabled) return;
			if (!p.handle && e.target instanceof Element && e.target.closest("button, a, input, select, textarea, [data-no-drag]")) return;
			const startX = e.clientX, startY = e.clientY, pid = e.pointerId;
			let started = false;
			const r = els.current[String(item.id)].getBoundingClientRect();
			const hold = dragHold(e, els.current[String(item.id)], !!p.handle);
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
					document.body.classList.add("gds-dragging");
					setMsg(t("sortable.picked", { name: name(item) }));
				}
				ev.preventDefault();
				if (ev.clientY < 48) window.scrollBy(0, -12);
				else if (ev.clientY > window.innerHeight - 48) window.scrollBy(0, 12);
				const over = target(ev.clientX + window.scrollX, ev.clientY + window.scrollY);
				setDrag({
					id: item.id,
					from: index,
					over,
					x: ev.clientX,
					y: ev.clientY,
					offX: startX - r.left,
					offY: startY - r.top,
					w: r.width,
					h: r.height
				});
			}
			function stop() {
				window.removeEventListener("pointermove", move);
				window.removeEventListener("pointerup", up);
				window.removeEventListener("pointercancel", up);
				hold.end();
			}
			function up(ev) {
				if (ev.pointerId !== pid) return;
				stop();
				document.body.classList.remove("gds-dragging");
				if (!started) return;
				const d = dragRef.current;
				if (d) commit(d.from, ev.type === "pointercancel" ? d.from : d.over, item);
				setDrag(null);
			}
			window.addEventListener("pointermove", move, { passive: false });
			window.addEventListener("pointerup", up);
			window.addEventListener("pointercancel", up);
		}
		function onKey(e, item, index) {
			const d = drag;
			if (e.key === " " || e.key === "Enter") {
				if (e.target !== e.currentTarget) return;
				e.preventDefault();
				if (d && d.kb) {
					commit(d.from, d.over, item);
					setDrag(null);
				} else {
					measure();
					setDrag({
						id: item.id,
						from: index,
						over: index,
						kb: true
					});
					setMsg(t("sortable.pickedKeyboard", {
						name: name(item),
						pos: index + 1,
						n: list.length
					}));
				}
				return;
			}
			if (!d || !d.kb) return;
			if (e.key === "Escape" || e.key === "Tab") {
				if (e.key === "Escape") e.preventDefault();
				setDrag(null);
				setMsg(t("sortable.cancelled"));
				return;
			}
			let cols = 1;
			if (layout === "grid") {
				const s = slots.current;
				cols = s.filter(function(x) {
					return Math.abs(x.y - s[0].y) < 1;
				}).length || 1;
			}
			const step = {
				ArrowUp: layout === "horizontal" ? 0 : -cols,
				ArrowDown: layout === "horizontal" ? 0 : cols,
				ArrowLeft: layout === "vertical" ? 0 : -1,
				ArrowRight: layout === "vertical" ? 0 : 1
			}[e.key];
			if (!step) return;
			e.preventDefault();
			const over = Math.max(0, Math.min(maxOver, d.over + step));
			setDrag({
				...d,
				over
			});
			setMsg(t("sortable.position", {
				name: name(item),
				pos: over + 1,
				n: list.length
			}));
		}
		function content(it) {
			return h("div", { className: "gds-sortable-content" }, p.renderItem ? p.renderItem(it) : name(it));
		}
		const ptr = drag && !drag.kb ? drag : null;
		const ghostItem = ptr ? list[ptr.from] : null;
		return h("div", {
			ref: rootRef,
			className: cx("gds-sortable", "gds-sortable--" + layout, p.className),
			style: layout === "grid" ? { "--gds-min": (p.minWidth || 160) + "px" } : void 0
		}, h("p", {
			id: auto + "help",
			className: "gds-sr"
		}, t("sortable.help")), h("ul", {
			className: "gds-sortable-list",
			"aria-label": p.label
		}, order.map(function(it) {
			const id = String(it.id);
			const idx = list.findIndex(function(x) {
				return x.id === it.id;
			});
			const isDrag = drag && drag.id === it.id;
			if (isLocked(it)) return h("li", {
				key: id,
				ref: function(el) {
					if (el) els.current[id] = el;
					else delete els.current[id];
				},
				className: "gds-sortable-item is-locked"
			}, p.handle && h("span", {
				className: "gds-sort-handle",
				role: "img",
				"aria-label": t("sortable.locked")
			}, h(Icon, { name: "lock" })), content(it));
			const handlers = {
				tabIndex: p.disabled ? -1 : 0,
				"aria-roledescription": t("sortable.item"),
				"aria-describedby": auto + "help",
				"aria-pressed": isDrag && drag.kb ? true : void 0,
				onPointerDown: function(e) {
					onPointerDown(e, it, idx);
				},
				onKeyDown: function(e) {
					onKey(e, it, idx);
				}
			};
			return h("li", {
				key: id,
				ref: function(el) {
					if (el) els.current[id] = el;
					else delete els.current[id];
				},
				className: cx("gds-sortable-item", isDrag && (drag.kb ? "is-lifted" : "is-placeholder"), !p.handle && "gds-sortable-grab"),
				...p.handle ? {} : handlers
			}, p.handle && h("button", {
				type: "button",
				className: "gds-sort-handle",
				"aria-label": t("sortable.reorder", { name: name(it) }),
				...handlers
			}, h(Icon, { name: "grip" })), content(it));
		})), ghostItem && ptr && h("div", {
			className: "gds-sort-ghost",
			"aria-hidden": true,
			style: {
				left: ptr.x - ptr.offX,
				top: ptr.y - ptr.offY,
				width: ptr.w,
				height: ptr.h
			}
		}, h("div", { className: "gds-sortable-item" }, p.handle && h("span", { className: "gds-sort-handle" }, h(Icon, { name: "grip" })), content(ghostItem))), h("div", {
			className: "gds-sr",
			"aria-live": "assertive"
		}, msg));
	}
	// react/components/Sparkline/Sparkline.ts
	function Sparkline(p) {
		const t = useT(), locale = useLocale(p.locale);
		const ref = useRef(null), w = chartsWidth(ref);
		const data = p.data || [], height = p.height || 32, pd = 3;
		const fmt = p.format || chartsFormat(locale);
		const lo = Math.min(...data), hi = Math.max(...data);
		const span = hi - lo || 1, n = data.length;
		const px = function(i) {
			return pd + (n < 2 ? 0 : i * (w - 6) / (n - 1));
		};
		const py = function(v) {
			return hi === lo ? height / 2 : height - pd - (v - lo) / span * (height - 6);
		};
		const d = data.map(function(v, i) {
			return (i ? "L" : "M") + px(i).toFixed(1) + " " + py(v).toFixed(1);
		}).join("");
		const last = data[n - 1];
		const summary = (p.label ? p.label + ": " : "") + (n ? t("charts.sparkline", {
			n,
			last: fmt(last),
			lowest: fmt(lo),
			highest: fmt(hi)
		}) : t("charts.noData"));
		return h("span", {
			className: cx("gds-spark", p.className),
			role: "img",
			"aria-label": summary
		}, h("svg", {
			ref,
			className: "gds-spark-svg",
			height,
			"aria-hidden": true
		}, w > 0 && n > 0 && h(react.Fragment, null, h("path", {
			d,
			className: "gds-spark-line"
		}), p.showLast && h("rect", {
			x: px(n - 1) - 2.5,
			y: py(last) - 2.5,
			width: 5,
			height: 5,
			fill: "var(--gds-ink)"
		}))), p.showLast && n > 0 && h("span", {
			className: "gds-spark-val",
			"aria-hidden": true
		}, fmt(last)));
	}
	// react/components/Spectrum/Spectrum.ts
	function Spectrum(p) {
		const t = useT();
		const min = p.min != null ? p.min : -80, max = p.max != null ? p.max : 0;
		const line = p.mode === "line";
		const [live, setLive] = useState(null);
		const root = useRef(null);
		const an = p.analyser;
		useEffect(() => {
			if (!an) {
				setLive(null);
				return;
			}
			const buf = new Float32Array(an.frequencyBinCount);
			let raf = 0;
			function frame() {
				an.getFloatFrequencyData(buf);
				setLive({
					bins: Array.from(buf),
					rate: an.context.sampleRate
				});
				raf = requestAnimationFrame(frame);
			}
			const stop = audioVisible(root.current, (on) => {
				if (on && !raf) raf = requestAnimationFrame(frame);
				if (!on && raf) {
					cancelAnimationFrame(raf);
					raf = 0;
				}
			});
			return () => {
				stop();
				cancelAnimationFrame(raf);
			};
		}, [an]);
		const bins = live ? live.bins : p.bins || [], rate = live ? live.rate : p.sampleRate || 48e3;
		const fmin = p.fMin || 20, fmax = Math.min(p.fMax || 2e4, rate / 2);
		const n = p.bands || (line ? 120 : 48);
		const vals = bins.length > 1 ? audioBands(bins, rate, n, fmin, fmax, min) : [];
		const span = Math.log(fmax / fmin);
		const px = (f) => Math.log(f / fmin) / span;
		const fr = (v) => audioClamp((v - min) / (max - min), 0, 1);
		let hi = 0;
		vals.forEach((v, i) => {
			if (v > vals[hi]) hi = i;
		});
		const peakF = vals.length ? fmin * Math.pow(fmax / fmin, (hi + .5) / n) : 0;
		const summary = vals.length && vals[hi] > min ? t("spectrum.peak", {
			freq: peakF >= 1e3 ? (peakF / 1e3).toFixed(1) + " kHz" : Math.round(peakF) + " Hz",
			level: audioDb(vals[hi], min - 1)
		}) : t("spectrum.none");
		const freqs = [
			100,
			1e3,
			1e4
		].filter((f) => f > fmin && f < fmax);
		const rows = [];
		for (let d = max; d >= min; d -= 20) rows.push(d);
		let shape;
		if (line) shape = vals.length ? h("polyline", {
			className: "gds-spec-line",
			fill: "none",
			points: vals.map((v, i) => ((i + .5) / n * 1e3).toFixed(1) + "," + ((1 - fr(v)) * 100).toFixed(2)).join(" ")
		}) : null;
		else shape = vals.map((v, i) => {
			const f = fr(v) * 100;
			return h("rect", {
				key: i,
				className: "gds-spec-bar",
				x: (i * 1e3 / n + .75).toFixed(2),
				width: (1e3 / n - 1.5).toFixed(2),
				y: (100 - f).toFixed(2),
				height: f.toFixed(2)
			});
		});
		const style = { "--h": (p.height || 160) + "px" };
		return h("div", {
			ref: root,
			role: "img",
			"aria-label": t("spectrum.summary", {
				label: p.label || t("spectrum.label"),
				summary
			}),
			className: cx("gds-spec", p.className),
			style
		}, h("div", {
			className: "gds-spec-y",
			"aria-hidden": true
		}, rows.map((d) => {
			return h("span", {
				key: d,
				style: { top: (1 - fr(d)) * 100 + "%" }
			}, d);
		})), h("div", {
			className: "gds-spec-plot",
			"aria-hidden": true
		}, h("svg", {
			viewBox: "0 0 1000 100",
			preserveAspectRatio: "none",
			focusable: "false"
		}, rows.map((d) => h("line", {
			key: "y" + d,
			className: "gds-spec-grid",
			x1: 0,
			x2: 1e3,
			y1: (1 - fr(d)) * 100,
			y2: (1 - fr(d)) * 100
		})), freqs.map((f) => h("line", {
			key: "x" + f,
			className: "gds-spec-grid",
			x1: px(f) * 1e3,
			x2: px(f) * 1e3,
			y1: 0,
			y2: 100
		})), shape)), h("div", {
			className: "gds-spec-x",
			"aria-hidden": true
		}, freqs.map((f) => {
			return h("span", {
				key: f,
				style: { left: px(f) * 100 + "%" }
			}, f >= 1e3 ? f / 1e3 + "k" : f);
		})));
	}
	// react/components/Stat/Stat.ts
	const STAT_ICON = {
		up: "arrow_upward",
		down: "arrow_downward",
		flat: "remove"
	};
	function Stat(p) {
		const t = useT();
		const trend = p.trend || "flat", good = p.good || "up";
		const tone = p.tone || (trend === "flat" ? "neutral" : trend === good ? "success" : "danger");
		const dir = trend === "up" ? t("extras.stat.up", "Up") : trend === "down" ? t("extras.stat.down", "Down") : t("extras.stat.flat", "No change");
		return h("div", { className: cx("gds-card gds-stat", p.className) }, h("p", { className: "gds-stat-label" }, p.label), h("div", { className: "gds-stat-value" }, p.value), (p.delta || p.caption) && h("div", { className: "gds-stat-meta" }, p.delta && h(Badge, { tone }, h(Icon, {
			name: STAT_ICON[trend],
			size: 12
		}), h("span", { className: "gds-sr" }, dir + " "), p.delta), p.caption && h("span", { className: "gds-stat-caption" }, p.caption)), p.sparkline && h("div", { className: "gds-stat-spark" }, p.sparkline));
	}
	// react/components/Stepper/Stepper.ts
	function Stepper(p) {
		const t = useT();
		const steps = p.steps || [], cur = p.current || 0;
		const vertical = p.orientation === "vertical";
		return h("ol", {
			className: cx("gds-stepper", vertical && "gds-stepper--v", p.className),
			"aria-label": p.label
		}, steps.map(function(s, i) {
			const state = s.error ? "error" : i < cur ? "complete" : i === cur ? "current" : "upcoming";
			const onStepClick = p.onStepClick;
			const icon = state === "complete" ? h(Icon, { name: "check" }) : state === "error" ? h(Icon, { name: "danger" }) : i + 1;
			const body = [h("span", {
				key: "i",
				className: "gds-step-mark gds-tnum"
			}, icon), h("span", {
				key: "t",
				className: "gds-step-text"
			}, h("span", { className: "gds-step-label" }, s.label), s.description && h("span", { className: "gds-step-desc" }, s.description), (state === "complete" || state === "error") && h("span", { className: "gds-sr" }, t(state === "error" ? "stepper.error" : "stepper.complete")))];
			return h("li", {
				key: i,
				className: cx("gds-step", "is-" + state, state === "error" && i === cur && "is-current"),
				"aria-current": i === cur ? "step" : void 0
			}, onStepClick && i < cur ? h("button", {
				type: "button",
				className: "gds-step-in",
				onClick: function() {
					onStepClick(i);
				}
			}, body) : h("div", { className: "gds-step-in" }, body));
		}));
	}
	// react/components/TabBar/TabBar.ts
	function mobileCount(n) {
		return n > 99 ? "99+" : String(n);
	}
	function TabBar(p) {
		const t = useT();
		const items = p.items || [];
		const [value, setValue] = useControlled(p.value, p.defaultValue != null ? p.defaultValue : items[0] && items[0].value);
		function pick(v) {
			setValue(v);
			if (p.onChange) p.onChange(v);
		}
		function onKey(e) {
			const els = Array.from(e.currentTarget.querySelectorAll(".gds-mob-tab:not(:disabled)"));
			const i = els.findIndex(function(el) {
				return el === document.activeElement;
			});
			let n = null;
			if (e.key === "ArrowRight") n = els[(i + 1) % els.length];
			else if (e.key === "ArrowLeft") n = els[(i - 1 + els.length) % els.length];
			else if (e.key === "Home") n = els[0];
			else if (e.key === "End") n = els[els.length - 1];
			if (!n) return;
			e.preventDefault();
			n.focus();
		}
		return h("nav", {
			"aria-label": p.label || t("mobile.tabbar.label", "Main navigation"),
			className: cx("gds-mob-tabbar", p.fixed === false && "is-static", p.className),
			onKeyDown: onKey
		}, h("ul", { className: "gds-mob-tabs" }, items.slice(0, 5).map(function(it) {
			const on = it.value === value;
			const count = it.badge && it.badge > 0 ? it.badge : 0;
			const props = {
				className: cx("gds-mob-tab", on && "is-on"),
				disabled: it.disabled,
				"aria-current": on ? "page" : void 0,
				tabIndex: on || value == null && it === items[0] ? 0 : -1,
				"aria-label": count ? it.label + ", " + (it.badgeLabel || count) : void 0,
				onClick: function(e) {
					pick(it.value);
					if (it.onClick) it.onClick(e);
				}
			};
			const inner = [h("span", {
				key: "i",
				className: "gds-mob-tab-icon"
			}, h(Icon, {
				name: it.icon,
				size: 24
			}), count > 0 && h("span", {
				className: "gds-mob-tab-badge",
				"aria-hidden": true
			}, mobileCount(count))), h("span", {
				key: "l",
				className: "gds-mob-tab-label"
			}, it.label)];
			return h("li", {
				key: it.value,
				className: "gds-mob-tabs-item"
			}, it.href ? h("a", {
				href: it.href,
				...props
			}, inner) : h("button", {
				type: "button",
				...props
			}, inner));
		})));
	}
	// react/components/ToggleGroup/ToggleGroup.ts
	function ToggleGroup(p) {
		const multi = p.type !== "single";
		const [value, setValue] = useControlled(p.value, p.defaultValue != null ? p.defaultValue : multi ? [] : null);
		function isOn(v) {
			return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v;
		}
		function toggle(v) {
			if (p.type === "single") {
				const nv = isOn(v) ? null : v;
				setValue(nv);
				if (p.onChange) p.onChange(nv);
			} else {
				const cur = Array.isArray(value) ? value : [];
				const nv = isOn(v) ? cur.filter((x) => x !== v) : cur.concat(v);
				setValue(nv);
				if (p.onChange) p.onChange(nv);
			}
		}
		return h("div", {
			role: "group",
			"aria-label": p.label,
			className: cx("gds-group", p.className)
		}, (p.items || []).map((it) => {
			return h("button", {
				key: it.value,
				type: "button",
				"aria-pressed": isOn(it.value),
				disabled: it.disabled,
				"aria-label": it.label ? void 0 : it["aria-label"],
				className: cx("gds-btn gds-toggle", "gds-btn--" + (p.size || "md"), !it.label && "gds-btn--icon"),
				onClick: () => {
					toggle(it.value);
				}
			}, it.icon && h(Icon, { name: it.icon }), it.label);
		}));
	}
	// react/components/Table/Table.ts
	function checkBox() {
		return h("span", {
			className: "gds-check-box",
			"aria-hidden": true
		}, h(Icon, {
			name: "check",
			className: "gds-check-mark",
			size: 12
		}), h("span", { className: "gds-check-dash" }));
	}
	const TableCtx = react.createContext(null);
	const TABLE_OVERSCAN = 6;
	function Table(p) {
		const t = useT();
		const cols = p.columns || [], rows = p.rows || [];
		const virtual = !!p.virtual, resizable = !!p.resizable, sticky = !!p.stickyHeader || virtual;
		const ss = useState(p.defaultSort || null), sort = ss[0], setSort = ss[1];
		const vs = useControlled(p.selected, p.defaultSelected || []), selected = vs[0], setSelectedRaw = vs[1];
		const ws = useState({}), widths = ws[0], setWidths = ws[1];
		const fs = useState(0), first = fs[0], setFirst = fs[1];
		const as = useState(0), active = as[0], setActive = as[1];
		const ms = useState({
			rh: 36,
			hh: 36,
			vh: 400
		}), metrics = ms[0], setMetrics = ms[1];
		const head = useRef(null), wrap = useRef(null), drag = useRef(null), pending = useRef(null), tries = useRef(0);
		function rowId(r, i) {
			return r.id != null ? r.id : i;
		}
		const ids = react.useMemo(function() {
			return rows.map(rowId);
		}, [rows]);
		const selSet = react.useMemo(function() {
			return new Set(selected);
		}, [selected]);
		let count = 0;
		ids.forEach(function(id) {
			if (selSet.has(id)) count++;
		});
		const all = ids.length > 0 && count === ids.length, some = count > 0 && !all;
		useEffect(function() {
			if (head.current) head.current.indeterminate = some;
		}, [some]);
		function setSelected(v) {
			setSelectedRaw(v);
			if (p.onSelectionChange) p.onSelectionChange(v);
		}
		function toggleRow(id) {
			setSelected(selSet.has(id) ? selected.filter(function(x) {
				return x !== id;
			}) : selected.concat(id));
		}
		function sortBy(key) {
			setSort(!sort || sort.key !== key ? {
				key,
				dir: "asc"
			} : sort.dir === "asc" ? {
				key,
				dir: "desc"
			} : null);
		}
		const shown = react.useMemo(function() {
			const list = rows.map(function(r, i) {
				return {
					r,
					id: ids[i]
				};
			});
			if (sort) {
				const col = cols.find(function(c) {
					return c.key === sort.key;
				});
				const get = col && col.sortValue ? col.sortValue : function(r) {
					return r[sort.key];
				};
				list.sort(function(a, b) {
					const x = get(a.r), y = get(b.r);
					const d = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), void 0, { numeric: true });
					return sort.dir === "asc" ? d : -d;
				});
			}
			return list;
		}, [
			rows,
			ids,
			cols,
			sort
		]);
		const n = shown.length;
		const span = cols.length + (p.selectable ? 1 : 0);
		function minOf(c) {
			return c.minWidth != null ? c.minWidth : 48;
		}
		function maxOf(c) {
			return c.maxWidth != null ? c.maxWidth : 1e400;
		}
		function measure() {
			const w = {};
			if (wrap.current) wrap.current.querySelectorAll("thead th[data-col]").forEach(function(th) {
				w[th.getAttribute("data-col") || ""] = th.getBoundingClientRect().width;
			});
			return {
				...widths,
				...w
			};
		}
		const aw = useState({}), autoW = aw[0], setAutoW = aw[1];
		useIsoLayoutEffect(function() {
			if (!resizable || !wrap.current) return;
			const el = wrap.current;
			function read() {
				const w = {};
				el.querySelectorAll("thead th[data-col]").forEach(function(th) {
					w[th.getAttribute("data-col") || ""] = Math.round(th.getBoundingClientRect().width);
				});
				setAutoW(w);
			}
			read();
			if (typeof ResizeObserver === "undefined") return;
			const ro = new ResizeObserver(read);
			ro.observe(el);
			return function() {
				ro.disconnect();
			};
		}, [resizable, cols.length]);
		function setWidth(key, w, base) {
			const o = { ...base };
			o[key] = w;
			setWidths(o);
		}
		function dragStart(e, c) {
			if (e.button !== 0) return;
			e.preventDefault();
			const base = measure();
			e.currentTarget.setPointerCapture(e.pointerId);
			drag.current = {
				id: e.pointerId,
				key: c.key,
				x: e.clientX,
				w: base[c.key],
				base,
				last: base[c.key]
			};
			setWidths(base);
			e.currentTarget.classList.add("is-active");
		}
		function dragMove(e, c) {
			const d = drag.current;
			if (!d || d.id !== e.pointerId) return;
			d.last = Math.round(Math.max(Math.min(minOf(c), d.w), Math.min(maxOf(c), d.w + e.clientX - d.x)));
			setWidth(d.key, d.last, d.base);
		}
		function dragEnd(e) {
			const d = drag.current;
			if (!d || d.id !== e.pointerId) return;
			drag.current = null;
			e.currentTarget.classList.remove("is-active");
			if (d.last !== Math.round(d.w) && p.onColumnResize) p.onColumnResize(d.key, d.last);
		}
		function resizeKey(e, c) {
			const k = e.key, base = measure(), cur = Math.round(base[c.key]);
			let w;
			const step = e.shiftKey ? 50 : 10;
			if (k === "ArrowRight") w = cur + step;
			else if (k === "ArrowLeft") w = cur - step;
			else if (k === "Home") w = minOf(c);
			else if (k === "End" && maxOf(c) !== 1e400) w = maxOf(c);
			else return;
			e.preventDefault();
			w = Math.max(minOf(c), Math.min(maxOf(c), w));
			setWidth(c.key, w, base);
			if (w !== cur && p.onColumnResize) p.onColumnResize(c.key, w);
		}
		const rh = metrics.rh, hh = metrics.hh, vh = metrics.vh;
		let a = 0, b = n, act = -1;
		if (virtual) {
			const f = Math.min(first, Math.max(0, n - 1));
			a = Math.max(0, f - TABLE_OVERSCAN);
			b = Math.min(n, f + Math.ceil(vh / rh) + TABLE_OVERSCAN + 1);
			act = Math.max(a, Math.min(b - 1, active));
		}
		useIsoLayoutEffect(function() {
			const el = wrap.current;
			if (!virtual || !el) return;
			const tr = el.querySelector("tbody tr[data-index]"), th = el.querySelector("thead");
			const next = {
				rh: tr ? tr.getBoundingClientRect().height || rh : rh,
				hh: th ? th.getBoundingClientRect().height : hh,
				vh: el.clientHeight || vh
			};
			if (Math.abs(next.rh - rh) > .5 || Math.abs(next.hh - hh) > .5 || next.vh !== vh) setMetrics(next);
		});
		useEffect(function() {
			const el = wrap.current;
			if (!virtual || !el || typeof ResizeObserver === "undefined") return;
			const ro = new ResizeObserver(function() {
				setMetrics(function(m) {
					return el.clientHeight && el.clientHeight !== m.vh ? {
						...m,
						vh: el.clientHeight
					} : m;
				});
			});
			ro.observe(el);
			return function() {
				ro.disconnect();
			};
		}, [virtual]);
		useEffect(function() {
			const t = pending.current;
			if (t == null || !wrap.current) return;
			const el = wrap.current.querySelector("tr[data-index=\"" + t + "\"]");
			if (el) {
				pending.current = null;
				el.focus({ preventScroll: true });
			} else if (++tries.current > 3) pending.current = null;
		});
		function onScroll(e) {
			if (!virtual) return;
			const f = Math.floor(e.currentTarget.scrollTop / rh);
			if (f !== first) setFirst(f);
		}
		function goTo(t) {
			const el = wrap.current;
			if (!el) return;
			let top = el.scrollTop;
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
			const i = +(e.currentTarget.getAttribute("data-index") || 0), k = e.key, page = Math.max(1, Math.floor((vh - hh) / rh) - 1);
			let t;
			if (k === "ArrowDown") t = i + 1;
			else if (k === "ArrowUp") t = i - 1;
			else if (k === "PageDown") t = i + page;
			else if (k === "PageUp") t = i - page;
			else if (k === "Home") t = 0;
			else if (k === "End") t = n - 1;
			else if (k === " " && p.selectable) {
				e.preventDefault();
				toggleRow(shown[i].id);
				return;
			} else return;
			e.preventDefault();
			goTo(Math.max(0, Math.min(n - 1, t)));
		}
		function renderRow(x, i) {
			const isSel = selSet.has(x.id);
			return h("tr", {
				key: x.id,
				className: isSel ? "is-selected" : void 0,
				"data-index": virtual ? i : void 0,
				"aria-rowindex": virtual ? i + 2 : void 0,
				tabIndex: virtual ? i === act ? 0 : -1 : void 0,
				onFocus: virtual ? function() {
					if (active !== i) setActive(i);
				} : void 0,
				onKeyDown: virtual ? rowKey : void 0
			}, p.selectable && h("td", { className: "gds-table-check" }, h("label", { className: "gds-check" }, h("input", {
				type: "checkbox",
				className: "gds-check-input",
				checked: isSel,
				tabIndex: virtual ? -1 : void 0,
				"aria-label": t("table.selectRow"),
				onChange: function() {
					toggleRow(x.id);
				}
			}), checkBox())), cols.map(function(c) {
				return h("td", {
					key: c.key,
					className: c.numeric ? "gds-tnum" : void 0,
					style: { textAlign: c.align }
				}, c.render ? c.render(x.r) : x.r[c.key]);
			}));
		}
		function spacer(key, px) {
			return h("tr", {
				key,
				className: "gds-table-spacer",
				"aria-hidden": true,
				style: { height: px }
			}, h("td", {
				colSpan: span,
				style: { height: px }
			}));
		}
		let body;
		if (n) {
			const out = [];
			if (a > 0) out.push(spacer("sp-top", a * rh));
			for (let i = a; i < b; i++) out.push(renderRow(shown[i], i));
			if (b < n) out.push(spacer("sp-bottom", (n - b) * rh));
			body = out;
		} else body = h("tr", null, h("td", {
			colSpan: span,
			className: "gds-table-empty"
		}, p.empty || t("table.empty")));
		let total = null;
		if (resizable && cols.length && cols.every(function(c) {
			return widths[c.key] != null;
		})) total = cols.reduce(function(s, c) {
			return s + widths[c.key];
		}, p.selectable ? 40 : 0);
		const maxHeight = p.maxHeight != null ? p.maxHeight : virtual ? 400 : void 0;
		const ctx = {
			selected,
			clear: function() {
				setSelected([]);
			}
		};
		const tb = typeof p.toolbar === "function" ? p.toolbar(ctx) : p.toolbar;
		const grid = h("div", {
			ref: wrap,
			className: cx("gds-table-wrap", sticky && "gds-scroll", !tb && p.className),
			style: maxHeight != null ? { maxHeight } : void 0,
			onScroll: virtual ? onScroll : void 0,
			tabIndex: sticky && !virtual ? 0 : void 0,
			role: sticky && !virtual && p.caption ? "region" : void 0,
			"aria-label": sticky && !virtual && p.caption ? p.caption : void 0
		}, h("table", {
			className: cx("gds-table", sticky && "gds-table--sticky", virtual && "gds-table--virtual", resizable && "gds-table--fixed"),
			style: total != null ? { width: total } : void 0,
			"aria-rowcount": virtual && n ? n + 1 : void 0
		}, p.caption && h("caption", { className: "gds-sr" }, p.caption), h("thead", null, h("tr", { "aria-rowindex": virtual ? 1 : void 0 }, p.selectable && h("th", {
			scope: "col",
			className: "gds-table-check"
		}, h("label", { className: "gds-check" }, h("input", {
			type: "checkbox",
			ref: head,
			className: "gds-check-input",
			checked: all,
			"aria-label": t("table.selectAll"),
			onChange: function() {
				setSelected(all ? [] : ids);
			}
		}), checkBox())), cols.map(function(c) {
			const cur = sort && sort.key === c.key ? sort : null;
			const name = typeof c.label === "string" ? c.label : c.key;
			return h("th", {
				key: c.key,
				scope: "col",
				"data-col": c.key,
				style: {
					width: widths[c.key] != null ? widths[c.key] : c.width,
					textAlign: c.align
				},
				"aria-sort": cur ? cur.dir === "asc" ? "ascending" : "descending" : void 0
			}, c.sortable ? h("button", {
				type: "button",
				className: "gds-sort",
				onClick: function() {
					sortBy(c.key);
				}
			}, c.label, h(Icon, {
				name: "caret",
				className: cx("gds-sort-icon", cur && "is-" + cur.dir)
			})) : c.label, resizable && c.resizable !== false && h("span", {
				role: "separator",
				"aria-orientation": "vertical",
				"aria-label": t("table.resize", { name }),
				tabIndex: 0,
				className: "gds-col-resize",
				"aria-valuenow": widths[c.key] != null ? Math.round(widths[c.key]) : autoW[c.key],
				"aria-valuemin": minOf(c),
				"aria-valuemax": maxOf(c) === 1e400 ? void 0 : maxOf(c),
				onFocus: function() {
					if (widths[c.key] == null) setWidths(measure());
				},
				onPointerDown: function(e) {
					dragStart(e, c);
				},
				onPointerMove: function(e) {
					dragMove(e, c);
				},
				onPointerUp: dragEnd,
				onPointerCancel: dragEnd,
				onLostPointerCapture: dragEnd,
				onKeyDown: function(e) {
					resizeKey(e, c);
				}
			}));
		}))), h("tbody", null, body)));
		return tb ? h(TableCtx.Provider, { value: ctx }, h("div", { className: cx("gds-table-box", p.className) }, tb, grid)) : grid;
	}
	function tableSingle(v) {
		return Array.isArray(v) ? void 0 : v;
	}
	function tableMulti(v) {
		return Array.isArray(v) ? v : void 0;
	}
	function TableToolbar(p) {
		const t = useT();
		const ctx = react.useContext(TableCtx);
		const qs = useControlled(p.search, p.defaultSearch || ""), q = qs[0], setQ = qs[1];
		const selCount = p.selectedCount != null ? p.selectedCount : ctx ? ctx.selected.length : 0;
		const clear = p.onClearSelection || ctx && ctx.clear;
		const onSearch = p.onSearchChange;
		return h("div", { className: cx("gds-table-toolbar", selCount > 0 && "is-selecting", p.className) }, h("div", { className: "gds-table-tools" }, onSearch && h("div", { className: "gds-table-search" }, h(InputSearch, {
			value: q,
			placeholder: p.searchPlaceholder || t("table.search"),
			"aria-label": p.searchLabel || t("table.search"),
			onValueChange: function(v) {
				setQ(v);
				onSearch(v);
			}
		})), p.filters && (p.filterType === "single" ? h(ToggleGroup, {
			items: p.filters,
			type: "single",
			label: p.filterLabel || t("table.filters"),
			value: tableSingle(p.filterValue),
			defaultValue: tableSingle(p.defaultFilterValue),
			onChange: p.onFilterChange
		}) : h(ToggleGroup, {
			items: p.filters,
			type: p.filterType,
			label: p.filterLabel || t("table.filters"),
			value: tableMulti(p.filterValue),
			defaultValue: tableMulti(p.defaultFilterValue),
			onChange: p.onFilterChange
		}))), h("div", { className: "gds-table-tools" }, h("span", {
			className: "gds-table-count",
			role: "status"
		}, selCount > 0 ? t("table.selected", { n: selCount }) : null), selCount > 0 ? p.bulkActions : p.children, selCount > 0 && clear && h(Button, {
			variant: "ghost",
			onClick: clear
		}, t("table.clear"))));
	}
	// react/components/TilePicker/TilePicker.ts
	function TilePicker(p) {
		const multi = p.type === "checkbox", items = p.items || [], ref = useRef(null);
		const [value, setValue] = useControlled(p.value, p.defaultValue != null ? p.defaultValue : multi ? [] : void 0);
		const sm = p.size === "sm";
		function isOn(v) {
			return multi ? (Array.isArray(value) ? value : []).indexOf(v) >= 0 : value === v;
		}
		function pick(v) {
			if (p.type === "checkbox") {
				const cur = Array.isArray(value) ? value : [];
				const nv = isOn(v) ? cur.filter((x) => x !== v) : cur.concat(v);
				setValue(nv);
				if (p.onChange) p.onChange(nv);
			} else {
				if (v === value) return;
				setValue(v);
				if (p.onChange) p.onChange(v);
			}
		}
		const SEL = ".gds-tile";
		useEffect(() => {
			if (ref.current) controlsRove(ref.current, SEL, document.activeElement);
		});
		const style = {};
		if (p.columns) style["--gds-cols"] = p.columns;
		else style["--gds-min"] = (p.minWidth || (sm ? 52 : 160)) + "px";
		if (!sm) style["--gds-aspect"] = p.aspect || "16/10";
		return h("div", {
			ref,
			role: multi ? "group" : "radiogroup",
			"aria-label": p.label,
			className: cx("gds-tiles", sm && "gds-tiles--sm", p.columns && "has-cols", p.className),
			style,
			onFocus: (e) => {
				if (ref.current && e.target instanceof Element && e.target.matches(SEL)) controlsRove(ref.current, SEL, e.target);
			},
			onKeyDown: (e) => {
				if (!ref.current || !(e.target instanceof Element) || !e.target.matches(SEL)) return;
				const n = controlsMove(ref.current, SEL, e, true);
				const v = n && n.getAttribute("data-v");
				if (n && !multi && v != null) pick(v);
			}
		}, items.map((it) => {
			const on = isOn(it.value);
			return h("button", {
				key: it.value,
				type: "button",
				role: multi ? "checkbox" : "radio",
				"aria-checked": on,
				"data-v": it.value,
				disabled: it.disabled,
				tabIndex: -1,
				className: cx("gds-tile", on && "is-on"),
				"aria-label": sm ? it.label : void 0,
				title: sm ? it.label : void 0,
				onClick: () => {
					pick(it.value);
				}
			}, h("span", { className: "gds-tile-pic" }, it.preview ? it.preview : it.image ? h("img", {
				src: it.image,
				alt: "",
				draggable: false
			}) : it.icon ? h(Icon, {
				name: it.icon,
				size: sm ? 20 : 32
			}) : null, !sm && on && h("span", {
				className: "gds-tile-mark",
				"aria-hidden": true
			}, h(Icon, {
				name: "check",
				size: 14
			}))), !sm && h("span", { className: "gds-tile-text" }, h("span", { className: "gds-tile-title" }, it.label), it.description && h("span", { className: "gds-tile-desc" }, it.description)));
		}));
	}
	// react/components/Timeline/Timeline.ts
	function Timeline(p) {
		const t = useT();
		const items = p.items || [];
		const es = useState(false), expanded = es[0], setExpanded = es[1];
		const shown = p.limit && items.length > p.limit && !expanded ? items.slice(0, p.limit) : items;
		const label = {
			success: t("extras.timeline.status.success", "Completed"),
			warning: t("extras.timeline.status.warning", "Needs attention"),
			danger: t("extras.timeline.status.danger", "Failed"),
			current: t("extras.timeline.status.current", "Current")
		};
		return h("div", { className: cx("gds-tl", p.compact && "is-compact", p.className) }, h("ol", {
			className: "gds-tl-list",
			"aria-label": p.label
		}, shown.map(function(it, i) {
			return h("li", {
				key: it.id == null ? i : it.id,
				className: cx("gds-tl-item", it.status && "is-" + it.status)
			}, h("span", {
				className: "gds-tl-mark",
				"aria-hidden": true
			}, it.icon && h(Icon, {
				name: it.icon,
				size: 12
			})), h("div", { className: "gds-tl-body" }, h("div", { className: "gds-tl-head" }, h("strong", { className: "gds-tl-title" }, it.title), it.status && label[it.status] && h("span", { className: "gds-sr" }, " (" + label[it.status] + ")"), it.time && h("time", {
				className: "gds-tl-time",
				dateTime: it.dateTime
			}, it.time)), it.description && h("div", { className: "gds-tl-desc" }, it.description)));
		})), p.limit && items.length > p.limit && h(Button, {
			variant: "ghost",
			size: "sm",
			className: "gds-tl-more",
			"aria-expanded": expanded,
			onClick: function() {
				setExpanded(!expanded);
			}
		}, expanded ? t("extras.timeline.showLess", "Show less") : t("extras.timeline.showMore", "Show more")));
	}
	// core/lib/toast.ts
	const toasts = {
		items: [],
		subs: [],
		id: 0
	};
	function emitToasts() {
		toasts.subs.forEach((f) => {
			f(toasts.items.slice());
		});
	}
	function dismissToast(id) {
		const gone = toasts.items.filter((t) => t.id === id);
		if (!gone.length) return;
		toasts.items = toasts.items.filter((t) => t.id !== id);
		emitToasts();
		if (gone[0].onDismiss) gone[0].onDismiss();
	}
	function toast$1(t) {
		const id = ++toasts.id;
		const item = {
			id,
			tone: "neutral",
			duration: 5e3,
			...typeof t === "string" ? { title: t } : t
		};
		const all = toasts.items.concat(item);
		toasts.items = all.slice(-3);
		emitToasts();
		all.slice(0, -3).forEach((old) => {
			if (old.onDismiss) old.onDismiss();
		});
		if (item.duration !== 1e400) setTimeout(() => {
			dismissToast(id);
		}, item.duration);
		return id;
	}
	// react/components/Toaster/Toaster.ts
	/** Shows a toast and returns its id. `toast.dismiss(id)` closes it; it does nothing when it is already closed. */
	const toast = Object.assign(function(options) {
		return toast$1(options);
	}, { dismiss: dismissToast });
	function Toaster() {
		const t = useT();
		const [items, set] = useState(toasts.items);
		useEffect(function() {
			toasts.subs.push(set);
			return function() {
				toasts.subs = toasts.subs.filter(function(f) {
					return f !== set;
				});
			};
		}, []);
		return h("div", {
			className: "gds-toaster",
			role: "region",
			"aria-label": t("toast.region")
		}, items.map(function(x) {
			const tone = x.tone;
			const action = x.action, title = x.title, description = x.description;
			return h("div", {
				key: x.id,
				role: tone === "danger" ? "alert" : "status",
				className: cx("gds-toast", "gds-toast--" + tone)
			}, tone !== "neutral" && h(Icon, { name: ALERT_ICON[tone] }), h("div", { className: "gds-toast-body" }, h("strong", { className: "gds-toast-title" }, title), description && h("div", { className: "gds-toast-desc" }, description)), action && h(Button, {
				size: "sm",
				onClick: function() {
					action.onClick();
					dismissToast(x.id);
				}
			}, action.label), h("button", {
				type: "button",
				className: "gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon",
				"aria-label": t("toast.dismiss"),
				onClick: function() {
					dismissToast(x.id);
				}
			}, h(Icon, { name: "close" })));
		}));
	}
	// react/components/Toolbar/Toolbar.ts
	function Toolbar(p) {
		const ref = useRef(null), cur = useRef(0);
		const vertical = p.orientation === "vertical";
		function controls() {
			return Array.from(ref.current.querySelectorAll("button:not(:disabled):not([role=\"menuitem\"]), a[href], [role=\"button\"]:not([aria-disabled=\"true\"])"));
		}
		function apply() {
			const list = controls();
			if (cur.current > list.length - 1) cur.current = Math.max(0, list.length - 1);
			list.forEach((el, i) => {
				el.setAttribute("data-v", String(i));
				el.tabIndex = i === cur.current ? 0 : -1;
			});
		}
		useEffect(apply);
		function onKeyDown(e) {
			if (e.defaultPrevented || e.target instanceof Element && e.target.closest("[role=\"menu\"], input, textarea, select, [contenteditable]")) return;
			if ([
				vertical ? "ArrowUp" : "ArrowLeft",
				vertical ? "ArrowDown" : "ArrowRight",
				"Home",
				"End"
			].indexOf(e.key) < 0) return;
			useRoving(controls().map((el, i) => ({ value: i })), cur.current, (v) => {
				cur.current = v;
				apply();
			})(e);
		}
		function onFocus(e) {
			const i = e.target instanceof HTMLElement ? controls().indexOf(e.target) : -1;
			if (i >= 0 && i !== cur.current) {
				cur.current = i;
				apply();
			}
		}
		const kids = react.Children.map(p.children, (c) => {
			return react.isValidElement(c) && c.type === Separator && !c.props.orientation ? react.cloneElement(c, { orientation: vertical ? "horizontal" : "vertical" }) : c;
		});
		return h("div", {
			role: "toolbar",
			"aria-label": p.label,
			"aria-orientation": vertical ? "vertical" : "horizontal",
			className: cx("gds-toolbar", vertical && "gds-toolbar--v", p.className),
			ref,
			onKeyDown,
			onFocus
		}, kids);
	}
	// react/components/Tooltip/Tooltip.ts
	function tipInPortal(node) {
		return react_dom.createPortal(node, document.body);
	}
	function Tooltip(p) {
		const [open, setOpen] = useState(!!p.defaultOpen);
		const [pos, setPos] = useState(null);
		const wrap = useRef(null), timer = useRef(0), auto = useId();
		const bottom = p.side === "bottom";
		useEffect(function() {
			return function() {
				clearTimeout(timer.current);
			};
		}, []);
		useIsoLayoutEffect(function() {
			if (!open) return;
			function place() {
				if (!wrap.current) return;
				const r = wrap.current.getBoundingClientRect();
				const th = wrap.current.closest("[data-gds-theme]"), dn = wrap.current.closest("[data-gds-density]");
				setPos({
					left: r.left + r.width / 2,
					top: bottom ? r.bottom + 6 : r.top - 6,
					theme: th && th.getAttribute("data-gds-theme"),
					density: dn && dn.getAttribute("data-gds-density")
				});
			}
			place();
			window.addEventListener("scroll", place, true);
			window.addEventListener("resize", place);
			return function() {
				window.removeEventListener("scroll", place, true);
				window.removeEventListener("resize", place);
			};
		}, [open, bottom]);
		function show() {
			clearTimeout(timer.current);
			timer.current = setTimeout(function() {
				setOpen(true);
			}, p.delay == null ? 400 : p.delay);
		}
		function hide() {
			clearTimeout(timer.current);
			setOpen(false);
		}
		return h("span", {
			ref: wrap,
			className: "gds-tip-wrap",
			onMouseEnter: show,
			onMouseLeave: hide,
			onFocus: show,
			onBlur: hide,
			onKeyDown: function(e) {
				if (e.key === "Escape") hide();
			}
		}, react.cloneElement(p.children, { "aria-describedby": open ? auto : void 0 }), open && tipInPortal(h("span", {
			id: auto,
			role: "tooltip",
			className: cx("gds-tip", bottom && "is-bottom"),
			"data-gds-theme": pos ? pos.theme || void 0 : void 0,
			"data-gds-density": pos ? pos.density || void 0 : void 0,
			style: pos ? {
				left: pos.left,
				top: pos.top
			} : { visibility: "hidden" }
		}, p.content)));
	}
	// react/components/Transport/Transport.ts
	const AUDIO_ICONS = {
		prev: "skip_previous",
		play: "play_arrow",
		pause: "pause",
		stop: "stop",
		rec: "fiber_manual_record",
		next: "skip_next",
		loop: "repeat"
	};
	function audioGlyph(name) {
		return h(Icon, {
			name: AUDIO_ICONS[name],
			size: 16
		});
	}
	function Transport(p) {
		const t = useT();
		const [playing, setPlaying] = useControlled(p.playing, !!p.defaultPlaying);
		const [rec, setRec] = useControlled(p.recording, !!p.defaultRecording);
		const [loop, setLoop] = useControlled(p.loop, !!p.defaultLoop);
		const dis = p.disabled, size = p.size || "md";
		const has = (n) => (p.controls || [
			"back",
			"record",
			"forward",
			"loop"
		]).indexOf(n) >= 0;
		function togglePlay() {
			const v = !playing;
			setPlaying(v);
			if (p.onPlayingChange) p.onPlayingChange(v);
		}
		function space(e) {
			const el = e.target;
			if (e.key !== " " || dis || !(el instanceof Element) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.closest("button, a, [role=\"button\"]")) return;
			e.preventDefault();
			if (e.type === "keydown" && !e.repeat) togglePlay();
		}
		return h("div", {
			className: cx("gds-transport", p.className),
			onKeyDown: space,
			onKeyUp: space
		}, h(Group, { label: p.label || t("transport.label") }, has("back") && h(Button, {
			size,
			disabled: dis,
			className: "gds-btn--icon",
			"aria-label": t("transport.back"),
			onClick: p.onBack
		}, audioGlyph("prev")), h(Button, {
			size,
			disabled: dis,
			className: "gds-btn--icon gds-tr-play",
			"aria-label": t(playing ? "transport.pause" : "transport.play"),
			onClick: togglePlay
		}, audioGlyph(playing ? "pause" : "play")), h(Button, {
			size,
			disabled: dis,
			className: "gds-btn--icon",
			"aria-label": t("transport.stop"),
			onClick: () => {
				setPlaying(false);
				if (rec) {
					setRec(false);
					if (p.onRecordingChange) p.onRecordingChange(false);
				}
				if (playing && p.onPlayingChange) p.onPlayingChange(false);
				if (p.onStop) p.onStop();
			}
		}, audioGlyph("stop")), has("record") && h(Toggle, {
			size,
			disabled: dis,
			className: "gds-btn--icon gds-tr-rec",
			"aria-label": t("transport.record"),
			pressed: rec,
			onChange: (v) => {
				setRec(v);
				if (p.onRecordingChange) p.onRecordingChange(v);
			}
		}, audioGlyph("rec")), has("forward") && h(Button, {
			size,
			disabled: dis,
			className: "gds-btn--icon",
			"aria-label": t("transport.forward"),
			onClick: p.onForward
		}, audioGlyph("next")), has("loop") && h(Toggle, {
			size,
			disabled: dis,
			className: "gds-btn--icon",
			"aria-label": t("transport.loop"),
			pressed: loop,
			onChange: (v) => {
				setLoop(v);
				if (p.onLoopChange) p.onLoopChange(v);
			}
		}, audioGlyph("loop")), p.time != null && h("output", {
			className: cx("gds-transport-time", "gds-btn--" + size),
			"aria-label": t("transport.position")
		}, audioTime(p.time, true, p.duration))));
	}
	// react/components/Tree/Tree.ts
	function Tree(p) {
		const es = useControlled(p.expanded, p.defaultExpanded || []), expanded = es[0], setExpanded = es[1];
		const ss = useControlled(p.selected, p.defaultSelected != null ? p.defaultSelected : null), selected = ss[0], setSelected = ss[1];
		const fs = useState(null), fid = fs[0], setFid = fs[1];
		const els = useRef({}), ahead = useRef({
			text: "",
			at: 0
		});
		const rows = treeFlat(p.items || [], expanded, 0, null, []);
		const has = function(id) {
			return id != null && rows.some(function(r) {
				return r.node.id === id;
			});
		};
		const tabbable = has(fid) ? fid : has(selected) ? selected : rows[0] && rows[0].node.id;
		const folderIcon = p.folderIcon || "folder", openIcon = p.openIcon || (p.folderIcon ? folderIcon : "folder_open"), fileIcon = p.fileIcon || "description";
		function setOpen(id, want) {
			if (expanded.indexOf(id) >= 0 === want) return;
			const next = want ? expanded.concat(id) : expanded.filter(function(x) {
				return x !== id;
			});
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
			const row = e.target instanceof Element ? e.target.closest("[role=\"treeitem\"]") : null;
			if (!row) return;
			const i = +(row.getAttribute("data-i") || 0), r = rows[i], k = e.key;
			if (!r) return;
			if (k === "ArrowDown") focusRow(rows[Math.min(rows.length - 1, i + 1)]);
			else if (k === "ArrowUp") focusRow(rows[Math.max(0, i - 1)]);
			else if (k === "Home") focusRow(rows[0]);
			else if (k === "End") focusRow(rows[rows.length - 1]);
			else if (k === "ArrowRight") {
				if (!r.folder) return;
				if (!r.open) setOpen(r.node.id, true);
				else if (rows[i + 1] && rows[i + 1].parentId === r.node.id) focusRow(rows[i + 1]);
			} else if (k === "ArrowLeft") {
				if (r.folder && r.open) setOpen(r.node.id, false);
				else if (r.level > 0) focusRow(rows.filter(function(x) {
					return x.node.id === r.parentId;
				})[0]);
			} else if (k === "Enter" || k === " ") activate(r);
			else if (k === "*") {
				const next = expanded.slice();
				rows.forEach(function(x) {
					if (x.folder && x.level === r.level && x.parentId === r.parentId && next.indexOf(x.node.id) < 0) next.push(x.node.id);
				});
				setExpanded(next);
				if (p.onExpandedChange) p.onExpandedChange(next);
			} else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
				const now = Date.now(), a = ahead.current;
				a.text = now - a.at > 600 ? k : a.text + k;
				a.at = now;
				const q = norm(a.text), start = a.text.length === 1 ? i + 1 : i;
				let hit;
				for (let s = 0; s < rows.length && !hit; s++) {
					const c = rows[(start + s) % rows.length];
					if (norm(c.node.label).indexOf(q) === 0) hit = c;
				}
				focusRow(hit);
			} else return;
			e.preventDefault();
		}
		return h("div", {
			role: "tree",
			"aria-label": p.label,
			className: cx("gds-tree", p.className),
			onKeyDown
		}, rows.map(function(r, i) {
			const n = r.node, sel = n.id === selected;
			return h("div", {
				key: n.id,
				role: "treeitem",
				"data-i": i,
				tabIndex: n.id === tabbable ? 0 : -1,
				"aria-level": r.level + 1,
				"aria-posinset": r.pos,
				"aria-setsize": r.size,
				"aria-expanded": r.folder ? r.open : void 0,
				"aria-selected": sel,
				"aria-disabled": n.disabled || void 0,
				className: cx("gds-tree-item", sel && "is-selected"),
				style: { "--lvl": r.level },
				ref: function(el) {
					if (el) els.current[n.id] = el;
					else delete els.current[n.id];
				},
				onFocus: function(e) {
					if (e.target === e.currentTarget) setFid(n.id);
				},
				onClick: function() {
					activate(r);
				}
			}, r.folder ? h("span", {
				className: "gds-tree-caret",
				onClick: function(e) {
					e.stopPropagation();
					setFid(n.id);
					if (els.current[n.id]) els.current[n.id].focus();
					setOpen(n.id, !r.open);
				}
			}, h(Icon, {
				name: r.open ? "arrow_drop_down" : "arrow_right",
				size: 20
			})) : h("span", { className: "gds-tree-caret" }), h(Icon, {
				name: n.icon || (r.folder ? r.open ? openIcon : folderIcon : fileIcon),
				className: "gds-tree-icon"
			}), h("span", { className: "gds-tree-label" }, p.renderLabel ? p.renderLabel(n) : n.label));
		}));
	}
	// react/components/Waveform/Waveform.ts
	const AUDIO_RULER = [
		1,
		2,
		5,
		10,
		15,
		30,
		60,
		120,
		300,
		600,
		1800,
		3600
	];
	function Waveform(p) {
		const tr = useT();
		const dur = Math.max(.001, p.duration);
		const pairs = p.format === "pairs";
		const step = p.step || 1, height = p.height || 96;
		const [rawTime, setTime] = useControlled(p.value, p.defaultValue || 0), time = audioClamp(rawTime, 0, dur);
		const [sel, setSel] = useControlled(p.selection, p.defaultSelection || null);
		const [w, setW] = useState(600);
		const track = useRef(null), drag = useRef(null), anchor = useRef(null);
		useEffect(() => {
			const el = track.current;
			setW(el.clientWidth || 600);
			const ro = new ResizeObserver(() => {
				setW(el.clientWidth || 600);
			});
			ro.observe(el);
			return () => {
				ro.disconnect();
			};
		}, []);
		function seek(t) {
			t = audioClamp(t, 0, dur);
			if (t === time) return;
			setTime(t);
			if (p.onChange) p.onChange(t);
		}
		function pick(a, b) {
			const next = a == null ? null : {
				start: Math.min(a, b),
				end: Math.max(a, b)
			};
			setSel(next);
			if (p.onSelectionChange) p.onSelectionChange(next);
		}
		function at(e) {
			const r = track.current.getBoundingClientRect();
			return audioClamp((e.clientX - r.left) / r.width, 0, 1) * dur;
		}
		const cols = Math.max(1, Math.floor(w / 3)), mid = height / 2;
		let path = "";
		const count = pairs ? Math.floor(p.peaks.length / 2) : p.peaks.length;
		for (let c = 0; c < cols && count; c++) {
			const a = Math.floor(c * count / cols), b = Math.max(a + 1, Math.floor((c + 1) * count / cols));
			let lo = 0, hi = 0;
			for (let i = a; i < b && i < count; i++) {
				const mn = pairs ? p.peaks[i * 2] : -Math.abs(p.peaks[i]), mx = pairs ? p.peaks[i * 2 + 1] : Math.abs(p.peaks[i]);
				if (mn < lo) lo = mn;
				if (mx > hi) hi = mx;
			}
			let y1 = mid - audioClamp(hi, 0, 1) * (mid - 1), y2 = mid - audioClamp(lo, -1, 0) * (mid - 1);
			if (y2 - y1 < 1) {
				y1 = mid - .5;
				y2 = mid + .5;
			}
			path += "M" + (c * 3 + 1.5) + " " + y1.toFixed(1) + "V" + y2.toFixed(1);
		}
		const span = AUDIO_RULER.find((s) => s / dur * w >= 72) || AUDIO_RULER[AUDIO_RULER.length - 1];
		const marks = [];
		for (let t = 0; t <= dur + 1e-6; t += span) marks.push(t);
		const pct = (t) => t / dur * 100 + "%";
		const text = sel ? tr("waveform.valueSelection", {
			time: audioTime(time, false, dur),
			total: audioTime(dur, false, dur),
			start: audioTime(sel.start, false, dur),
			end: audioTime(sel.end, false, dur)
		}) : tr("waveform.value", {
			time: audioTime(time, false, dur),
			total: audioTime(dur, false, dur)
		});
		function key(e) {
			const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
			let t;
			if (e.key === "Escape") {
				if (sel) {
					e.preventDefault();
					pick(null);
				}
				return;
			}
			if (dir) t = time + dir * step;
			else if (e.key === "PageUp" || e.key === "PageDown") t = time + (e.key === "PageUp" ? 10 : -10) * step;
			else if (e.key === "Home") t = 0;
			else if (e.key === "End") t = dur;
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
		const style = { "--h": height + "px" };
		return h("div", {
			className: cx("gds-wave", p.disabled && "is-disabled", p.className),
			style
		}, h("div", {
			ref: track,
			role: "slider",
			tabIndex: p.disabled ? -1 : 0,
			className: "gds-wave-track",
			id: p.id,
			"aria-label": p.label || tr("waveform.label"),
			"aria-valuemin": 0,
			"aria-valuemax": dur,
			"aria-valuenow": Math.round(time * 100) / 100,
			"aria-valuetext": text,
			"aria-disabled": p.disabled || void 0,
			onPointerDown: (e) => {
				if (p.disabled || e.button !== 0) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				const inRuler = e.clientY - track.current.getBoundingClientRect().top < 22, t = at(e);
				drag.current = {
					x: e.clientX,
					t0: t,
					select: !!p.selectable && !inRuler,
					moved: false
				};
				anchor.current = null;
				seek(t);
			},
			onPointerMove: (e) => {
				const d = drag.current;
				if (!d) return;
				const t = at(e);
				if (d.select) {
					if (!d.moved && Math.abs(e.clientX - d.x) < 4) return;
					d.moved = true;
					pick(d.t0, t);
				} else seek(t);
			},
			onPointerUp: () => {
				const d = drag.current;
				drag.current = null;
				if (d && d.select && !d.moved && sel) pick(null);
			},
			onPointerCancel: () => {
				drag.current = null;
			},
			onKeyDown: (e) => {
				if (!p.disabled) key(e);
			},
			onBlur: () => {
				anchor.current = null;
			}
		}, h("div", {
			className: "gds-wave-ruler",
			"aria-hidden": true
		}, marks.map((m) => {
			return h("span", {
				key: m,
				className: "gds-wave-mark",
				style: { left: pct(m) }
			}, h("i"), h("em", null, audioTime(m, false, dur)));
		}), sel && h("div", {
			className: "gds-wave-sel is-ruler",
			style: {
				left: pct(sel.start),
				width: (sel.end - sel.start) / dur * 100 + "%"
			}
		})), h("div", {
			className: "gds-wave-plot",
			"aria-hidden": true
		}, sel && h("div", {
			className: "gds-wave-sel",
			style: {
				left: pct(sel.start),
				width: (sel.end - sel.start) / dur * 100 + "%"
			}
		}), h("svg", {
			className: "gds-wave-base",
			width: w,
			height,
			viewBox: "0 0 " + w + " " + height,
			focusable: "false"
		}, h("line", {
			className: "gds-wave-zero",
			x1: 0,
			x2: w,
			y1: mid,
			y2: mid
		}), h("path", { d: path })), h("svg", {
			className: "gds-wave-played",
			width: w,
			height,
			viewBox: "0 0 " + w + " " + height,
			focusable: "false",
			style: { clipPath: "inset(0 " + (100 - time / dur * 100) + "% 0 0)" }
		}, h("path", { d: path })), h("span", {
			className: "gds-wave-head",
			style: { left: pct(time) }
		}, h("i")))), p.showTime !== false && h("div", {
			className: "gds-wave-foot",
			"aria-hidden": true
		}, h("output", null, audioTime(time, true, dur)), sel && h("output", null, tr("waveform.range", {
			start: audioTime(sel.start, true, dur),
			end: audioTime(sel.end, true, dur)
		}))));
	}
	// react/components/WeekView/WeekView.ts
	function WeekView(p) {
		const t = useT(), locale = useLocale(p.locale), ws = p.weekStart || 0, now = useSchedNow(p.now);
		const base = schedDay(schedDate(p.date) || /* @__PURE__ */ new Date());
		const first = addDays(base, -((base.getDay() - ws + 7) % 7));
		const wd = new Intl.DateTimeFormat(locale, { weekday: "short" }), dn = new Intl.DateTimeFormat(locale, { day: "numeric" });
		const full = new Intl.DateTimeFormat(locale, {
			weekday: "long",
			day: "numeric",
			month: "long"
		});
		const cols = [];
		for (let i = 0; i < 7; i++) {
			const d = addDays(first, i), today = sameDay(d, now);
			cols.push({
				key: toISO(d),
				date: d,
				today,
				aria: full.format(d),
				head: h(react.Fragment, null, h("span", { className: "gds-sched-wd" }, wd.format(d)), h("span", { className: "gds-sched-dn gds-tnum" }, dn.format(d)))
			});
		}
		return h(SchedGrid, {
			...p,
			cols,
			items: schedNorm(p.events),
			now,
			label: p.label || t("schedule.weekLabel", "Week schedule")
		});
	}
	// react/components/XYPad/XYPad.ts
	function XYPad(p) {
		const t = useT();
		const xmin = p.xMin != null ? p.xMin : -100, xmax = p.xMax != null ? p.xMax : 100;
		const ymin = p.yMin != null ? p.yMin : 0, ymax = p.yMax != null ? p.yMax : 100;
		const step = p.step || 1, big = p.bigStep || step * 10, size = p.size || 200;
		const def = p.defaultValue || {
			x: audioClamp(0, xmin, xmax),
			y: ymin
		};
		const [v, setV] = useControlled(p.value, def);
		const xl = p.xLabel || t("xy.pan"), yl = p.yLabel || t("xy.send");
		const fx = p.formatX || (xmin === -100 && xmax === 100 ? (n) => audioPan(n, t) : (n) => String(n));
		const fy = p.formatY || ((n) => n + "%");
		const surf = useRef(null), drag = useRef(false);
		function commit(x, y) {
			x = audioSnap(x, xmin, xmax, step);
			y = audioSnap(y, ymin, ymax, step);
			if (x === v.x && y === v.y) return;
			const next = {
				x,
				y
			};
			setV(next);
			if (p.onChange) p.onChange(next);
		}
		function from(e) {
			const r = surf.current.getBoundingClientRect();
			commit(xmin + audioClamp((e.clientX - r.left) / r.width, 0, 1) * (xmax - xmin), ymin + audioClamp(1 - (e.clientY - r.top) / r.height, 0, 1) * (ymax - ymin));
		}
		const left = (v.x - xmin) / (xmax - xmin) * 100 + "%", top = (1 - (v.y - ymin) / (ymax - ymin)) * 100 + "%";
		const text = xl + " " + fx(v.x) + ", " + yl + " " + fy(v.y);
		const style = { "--s": size + "px" };
		return h("div", {
			className: cx("gds-xy", p.disabled && "is-disabled", p.className),
			style
		}, h("div", {
			ref: surf,
			role: "slider",
			tabIndex: p.disabled ? -1 : 0,
			className: "gds-xy-pad",
			id: p.id,
			"aria-label": p.label || t("xy.label", {
				x: xl,
				y: yl.toLowerCase()
			}),
			"aria-valuemin": xmin,
			"aria-valuemax": xmax,
			"aria-valuenow": v.x,
			"aria-valuetext": text,
			"aria-disabled": p.disabled || void 0,
			onPointerDown: (e) => {
				if (p.disabled || e.button !== 0) return;
				e.currentTarget.setPointerCapture(e.pointerId);
				drag.current = true;
				from(e);
			},
			onPointerMove: (e) => {
				if (drag.current) from(e);
			},
			onPointerUp: () => {
				drag.current = false;
			},
			onPointerCancel: () => {
				drag.current = false;
			},
			onKeyDown: (e) => {
				if (p.disabled) return;
				const s = e.shiftKey ? big : step;
				let dx = 0, dy = 0;
				if (e.key === "ArrowRight") dx = s;
				else if (e.key === "ArrowLeft") dx = -s;
				else if (e.key === "ArrowUp") dy = s;
				else if (e.key === "ArrowDown") dy = -s;
				else if (e.key === "Home") {
					e.preventDefault();
					commit(def.x, def.y);
					return;
				} else return;
				e.preventDefault();
				commit(audioClamp(v.x + dx, xmin, xmax), audioClamp(v.y + dy, ymin, ymax));
			},
			onDoubleClick: () => {
				if (!p.disabled) commit(def.x, def.y);
			}
		}, h("span", {
			className: "gds-xy-q",
			"aria-hidden": true
		}), h("span", {
			className: "gds-xy-h",
			"aria-hidden": true,
			style: { top }
		}), h("span", {
			className: "gds-xy-v",
			"aria-hidden": true,
			style: { left }
		}), h("span", {
			className: "gds-xy-dot",
			"aria-hidden": true,
			style: {
				left,
				top
			}
		})), p.showValue !== false && h("div", { className: "gds-xy-vals" }, h("output", null, h("span", null, xl), fx(v.x)), h("output", null, h("span", null, yl), fy(v.y))));
	}
	// react/index.ts
	var react_exports = /* @__PURE__ */ __exportAll({
		Accordion: () => Accordion,
		ActionSheet: () => ActionSheet,
		Agenda: () => Agenda,
		Alert: () => Alert,
		AlertDialog: () => AlertDialog,
		AppBar: () => AppBar,
		AppShell: () => AppShell,
		Avatar: () => Avatar,
		Badge: () => Badge,
		Banner: () => Banner,
		BarChart: () => BarChart,
		BottomSheet: () => BottomSheet,
		Breadcrumb: () => Breadcrumb,
		Button: () => Button,
		Calendar: () => CalendarBox,
		Card: () => Card,
		CardGrid: () => CardGrid,
		Carousel: () => Carousel,
		ChannelStrip: () => ChannelStrip,
		ChatComposer: () => ChatComposerExport,
		ChatMessage: () => ChatMessageExport,
		ChatThread: () => ChatThread,
		CodeBlock: () => CodeBlock,
		Command: () => Command,
		CommandDialog: () => CommandDialog,
		ContextMenu: () => ContextMenu,
		DataList: () => DataList,
		DayView: () => DayView,
		Dialog: () => Dialog,
		DownloadButton: () => DownloadButton,
		DropdownMenu: () => DropdownMenu,
		EmptyState: () => EmptyState,
		Fader: () => Fader,
		FlowGraph: () => FlowGraph,
		Form: () => FormExport,
		GridProvider: () => GridProvider,
		Group: () => Group,
		HoldButton: () => HoldButton,
		HoverCard: () => HoverCard,
		Icon: () => Icon,
		IconButton: () => IconButton,
		Input: () => Input,
		InputCheckbox: () => InputCheckbox,
		InputChoice: () => InputChoice,
		InputColor: () => InputColor,
		InputCombobox: () => InputCombobox,
		InputDate: () => InputDate,
		InputDateRange: () => InputDateRange,
		InputEmail: () => InputEmail,
		InputFile: () => InputFile,
		InputMask: () => InputMask,
		InputMultiSelect: () => InputMultiSelect,
		InputNumber: () => InputNumber,
		InputOTP: () => InputOTP,
		InputPassword: () => InputPassword,
		InputPhoto: () => InputPhoto,
		InputRadio: () => InputRadio,
		InputSearch: () => InputSearch,
		InputSelect: () => InputSelect,
		InputSlider: () => InputSlider,
		InputSwitch: () => InputSwitch,
		InputTel: () => InputTel,
		InputTextArea: () => InputTextArea,
		InputTime: () => InputTime,
		InputUrl: () => InputUrl,
		InstallPrompt: () => InstallPrompt,
		Kanban: () => Kanban,
		Knob: () => Knob,
		LineChart: () => LineChart,
		List: () => List,
		Menubar: () => Menubar,
		Meter: () => Meter,
		MonthView: () => MonthView,
		NavigationMenu: () => NavigationMenu,
		NotificationBell: () => NotificationBell,
		NotificationCenter: () => NotificationCenter,
		NotificationPrompt: () => NotificationPrompt,
		Pad: () => Pad,
		PadGrid: () => PadGrid,
		PageHeader: () => PageHeader,
		Pagination: () => Pagination,
		PixPayment: () => PixPayment,
		Popover: () => Popover,
		Progress: () => Progress,
		QrCode: () => QrCode,
		Resizable: () => Resizable,
		ResizablePanel: () => ResizablePanel,
		ScheduleToolbar: () => ScheduleToolbar,
		SegmentedControl: () => SegmentedControl,
		SendMatrix: () => SendMatrix,
		Separator: () => Separator,
		Sheet: () => Sheet,
		Sidebar: () => Sidebar,
		Skeleton: () => Skeleton,
		Sortable: () => Sortable,
		Sparkline: () => Sparkline,
		Spectrum: () => Spectrum,
		Spinner: () => Spinner,
		Stat: () => Stat,
		Stepper: () => Stepper,
		TabBar: () => TabBar,
		Table: () => Table,
		TableToolbar: () => TableToolbar,
		Tabs: () => Tabs,
		TilePicker: () => TilePicker,
		Timeline: () => Timeline,
		Toaster: () => Toaster,
		Toggle: () => Toggle,
		ToggleGroup: () => ToggleGroup,
		Toolbar: () => Toolbar,
		Tooltip: () => Tooltip,
		Transport: () => Transport,
		Tree: () => Tree,
		Waveform: () => Waveform,
		WeekView: () => WeekView,
		XYPad: () => XYPad,
		createForm: () => createForm,
		defineMasks: () => defineMasks,
		fmt: () => gridFmt,
		formatCep: () => formatCep,
		formatCnpj: () => formatCnpj,
		formatCpf: () => formatCpf,
		formatPhone: () => formatPhone,
		iconNames: () => iconNames,
		isCnpj: () => isCnpj,
		isCpf: () => isCpf,
		pixCrc16: () => pixCrc16,
		pixPayload: () => pixPayload,
		pwa: () => pwa,
		strings: () => gridStrings,
		toast: () => toast,
		useField: () => useField,
		useForm: () => useForm
	});
	// react/global.ts
	window.Grid = Object.assign(window.Grid || {}, react_exports);
})(React, ReactDOM);
