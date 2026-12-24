/* @ds-bundle: {"format":4,"namespace":"Grid","components":[{"name":"Accordion"},{"name":"ActionSheet"},{"name":"ActionSheetTrigger"},{"name":"Agenda"},{"name":"Alert"},{"name":"AlertActions"},{"name":"AlertContent"},{"name":"AlertTitle"},{"name":"Anchor"},{"name":"AnchorContent"},{"name":"AnchorTrigger"},{"name":"AppBar"},{"name":"AppShell"},{"name":"AppShellActions"},{"name":"AppShellAside"},{"name":"AppShellContent"},{"name":"AppShellFooter"},{"name":"AppShellHeader"},{"name":"AppShellSearch"},{"name":"AppShellTabBar"},{"name":"Avatar"},{"name":"Badge"},{"name":"Banner"},{"name":"BannerActions"},{"name":"BannerContent"},{"name":"BannerTitle"},{"name":"BarChart"},{"name":"BottomSheet"},{"name":"BottomSheetContent"},{"name":"BottomSheetFooter"},{"name":"BottomSheetHeader"},{"name":"BottomSheetTitle"},{"name":"BottomSheetTrigger"},{"name":"Breadcrumb"},{"name":"Button"},{"name":"Calendar"},{"name":"Card"},{"name":"CardActions"},{"name":"CardContent"},{"name":"CardDescription"},{"name":"CardFooter"},{"name":"CardHeader"},{"name":"CardTitle"},{"name":"Carousel"},{"name":"ChannelStrip"},{"name":"ChatComposer"},{"name":"ChatMessage"},{"name":"ChatThread"},{"name":"ChatThreadEmpty"},{"name":"ChatThreadFooter"},{"name":"CodeBlock"},{"name":"CodeEditor"},{"name":"Command"},{"name":"CommandEmpty"},{"name":"CommandTrigger"},{"name":"Confirm"},{"name":"ConfirmTrigger"},{"name":"DataList"},{"name":"DayView"},{"name":"Dialog"},{"name":"DialogContent"},{"name":"DialogDescription"},{"name":"DialogFooter"},{"name":"DialogHeader"},{"name":"DialogTitle"},{"name":"DialogTrigger"},{"name":"DownloadButton"},{"name":"EmptyState"},{"name":"EmptyStateActions"},{"name":"EmptyStateDescription"},{"name":"EmptyStateTitle"},{"name":"Fader"},{"name":"FlowGraph"},{"name":"Form"},{"name":"Group"},{"name":"HoldButton"},{"name":"HoverCard"},{"name":"HoverCardContent"},{"name":"HoverCardTrigger"},{"name":"IconButton"},{"name":"Input"},{"name":"InputCheckbox"},{"name":"InputColor"},{"name":"InputCombobox"},{"name":"InputComboboxEmpty"},{"name":"InputDate"},{"name":"InputDateRange"},{"name":"InputEmail"},{"name":"InputFile"},{"name":"InputMask"},{"name":"InputMultiSelect"},{"name":"InputMultiSelectEmpty"},{"name":"InputNumber"},{"name":"InputOTP"},{"name":"InputPassword"},{"name":"InputPhoto"},{"name":"InputRadio"},{"name":"InputSearch"},{"name":"InputSelect"},{"name":"InputSlider"},{"name":"InputSwitch"},{"name":"InputTel"},{"name":"InputTextArea"},{"name":"InputTime"},{"name":"InputUrl"},{"name":"InstallPrompt"},{"name":"Kanban"},{"name":"KeyboardShortcuts"},{"name":"KeyboardShortcutsTrigger"},{"name":"Knob"},{"name":"LineChart"},{"name":"List"},{"name":"ListActions"},{"name":"ListLeading"},{"name":"ListRow"},{"name":"ListTrailing"},{"name":"LogView"},{"name":"Menu"},{"name":"MenuContent"},{"name":"MenuTrigger"},{"name":"Menubar"},{"name":"Meter"},{"name":"MonthView"},{"name":"NavigationMenu"},{"name":"NotificationBell"},{"name":"NotificationCenter"},{"name":"NotificationPrompt"},{"name":"Pad"},{"name":"PageHeader"},{"name":"PageHeaderActions"},{"name":"PageHeaderDescription"},{"name":"PageHeaderTitle"},{"name":"Pagination"},{"name":"PixPayment"},{"name":"Popover"},{"name":"PopoverContent"},{"name":"PopoverTrigger"},{"name":"Progress"},{"name":"Prose"},{"name":"QrCode"},{"name":"Resizable"},{"name":"ResizablePanel"},{"name":"ScheduleToolbar"},{"name":"SegmentedControl"},{"name":"SendMatrix"},{"name":"Separator"},{"name":"Sidebar"},{"name":"SidebarFooter"},{"name":"SidebarHeader"},{"name":"Skeleton"},{"name":"Sortable"},{"name":"Sparkline"},{"name":"Spectrum"},{"name":"Spinner"},{"name":"Stat"},{"name":"Stepper"},{"name":"TabBar"},{"name":"Table"},{"name":"TableEmpty"},{"name":"TableToolbar"},{"name":"Tabs"},{"name":"TilePicker"},{"name":"Timeline"},{"name":"Toast"},{"name":"Toggle"},{"name":"ToggleGroup"},{"name":"Toolbar"},{"name":"Tooltip"},{"name":"Transport"},{"name":"Tree"},{"name":"Waveform"},{"name":"WeekView"},{"name":"XYPad"}]} */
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
	// packages/web/src/i18n.ts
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
			"shortcuts.title",
			"Keyboard shortcuts",
			"Atalhos de teclado"
		],
		[
			"shortcuts.general",
			"General",
			"Geral"
		],
		[
			"shortcuts.or",
			"or",
			"ou"
		],
		[
			"shortcuts.then",
			"then",
			"depois"
		],
		[
			"shortcuts.key.cmd",
			"Command",
			"Command"
		],
		[
			"shortcuts.key.ctrl",
			"Control",
			"Control"
		],
		[
			"shortcuts.key.alt",
			"Option",
			"Option"
		],
		[
			"shortcuts.key.shift",
			"Shift",
			"Shift"
		],
		[
			"shortcuts.key.enter",
			"Enter",
			"Enter"
		],
		[
			"shortcuts.key.up",
			"Up arrow",
			"Seta para cima"
		],
		[
			"shortcuts.key.down",
			"Down arrow",
			"Seta para baixo"
		],
		[
			"shortcuts.key.left",
			"Left arrow",
			"Seta para a esquerda"
		],
		[
			"shortcuts.key.right",
			"Right arrow",
			"Seta para a direita"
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
			"sidebar.collapse",
			"Collapse sidebar",
			"Recolher barra lateral"
		],
		[
			"sidebar.expand",
			"Expand sidebar",
			"Expandir barra lateral"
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
			"appShell.aside",
			"Side panel",
			"Painel lateral"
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
			"appShell.skip",
			"Skip to content",
			"Pular para o conteúdo"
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
			"extras.confirm.error",
			"Something went wrong. Try again.",
			"Algo deu errado. Tente novamente."
		],
		[
			"extras.confirm.cancel",
			"Cancel",
			"Cancelar"
		],
		[
			"extras.confirm.confirm",
			"Confirm",
			"Confirmar"
		],
		[
			"extras.confirm.ok",
			"OK",
			"OK"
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
			"logView.label",
			"Log",
			"Registro"
		],
		[
			"logView.time",
			"Time",
			"Hora"
		],
		[
			"logView.level",
			"Level",
			"Nível"
		],
		[
			"logView.message",
			"Message",
			"Mensagem"
		],
		[
			"logView.empty",
			"No entries",
			"Nenhuma entrada"
		],
		[
			"logView.filter",
			"Filter by level",
			"Filtrar por nível"
		],
		[
			"logView.filter.all",
			"All",
			"Tudo"
		],
		[
			"logView.filter.warning",
			"Warnings",
			"Avisos"
		],
		[
			"logView.filter.danger",
			"Errors",
			"Erros"
		],
		[
			"logView.level.info",
			"info",
			"info"
		],
		[
			"logView.level.success",
			"ok",
			"ok"
		],
		[
			"logView.level.warning",
			"warn",
			"aviso"
		],
		[
			"logView.level.danger",
			"error",
			"erro"
		],
		[
			"logView.newEntries",
			"{n} new, go to end",
			"{n} novas, ir para o fim"
		],
		[
			"logView.newEntries.one",
			"1 new, go to end",
			"1 nova, ir para o fim"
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
			"extras.chat.toEnd",
			"Go to the latest message",
			"Ir para a mensagem mais recente"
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
			"extras.code.line",
			"Line {n}",
			"Linha {n}"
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
	function buildStringTable(column) {
		const strings = {};
		for (const row of STRINGS) strings[row[0]] = row[column];
		return strings;
	}
	const STR_EN = buildStringTable(1);
	const gridStrings = {
		en: STR_EN,
		ptBR: buildStringTable(2)
	};
	function gridFmt(template, values) {
		return String(template).replace(/\{(\w+)\}/g, (match, name) => {
			const value = values ? values[name] : void 0;
			return value === null || value === void 0 ? match : String(value);
		});
	}
	function notifyPlural(t, key, count, one, other) {
		if (count === 1) return gridFmt(t(`${key}.one`, one), { n: count });
		return gridFmt(t(key, other), { n: count });
	}
	// packages/web/src/icon-names.ts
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
		"left_panel_close",
		"left_panel_open",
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
	// packages/web/src/icons.ts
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
	/**
	* The names that autocomplete: the short Grid names
	* and the ones in the icon font list of `packages/web/base.css`.
	*/
	const iconNames = [...Object.keys(ICONS), ...fontIconNames];
	const ICON_GLYPHS = ICONS;
	function iconGlyph(name) {
		var _ICON_GLYPHS$name;
		return (_ICON_GLYPHS$name = ICON_GLYPHS[name]) !== null && _ICON_GLYPHS$name !== void 0 ? _ICON_GLYPHS$name : name;
	}
	// packages/web/src/utils.ts
	function cx(...names) {
		return names.filter(Boolean).join(" ");
	}
	function omit(source, keys) {
		const skipped = new Set(keys);
		const result = {};
		for (const [key, value] of Object.entries(source)) if (!skipped.has(key)) result[key] = value;
		return result;
	}
	function pad(value) {
		return (value < 10 ? "0" : "") + value;
	}
	function clamp(value) {
		return Math.max(0, Math.min(1, value));
	}
	function norm(value) {
		return String(value).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
	}
	// packages/react/src/shared/react.ts
	const h = react.createElement;
	const useEffect = react.useEffect;
	const useId = react.useId;
	const useRef = react.useRef;
	const useState = react.useState;
	// packages/react/src/shared/icon.ts
	/** A Material Symbols Sharp glyph. Hidden from assistive tech: put a label on the control around it. */
	function Icon(props) {
		const { className, name, size } = props;
		const glyph = iconGlyph(name);
		return h("span", {
			"aria-hidden": true,
			className: cx("gds-icon", className),
			style: size ? { fontSize: size } : void 0
		}, glyph);
	}
	function renderIcon(icon, size) {
		if (!icon) return null;
		if (typeof icon === "string") return h(Icon, {
			name: icon,
			size
		});
		return h("span", {
			"aria-hidden": true,
			className: "gds-icon-node"
		}, icon);
	}
	// packages/web/src/code.ts
	function codeLineStart(value, pos) {
		if (pos <= 0) return 0;
		return value.lastIndexOf("\n", pos - 1) + 1;
	}
	function codeLinesOf(value, start, end) {
		const from = codeLineStart(value, start);
		const last = end > start && value[end - 1] === "\n" ? end - 1 : end;
		const lineEnd = value.indexOf("\n", last);
		return {
			from,
			to: lineEnd < 0 ? value.length : lineEnd
		};
	}
	function codeLineCount(value) {
		let count = 1;
		for (let index = value.indexOf("\n"); index >= 0; index = value.indexOf("\n", index + 1)) count++;
		return count;
	}
	function codeShift(starts, deltas, pos) {
		let result = pos;
		for (let index = 0; index < starts.length; index++) if (starts[index] < pos) result += Math.max(deltas[index], starts[index] - pos);
		return result;
	}
	function codeMapLines(value, start, end, change) {
		const range = codeLinesOf(value, start, end);
		const lines = value.slice(range.from, range.to).split("\n");
		const starts = [];
		const deltas = [];
		let offset = range.from;
		const next = lines.map((line) => {
			const result = change(line);
			starts.push(offset);
			deltas.push(result.length - line.length);
			offset += line.length + 1;
			return result;
		});
		return {
			end: codeShift(starts, deltas, end),
			start: codeShift(starts, deltas, start),
			value: value.slice(0, range.from) + next.join("\n") + value.slice(range.to)
		};
	}
	/**
	* Tab: with a caret or a selection inside one line, replaces the selection with `size` spaces.
	* With a selection over several lines, indents each non-empty line.
	*/
	function codeIndent(value, start, end, size) {
		const pad = " ".repeat(size);
		if (!value.slice(start, end).includes("\n")) return {
			end: start + size,
			start: start + size,
			value: value.slice(0, start) + pad + value.slice(end)
		};
		return codeMapLines(value, start, end, (line) => {
			return line ? pad + line : line;
		});
	}
	/** Shift+Tab: removes up to `size` spaces, or one tab, from the start of each selected line (or the caret line). */
	function codeOutdent(value, start, end, size) {
		const space = new RegExp("^ {1," + size + "}|^\\t");
		return codeMapLines(value, start, end, (line) => {
			return line.replace(space, "");
		});
	}
	/** Enter: breaks the line and keeps the whitespace the line starts with, up to the caret. */
	function codeNewline(value, start, end) {
		var _exec;
		const lineStart = codeLineStart(value, start);
		const insert = "\n" + ((_exec = /^[ \t]*/.exec(value.slice(lineStart, start))) !== null && _exec !== void 0 ? _exec : [""])[0];
		return {
			end: start + insert.length,
			start: start + insert.length,
			value: value.slice(0, start) + insert + value.slice(end)
		};
	}
	/** The smallest replacement that turns `before` into `after`. */
	function codeDiff(before, after) {
		const limit = Math.min(before.length, after.length);
		let head = 0;
		while (head < limit && before[head] === after[head]) head++;
		let tail = 0;
		while (tail < limit - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
		return {
			end: before.length - tail,
			insert: after.slice(head, after.length - tail),
			start: head
		};
	}
	// packages/web/src/forms.ts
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
		checking: false,
		error: "",
		submitting: false
	};
	function isFormStandardSchema(source) {
		if (!source || typeof source !== "object" || !("~standard" in source)) return false;
		const standard = source["~standard"];
		if (!standard) return false;
		return typeof standard.validate === "function";
	}
	function formSource(source) {
		if (isFormStandardSchema(source)) return {
			shape: null,
			std: source["~standard"]
		};
		return {
			shape: source,
			std: null
		};
	}
	function formHas(object, key) {
		return Object.prototype.hasOwnProperty.call(object, key);
	}
	function isFormEmpty(value) {
		const isMissing = value === null || value === void 0;
		const isFalse = value === false;
		const isBlank = typeof value === "string" && !value.trim();
		const isEmptyList = Array.isArray(value) && !value.length;
		return isMissing || isFalse || isBlank || isEmptyList;
	}
	function formJoin(prefix, name) {
		if (!prefix) return name;
		return prefix + (name.charAt(0) === "[" ? "" : ".") + name;
	}
	function getFormParts(path) {
		return String(path).replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean).map((part) => /^\d+$/.test(part) ? Number(part) : part);
	}
	function formGet(object, path) {
		let current = object;
		for (const part of getFormParts(path)) {
			if (typeof current !== "object") return;
			if (current === null) return;
			current = Reflect.get(current, part);
		}
		return current;
	}
	function formPut(object, path, value) {
		const parts = getFormParts(path);
		let current = object;
		for (let i = 0; i < parts.length - 1; i++) {
			const child = Reflect.get(current, parts[i]);
			if (child === null || child === void 0) {
				const isNextIndex = typeof parts[i + 1] === "number";
				Reflect.set(current, parts[i], isNextIndex ? [] : {});
			}
			current = Reflect.get(current, parts[i]);
		}
		Reflect.set(current, parts[parts.length - 1], value);
	}
	function parseFormRegExp(source) {
		if (source instanceof RegExp) return source;
		try {
			return new RegExp(source);
		} catch (_unused) {
			return null;
		}
	}
	function formRule(key, config) {
		if (config === null || config === void 0 || config === false) return null;
		if (config === true) return {};
		if (key === "pattern") {
			const isObject = typeof config === "object";
			const isRegExp = config instanceof RegExp;
			const regExp = parseFormRegExp(isObject && !isRegExp ? config.value : config);
			if (!regExp) return null;
			let message;
			if (typeof config === "object" && "message" in config) message = config.message;
			return {
				message,
				value: regExp
			};
		}
		if (typeof config === "string") {
			if (key === "required" || key === "email") return { message: config };
			return { value: config };
		}
		if (typeof config === "number" || config instanceof RegExp) return { value: config };
		return config;
	}
	function formCompare(value, bound) {
		if (typeof bound === "string") {
			const text = String(value);
			if (text < bound) return -1;
			return text > bound ? 1 : 0;
		}
		const number = Number(value);
		if (isNaN(number)) return 0;
		if (number < bound) return -1;
		return number > bound ? 1 : 0;
	}
	function getFormSyncError(rules, value, t) {
		if (!rules) return "";
		const required = formRule("required", rules.required);
		if (required && isFormEmpty(value)) return required.message || t("form.required", "This field is required");
		if (isFormEmpty(value)) return "";
		const length = Array.isArray(value) ? value.length : String(value).length;
		const minLength = formRule("minLength", rules.minLength);
		if (minLength && length < minLength.value) {
			const template = t("form.minLength", "Enter at least {n} characters");
			return minLength.message || gridFmt(template, { n: minLength.value });
		}
		const maxLength = formRule("maxLength", rules.maxLength);
		if (maxLength && length > maxLength.value) {
			const template = t("form.maxLength", "Enter at most {n} characters");
			return maxLength.message || gridFmt(template, { n: maxLength.value });
		}
		const min = formRule("min", rules.min);
		if (min && formCompare(value, min.value) < 0) {
			const template = t("form.min", "Enter {n} or more");
			return min.message || gridFmt(template, { n: min.value });
		}
		const max = formRule("max", rules.max);
		if (max && formCompare(value, max.value) > 0) {
			const template = t("form.max", "Enter {n} or less");
			return max.message || gridFmt(template, { n: max.value });
		}
		const pattern = formRule("pattern", rules.pattern);
		if (pattern && !pattern.value.test(String(value))) return pattern.message || t("form.pattern", "Invalid format");
		const email = formRule("email", rules.email);
		if (email && !FORM_EMAIL.test(String(value).trim())) return email.message || t("form.email", "Enter a valid email address");
		return "";
	}
	function getFormAsyncMessage(result, t) {
		if (typeof result === "string" && result) return result;
		return result === false ? t("form.invalid", "Invalid value") : "";
	}
	function formCopyRule(target, source, key) {
		target[key] = source[key];
	}
	function formMergeRules(base, override) {
		const merged = { ...base };
		for (const key of FORM_RULE_KEYS) if ((override === null || override === void 0 ? void 0 : override[key]) !== void 0) formCopyRule(merged, override, key);
		return merged;
	}
	function formIsLeaf(node) {
		if (typeof node === "string") return true;
		if (!node || typeof node !== "object" || Array.isArray(node)) return false;
		return "type" in node && typeof node.type === "string";
	}
	function formShapeAt(shape, path) {
		let node = shape;
		for (const part of getFormParts(path)) {
			if (node === null) break;
			if (Array.isArray(node)) {
				node = typeof part === "number" ? node[0] : void 0;
				continue;
			}
			if (typeof node !== "object") return;
			if (formIsLeaf(node) || !formHas(node, part)) return;
			node = Reflect.get(node, part);
		}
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
			asyncErr: null,
			builtin: "",
			dirty: false,
			id: "",
			label: "",
			path: "",
			pick: false,
			revealed: false,
			rules: {},
			seenBuiltin: "",
			serverErr: "",
			set: null,
			timer: 0,
			token: 0,
			touched: false,
			validating: false,
			value: void 0
		};
	}
	function formStore() {
		return {
			busy: false,
			dead: false,
			extra: {},
			extraErr: null,
			extraV: -1,
			fields: {},
			focus: null,
			form: null,
			formError: "",
			gen: 0,
			helpers: null,
			listeners: [],
			lists: {},
			props: {},
			ruleCache: {},
			schemaAsync: false,
			schemaErr: {},
			schemaFailed: false,
			schemaTimer: 0,
			schemaTok: 0,
			shape: null,
			slots: 0,
			std: null,
			structured: false,
			submitCount: 0,
			submitting: false,
			t: (key) => key,
			version: 0,
			warned: {},
			onReset: null
		};
	}
	function getFormEntries(store) {
		return Object.keys(store.fields).map((path) => store.fields[path]);
	}
	function getFormElement(store, entry) {
		var _store$form$ownerDocu, _store$form;
		return (_store$form$ownerDocu = (_store$form = store.form) === null || _store$form === void 0 ? void 0 : _store$form.ownerDocument.getElementById(entry.id)) !== null && _store$form$ownerDocu !== void 0 ? _store$form$ownerDocu : null;
	}
	function sortFormEntriesByDOM(store, entries) {
		return entries.slice().sort((firstEntry, secondEntry) => {
			const first = getFormElement(store, firstEntry);
			const second = getFormElement(store, secondEntry);
			if (!first || !second || first === second) return 0;
			return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
		});
	}
	function getFormValues(store) {
		const values = {};
		const listPaths = Object.keys(store.lists).sort((first, second) => first.length - second.length);
		for (const path of listPaths) if (!Array.isArray(formGet(values, path))) formPut(values, path, []);
		for (const entry of getFormEntries(store)) formPut(values, entry.path, entry.value);
		return values;
	}
	function formNotify(store, entry) {
		for (const listener of store.listeners.slice()) {
			const isWildcard = listener.key === "*";
			const isOwner = listener.key === entry;
			if (!entry || isWildcard || isOwner) listener.fn();
		}
	}
	function formClearTimers(store) {
		clearTimeout(store.schemaTimer);
		store.schemaTimer = 0;
		for (const entry of getFormEntries(store)) {
			clearTimeout(entry.timer);
			entry.timer = 0;
			entry.token++;
		}
		store.schemaTok++;
	}
	function getFormExtra(store) {
		if (!store.props.validate) return {};
		if (store.extraV !== store.version) {
			store.extraErr = null;
			try {
				const values = getFormValues(store);
				store.extra = store.props.validate(values) || {};
			} catch (error) {
				store.extra = {};
				store.extraErr = error;
				if (typeof console !== "undefined") console.error(error);
			}
			store.extraV = store.version;
		}
		return store.extra;
	}
	function formRuleError(store, entry) {
		const fromExtra = getFormExtra(store)[entry.path];
		const fromRules = getFormSyncError(entry.rules, entry.value, store.t);
		const fromSchema = typeof fromExtra === "string" ? fromExtra : "";
		return fromRules || entry.builtin || fromSchema;
	}
	function formMessage(store, entry) {
		if (entry.serverErr) return entry.serverErr;
		const message = formRuleError(store, entry) || store.schemaErr[entry.path] || "";
		if (message) return message;
		if (entry.asyncErr && entry.asyncErr.value === entry.value) return entry.asyncErr.msg;
		return "";
	}
	function formView(store, entry) {
		const message = formMessage(store, entry);
		const isOpen = store.submitCount > 0 || entry.revealed;
		const shouldShow = Boolean(message) && (isOpen || Boolean(entry.serverErr));
		return {
			checking: Boolean(entry.validating) && isOpen && !shouldShow,
			error: shouldShow ? message : "",
			submitting: store.submitting
		};
	}
	function formShallow(first, second) {
		for (const key of Object.keys(first)) if (first[key] !== second[key]) return false;
		for (const key of Object.keys(second)) if (!(key in first)) return false;
		return true;
	}
	function formHasAsync(entry) {
		return typeof entry.rules.validate === "function";
	}
	function formRunAsync(store, entry) {
		const value = entry.value;
		const token = ++entry.token;
		function finishAsync(message) {
			if (entry.token === token) {
				entry.asyncErr = {
					msg: message,
					value
				};
				entry.validating = false;
				formNotify(store, entry);
			}
			return message;
		}
		function onValidate() {
			const values = getFormValues(store);
			if (!entry.rules.validate) return;
			return entry.rules.validate(value, values);
		}
		function onSuccess(result) {
			return finishAsync(getFormAsyncMessage(result, store.t));
		}
		function onFailure(error) {
			const isObject = typeof error === "object" && error !== null;
			let message = "";
			if (isObject && "message" in error) {
				const text = error.message;
				if (typeof text === "string") message = text;
			}
			if (message) return finishAsync(message);
			return finishAsync(store.t("form.invalid", "Invalid value"));
		}
		return Promise.resolve().then(onValidate).then(onSuccess, onFailure);
	}
	function formSchedule(store, entry, isNow) {
		clearTimeout(entry.timer);
		entry.timer = 0;
		if (!formHasAsync(entry)) return;
		entry.token++;
		if (getFormSyncError(entry.rules, entry.value, store.t)) {
			entry.validating = false;
			return;
		}
		entry.validating = true;
		function fire() {
			if (getFormSyncError(entry.rules, entry.value, store.t) || entry.builtin) {
				entry.validating = false;
				formNotify(store, entry);
				return;
			}
			formRunAsync(store, entry);
		}
		function onTimeout() {
			entry.timer = 0;
			fire();
		}
		if (isNow) fire();
		else {
			var _store$props$validate;
			entry.timer = setTimeout(onTimeout, (_store$props$validate = store.props.validateDelay) !== null && _store$props$validate !== void 0 ? _store$props$validate : 300);
		}
	}
	function formIssueMap(issues) {
		const map = {};
		for (const issue of issues || []) {
			let path = "";
			for (const segment of issue.path || []) {
				let key = segment;
				if (segment && typeof segment === "object") key = segment.key;
				if (typeof key === "number") path += "[" + key + "]";
				else path += (path ? "." : "") + String(key);
			}
			if (!formHas(map, path)) map[path] = issue.message;
		}
		return map;
	}
	function formCrash(store, error) {
		store.busy = false;
		store.submitting = false;
		store.formError = store.t("form.error.generic", "Could not send the form. Try again.");
		if (typeof console !== "undefined") console.error(error);
		formNotify(store, null);
	}
	function formStdRun(std, values) {
		return new Promise((resolve) => {
			resolve(std.validate(values));
		});
	}
	function isFormThenable(value) {
		if (!value || typeof value !== "object") return false;
		return "then" in value && typeof value.then === "function";
	}
	function formSchemaFail(store, error) {
		if (!store.schemaFailed) {
			store.schemaFailed = true;
			if (typeof console !== "undefined") console.error(error);
		}
		store.formError = store.t("form.error.generic", "Could not send the form. Try again.");
		formNotify(store, null);
	}
	function formSchemaApply(store, result) {
		store.schemaFailed = false;
		store.schemaErr = (result === null || result === void 0 ? void 0 : result.issues) ? formIssueMap(result.issues) : {};
		formNotify(store, null);
	}
	function formSchemaRun(store, std, token) {
		let result;
		store.schemaTimer = 0;
		try {
			const values = getFormValues(store);
			result = std.validate(values);
		} catch (error) {
			formSchemaFail(store, error);
			return;
		}
		if (!isFormThenable(result)) {
			formSchemaApply(store, result);
			return;
		}
		store.schemaAsync = true;
		result.then((resolved) => {
			if (token === store.schemaTok) formSchemaApply(store, resolved);
		}, (error) => {
			if (token === store.schemaTok) formSchemaFail(store, error);
		});
	}
	function formSchemaCheck(store, isNow) {
		const std = store.std;
		if (!std) return;
		clearTimeout(store.schemaTimer);
		store.schemaTimer = 0;
		const token = ++store.schemaTok;
		if (store.schemaAsync && !isNow) {
			var _store$props$validate2;
			store.schemaTimer = setTimeout(() => {
				formSchemaRun(store, std, token);
			}, (_store$props$validate2 = store.props.validateDelay) !== null && _store$props$validate2 !== void 0 ? _store$props$validate2 : 300);
		} else formSchemaRun(store, std, token);
	}
	function formStructure(store) {
		store.version++;
		if (store.structured) return;
		store.structured = true;
		Promise.resolve().then(() => {
			store.structured = false;
			if (store.dead) return;
			formSchemaCheck(store, true);
			formNotify(store, null);
		});
	}
	function formChanged(store, entry, shouldReveal) {
		const hasFormLevel = Boolean(store.props.validate || store.std);
		store.version++;
		entry.dirty = true;
		entry.serverErr = "";
		if (shouldReveal) entry.revealed = true;
		formSchedule(store, entry, false);
		formSchemaCheck(store, false);
		formNotify(store, hasFormLevel ? null : entry);
	}
	function formBlur(store, entry) {
		entry.touched = true;
		if (entry.dirty) entry.revealed = true;
		if (entry.timer) formSchedule(store, entry, true);
		if (store.schemaTimer) formSchemaCheck(store, true);
		formNotify(store, entry);
	}
	function formFocus(store, entry) {
		var _element$focus;
		let element = getFormElement(store, entry);
		if (!element) return;
		if (!element.matches(FORM_FOCUSABLE)) element = element.querySelector(FORM_FOCUSABLE);
		element === null || element === void 0 || (_element$focus = element.focus) === null || _element$focus === void 0 || _element$focus.call(element);
	}
	function formSetFieldError(store, path, message) {
		const entry = store.fields[path];
		if (!entry) return;
		entry.serverErr = message || "";
		formNotify(store, entry);
	}
	function formSetValue(store, path, value) {
		const entry = store.fields[path];
		if (!(entry === null || entry === void 0 ? void 0 : entry.set)) return;
		entry.set(value);
		formChanged(store, entry, false);
	}
	function formReset(store) {
		var _store$onReset;
		formClearTimers(store);
		store.gen++;
		store.busy = false;
		store.fields = {};
		store.submitting = false;
		store.submitCount = 0;
		store.formError = "";
		store.schemaErr = {};
		store.version++;
		store.focus = null;
		(_store$onReset = store.onReset) === null || _store$onReset === void 0 || _store$onReset.call(store);
		formNotify(store, null);
	}
	function formHelpers(store) {
		if (!store.helpers) store.helpers = {
			getValues: () => getFormValues(store),
			reset: () => {
				formReset(store);
			},
			setFieldError: (path, message) => {
				formSetFieldError(store, path, message);
			},
			setFormError: (message) => {
				store.formError = message || "";
				formNotify(store, null);
			},
			setValue: (path, value) => {
				formSetValue(store, path, value);
			}
		};
		return store.helpers;
	}
	function formFinish(store, result, isThrown, generation) {
		if (store.gen !== generation) return;
		store.busy = false;
		store.submitting = false;
		const hasResult = Boolean(result);
		const isObject = typeof result === "object";
		let errors = null;
		if (hasResult && isObject) errors = result;
		const fieldErrors = errors === null || errors === void 0 ? void 0 : errors.fieldErrors;
		let formError = "";
		if (typeof (errors === null || errors === void 0 ? void 0 : errors.formError) === "string") formError = errors.formError;
		if (fieldErrors || formError) {
			const known = [];
			const rest = [];
			for (const [path, message] of Object.entries(fieldErrors || {})) {
				const entry = store.fields[path];
				if (entry) {
					entry.serverErr = message;
					known.push(entry);
				} else rest.push(message);
			}
			store.formError = formError || rest.join(" ");
			store.focus = sortFormEntriesByDOM(store, known)[0] || null;
		} else if (isThrown) store.formError = store.t("form.error.generic", "Could not send the form. Try again.");
		formNotify(store, null);
	}
	function formSend(store, values, generation) {
		return new Promise((resolve) => {
			var _store$props$onSubmit, _store$props;
			const helpers = formHelpers(store);
			resolve((_store$props$onSubmit = (_store$props = store.props).onSubmit) === null || _store$props$onSubmit === void 0 ? void 0 : _store$props$onSubmit.call(_store$props, values, helpers));
		}).then((result) => {
			formFinish(store, result, false, generation);
		}, (error) => {
			formFinish(store, error, true, generation);
		});
	}
	function formSettle(store, generation, sync, snapshot, results) {
		if (store.gen !== generation) return;
		const jobResults = results[0];
		const schemaResult = results[1];
		const bad = { ...sync };
		const rest = [];
		for (const job of jobResults) if (job.message) bad[job.entry.path] = job.message;
		store.schemaErr = (schemaResult === null || schemaResult === void 0 ? void 0 : schemaResult.issues) ? formIssueMap(schemaResult.issues) : {};
		for (const path of Object.keys(store.schemaErr)) if (!store.fields[path]) rest.push(store.schemaErr[path]);
		else if (!bad[path]) bad[path] = store.schemaErr[path];
		const failed = Object.keys(bad).map((path) => store.fields[path]).filter(Boolean);
		if (failed.length || rest.length) {
			store.busy = false;
			store.submitting = false;
			if (rest.length) store.formError = rest.join(" ");
			store.focus = sortFormEntriesByDOM(store, failed)[0] || null;
			formNotify(store, null);
			return;
		}
		let values = snapshot;
		const hasNoIssues = (schemaResult === null || schemaResult === void 0 ? void 0 : schemaResult.issues) === void 0;
		const hasValue = schemaResult ? "value" in schemaResult : false;
		if (schemaResult && hasNoIssues && hasValue) values = schemaResult.value;
		return formSend(store, values, generation);
	}
	function formSubmit(store, event) {
		var _event$preventDefault;
		event === null || event === void 0 || (_event$preventDefault = event.preventDefault) === null || _event$preventDefault === void 0 || _event$preventDefault.call(event);
		if (store.busy) return Promise.resolve();
		store.busy = true;
		const generation = store.gen;
		function crash(error) {
			if (store.gen === generation) formCrash(store, error);
		}
		try {
			formClearTimers(store);
			store.submitCount++;
			store.formError = "";
			store.submitting = true;
			store.extraV = -1;
			const entries = getFormEntries(store);
			const snapshot = getFormValues(store);
			const sync = {};
			for (const entry of entries) {
				entry.serverErr = "";
				const message = formRuleError(store, entry);
				if (message) sync[entry.path] = message;
			}
			if (store.extraErr) throw store.extraErr;
			formNotify(store, null);
			const jobs = entries.filter((entry) => {
				return !sync[entry.path] && formHasAsync(entry);
			}).map((entry) => formRunAsync(store, entry).then((message) => ({
				entry,
				message
			})));
			const schema = store.std ? formStdRun(store.std, snapshot) : Promise.resolve(null);
			const jobResults = Promise.all(jobs);
			return Promise.all([jobResults, schema]).then((results) => formSettle(store, generation, sync, snapshot, results)).then(void 0, crash);
		} catch (error) {
			crash(error);
			return Promise.resolve();
		}
	}
	function formErrorList(store) {
		const list = [];
		for (const entry of sortFormEntriesByDOM(store, getFormEntries(store))) {
			const view = formView(store, entry);
			if (view.error) list.push({
				e: entry,
				msg: view.error
			});
		}
		return list;
	}
	// packages/react/src/shared/dev.ts
	const warned = /* @__PURE__ */ new Set();
	function isDev() {
		const override = typeof window === "undefined" ? void 0 : Reflect.get(window, "__GRID_DEV");
		if (typeof override === "boolean") return override;
		return Object.isFrozen(react.createElement("i", null).props);
	}
	function logOnce(level, key, text) {
		if (!isDev() || warned.has(key)) return;
		warned.add(key);
		if (typeof console !== "undefined") console[level]("Grid: " + text);
	}
	function warnOnce(key, text) {
		logOnce("warn", key, text);
	}
	function errorOnce(key, text) {
		logOnce("error", key, text);
	}
	// packages/react/src/shared/forms.ts
	const FormCtx = react.createContext(null);
	const FormScopeCtx = react.createContext(null);
	function formWarn(store, key, text) {
		if (!isDev() || store.warned[key]) return;
		store.warned[key] = true;
		if (typeof console !== "undefined") console.warn("Grid Form: " + text);
	}
	function getFormLeafRules(store, path, node) {
		if (!node || typeof node !== "object") return {};
		const hit = store.ruleCache[path];
		if ((hit === null || hit === void 0 ? void 0 : hit.node) === node) return hit.rules;
		const rules = {};
		for (const ruleKey of FORM_RULE_KEYS) {
			const value = node[ruleKey];
			if (value === void 0) continue;
			if (ruleKey !== "pattern") {
				rules[ruleKey] = value;
				continue;
			}
			const pattern = formRule("pattern", value);
			if (pattern) rules[ruleKey] = pattern;
			else formWarn(store, "pattern:" + path, "the pattern of \"" + path + "\" is not a valid regular expression.");
		}
		store.ruleCache[path] = {
			node,
			rules
		};
		return rules;
	}
	function formUse(store, select, key) {
		const [, bump] = useState(0);
		const selectRef = useRef(select);
		selectRef.current = select;
		const now = select();
		const lastRef = useRef(now);
		lastRef.current = now;
		useEffect(() => {
			if (!store) return;
			function onChange() {
				const next = selectRef.current();
				if (!formShallow(lastRef.current, next)) {
					lastRef.current = next;
					bump((count) => count + 1);
				}
			}
			const listener = {
				fn: onChange,
				key
			};
			store.listeners.push(listener);
			onChange();
			return () => {
				const index = store.listeners.indexOf(listener);
				store.listeners.splice(index, 1);
			};
		}, [store, key]);
		return now;
	}
	function getFormInitialValue(store, scope, options, path) {
		const { defaultValue, empty, name } = options;
		let initial;
		if (store && scope) initial = formGet(scope.initial, name);
		if (initial === void 0) initial = defaultValue;
		if (initial === void 0 && empty !== void 0) {
			if (typeof empty === "function") initial = empty();
			else initial = empty;
		}
		if (initial === void 0 && (store === null || store === void 0 ? void 0 : store.shape)) {
			const node = formShapeAt(store.shape, path);
			if (formIsLeaf(node)) initial = formTypeEmpty(formLeafType(node));
		}
		return initial;
	}
	function useFormField(options) {
		const { id: idProp, label, name, pick, rules, value: valueProp } = options;
		const store = react.useContext(FormCtx);
		const scope = react.useContext(FormScopeCtx);
		const autoId = useId();
		const id = idProp || autoId;
		let path = name;
		if (store && scope) path = formJoin(scope.prefix, name);
		const [state, setState] = useState(() => getFormInitialValue(store, scope, options, path));
		const entryRef = useRef(null);
		if (!entryRef.current) entryRef.current = formEntry();
		const entry = entryRef.current;
		const isControlled = valueProp !== void 0;
		const value = isControlled ? valueProp : state;
		const node = (store === null || store === void 0 ? void 0 : store.shape) ? formShapeAt(store.shape, path) : void 0;
		const leaf = formIsLeaf(node) ? node : null;
		const leafRules = store ? getFormLeafRules(store, path, leaf) : {};
		entry.path = path;
		entry.id = id;
		entry.value = value;
		entry.pick = Boolean(pick);
		entry.label = typeof label === "string" ? label : name;
		entry.rules = formMergeRules(leafRules, rules);
		function setEntryValue(next) {
			entry.value = next;
			setState(next);
		}
		entry.set = setEntryValue;
		useEffect(() => {
			if (!store) return;
			store.fields[path] = entry;
			if (store.shape) {
				if (!formIsLeaf(formShapeAt(store.shape, path))) formWarn(store, path, "the field \"" + name + "\" is not in the schema at \"" + path + "\". Check the name and the Scope or List around it.");
			}
			formStructure(store);
			formNotify(store, null);
			return () => {
				if (store.fields[path] === entry) delete store.fields[path];
				formStructure(store);
				formNotify(store, null);
			};
		}, [store, path]);
		useEffect(() => {
			return () => {
				clearTimeout(entry.timer);
				entry.token++;
			};
		}, []);
		function selectView() {
			if (!store) return FORM_NONE;
			return formView(store, entry);
		}
		const view = formUse(store, selectView, entry);
		useEffect(() => {
			if (!store) return;
			if (store.focus === entry && !store.submitting) {
				store.focus = null;
				formFocus(store, entry);
			}
			if (entry.seenBuiltin !== entry.builtin) {
				entry.seenBuiltin = entry.builtin;
				formNotify(store, entry);
			}
		});
		function setValue(next) {
			if (isControlled) entry.value = next;
			else if (entry.set) entry.set(next);
			if (store) formChanged(store, entry, entry.pick);
		}
		function onBlur() {
			if (store) formBlur(store, entry);
		}
		return {
			id,
			name: path,
			value,
			error: view.error || void 0,
			checking: view.checking,
			disabled: view.submitting,
			invalid: Boolean(view.error),
			entry,
			setValue,
			onBlur
		};
	}
	function useField(name, options) {
		const { defaultValue, id, label, pick, rules } = options || {};
		const field = useFormField({
			defaultValue,
			id,
			label,
			name,
			pick,
			rules
		});
		return {
			id: field.id,
			name: field.name,
			value: field.value,
			setValue: field.setValue,
			onBlur: field.onBlur,
			error: field.error,
			checking: field.checking,
			disabled: field.disabled,
			invalid: field.invalid
		};
	}
	function selectFormState(store) {
		return {
			formError: store.formError,
			submitCount: store.submitCount,
			submitting: store.submitting
		};
	}
	function useForm() {
		const store = react.useContext(FormCtx);
		if (!store) throw new Error("useForm must be used inside Form");
		const state = formUse(store, () => selectFormState(store), "*");
		return {
			...formHelpers(store),
			...state,
			submit: () => formSubmit(store)
		};
	}
	// packages/web/src/brazil.ts
	const BR_TOKENS = {
		"*": /[0-9A-Za-z]/,
		"0": /[0-9]/,
		"A": /[A-Za-z]/
	};
	const BR_CPF_MASK = "000.000.000-00";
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
	const BR_CEP_MASK = "00000-000";
	function brToken(tokens, char) {
		if (tokens && Object.prototype.hasOwnProperty.call(tokens, char)) return tokens[char];
		return BR_TOKENS[char];
	}
	function brIsSlot(char, tokens) {
		return Boolean(brToken(tokens, char));
	}
	function brAccepts(slot, char, tokens) {
		var _brToken;
		return Boolean((_brToken = brToken(tokens, slot)) === null || _brToken === void 0 ? void 0 : _brToken.test(char));
	}
	function brResolve(mask, text) {
		if (typeof mask === "function") return mask(text);
		return mask;
	}
	function brSlots(mask, tokens) {
		return mask.split("").filter((char) => brIsSlot(char, tokens));
	}
	function brCleanWith(mask, text, isUpper, tokens) {
		const slots = brSlots(mask, tokens);
		let raw = "";
		for (const char of text.split("")) if (raw.length < slots.length && brAccepts(slots[raw.length], char, tokens)) raw += isUpper ? char.toUpperCase() : char;
		return raw;
	}
	function brClean(mask, text, isUpper, tokens) {
		const resolved = brResolve(mask, text.replace(/[^0-9A-Za-z]/g, ""));
		const raw = brCleanWith(resolved, text, isUpper, tokens);
		const next = brResolve(mask, raw);
		if (next === resolved) return raw;
		return brCleanWith(next, text, isUpper, tokens);
	}
	function brFormat(mask, text, isUpper, tokens) {
		const raw = brClean(mask, text, isUpper, tokens);
		const resolved = brResolve(mask, raw);
		let formatted = "";
		let used = 0;
		for (let i = 0; i < resolved.length && used < raw.length; i++) {
			const char = resolved.charAt(i);
			if (brIsSlot(char, tokens)) formatted += raw.charAt(used++);
			else formatted += char;
		}
		return formatted;
	}
	function brDigits(value) {
		return String(value !== null && value !== void 0 ? value : "").replace(/\D/g, "");
	}
	function isCpf(value) {
		const digits = brDigits(value);
		const hasWrongLength = digits.length !== 11;
		const isRepeated = /^(\d)\1+$/.test(digits);
		if (hasWrongLength || isRepeated) return false;
		for (let length = 9; length < 11; length++) {
			let sum = 0;
			for (let i = 0; i < length; i++) sum += +digits.charAt(i) * (length + 1 - i);
			if (sum * 10 % 11 % 10 !== +digits.charAt(length)) return false;
		}
		return true;
	}
	function formatCpf(value) {
		return brFormat(BR_CPF_MASK, String(value !== null && value !== void 0 ? value : ""));
	}
	function getBrCNPJCheckDigit(chars, weights) {
		let sum = 0;
		for (let i = 0; i < weights.length; i++) sum += (chars.charCodeAt(i) - 48) * weights[i];
		const remainder = sum % 11;
		return remainder < 2 ? 0 : 11 - remainder;
	}
	function isCnpj(value) {
		const chars = String(value !== null && value !== void 0 ? value : "").toUpperCase().replace(/[^0-9A-Z]/g, "");
		const isShapeValid = /^[0-9A-Z]{12}[0-9]{2}$/.test(chars);
		const isRepeated = /^(.)\1+$/.test(chars);
		if (!isShapeValid || isRepeated) return false;
		const isFirstValid = getBrCNPJCheckDigit(chars, BR_CNPJ_W1) === +chars.charAt(12);
		const isSecondValid = getBrCNPJCheckDigit(chars, BR_CNPJ_W2) === +chars.charAt(13);
		return isFirstValid && isSecondValid;
	}
	function formatCnpj(value) {
		return brFormat(BR_CNPJ_MASK, String(value !== null && value !== void 0 ? value : ""), true);
	}
	function formatCep(value) {
		return brFormat(BR_CEP_MASK, String(value !== null && value !== void 0 ? value : ""));
	}
	function brPhoneMask(raw) {
		if (raw.length > 10) return "(00) 00000-0000";
		return "(00) 0000-0000";
	}
	function brPhoneStrip(text, isPaste) {
		const source = String(text !== null && text !== void 0 ? text : "");
		const digits = brDigits(source);
		const hasPlus = /^\s*\+\s*55/.test(source);
		const hasLongDigits = digits.length > 11;
		const hasCountryCode = digits.slice(0, 2) === "55";
		if (hasPlus || Boolean(isPaste) && hasLongDigits && hasCountryCode) return digits.slice(2);
		return source;
	}
	function formatPhone(value) {
		return brFormat(brPhoneMask, brPhoneStrip(value, true));
	}
	// packages/web/src/pwa.ts
	const PWA_DAY_MS = 864e5;
	let pwaDeferred = null;
	let pwaListening = false;
	let pwaSubscribers = [];
	function isPwaInstallEvent(event) {
		return "prompt" in event && typeof event.prompt === "function" && "userChoice" in event;
	}
	function getPwaWindow() {
		return typeof window !== "undefined" ? window : null;
	}
	function pwaEmit() {
		for (const subscriber of pwaSubscribers.slice()) subscriber();
	}
	function isPwaMediaMatch(win, query) {
		var _win$matchMedia;
		return Boolean((_win$matchMedia = win.matchMedia) === null || _win$matchMedia === void 0 ? void 0 : _win$matchMedia.call(win, query).matches);
	}
	function pwaSubscribe(subscriber) {
		pwaSubscribers.push(subscriber);
		function unsubscribe() {
			pwaSubscribers = pwaSubscribers.filter((other) => other !== subscriber);
		}
		return unsubscribe;
	}
	function decodePwaBase64URL(key) {
		const padding = "=".repeat((4 - key.length % 4) % 4);
		const raw = atob((key + padding).replace(/-/g, "+").replace(/_/g, "/"));
		const bytes = new Uint8Array(raw.length);
		for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
		return bytes;
	}
	function waitForPwaReady(url) {
		const worker = navigator.serviceWorker;
		return worker.getRegistration().then((registration) => registration || pwa.registerServiceWorker(url)).then(() => worker.ready);
	}
	const pwa = {
		init() {
			const win = getPwaWindow();
			if (!win || pwaListening) return;
			pwaListening = true;
			function onInstallPrompt(event) {
				if (!isPwaInstallEvent(event)) return;
				event.preventDefault();
				pwaDeferred = event;
				pwaEmit();
			}
			function onInstalled() {
				pwaDeferred = null;
				pwaEmit();
			}
			win.addEventListener("beforeinstallprompt", onInstallPrompt);
			win.addEventListener("appinstalled", onInstalled);
		},
		isStandalone() {
			const win = getPwaWindow();
			if (!win) return false;
			const isStandalone = isPwaMediaMatch(win, "(display-mode: standalone)");
			const isFullscreen = isPwaMediaMatch(win, "(display-mode: fullscreen)");
			const isIosStandalone = "standalone" in win.navigator && win.navigator.standalone === true;
			return isStandalone || isFullscreen || isIosStandalone;
		},
		platform() {
			const win = getPwaWindow();
			if (!win) return "desktop";
			const browserNavigator = win.navigator;
			const userAgent = browserNavigator.userAgent || "";
			const isIosAgent = /iPhone|iPad|iPod/.test(userAgent);
			const isIpadOs = browserNavigator.platform === "MacIntel" && browserNavigator.maxTouchPoints > 1;
			if (isIosAgent || isIpadOs) return "ios";
			if (/Android/i.test(userAgent)) return "android";
			return "desktop";
		},
		canPromptInstall() {
			return Boolean(pwaDeferred);
		},
		promptInstall() {
			const event = pwaDeferred;
			if (!event) return Promise.resolve("unavailable");
			pwaDeferred = null;
			pwaEmit();
			return Promise.resolve(event.prompt()).then(() => event.userChoice).then((choice) => (choice === null || choice === void 0 ? void 0 : choice.outcome) || "dismissed");
		},
		notificationsSupported() {
			const win = getPwaWindow();
			if (!win) return false;
			return "Notification" in win;
		},
		notificationPermission() {
			const win = getPwaWindow();
			if (win && "Notification" in win) return win.Notification.permission;
			return "unsupported";
		},
		requestNotifications() {
			const win = getPwaWindow();
			if (!win || !("Notification" in win)) return Promise.resolve("unsupported");
			return new Promise((resolve) => {
				const request = win.Notification.requestPermission(resolve);
				if (request && typeof request.then === "function") request.then(resolve);
			});
		},
		registerServiceWorker(url, options) {
			const win = getPwaWindow();
			if (!(win === null || win === void 0 ? void 0 : win.navigator.serviceWorker)) return Promise.resolve(null);
			return win.navigator.serviceWorker.register(url || "/sw.js", options);
		},
		subscribePush(options) {
			const win = getPwaWindow();
			if (!(win === null || win === void 0 ? void 0 : win.navigator.serviceWorker) || !("PushManager" in win)) return Promise.reject(/* @__PURE__ */ new Error("Push is not supported in this browser"));
			if (!(options === null || options === void 0 ? void 0 : options.vapidPublicKey)) return Promise.reject(/* @__PURE__ */ new Error("vapidPublicKey is required"));
			return waitForPwaReady(options.serviceWorkerUrl).then((registration) => {
				return registration.pushManager.getSubscription().then((subscription) => {
					if (subscription) return subscription;
					const applicationServerKey = decodePwaBase64URL(options.vapidPublicKey);
					return registration.pushManager.subscribe({
						applicationServerKey,
						userVisibleOnly: true
					});
				});
			}).then((subscription) => subscription.toJSON());
		},
		unsubscribePush() {
			const win = getPwaWindow();
			if (!(win === null || win === void 0 ? void 0 : win.navigator.serviceWorker)) return Promise.resolve(null);
			return win.navigator.serviceWorker.getRegistration().then((registration) => {
				return registration ? registration.pushManager.getSubscription() : null;
			}).then((subscription) => {
				if (!subscription) return null;
				const json = subscription.toJSON();
				return subscription.unsubscribe().then(() => json);
			});
		},
		showNotification(title, options) {
			const win = getPwaWindow();
			if (!win || !("Notification" in win) || win.Notification.permission !== "granted") return Promise.resolve(false);
			const worker = win.navigator.serviceWorker;
			return (worker ? worker.getRegistration() : Promise.resolve(null)).then((registration) => {
				if (registration) return registration.showNotification(title, options).then(() => true);
				new win.Notification(title, options);
				return true;
			});
		}
	};
	function pwaRecall(key, days) {
		try {
			const savedAt = Number(localStorage.getItem(key));
			const hasSavedAt = Boolean(savedAt);
			const isRecent = Date.now() - savedAt < days * PWA_DAY_MS;
			return hasSavedAt && isRecent;
		} catch (_unused) {
			return false;
		}
	}
	function pwaRemember(key) {
		try {
			localStorage.setItem(key, String(Date.now()));
		} catch (_unused2) {}
	}
	// packages/web/src/keyboard.ts
	function getControlsTarget(elements, index, key, shouldWrap) {
		const last = elements.length - 1;
		if (key === "ArrowRight") {
			let nextIndex = Math.min(index + 1, last);
			if (shouldWrap) nextIndex = (index + 1) % elements.length;
			return elements[nextIndex];
		}
		if (key === "ArrowLeft") {
			let previousIndex = Math.max(index - 1, 0);
			if (shouldWrap) previousIndex = (index - 1 + elements.length) % elements.length;
			return elements[previousIndex];
		}
		if (key === "Home") return elements[0];
		if (key === "End") return elements[last];
		if (!(key === "ArrowDown" || key === "ArrowUp")) return null;
		const current = elements[index].getBoundingClientRect();
		const direction = key === "ArrowDown" ? 1 : -1;
		let best = null;
		let bestDistance = 1e400;
		for (const element of elements) {
			const rect = element.getBoundingClientRect();
			const dy = (rect.top - current.top) * direction;
			if (dy >= 2) {
				const distance = dy * 1e3 + Math.abs(rect.left - current.left);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = element;
				}
			}
		}
		return best;
	}
	function controlsMove(root, selector, event, shouldWrap) {
		return moveBetween(Array.from(root.querySelectorAll(selector)), event, shouldWrap);
	}
	function moveBetween(candidates, event, shouldWrap) {
		const elements = candidates.filter((element) => !element.disabled);
		const index = elements.findIndex((element) => element === document.activeElement);
		const hasNoFocus = index < 0;
		const hasNoElements = !elements.length;
		if (hasNoFocus || hasNoElements) return null;
		const next = getControlsTarget(elements, index, event.key, shouldWrap);
		if (!next) return null;
		event.preventDefault();
		next.focus();
		return next;
	}
	function controlsRove(root, selector, active) {
		roveBetween(Array.from(root.querySelectorAll(selector)), active);
	}
	function roveBetween(elements, active) {
		let current = elements.find((element) => element === active);
		if (!current) {
			const enabled = elements.filter((element) => !element.disabled);
			current = enabled.filter((element) => element.getAttribute("aria-checked") === "true")[0] || enabled[0];
		}
		for (const element of elements) element.tabIndex = element === current ? 0 : -1;
	}
	const MAC_MODIFIERS = "⌃⌥⇧⌘";
	function shortcutKeys(text) {
		return shortcutChords(text).flat();
	}
	/** The keys of each chord of a shortcut: `G D` is two chords, `⇧⌘Z` is one. */
	function shortcutChords(text) {
		return text.trim().split(/\s+/).map(chordKeys);
	}
	const KEY_NAMES = /* @__PURE__ */ new Map([
		["⌘", "cmd"],
		["⌃", "ctrl"],
		["⌥", "alt"],
		["⇧", "shift"],
		["↵", "enter"],
		["↑", "up"],
		["↓", "down"],
		["←", "left"],
		["→", "right"]
	]);
	/** The name of a symbol key such as `⌘`, which a screen reader cannot be trusted to say. */
	function keyName(key) {
		return KEY_NAMES.get(key);
	}
	function chordKeys(chord) {
		if (chord.length > 1 && chord.endsWith("+")) {
			const rest = chord.slice(0, -1);
			return [...chordKeys(rest.endsWith("+") ? rest.slice(0, -1) : rest), "+"];
		}
		if (chord.length > 1 && chord.includes("+")) return chord.split("+").filter(Boolean);
		const keys = [];
		let rest = chord;
		while (rest && MAC_MODIFIERS.includes(rest[0]) && rest.length > 1) {
			keys.push(rest[0]);
			rest = rest.slice(1);
		}
		keys.push(rest);
		return keys;
	}
	const TYPING_SELECTOR = [
		"input",
		"textarea",
		"select",
		"[contenteditable]:not([contenteditable=\"false\"])",
		...[
			"textbox",
			"combobox",
			"searchbox",
			"spinbutton",
			"listbox",
			"slider"
		].map((role) => `[role="${role}"]`)
	].join(", ");
	function isElement(node) {
		return typeof node === "object" && node !== null && "nodeType" in node && node.nodeType === 1;
	}
	function isTypingTarget(element) {
		if (!element) return false;
		if ("isContentEditable" in element && element.isContentEditable === true) return true;
		return Boolean(element.closest(TYPING_SELECTOR)) || Boolean(element.closest("form"));
	}
	function isMac() {
		return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
	}
	/**
	* Whether the user is typing or working in a form: the target or the focused element is a field, a text-like
	* role, or anywhere inside a `<form>`, or an IME is composing. Single-key shortcuts must not run then.
	*/
	function isTypingContext(event) {
		if (event.isComposing || event.keyCode === 229) return true;
		const target = isElement(event.target) ? event.target : null;
		const origin = event.composedPath()[0];
		const source = isElement(origin) ? origin : null;
		return isTypingTarget(target) || isTypingTarget(source) || isTypingTarget(document.activeElement);
	}
	// packages/web/src/shortcuts.ts
	/**
	* Declares the shortcuts of an app once. The ids give autocomplete and type errors in `useShortcuts`; the keys
	* are checked while you type.
	*/
	function defineShortcuts(catalog) {
		return catalog;
	}
	const SEQUENCE_TIMEOUT = 1e3;
	const IGNORED_KEYS = /* @__PURE__ */ new Set([
		"alt",
		"altgraph",
		"capslock",
		"control",
		"fn",
		"hyper",
		"meta",
		"os",
		"shift",
		"super"
	]);
	const KEY_ALIASES = /* @__PURE__ */ new Map([
		[" ", "space"],
		["escape", "esc"],
		["del", "delete"],
		["return", "enter"]
	]);
	const MAC_KEY_TEXT = /* @__PURE__ */ new Map([["backspace", "⌫"], ["enter", "↵"]]);
	const KEY_TEXT = /* @__PURE__ */ new Map([
		["arrowdown", "↓"],
		["arrowleft", "←"],
		["arrowright", "→"],
		["arrowup", "↑"],
		["backspace", "Backspace"],
		["delete", "Del"],
		["enter", "Enter"],
		["esc", "Esc"],
		["insert", "Ins"],
		["pagedown", "PgDn"],
		["pageup", "PgUp"],
		["plus", "+"],
		["space", "Space"],
		["tab", "Tab"]
	]);
	let entries = [];
	let subscribers = [];
	let order = 0;
	let version = 0;
	let buffer = [];
	let bufferAt = 0;
	let focusOutsideModal = null;
	let installed = false;
	function isCharacterKey(key) {
		return key === "plus" || key.length === 1 && !/[\p{L}\p{N}]/u.test(key);
	}
	function normalizeKey(key) {
		const lower = key === "+" ? "plus" : key.toLowerCase();
		return KEY_ALIASES.get(lower) || lower;
	}
	function chordText(chord) {
		const parts = [];
		if (chord.mod) parts.push("mod");
		if (chord.ctrl) parts.push("ctrl");
		if (chord.alt) parts.push("alt");
		if (chord.shift) parts.push("shift");
		parts.push(chord.key);
		return parts.join("+");
	}
	function parseChord(text) {
		const parts = text.split("+");
		const rawKey = parts.pop();
		if (!rawKey && parts.length === 0) return null;
		const chord = {
			alt: false,
			ctrl: false,
			key: normalizeKey(rawKey || ""),
			mod: false,
			shift: false
		};
		const mac = isMac();
		for (const part of parts) {
			const name = part.toLowerCase();
			if (name === "mod" || name === "ctrl" && !mac) chord.mod = true;
			else if (name === "ctrl" || name === "alt" || name === "shift") chord[name] = true;
			else return null;
		}
		if (!chord.key) return null;
		if (isCharacterKey(chord.key)) chord.shift = false;
		return chord;
	}
	/** The normalized steps of a key string, or null when it is malformed. */
	function parseShortcut(keys) {
		const steps = keys.trim().split(/\s+/);
		const parsed = [];
		for (const step of steps) {
			const chord = parseChord(step);
			if (!chord) return null;
			parsed.push(chordText(chord));
		}
		return parsed;
	}
	function eventKey(event, altGraph) {
		const { code, key } = event;
		if (event.altKey && !altGraph && key.length === 1 && key.charCodeAt(0) > 127) {
			const match = /^(?:Key([A-Z])|Digit(\d)|(Space))$/.exec(code);
			if (match) return (match[1] || match[2] || match[3]).toLowerCase();
		}
		return normalizeKey(key);
	}
	function chordOfEvent(event) {
		const key = event.key;
		if (!key || IGNORED_KEYS.has(key.toLowerCase())) return null;
		const altGraph = event.getModifierState("AltGraph");
		const mac = isMac();
		const name = eventKey(event, altGraph);
		if (!mac && event.metaKey) return `meta+${name}`;
		return chordText({
			alt: event.altKey && !altGraph,
			ctrl: mac && event.ctrlKey && !altGraph,
			key: name,
			mod: mac ? event.metaKey : event.ctrlKey && !altGraph,
			shift: event.shiftKey && !isCharacterKey(name)
		});
	}
	function isModified(steps) {
		return steps.some((step) => /^(?:mod|ctrl|alt)\+/.test(step));
	}
	function modalOpen() {
		const modals = document.querySelectorAll("[aria-modal=\"true\"]");
		return modals[modals.length - 1] || null;
	}
	function depthOf(element) {
		let depth = 0;
		for (let node = element; node; node = node.parentElement) depth += 1;
		return depth;
	}
	function containingArea(entry, focus) {
		var _entry$within;
		const areas = (_entry$within = entry.within) === null || _entry$within === void 0 ? void 0 : _entry$within.call(entry);
		if (!areas) return;
		let deepest = null;
		for (const area of areas) {
			const element = area.current;
			if (element && focus && element.contains(focus) && (!deepest || depthOf(element) > depthOf(deepest))) deepest = element;
		}
		return deepest;
	}
	function isActive(entry, focus, modal) {
		if (entry.enabled && !entry.enabled()) return false;
		const area = containingArea(entry, focus);
		if (area === void 0) return !modal;
		return Boolean(area) && (!modal || modal.contains(area));
	}
	function rank(entry, focus) {
		const area = containingArea(entry, focus);
		return area ? depthOf(area) : 0;
	}
	function pick(candidates, focus) {
		return candidates.reduce((best, entry) => {
			const diff = rank(entry, focus) - rank(best, focus);
			return diff > 0 || diff === 0 && entry.order > best.order ? entry : best;
		});
	}
	function onKeyDown(event) {
		if (event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229) return;
		const chord = chordOfEvent(event);
		if (!chord) return;
		const now = Date.now();
		if (now - bufferAt > SEQUENCE_TIMEOUT) buffer = [];
		bufferAt = now;
		buffer.push(chord);
		const focus = document.activeElement;
		const modal = modalOpen();
		const typing = isTypingContext(event);
		const pool = entries.filter((entry) => (!typing || entry.modified) && isActive(entry, focus, modal));
		while (buffer.length) {
			const typed = buffer.join(" ");
			const exact = pool.filter((entry) => entry.keys === typed);
			if (exact.length) {
				const winner = pick(exact, focus);
				buffer = [];
				event.preventDefault();
				winner.run(event);
				return;
			}
			if (pool.some((entry) => entry.keys.startsWith(typed + " "))) return;
			buffer.shift();
		}
	}
	function bump() {
		version += 1;
		for (const subscriber of subscribers) subscriber();
	}
	function onFocusIn(event) {
		const target = event.target;
		if (target instanceof Element && !target.closest("[aria-modal=\"true\"]")) focusOutsideModal = target;
		bump();
	}
	function onFocusOut(event) {
		const next = event.relatedTarget;
		if (!(next instanceof Element && next.closest("[aria-modal=\"true\"]"))) focusOutsideModal = null;
		bump();
	}
	function install() {
		if (installed) return;
		installed = true;
		document.addEventListener("keydown", onKeyDown);
		document.addEventListener("focusin", onFocusIn);
		document.addEventListener("focusout", onFocusOut);
	}
	function uninstall() {
		installed = false;
		buffer = [];
		focusOutsideModal = null;
		document.removeEventListener("keydown", onKeyDown);
		document.removeEventListener("focusin", onFocusIn);
		document.removeEventListener("focusout", onFocusOut);
	}
	function sameOrPrefix(first, second) {
		return first === second || first.startsWith(second + " ") || second.startsWith(first + " ");
	}
	function conflictsOf(entry, report) {
		var _entry$within2;
		if (((_entry$within2 = entry.within) === null || _entry$within2 === void 0 ? void 0 : _entry$within2.call(entry)) || entry.enabled && !entry.enabled() || modalOpen()) return;
		for (const other of entries) {
			var _other$within;
			const isEnabled = !other.enabled || other.enabled();
			if (other !== entry && isEnabled && !((_other$within = other.within) === null || _other$within === void 0 ? void 0 : _other$within.call(other)) && sameOrPrefix(entry.keys, other.keys)) report("conflict", entry.keys === other.keys ? `"${entry.id}" and "${other.id}" both use "${entry.keys}" and are active together; the last one registered wins.` : `"${entry.id}" ("${entry.keys}") and "${other.id}" ("${other.keys}") are active together; the shorter one runs first, so the longer one never does.`);
		}
	}
	/**
	* Adds bindings to the registry and returns the function that removes them. The first registration installs the
	* document listener and the last removal takes it away.
	*/
	function registerShortcuts(registrations, report) {
		const added = [];
		for (const registration of registrations) {
			const steps = parseShortcut(registration.keys);
			if (!steps) {
				report === null || report === void 0 || report("invalid", `"${registration.id}" has the invalid keys "${registration.keys}".`);
				continue;
			}
			const keys = steps.join(" ");
			const twin = added.find((entry) => entry.keys === keys);
			if (twin) {
				report === null || report === void 0 || report("duplicate", `"${twin.id}" and "${registration.id}" use "${keys}" in the same call.`);
				continue;
			}
			order += 1;
			added.push({
				...registration,
				keys,
				modified: isModified(steps),
				order
			});
		}
		if (!added.length) return () => {};
		for (const entry of added) {
			if (report) conflictsOf(entry, report);
			entries = entries.concat(entry);
		}
		install();
		bump();
		return () => {
			entries = entries.filter((entry) => !added.includes(entry));
			if (!entries.length) uninstall();
			bump();
		};
	}
	/**
	* The bindings that a key press would run now, one per key, for the `?` list. A modal that holds the focus
	* (the list itself) is ignored, and the focus that was outside it counts.
	*/
	function activeShortcuts() {
		var _document$activeEleme;
		if (typeof document === "undefined") return [];
		const held = ((_document$activeEleme = document.activeElement) === null || _document$activeEleme === void 0 ? void 0 : _document$activeEleme.closest("[aria-modal=\"true\"]")) || null;
		const modals = Array.from(document.querySelectorAll("[aria-modal=\"true\"]")).filter((modal) => modal !== held);
		const modal = modals[modals.length - 1] || null;
		const outside = focusOutsideModal && focusOutsideModal.isConnected ? focusOutsideModal : null;
		const focus = held ? outside : document.activeElement;
		const winners = /* @__PURE__ */ new Map();
		for (const entry of entries) {
			if (!isActive(entry, focus, modal)) continue;
			const current = winners.get(entry.keys);
			winners.set(entry.keys, current ? pick([current, entry], focus) : entry);
		}
		return Array.from(winners.values()).sort((first, second) => first.order - second.order).map(({ group, id, keys, label }) => ({
			group,
			id,
			keys,
			label
		}));
	}
	/** Calls `listener` when bindings are added or removed or the focus moves. Returns the function that stops it. */
	function subscribeShortcuts(listener) {
		subscribers = subscribers.concat(listener);
		return () => {
			subscribers = subscribers.filter((subscriber) => subscriber !== listener);
		};
	}
	/** Tells the subscribers that a binding may have been enabled or disabled. */
	function refreshShortcuts() {
		bump();
	}
	/** Changes whenever `activeShortcuts` may return something else. */
	function shortcutsVersion() {
		return version;
	}
	function capText(key, mac) {
		if (mac && MAC_KEY_TEXT.has(key)) return MAC_KEY_TEXT.get(key) || key;
		const named = KEY_TEXT.get(key);
		if (named) return named;
		return key.length === 1 || /^f\d+$/.test(key) ? key.toUpperCase() : key[0].toUpperCase() + key.slice(1);
	}
	/**
	* The text of a key string for this platform, as a menu `shortcut` takes it: `mod+shift+z` is `⇧⌘Z` on macOS
	* and `Ctrl+Shift+Z` elsewhere, `g d` is `G D`.
	*/
	function formatShortcut(keys) {
		const steps = parseShortcut(keys);
		if (!steps) return keys;
		const mac = isMac();
		return steps.map((step) => {
			const chord = parseChord(step);
			if (!chord) return step;
			const key = capText(chord.key, mac);
			if (mac) return (chord.ctrl ? "⌃" : "") + (chord.alt ? "⌥" : "") + (chord.shift ? "⇧" : "") + (chord.mod ? "⌘" : "") + key;
			const parts = [];
			if (chord.mod) parts.push("Ctrl");
			if (chord.alt) parts.push("Alt");
			if (chord.shift) parts.push("Shift");
			parts.push(key);
			return parts.join("+");
		}).join(" ");
	}
	// packages/react/src/shared/shortcuts.ts
	const ShortcutsCtx = react.createContext({});
	function reportShortcutIssue(issue, message) {
		if (issue === "duplicate") errorOnce(message, message);
		else warnOnce(message, message);
	}
	function areasOf(within) {
		if (!within) return;
		return "current" in within ? [within] : within;
	}
	function noop() {}
	function subscribeNothing() {
		return noop;
	}
	/**
	* Binds catalog ids to functions while the component is mounted. The catalog comes from `GridProvider`
	* (`shortcuts`); `Register` gives the ids their types.
	*/
	function useShortcuts(handlers, options = {}) {
		const catalog = react.useContext(ShortcutsCtx);
		const latest = useRef({
			catalog,
			handlers,
			options
		});
		const table = handlers;
		const ids = Object.keys(table).filter((id) => typeof table[id] === "function");
		const signature = JSON.stringify(ids.map((id) => [id, catalog[id]]));
		const enabled = options.enabled !== false;
		latest.current = {
			catalog,
			handlers,
			options
		};
		useEffect(() => {
			refreshShortcuts();
		}, [enabled]);
		useEffect(() => {
			const registrations = [];
			for (const id of ids) {
				const definition = latest.current.catalog[id];
				if (!definition) {
					warnOnce(`shortcut:${id}`, `useShortcuts got "${id}", which is not in the catalog given to GridProvider.`);
					continue;
				}
				registrations.push({
					enabled: () => latest.current.options.enabled !== false,
					group: definition.group,
					id,
					keys: definition.keys,
					label: definition.label,
					within: () => areasOf(latest.current.options.within),
					run: (event) => {
						var _table$id;
						const table = latest.current.handlers;
						(_table$id = table[id]) === null || _table$id === void 0 || _table$id.call(table, event);
					}
				});
			}
			return registerShortcuts(registrations, isDev() ? reportShortcutIssue : void 0);
		}, [signature]);
	}
	/** Registers one binding that is not in a catalog, for the `hotkey` of `Command` and `KeyboardShortcuts`. */
	function useHotkey(options) {
		const latest = useRef(options);
		const { keys, label } = options;
		const enabled = options.enabled !== false;
		latest.current = options;
		useEffect(() => {
			if (!keys || !enabled) return noop;
			return registerShortcuts([{
				id: `hotkey:${keys}`,
				keys,
				label,
				within: () => {
					var _latest$current$withi, _latest$current;
					return (_latest$current$withi = (_latest$current = latest.current).within) === null || _latest$current$withi === void 0 ? void 0 : _latest$current$withi.call(_latest$current);
				},
				run: () => {
					latest.current.run();
				}
			}], isDev() ? reportShortcutIssue : void 0);
		}, [
			keys,
			label,
			enabled
		]);
	}
	/** The bindings that a key press would run now, live as they mount and focus moves. */
	function useActiveShortcuts(enabled) {
		const version = react.useSyncExternalStore(enabled ? subscribeShortcuts : subscribeNothing, shortcutsVersion, () => 0);
		return react.useMemo(() => enabled ? activeShortcuts() : [], [enabled, version]);
	}
	// packages/react/src/shared/hooks.ts
	const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : react.useLayoutEffect;
	function fitHeight(element, maxRows) {
		element.style.height = "auto";
		if (!element.value) {
			element.style.overflowY = "hidden";
			return;
		}
		const style = getComputedStyle(element);
		const borders = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
		const paddings = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
		const maxHeight = (parseFloat(style.lineHeight) || 20) * maxRows + paddings + borders;
		const fullHeight = element.scrollHeight + borders;
		element.style.height = Math.min(fullHeight, maxHeight) + "px";
		element.style.overflowY = fullHeight > maxHeight ? "auto" : "hidden";
	}
	/** Keeps a text area as tall as its text, up to `maxRows`, also when its width changes. */
	function useFitHeight(ref, value, maxRows = 1e400) {
		useIsoLayoutEffect(() => {
			const element = ref.current;
			if (!element) return;
			let width = element.offsetWidth;
			let frame = 0;
			fitHeight(element, maxRows);
			if (typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(() => {
				if (element.offsetWidth === width) return;
				width = element.offsetWidth;
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(() => fitHeight(element, maxRows));
			});
			observer.observe(element);
			return () => {
				cancelAnimationFrame(frame);
				observer.disconnect();
			};
		}, [value, maxRows]);
	}
	/** Follows a media query. It is false on the server and on the first render, then set before paint. */
	function useMediaQuery(query) {
		const [isMatch, setMatch] = useState(false);
		useIsoLayoutEffect(() => {
			if (!window.matchMedia) return;
			const list = window.matchMedia(query);
			function onChange() {
				setMatch(list.matches);
			}
			onChange();
			list.addEventListener("change", onChange);
			return () => {
				list.removeEventListener("change", onChange);
			};
		}, [query]);
		return isMatch;
	}
	function isInOtherModal(target, ref) {
		var _target$parentElement;
		const selector = "[aria-modal=\"true\"]";
		const modal = target instanceof Element ? target.closest(selector) : (_target$parentElement = target.parentElement) === null || _target$parentElement === void 0 ? void 0 : _target$parentElement.closest(selector);
		return Boolean(modal && ref.current && !modal.contains(ref.current));
	}
	function useDismiss(ref, isOpen, dismiss) {
		useEffect(() => {
			if (!isOpen) return;
			function onPointerDown(event) {
				const { target } = event;
				if (!ref.current || !(target instanceof Node)) return;
				if (!ref.current.contains(target) && !isInOtherModal(target, ref)) dismiss();
			}
			document.addEventListener("pointerdown", onPointerDown);
			return () => {
				document.removeEventListener("pointerdown", onPointerDown);
			};
		}, [isOpen]);
	}
	/**
	* Dismisses when the focus lands outside `ref`, without moving it back.
	* Safari does not focus a pressed button: the focus goes to the nearest focusable ancestor, maybe outside `ref`.
	* A press that starts inside is not leaving, or the click would find the layer closed and open it again.
	*/
	function useDismissOnFocusOut(ref, isOpen, dismiss) {
		useEffect(() => {
			if (!isOpen) return;
			let isPressInside = false;
			function onPointerDown(event) {
				var _ref$current;
				isPressInside = event.target instanceof Node && Boolean((_ref$current = ref.current) === null || _ref$current === void 0 ? void 0 : _ref$current.contains(event.target));
			}
			function onPressEnd() {
				isPressInside = false;
			}
			function onFocusIn(event) {
				const { target } = event;
				if (isPressInside || !ref.current || !(target instanceof Node)) return;
				if (!ref.current.contains(target) && !isInOtherModal(target, ref)) dismiss();
			}
			document.addEventListener("focusin", onFocusIn);
			document.addEventListener("pointerdown", onPointerDown, true);
			document.addEventListener("click", onPressEnd, true);
			document.addEventListener("keydown", onPressEnd, true);
			return () => {
				document.removeEventListener("focusin", onFocusIn);
				document.removeEventListener("pointerdown", onPointerDown, true);
				document.removeEventListener("click", onPressEnd, true);
				document.removeEventListener("keydown", onPressEnd, true);
			};
		}, [isOpen]);
	}
	function useControlled(value, initial) {
		const [state, setState] = useState(initial);
		const isControlled = value !== void 0;
		function setValue(next) {
			if (!isControlled) setState(next);
		}
		return [isControlled ? value : state, setValue];
	}
	function useOpen(options) {
		const [isOpen, setValue] = useControlled(options.open, Boolean(options.defaultOpen));
		const latestRef = useRef({
			...options,
			setValue
		});
		const requestedRef = useRef(isOpen);
		useIsoLayoutEffect(() => {
			latestRef.current = {
				...options,
				setValue
			};
			requestedRef.current = isOpen;
		});
		return [
			isOpen,
			react.useCallback((next) => {
				const latest = latestRef.current;
				if (next === requestedRef.current) return;
				if (latest.open === void 0) requestedRef.current = next;
				latest.setValue(next);
				if (next) {
					var _latest$onOpen;
					(_latest$onOpen = latest.onOpen) === null || _latest$onOpen === void 0 || _latest$onOpen.call(latest);
				} else {
					var _latest$onClose;
					(_latest$onClose = latest.onClose) === null || _latest$onClose === void 0 || _latest$onClose.call(latest);
				}
			}, []),
			react.useCallback((next) => {
				const latest = latestRef.current;
				if (latest.open === void 0) {
					requestedRef.current = next;
					latest.setValue(next);
				}
			}, [])
		];
	}
	function useFocusWithin() {
		const withinRef = useRef(false);
		function onFocus() {
			withinRef.current = true;
		}
		function onBlur(event) {
			const next = event.relatedTarget;
			if (next instanceof Node && !event.currentTarget.contains(next)) withinRef.current = false;
		}
		return {
			props: {
				onBlur,
				onFocus
			},
			within: withinRef
		};
	}
	function useOpenHandle(ref, setOpen) {
		const setOpenRef = useRef(setOpen);
		useIsoLayoutEffect(() => {
			setOpenRef.current = setOpen;
		});
		react.useImperativeHandle(ref, () => ({
			open: () => setOpenRef.current(true),
			close: () => setOpenRef.current(false)
		}), []);
	}
	function useRoving(items, value, pick) {
		function onKeyDown(event) {
			const { key } = event;
			const enabled = items.filter((item) => !item.disabled);
			const index = enabled.findIndex((item) => item.value === value);
			const count = enabled.length;
			let next;
			const isForward = key === "ArrowRight" || key === "ArrowDown";
			const isBackward = key === "ArrowLeft" || key === "ArrowUp";
			if (isForward) next = enabled[(index + 1) % count];
			else if (isBackward) next = enabled[(index - 1 + count) % count];
			else if (key === "Home") next = enabled[0];
			else if (key === "End") next = enabled[count - 1];
			if (!next) return;
			event.preventDefault();
			pick(next.value);
			const selector = "[data-v=\"" + next.value + "\"]";
			const button = event.currentTarget.querySelector(selector);
			button === null || button === void 0 || button.focus();
		}
		return onKeyDown;
	}
	// packages/react/src/components/Accordion/Accordion.ts
	function Accordion(props) {
		const { className, defaultValue, items: itemsProp, type, value: valueProp } = props;
		const items = itemsProp || [];
		const isMultiple = type === "multiple";
		const autoId = useId();
		const [value, setValue] = useControlled(valueProp, defaultValue !== null && defaultValue !== void 0 ? defaultValue : isMultiple ? [] : null);
		function isOpen(itemValue) {
			if (isMultiple) return (Array.isArray(value) ? value : []).indexOf(itemValue) >= 0;
			return value === itemValue;
		}
		function onToggle(itemValue) {
			var _props$onValueChange2;
			if (props.type === "multiple") {
				var _props$onValueChange;
				const current = Array.isArray(value) ? value : [];
				let next = current.concat(itemValue);
				if (isOpen(itemValue)) next = current.filter((entry) => entry !== itemValue);
				setValue(next);
				(_props$onValueChange = props.onValueChange) === null || _props$onValueChange === void 0 || _props$onValueChange.call(props, next);
				return;
			}
			const next = isOpen(itemValue) ? null : itemValue;
			setValue(next);
			(_props$onValueChange2 = props.onValueChange) === null || _props$onValueChange2 === void 0 || _props$onValueChange2.call(props, next);
		}
		return h("div", { className: cx("gds-accordion", className) }, items.map((item) => {
			const isItemOpen = isOpen(item.value);
			const id = autoId + item.value;
			return h("div", {
				key: item.value,
				className: cx("gds-acc-item", isItemOpen && "is-open")
			}, h("h3", { className: "gds-acc-h" }, h("button", {
				"aria-controls": id + "p",
				"aria-expanded": isItemOpen,
				className: "gds-acc-trigger",
				disabled: item.disabled,
				id: id + "b",
				type: "button",
				onClick: () => onToggle(item.value)
			}, h("span", null, item.title), h(Icon, {
				className: "gds-acc-icon",
				name: "caret"
			}))), h(AccordionPanel, {
				id: id + "p",
				isOpen: isItemOpen,
				labelledBy: id + "b"
			}, item.content));
		}));
	}
	function AccordionPanel(props) {
		const { children, id, isOpen, labelledBy } = props;
		const panelRef = useRef(null);
		useEffect(() => {
			if (panelRef.current) panelRef.current.inert = !isOpen;
		}, [isOpen]);
		return h("div", {
			ref: panelRef,
			"aria-labelledby": labelledBy,
			className: "gds-acc-panel",
			id,
			role: "region"
		}, h("div", { className: "gds-acc-inner" }, h("div", { className: "gds-acc-content" }, children)));
	}
	// packages/web/src/focus.ts
	const OVERLAY_FOCUSABLE = [
		"a[href]",
		"button:not(:disabled)",
		"input:not(:disabled):not([type=hidden])",
		"select:not(:disabled)",
		"textarea:not(:disabled)",
		"summary",
		"iframe",
		"[contenteditable]:not([contenteditable=\"false\"])",
		"[tabindex]:not([tabindex^=\"-\"])"
	].join(", ");
	const OVERLAY_INERT_STATE = /* @__PURE__ */ new WeakMap();
	const FOCUS_RING_ATTRIBUTE = "data-focus-ring";
	/**
	* Focuses the initial element of an overlay and keeps its focus ring on, however the overlay was
	* opened. Browsers decide `:focus-visible` from the last input, so a click on the trigger would hide
	* it. The element gets `data-focus-ring` until it blurs or a pointer goes down, and the CSS shows the
	* ring for `[data-focus-ring]`.
	*/
	function focusWithRing(element) {
		const doc = element.ownerDocument;
		function clear() {
			element.removeAttribute(FOCUS_RING_ATTRIBUTE);
			element.removeEventListener("blur", clear);
			doc.removeEventListener("pointerdown", clear, true);
		}
		element.setAttribute(FOCUS_RING_ATTRIBUTE, "");
		element.addEventListener("blur", clear);
		doc.addEventListener("pointerdown", clear, true);
		element.focus({ preventScroll: true });
	}
	const POINTER_INPUT = /* @__PURE__ */ new WeakMap();
	/**
	* Starts remembering whether the last input in `doc` was a pointer press or a key, once per
	* document. Call it when a component mounts, before the user opens anything.
	*/
	function trackInputKind(doc) {
		if (POINTER_INPUT.has(doc)) return;
		POINTER_INPUT.set(doc, false);
		doc.addEventListener("pointerdown", () => POINTER_INPUT.set(doc, true), true);
		doc.addEventListener("keydown", () => POINTER_INPUT.set(doc, false), true);
	}
	/** Whether the last input seen by `trackInputKind` was a pointer press. */
	function lastInputWasPointer(doc) {
		var _POINTER_INPUT$get;
		return (_POINTER_INPUT$get = POINTER_INPUT.get(doc)) !== null && _POINTER_INPUT$get !== void 0 ? _POINTER_INPUT$get : false;
	}
	function overlayChain(trigger, run) {
		function onClick(event) {
			var _trigger$props$onClic, _trigger$props;
			(_trigger$props$onClic = (_trigger$props = trigger.props).onClick) === null || _trigger$props$onClic === void 0 || _trigger$props$onClic.call(_trigger$props, event);
			if (!(event === null || event === void 0 ? void 0 : event.defaultPrevented)) run();
		}
		return onClick;
	}
	function getOverlayFocusables(panel) {
		return Array.from(panel.querySelectorAll(OVERLAY_FOCUSABLE)).filter((element) => {
			return !element.matches("[tabindex^=\"-\"]") && !element.closest("[inert], [hidden]") && element.getClientRects().length > 0;
		});
	}
	/** Whether `element` starts before `other` in the document, or holds it. */
	function isBefore(element, other) {
		if (!element || !other || element === other) return false;
		return Boolean(element.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
	}
	function overlayTrap(event, panel) {
		const focusables = getOverlayFocusables(panel);
		const active = document.activeElement;
		if (!focusables.length) {
			event.preventDefault();
			panel.focus();
			return;
		}
		const first = focusables[0];
		const last = focusables[focusables.length - 1];
		const place = active && panel.contains(active) ? active : null;
		const isAtStart = place === first || isBefore(place, first);
		const isAtEnd = place === last || isBefore(last, place);
		const isBackwardWrap = event.shiftKey && isAtStart;
		const isForwardWrap = !event.shiftKey && isAtEnd;
		if (isBackwardWrap) {
			event.preventDefault();
			last.focus();
		} else if (isForwardWrap) {
			event.preventDefault();
			first.focus();
		}
	}
	/**
	* Makes everything around `root` inert and returns the function that restores it. `stopAt` is the
	* outer limit: its own siblings and everything above it stay live, for a layer contained in a host.
	*/
	function overlayInert(root, stopAt) {
		const held = [];
		function cover(element) {
			const isScript = element.tagName === "SCRIPT";
			const isStyle = element.tagName === "STYLE";
			if (isScript || isStyle || element.classList.contains("gds-toaster")) return;
			if (element.querySelector(".gds-toaster")) {
				for (const child of Array.from(element.children)) cover(child);
				return;
			}
			const state = OVERLAY_INERT_STATE.get(element);
			if (state) state.count++;
			else {
				OVERLAY_INERT_STATE.set(element, {
					count: 1,
					was: element.inert
				});
				element.inert = true;
			}
			held.push(element);
		}
		function release() {
			for (const element of held) {
				const state = OVERLAY_INERT_STATE.get(element);
				if (!state) continue;
				state.count--;
				if (state.count === 0) {
					OVERLAY_INERT_STATE.delete(element);
					element.inert = state.was;
				}
			}
		}
		for (let node = root; node && node !== document.body && node !== stopAt; node = node.parentNode) {
			const siblings = node.parentNode ? node.parentNode.children : [];
			for (const sibling of siblings) if (sibling !== node) cover(sibling);
		}
		return release;
	}
	// packages/web/src/layout.ts
	function getMobileSnap(snap, height, auto) {
		if (snap === "auto") return auto;
		if (typeof snap === "number") return snap;
		if (/%$/.test(snap)) return height * parseFloat(snap) / 100;
		return parseFloat(snap);
	}
	function mobileSnapPx(snap, height, auto) {
		const pixels = getMobileSnap(snap, height, auto);
		return Math.max(0, Math.min(height, pixels));
	}
	function resizableInit(panels, given) {
		const sizes = [];
		let free = 0;
		let fixed = 0;
		for (const [index, panel] of panels.entries()) {
			var _given$index, _ref;
			const givenSize = (_given$index = given === null || given === void 0 ? void 0 : given[index]) !== null && _given$index !== void 0 ? _given$index : null;
			const size = (_ref = givenSize !== null && givenSize !== void 0 ? givenSize : panel.props.defaultSize) !== null && _ref !== void 0 ? _ref : null;
			if (size === null) free++;
			else fixed += size;
			sizes.push(size);
		}
		const each = free ? Math.max(0, 100 - fixed) / free : 0;
		const filled = sizes.map((size) => size !== null && size !== void 0 ? size : each);
		const sum = filled.reduce((total, size) => total + size, 0) || 1;
		return filled.map((size) => size * 100 / sum);
	}
	function resizableRange(base, limits, index) {
		const sum = base[index] + base[index + 1];
		const low = Math.max(limits[index].min, sum - limits[index + 1].max);
		const high = Math.min(limits[index].max, sum - limits[index + 1].min);
		if (high < low) return {
			hi: base[index],
			lo: base[index]
		};
		return {
			hi: high,
			lo: low
		};
	}
	function resizableSplit(base, limits, index, want) {
		const range = resizableRange(base, limits, index);
		const sum = base[index] + base[index + 1];
		const size = Math.max(range.lo, Math.min(range.hi, want));
		const next = base.slice();
		next[index] = size;
		next[index + 1] = sum - size;
		return next;
	}
	// packages/react/src/shared/i18n.ts
	const StringsCtx = react.createContext({
		locale: void 0,
		strings: null
	});
	function useT() {
		const { strings } = react.useContext(StringsCtx);
		const provided = strings;
		const english = STR_EN;
		function translate(key, arg) {
			var _text;
			const providedText = provided === null || provided === void 0 ? void 0 : provided[key];
			const hasOwn = providedText !== null && providedText !== void 0;
			let source = english;
			if (provided && hasOwn) source = provided;
			let text = source[key];
			if (!hasOwn && typeof arg === "string") text = arg;
			const resolved = (_text = text) !== null && _text !== void 0 ? _text : null;
			if (resolved === null) return key;
			if (!arg || typeof arg !== "object") return resolved;
			const one = source[key + ".one"];
			if (arg.n === 1 && one !== null && one !== void 0) return gridFmt(one, arg);
			return gridFmt(resolved, arg);
		}
		return translate;
	}
	function useLocale(prop) {
		const { locale } = react.useContext(StringsCtx);
		return prop || locale;
	}
	// packages/react/src/components/Spinner/Spinner.ts
	function Spinner(props) {
		const t = useT();
		const { className, label = t("spinner.loading"), size: sizeProp } = props;
		return h("span", {
			"aria-hidden": label ? void 0 : true,
			"aria-label": label || void 0,
			className: cx("gds-spinner", "gds-spinner--" + (sizeProp || "md"), className),
			role: label ? "status" : void 0
		}, h("i"), h("i"), h("i"), h("i"));
	}
	// packages/react/src/components/Button/Button.ts
	function getButtonLeading(isLoading, icon) {
		if (isLoading) return h(Spinner, {
			label: null,
			size: "sm"
		});
		if (icon) return h(Icon, { name: icon });
		return null;
	}
	function Button(props) {
		const { block, children, className, disabled, icon, loading, size: sizeProp, tone, variant: variantProp, onClick, ...rest } = props;
		const size = sizeProp || "md";
		const variant = variantProp || "secondary";
		const leading = getButtonLeading(loading, icon);
		function onButtonClick(event) {
			if (loading) {
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			onClick === null || onClick === void 0 || onClick(event);
		}
		return h("button", {
			type: "button",
			...rest,
			"aria-busy": loading || void 0,
			"aria-disabled": loading || rest["aria-disabled"],
			className: cx("gds-btn", `gds-btn--${variant}`, `gds-btn--${size}`, tone === "danger" && "gds-btn--danger", block && "gds-btn--block", loading && "is-loading", className),
			disabled,
			onClick: onButtonClick
		}, leading, children);
	}
	// packages/react/src/components/IconButton/IconButton.ts
	function IconButton(props) {
		const { className, icon, ...rest } = props;
		return h(Button, {
			...rest,
			className: cx("gds-btn--icon", className)
		}, h(Icon, { name: icon }));
	}
	// packages/react/src/shared/parts.ts
	const PartIdsContext = react.createContext(null);
	function usePartIds() {
		return react.useContext(PartIdsContext);
	}
	function isPart(child, type) {
		return react.isValidElement(child) && child.type === type;
	}
	/** The children as a flat list: Fragments are opened, and their children get keys that stay unique. */
	function flattenChildren(children, prefix = "") {
		const list = [];
		for (const child of react.Children.toArray(children)) {
			if (!react.isValidElement(child)) {
				list.push(child);
				continue;
			}
			const key = prefix + String(child.key);
			if (child.type === react.Fragment) list.push(...flattenChildren(child.props.children, key + "/"));
			else list.push(prefix ? react.cloneElement(child, { key }) : child);
		}
		return list;
	}
	/** Splits the children, Fragments opened, into the elements of one part type and the rest, in written order. */
	function splitParts(children, type) {
		const parts = [];
		const rest = [];
		for (const child of flattenChildren(children)) if (isPart(child, type)) parts.push(child);
		else rest.push(child);
		return {
			parts,
			rest
		};
	}
	/**
	* Warns once in development about children a container drops or misplaces:
	* anything that is not one of its parts, and repeats of a part it reads only once.
	*/
	function warnLooseParts(name, children, known, single = []) {
		const items = flattenChildren(children);
		if (items.some((child) => {
			const isText = typeof child === "string" && child.trim() !== "";
			const isElement = react.isValidElement(child) && !known.some((type) => type === child.type);
			return isText || typeof child === "number" || isElement;
		})) {
			const hint = known.some((type) => /Content$/.test(type.name)) ? ` Wrap content in ${name}.Content.` : "";
			warnOnce(name + ":loose", `${name} only renders its parts; loose children are ignored or misplaced.${hint}`);
		}
		for (const type of single) if (items.filter((child) => react.isValidElement(child) && child.type === type).length > 1) warnOnce(name + ":duplicate", `${name} uses only the first of each part; the other copies are ignored.`);
	}
	/** Finds a part among the children, also inside the container parts listed in `through`. */
	function findPart(children, type, through = []) {
		for (const child of react.Children.toArray(children)) {
			if (isPart(child, type)) return child;
			if (!react.isValidElement(child)) continue;
			const isFragment = child.type === react.Fragment;
			const isContainer = through.some((container) => container === child.type);
			if (isFragment || isContainer) {
				const found = findPart(child.props.children, type, through);
				if (found) return found;
			}
		}
	}
	/** A part the container reads from its children and renders itself, so it only passes its children through. */
	function createPart(name) {
		function Part(props) {
			const { children } = props;
			return h(react.Fragment, null, children);
		}
		Part.displayName = name;
		return Part;
	}
	function PartIdsProvider(props) {
		const { children, ids } = props;
		return h(PartIdsContext.Provider, { value: ids }, children);
	}
	// packages/react/src/shared/overlays.ts
	/** A trigger part for one overlay. Each overlay needs its own type, because parts are matched by type. */
	function createOverlayTrigger(name) {
		function OverlayTrigger(props) {
			return props.children;
		}
		OverlayTrigger.displayName = name;
		return OverlayTrigger;
	}
	/** The trigger element of a dialog-like layer: it gets `aria-haspopup` and opens the layer on click. */
	function renderOverlayTrigger(children, part, onOpen) {
		var _findPart;
		const child = (_findPart = findPart(children, part)) === null || _findPart === void 0 ? void 0 : _findPart.props.children;
		if (!react.isValidElement(child)) return;
		return react.cloneElement(child, {
			"aria-haspopup": "dialog",
			onClick: overlayChain(child, onOpen)
		});
	}
	// packages/react/src/components/BottomSheet/BottomSheet.ts
	const BOTTOM_SHEET_DEFAULT_SNAPS = ["50%"];
	const BottomSheetTrigger = createOverlayTrigger("BottomSheetTrigger");
	const BottomSheetContext = react.createContext({
		close: () => void 0,
		padded: false
	});
	function BottomSheetHeader(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function BottomSheetTitle(props) {
		const { children } = props;
		const ids = usePartIds();
		return h("h2", {
			className: "gds-mob-sheet-title",
			id: ids === null || ids === void 0 ? void 0 : ids.titleId
		}, children);
	}
	function BottomSheetContent(props) {
		const { children } = props;
		const { close, padded } = react.useContext(BottomSheetContext);
		return h("div", { className: cx("gds-mob-sheet-body", padded && "is-padded") }, typeof children === "function" ? children(close) : children);
	}
	function BottomSheetFooter(props) {
		const { children } = props;
		const { close } = react.useContext(BottomSheetContext);
		return h("footer", { className: "gds-mob-sheet-foot" }, typeof children === "function" ? children(close) : children);
	}
	function clampBottomSheet(value, low, high) {
		return Math.max(low, Math.min(high, value));
	}
	function getBottomSheetHeight(dragHeight, snap) {
		if (dragHeight !== null) return `${dragHeight}px`;
		if (snap === "auto") return "auto";
		if (typeof snap === "number") return `${snap}px`;
		return snap;
	}
	function BottomSheetField(props, ref) {
		const { children, className, contained, defaultOpen, defaultSnap: defaultSnapProp, label, open, padded, showClose: showCloseProp, snap: snapProp, snapPoints, onClose, onOpen: onOpenProp, onSnapChange } = props;
		const defaultSnap = defaultSnapProp || 0;
		const shouldShowClose = showCloseProp !== false;
		const t = useT();
		const autoId = useId();
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose,
			onOpen: onOpenProp
		});
		const [snap, setSnapRaw] = useControlled(snapProp, defaultSnap);
		const [dragHeight, setDragHeight] = useState(null);
		const overlayRef = useRef(null);
		const panelRef = useRef(null);
		const backRef = useRef(null);
		const dragRef = useRef(null);
		const hasMovedRef = useRef(false);
		const dragEndRef = useRef(0);
		let snaps = BOTTOM_SHEET_DEFAULT_SNAPS;
		useOpenHandle(ref, setOpen);
		if (snapPoints === null || snapPoints === void 0 ? void 0 : snapPoints.length) snaps = snapPoints;
		const index = clampBottomSheet(snap, 0, snaps.length - 1);
		function setSnap(next) {
			setSnapRaw(next);
			onSnapChange === null || onSnapChange === void 0 || onSnapChange(next);
		}
		function close() {
			setOpen(false);
		}
		useEffect(() => {
			const panel = panelRef.current;
			if (!isOpen || !panel) return;
			const active = document.activeElement;
			const canRestore = active instanceof HTMLElement || active instanceof SVGElement;
			backRef.current = canRestore ? active : null;
			const autofocus = panel.querySelector("[data-autofocus]");
			if (autofocus) focusWithRing(autofocus);
			else panel.focus({ preventScroll: true });
			const root = document.documentElement;
			const previous = root.style.overflow;
			const overlay = overlayRef.current;
			const release = overlayInert(overlay, contained ? overlay === null || overlay === void 0 ? void 0 : overlay.parentElement : null);
			if (!contained) root.style.overflow = "hidden";
			return () => {
				release();
				root.style.overflow = previous;
				if (backRef.current && backRef.current.focus) backRef.current.focus();
			};
		}, [isOpen]);
		function onKeyDown(event) {
			if (event.key === "Escape") {
				event.stopPropagation();
				close();
				return;
			}
			const panel = panelRef.current;
			if (event.key === "Tab" && panel) overlayTrap(event, panel);
		}
		function getMetrics() {
			const overlay = overlayRef.current;
			const panel = panelRef.current;
			if (!overlay || !panel) return null;
			const overlayHeight = overlay.clientHeight;
			const height = panel.offsetHeight;
			return {
				height,
				snapHeights: snaps.map((point) => {
					return mobileSnapPx(point, overlayHeight, height);
				})
			};
		}
		function onPointerDown(event) {
			const target = event.target instanceof Element ? event.target : null;
			const isNotPrimary = event.button > 0;
			const closestButton = target === null || target === void 0 ? void 0 : target.closest("button");
			const closestHandle = target === null || target === void 0 ? void 0 : target.closest("[data-handle]");
			if (isNotPrimary || Boolean(closestButton && !closestHandle)) return;
			const metrics = getMetrics();
			if (!metrics) return;
			dragRef.current = {
				lastTime: event.timeStamp,
				lastY: event.clientY,
				snapHeights: metrics.snapHeights,
				startHeight: metrics.height,
				startY: event.clientY,
				velocity: 0
			};
			hasMovedRef.current = false;
			try {
				event.currentTarget.setPointerCapture(event.pointerId);
			} catch (_unused) {}
		}
		function onPointerMove(event) {
			const drag = dragRef.current;
			if (!drag) return;
			const delta = event.clientY - drag.startY;
			if (Math.abs(delta) >= 4) hasMovedRef.current = true;
			if (!hasMovedRef.current) return;
			const elapsed = Math.max(event.timeStamp - drag.lastTime, 1);
			const tallest = Math.max(...drag.snapHeights);
			drag.velocity = clampBottomSheet((event.clientY - drag.lastY) / elapsed, -3, 3);
			drag.lastY = event.clientY;
			drag.lastTime = event.timeStamp;
			setDragHeight(clampBottomSheet(drag.startHeight - delta, 0, tallest));
		}
		function onPointerUp(event) {
			const drag = dragRef.current;
			dragRef.current = null;
			try {
				event.currentTarget.releasePointerCapture(event.pointerId);
			} catch (_unused2) {}
			if (!drag || !hasMovedRef.current) {
				setDragHeight(null);
				return;
			}
			dragEndRef.current = performance.now();
			const tallest = Math.max(...drag.snapHeights);
			const delta = event.clientY - drag.startY;
			const settled = clampBottomSheet(drag.startHeight - delta, 0, tallest) - drag.velocity * 120;
			let best = -1;
			let bestDistance = Math.abs(settled);
			for (let position = 0; position < drag.snapHeights.length; position++) {
				const distance = Math.abs(settled - drag.snapHeights[position]);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = position;
				}
			}
			setDragHeight(null);
			if (best < 0) {
				close();
				return;
			}
			if (best !== index) setSnap(best);
		}
		function onPointerCancel() {
			dragRef.current = null;
			setDragHeight(null);
		}
		function stepSnap(direction) {
			const next = clampBottomSheet(index + direction, 0, snaps.length - 1);
			if (next !== index) setSnap(next);
		}
		function onHandleKeyDown(event) {
			switch (event.key) {
				case "ArrowUp":
					event.preventDefault();
					stepSnap(1);
					break;
				case "ArrowDown":
					event.preventDefault();
					stepSnap(-1);
			}
		}
		function onHandleClick() {
			if (performance.now() - dragEndRef.current < 100) return;
			setSnap((index + 1) % snaps.length);
		}
		function onOpen() {
			setOpen(true);
		}
		function onScrimPointerDown(event) {
			if (event.target === event.currentTarget) close();
		}
		function renderGrab() {
			const bar = h("span", { className: "gds-mob-grab-bar" });
			if (snaps.length > 1) return h("button", {
				"aria-label": t("mobile.sheet.resize", "Resize sheet"),
				className: "gds-mob-grab",
				"data-handle": true,
				type: "button",
				onClick: onHandleClick,
				onKeyDown: onHandleKeyDown
			}, bar);
			return h("div", {
				"aria-hidden": true,
				className: "gds-mob-grab",
				"data-handle": true
			}, bar);
		}
		const height = getBottomSheetHeight(dragHeight, snaps[index]);
		const { rest: untriggered } = splitParts(children, BottomSheetTrigger);
		const { parts: headers, rest: body } = splitParts(untriggered, BottomSheetHeader);
		const header = headers[0];
		const hasTitle = Boolean(findPart(children, BottomSheetTitle, [BottomSheetHeader]));
		warnLooseParts("BottomSheet", children, [
			BottomSheetTrigger,
			BottomSheetHeader,
			BottomSheetContent,
			BottomSheetFooter
		], [BottomSheetTrigger, BottomSheetHeader]);
		if (!hasTitle && !label) warnOnce("BottomSheet:name", "BottomSheet has no accessible name. Add a BottomSheet.Title or pass `label`.");
		const ids = {
			descriptionId: `${autoId}d`,
			titleId: `${autoId}t`
		};
		return h(react.Fragment, null, renderOverlayTrigger(children, BottomSheetTrigger, onOpen), isOpen && h("div", {
			ref: overlayRef,
			className: cx("gds-mob-scrim", contained && "is-contained"),
			onPointerDown: onScrimPointerDown
		}, h("div", {
			ref: panelRef,
			"aria-label": hasTitle ? void 0 : label,
			"aria-labelledby": hasTitle ? ids.titleId : void 0,
			"aria-modal": true,
			className: cx("gds-mob-sheet", dragHeight !== null && "is-drag", className),
			role: "dialog",
			style: { height },
			tabIndex: -1,
			onKeyDown
		}, h(BottomSheetContext.Provider, { value: {
			close,
			padded: Boolean(padded)
		} }, h(PartIdsProvider, { ids }, h("div", {
			className: "gds-mob-sheet-head",
			onPointerCancel,
			onPointerDown,
			onPointerMove,
			onPointerUp
		}, renderGrab(), (header || shouldShowClose) && h("div", { className: "gds-mob-sheet-bar" }, header ? header.props.children : h("span", { className: "gds-mob-sheet-title" }), shouldShowClose && h(IconButton, {
			"aria-label": t("mobile.sheet.close", "Close"),
			className: "gds-mob-act",
			icon: "close",
			variant: "ghost",
			onClick: close
		}))), body)))));
	}
	const BottomSheetBase = react.forwardRef(BottomSheetField);
	const BottomSheet = Object.assign(BottomSheetBase, {
		Content: BottomSheetContent,
		Footer: BottomSheetFooter,
		Header: BottomSheetHeader,
		Title: BottomSheetTitle,
		Trigger: BottomSheetTrigger
	});
	// packages/react/src/components/ActionSheet/ActionSheet.ts
	function ActionSheetField(props, ref) {
		const { actions: actionsProp, cancelLabel, children, className, contained, defaultOpen, description, label, open, title, onClose, onOpen, onSelect } = props;
		const actions = actionsProp || [];
		const { parts: triggers } = splitParts(children, BottomSheetTrigger);
		warnLooseParts("ActionSheet", children, [BottomSheetTrigger], [BottomSheetTrigger]);
		const t = useT();
		const firstEnabledIndex = actions.findIndex((action) => !action.disabled);
		function renderContent(close) {
			function renderAction(action, index) {
				function onClick() {
					close();
					if (action.onSelect) {
						action.onSelect();
						return;
					}
					onSelect === null || onSelect === void 0 || onSelect(action);
				}
				const buttonProps = {
					className: cx("gds-mob-action", action.tone === "danger" && "is-danger"),
					"data-autofocus": index === firstEnabledIndex ? true : void 0,
					disabled: action.disabled,
					type: "button",
					onClick
				};
				return h("li", { key: index }, h("button", buttonProps, action.icon && h(Icon, {
					name: action.icon,
					size: 20
				}), action.label));
			}
			return [
				description && h("p", {
					key: "d",
					className: "gds-mob-actions-desc"
				}, description),
				h("ul", {
					key: "a",
					className: "gds-mob-actions-list"
				}, actions.map(renderAction)),
				h("button", {
					key: "c",
					className: "gds-mob-action gds-mob-cancel",
					type: "button",
					onClick: close
				}, cancelLabel || t("mobile.action.cancel", "Cancel"))
			];
		}
		return h(BottomSheet, {
			className: cx("gds-mob-actions", className),
			contained,
			defaultOpen,
			label,
			open,
			ref,
			showClose: false,
			snapPoints: ["auto"],
			onClose,
			onOpen
		}, ...triggers, title && h(BottomSheet.Header, null, h(BottomSheet.Title, null, title)), h(BottomSheet.Content, { children: renderContent }));
	}
	const ActionSheetBase = react.forwardRef(ActionSheetField);
	const ActionSheet = Object.assign(ActionSheetBase, { Trigger: BottomSheetTrigger });
	// packages/web/src/dates.ts
	const NOTIFY_KEYS = [
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight",
		"ArrowUp",
		"End",
		"Home"
	];
	const SCHED_SLOT_PX = {
		15: 18,
		30: 28,
		60: 44
	};
	const NUDGE_KEYS = [
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight",
		"ArrowUp"
	];
	const SCHED_ICON = {
		danger: "cancel",
		warning: "schedule"
	};
	const DATES_SHORT_FORMAT = {
		day: "numeric",
		month: "short"
	};
	const DATES_SHORT_YEAR_FORMAT = {
		day: "numeric",
		month: "short",
		year: "numeric"
	};
	const DATES_LONG_FORMAT = {
		day: "numeric",
		month: "long"
	};
	const DATES_LONG_YEAR_FORMAT = {
		day: "numeric",
		month: "long",
		year: "numeric"
	};
	function getDateRangePreset(label, start, end) {
		return {
			label,
			value: {
				start: toISO(start),
				end: toISO(end)
			}
		};
	}
	function getNotifySpan(sign, seconds, divisor) {
		return sign * Math.max(1, Math.floor(seconds / divisor));
	}
	function getNotifyLabel(date, now, locale, t) {
		if (sameDay(date, now)) return t("notify.today", "Today");
		if (sameDay(date, addDays(now, -1))) return t("notify.yesterday", "Yesterday");
		const isSameYear = date.getFullYear() === now.getFullYear();
		return date.toLocaleDateString(locale, isSameYear ? DATES_LONG_FORMAT : DATES_LONG_YEAR_FORMAT);
	}
	function getSchedPercent(minutes, from, to) {
		return Math.max(0, Math.min(100, (minutes - from) / (to - from) * 100));
	}
	function getSchedWall(date) {
		return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes());
	}
	function getSchedLast(item) {
		const day = schedDay(item.e);
		const isTimed = !item.allDay;
		const isAfterStart = item.e > item.s;
		const isAtMidnight = item.e.getTime() === day.getTime();
		return isTimed && isAfterStart && isAtMidnight ? addDays(day, -1) : day;
	}
	function chatTime(date, locale) {
		const { hour12 } = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions();
		return date.toLocaleTimeString(locale, {
			hour: hour12 ? "numeric" : "2-digit",
			minute: "2-digit"
		});
	}
	function dateRangeIndex(date) {
		return date.getFullYear() * 12 + date.getMonth();
	}
	function dateRangeFirst(date) {
		return new Date(date.getFullYear(), date.getMonth(), 1);
	}
	function dateRangePresets(t) {
		const now = /* @__PURE__ */ new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		const lastWeek = addDays(today, -6);
		const lastMonthDays = addDays(today, -29);
		const monthStart = dateRangeFirst(today);
		const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
		const previousStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
		const previousEnd = new Date(today.getFullYear(), today.getMonth(), 0);
		return [
			getDateRangePreset(t("dateRange.today"), today, today),
			getDateRangePreset(t("dateRange.last7"), lastWeek, today),
			getDateRangePreset(t("dateRange.last30"), lastMonthDays, today),
			getDateRangePreset(t("dateRange.thisMonth"), monthStart, monthEnd),
			getDateRangePreset(t("dateRange.lastMonth"), previousStart, previousEnd)
		];
	}
	function timeMinutes(text) {
		const match = /^(\d\d):(\d\d)$/.exec(text || "");
		if (!match) return null;
		return +match[1] * 60 + +match[2];
	}
	function schedCount(t, count) {
		if (count === 1) return t("schedule.events.one", "1 event");
		return gridFmt(t("schedule.events", "{n} events"), { n: count });
	}
	function notifyDate(value) {
		if (value === null || value === void 0) return null;
		const date = value instanceof Date ? value : new Date(value);
		return isNaN(date.getTime()) ? null : date;
	}
	function notifyAgo(date, now, locale) {
		const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
		const seconds = (date.getTime() - now.getTime()) / 1e3;
		const distance = Math.abs(seconds);
		const sign = seconds < 0 ? -1 : 1;
		if (distance < 45) return formatter.format(0, "second");
		if (distance < 3600) return formatter.format(getNotifySpan(sign, distance, 60), "minute");
		if (distance < 86400) return formatter.format(getNotifySpan(sign, distance, 3600), "hour");
		if (distance < 604800) return formatter.format(getNotifySpan(sign, distance, 86400), "day");
		const isSameYear = date.getFullYear() === now.getFullYear();
		return date.toLocaleDateString(locale, isSameYear ? DATES_SHORT_FORMAT : DATES_SHORT_YEAR_FORMAT);
	}
	function notifyGroups(items, now, locale, t) {
		const groups = [];
		for (const item of items) {
			const date = notifyDate(item.time);
			const key = date ? toISO(date) : "";
			let last = groups[groups.length - 1];
			const hasNoGroup = !last;
			const isNewKey = (last === null || last === void 0 ? void 0 : last.key) !== key;
			if (hasNoGroup || isNewKey) {
				last = {
					items: [],
					key,
					label: date ? getNotifyLabel(date, now, locale, t) : ""
				};
				groups.push(last);
			}
			last.items.push(item);
		}
		return groups;
	}
	function schedDate(value) {
		if (!value) return null;
		if (value instanceof Date) return new Date(value.getTime());
		const match = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(value);
		if (!match) return null;
		return new Date(+match[1], +match[2] - 1, +match[3], +(match[4] || 0), +(match[5] || 0));
	}
	function schedStr(date) {
		return toISO(date) + "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
	}
	function schedDay(date) {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate());
	}
	function schedAt(day, minutes) {
		return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes);
	}
	function schedDiff(first, second) {
		return Math.round((getSchedWall(first) - getSchedWall(second)) / 6e4);
	}
	function schedMin(date, day) {
		const dayStart = Date.UTC(day.getFullYear(), day.getMonth(), day.getDate());
		return Math.round((getSchedWall(date) - dayStart) / 6e4);
	}
	function schedAdd(date, minutes) {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours(), date.getMinutes() + minutes);
	}
	function schedKey(id, col) {
		return id + "@" + col.key;
	}
	function schedNorm(events) {
		const items = [];
		for (const event of events || []) {
			const start = schedDate(event.start);
			const end = schedDate(event.end) || start;
			if (start && end) items.push({
				allDay: Boolean(event.allDay),
				e: end < start ? start : end,
				ev: event,
				id: String(event.id),
				rid: event.resourceId,
				s: start
			});
		}
		return items;
	}
	function schedCmp(first, second) {
		const byAllDay = Number(second.allDay) - Number(first.allDay);
		const byStart = first.s.getTime() - second.s.getTime();
		const byEnd = first.e.getTime() - second.e.getTime();
		return byAllDay || byStart || byEnd;
	}
	function schedOn(item, day) {
		const isAfterStart = schedDay(item.s) <= day;
		const isBeforeEnd = day <= getSchedLast(item);
		return isAfterStart && isBeforeEnd;
	}
	function schedStatus(t, event, isNeutral) {
		const tone = event.tone || "neutral";
		if (event.status) return event.status;
		if (tone === "warning") return t("schedule.pending", "Pending");
		if (tone === "danger") return t("schedule.cancelled", "Cancelled");
		return isNeutral ? t("schedule.confirmed", "Confirmed") : "";
	}
	function schedRange(formatter, item) {
		if (item.allDay) return "";
		if (item.e > item.s) return formatter.format(item.s) + " - " + formatter.format(item.e);
		return formatter.format(item.s);
	}
	function isSchedColumnTaken(ends, column, start) {
		if (!(column < ends.length)) return false;
		return ends[column] > start;
	}
	function schedLayout(segs) {
		const sorted = segs.slice().sort((first, second) => first.s - second.s || second.e - first.e);
		let cluster = [];
		let ends = [];
		let clusterEnd = 0;
		function flush() {
			for (const seg of cluster) seg.cols = ends.length;
			cluster = [];
			ends = [];
		}
		for (const seg of sorted) {
			const hasCluster = cluster.length > 0;
			const isAfterCluster = seg.s >= clusterEnd;
			if (hasCluster && isAfterCluster) flush();
			let column = 0;
			while (isSchedColumnTaken(ends, column, seg.s)) column++;
			ends[column] = seg.e;
			seg.col = column;
			cluster.push(seg);
			clusterEnd = cluster.length === 1 ? seg.e : Math.max(clusterEnd, seg.e);
		}
		flush();
	}
	function schedSegs(items, col, rangeStart, rangeEnd) {
		const segs = [];
		for (const item of items) {
			const isOtherResource = col.rid !== void 0 && item.rid !== col.rid;
			if (item.allDay || isOtherResource) continue;
			const start = schedMin(item.s, col.date);
			const end = Math.max(schedMin(item.e, col.date), start + 15);
			if (end <= rangeStart || start >= rangeEnd) continue;
			segs.push({
				bot: end > rangeEnd,
				e: Math.min(end, rangeEnd),
				it: item,
				s: Math.max(start, rangeStart)
			});
		}
		return segs;
	}
	function schedOff(col, options, rangeStart, rangeEnd) {
		const { workDays, workEnd, workStart } = options;
		const ranges = [];
		const dayIndex = workDays === null || workDays === void 0 ? void 0 : workDays.indexOf(col.date.getDay());
		const isOffDay = dayIndex !== void 0 && dayIndex < 0;
		const hasWorkStart = workStart !== null && workStart !== void 0;
		const hasWorkEnd = workEnd !== null && workEnd !== void 0;
		if (isOffDay) return [[0, 100]];
		if (hasWorkStart && workStart * 60 > rangeStart) ranges.push([0, getSchedPercent(workStart * 60, rangeStart, rangeEnd)]);
		if (hasWorkEnd && workEnd * 60 < rangeEnd) ranges.push([getSchedPercent(workEnd * 60, rangeStart, rangeEnd), 100]);
		return ranges;
	}
	function toISO(date) {
		return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
	}
	function fromISO(text) {
		if (!text) return null;
		const parts = text.split("-");
		return new Date(+parts[0], +parts[1] - 1, +parts[2]);
	}
	function sameDay(first, second) {
		if (!first || !second) return false;
		const isSameYear = first.getFullYear() === second.getFullYear();
		const isSameMonth = first.getMonth() === second.getMonth();
		const isSameDate = first.getDate() === second.getDate();
		return isSameYear && isSameMonth && isSameDate;
	}
	function addDays(date, days) {
		return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
	}
	function addMonths(date, months) {
		const first = new Date(date.getFullYear(), date.getMonth() + months, 1);
		const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
		return new Date(first.getFullYear(), first.getMonth(), Math.min(date.getDate(), lastDay));
	}
	// packages/react/src/components/Badge/Badge.ts
	function Badge(props) {
		const { children, className, dot, tone: toneProp } = props;
		return h("span", { className: cx("gds-badge", "gds-badge--" + (toneProp || "neutral"), className) }, dot && h("span", {
			"aria-hidden": true,
			className: "gds-badge-dot"
		}), children);
	}
	// packages/web/src/hold.ts
	const HOLD_MS = 300;
	const HOLD_SLOP = 8;
	let activeHold = null;
	function holdBlock(event) {
		if ((activeHold === null || activeHold === void 0 ? void 0 : activeHold.armed) && event.cancelable) event.preventDefault();
	}
	function dragHold(event, card, isImmediate) {
		const target = event.target;
		const startX = event.clientX;
		const startY = event.clientY;
		const hold = {
			armed: isImmediate || event.pointerType !== "touch",
			end() {
				clearTimeout(hold.t);
				card.classList.remove("is-armed");
				target === null || target === void 0 || target.removeEventListener("touchmove", holdBlock);
				if (activeHold === hold) activeHold = null;
			},
			slipped(moveEvent) {
				const dx = moveEvent.clientX - startX;
				const dy = moveEvent.clientY - startY;
				const isPressed = !hold.armed;
				const hasMoved = Math.sqrt(dx * dx + dy * dy) > HOLD_SLOP;
				return isPressed && hasMoved;
			},
			t: 0
		};
		function onArm() {
			hold.armed = true;
			card.classList.add("is-armed");
			target === null || target === void 0 || target.addEventListener("touchmove", holdBlock, { passive: false });
		}
		activeHold = hold;
		if (!hold.armed) hold.t = setTimeout(onArm, HOLD_MS);
		return hold;
	}
	// packages/react/src/shared/hold.ts
	function useHoldGuard(ref) {
		useEffect(() => {
			const element = ref.current;
			if (!element) return;
			element.addEventListener("touchmove", holdBlock, { passive: false });
			return () => {
				element.removeEventListener("touchmove", holdBlock);
			};
		}, []);
	}
	// packages/react/src/shared/dates.ts
	const SCHED_ICONS = SCHED_ICON;
	const SCHED_HELP = "Use the arrow keys to move between events and Enter to open one. Alt and arrows move an event, Shift, Alt and up or down arrows change its end.";
	const SCHED_ARROWS = {
		ArrowDown: {
			column: 0,
			row: 1
		},
		ArrowLeft: {
			column: -1,
			row: 0
		},
		ArrowRight: {
			column: 1,
			row: 0
		},
		ArrowUp: {
			column: 0,
			row: -1
		}
	};
	function useSchedNow(prop) {
		const [clock, setClock] = useState(() => /* @__PURE__ */ new Date());
		const isFixed = Boolean(prop);
		useEffect(() => {
			if (isFixed) return;
			const id = setInterval(() => {
				setClock(/* @__PURE__ */ new Date());
			}, 6e4);
			return () => {
				clearInterval(id);
			};
		}, [isFixed]);
		return schedDate(prop) || clock;
	}
	function getSchedDistance(x, rect) {
		if (x < rect.left) return rect.left - x;
		if (x > rect.right) return x - rect.right;
		return 0;
	}
	function getSchedResourceId(column, fallback) {
		if (column.rid !== void 0) return column.rid;
		return fallback;
	}
	function getSchedNearest(list, from) {
		let nearest = null;
		for (const entry of list) if (!nearest || Math.abs(entry.start - from) < Math.abs(nearest.start - from)) nearest = entry;
		return nearest;
	}
	function renderSchedIcon(tone) {
		const icon = SCHED_ICONS[tone];
		if (!icon) return;
		return h(Icon, {
			name: icon,
			size: 12
		});
	}
	function SchedGrid(props) {
		const { allDayRow: hasAllDayRow = false, className, cols, endHour, height, items, label, locale: localeProp, now, readOnly: isReadOnly = false, renderEvent, slot: slotProp, startHour, workDays, workEnd, workStart, onCreate, onEventChange, onSelect, onSlotClick } = props;
		const t = useT();
		const locale = useLocale(localeProp);
		const autoId = useId();
		const slot = slotProp || 30;
		const canEdit = !isReadOnly;
		const rangeStart = (startHour !== null && startHour !== void 0 ? startHour : 8) * 60;
		const rangeEnd = Math.min(24, endHour !== null && endHour !== void 0 ? endHour : 18) * 60;
		const range = rangeEnd - rangeStart;
		const slotPx = SCHED_SLOT_PX[slot] || 28;
		const hourPx = slotPx * 60 / slot;
		const timeFormat = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const dateFormat = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "short",
			weekday: "short"
		});
		const [drag, setDrag] = useState(null);
		const [active, setActive] = useState(null);
		const [message, setMessage] = useState("");
		const rootRef = useRef(null);
		const columnsRef = useRef([]);
		const elementsRef = useRef({});
		const navRef = useRef([]);
		const focusIdRef = useRef(null);
		const draggedRef = useRef(false);
		const latestRef = useRef(null);
		const stopDragRef = useRef(null);
		useHoldGuard(rootRef);
		useEffect(() => {
			return () => {
				var _stopDragRef$current;
				(_stopDragRef$current = stopDragRef.current) === null || _stopDragRef$current === void 0 || _stopDragRef$current.call(stopDragRef);
			};
		}, []);
		useIsoLayoutEffect(() => {
			const id = focusIdRef.current;
			if (id === null) return;
			focusIdRef.current = null;
			const key = Object.keys(elementsRef.current).find((name) => {
				return elementsRef.current[name].getAttribute("data-eid") === id;
			});
			if (key) elementsRef.current[key].focus({ preventScroll: true });
		});
		let shown = items;
		const isDragMove = drag !== null && drag.kind !== "create";
		if (isDragMove) {
			const { e: end, id, rid, s: start } = drag;
			shown = items.map((item) => {
				if (item.id === id) return {
					...item,
					e: end,
					rid,
					s: start
				};
				return item;
			});
		}
		const data = cols.map((col) => {
			const segments = schedSegs(shown, col, rangeStart, rangeEnd);
			schedLayout(segments);
			return {
				allDayItems: shown.filter((item) => {
					const isOnDay = schedOn(item, col.date);
					const isInColumn = col.rid === void 0 || item.rid === col.rid;
					return item.allDay && isOnDay && isInColumn;
				}).sort(schedCmp),
				col,
				offRanges: schedOff(col, {
					workDays,
					workEnd,
					workStart
				}, rangeStart, rangeEnd),
				segments
			};
		});
		const hasAll = hasAllDayRow || data.some((column) => column.allDayItems.length > 0);
		navRef.current = data.map((column) => {
			const timed = column.segments.slice().sort((first, second) => first.s - second.s || first.e - second.e);
			const allNav = column.allDayItems.map((item) => ({
				key: schedKey(item.id, column.col),
				start: -1
			}));
			const timedNav = timed.map((seg) => ({
				key: schedKey(seg.it.id, column.col),
				start: seg.s
			}));
			return allNav.concat(timedNav);
		});
		const isActiveKnown = navRef.current.some((list) => {
			return list.some((entry) => entry.key === active);
		});
		const firstList = navRef.current.find((list) => list.length > 0);
		let activeKey = "";
		if (isActiveKnown) activeKey = active || "";
		else if (firstList) activeKey = firstList[0].key;
		function openEvent(event) {
			onSelect === null || onSelect === void 0 || onSelect(event);
		}
		function getColumnRect(columnIndex) {
			return columnsRef.current[columnIndex].getBoundingClientRect();
		}
		function getRawMinute(columnIndex, y) {
			const rect = getColumnRect(columnIndex);
			return rangeStart + clamp((y - rect.top) / rect.height) * range;
		}
		function snapMinute(minute) {
			return Math.round(minute / slot) * slot;
		}
		function floorMinute(minute) {
			return Math.min(Math.floor(minute / slot) * slot, rangeEnd - slot);
		}
		function getNearestColumn(x) {
			let nearest = 0;
			let best = 1e400;
			for (let index = 0; index < columnsRef.current.length; index++) {
				const distance = getSchedDistance(x, columnsRef.current[index].getBoundingClientRect());
				if (distance < best) {
					best = distance;
					nearest = index;
				}
			}
			return nearest;
		}
		function trackPointer(event, element, handlers) {
			const { pointerId } = event;
			const startX = event.clientX;
			const startY = event.clientY;
			const hold = dragHold(event, element, false);
			let isStarted = false;
			draggedRef.current = false;
			function stop() {
				window.removeEventListener("pointermove", onMove);
				window.removeEventListener("pointerup", onUp);
				window.removeEventListener("pointercancel", onUp);
				window.removeEventListener("keydown", onKey);
				hold.end();
				document.body.classList.remove("gds-dragging");
				stopDragRef.current = null;
			}
			function onMove(moveEvent) {
				if (moveEvent.pointerId !== pointerId) return;
				if (!hold.armed) {
					if (hold.slipped(moveEvent)) stop();
					return;
				}
				if (!isStarted) {
					if (Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) < 5) return;
					isStarted = true;
					draggedRef.current = true;
					try {
						var _rootRef$current;
						(_rootRef$current = rootRef.current) === null || _rootRef$current === void 0 || _rootRef$current.setPointerCapture(pointerId);
					} catch (_unused) {}
					document.body.classList.add("gds-dragging");
				}
				moveEvent.preventDefault();
				handlers.move(moveEvent.clientX, moveEvent.clientY);
			}
			function onUp(upEvent) {
				if (upEvent.pointerId !== pointerId) return;
				stop();
				handlers.end(upEvent.type === "pointercancel", isStarted);
			}
			function onKey(keyEvent) {
				if (keyEvent.key !== "Escape") return;
				stop();
				handlers.end(true, isStarted);
			}
			window.addEventListener("pointermove", onMove, { passive: false });
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
			window.addEventListener("keydown", onKey);
			stopDragRef.current = stop;
		}
		function onColumnDown(event, columnIndex) {
			const { target } = event;
			const isOnEvent = target instanceof Element && Boolean(target.closest(".gds-sched-ev, .gds-sched-chip"));
			if (event.button !== 0 || !canEdit || isOnEvent) return;
			const col = cols[columnIndex];
			const anchor = floorMinute(getRawMinute(columnIndex, event.clientY));
			function onMove(x, y) {
				const current = floorMinute(getRawMinute(columnIndex, y));
				const next = {
					columnIndex,
					end: Math.min(Math.max(anchor, current) + slot, rangeEnd),
					kind: "create",
					start: Math.min(anchor, current)
				};
				latestRef.current = next;
				setDrag(next);
			}
			function onEnd(isCancelled, isStarted) {
				const last = latestRef.current;
				latestRef.current = null;
				setDrag(null);
				if (isCancelled) return;
				if (!isStarted || !last || last.kind !== "create") {
					if (onSlotClick) {
						const start = schedAt(col.date, anchor);
						onSlotClick(schedStr(start), col.rid);
					}
					return;
				}
				if (onCreate) {
					const start = schedAt(col.date, last.start);
					const end = schedAt(col.date, last.end);
					onCreate(schedStr(start), schedStr(end), col.rid);
				}
			}
			trackPointer(event, columnsRef.current[columnIndex], {
				end: onEnd,
				move: onMove
			});
		}
		function commitMove(item, move) {
			const isSameStart = move.s.getTime() === item.s.getTime();
			const isSameEnd = move.e.getTime() === item.e.getTime();
			const isSameResource = move.rid === item.rid;
			if (isSameStart && isSameEnd && isSameResource) return;
			focusIdRef.current = item.id;
			if (onEventChange) {
				const change = {
					start: schedStr(move.s),
					end: schedStr(move.e),
					resourceId: move.rid
				};
				onEventChange(item.ev, change);
			}
			const template = t("schedule.changed", "{title} changed to {when}");
			const startText = timeFormat.format(move.s);
			const endText = timeFormat.format(move.e);
			const when = dateFormat.format(move.s) + ", " + startText + " - " + endText;
			const text = gridFmt(template, {
				title: item.ev.title,
				when
			});
			setMessage(text);
		}
		function onEventDown(event, seg, columnIndex, kind) {
			draggedRef.current = false;
			if (event.button !== 0 || !canEdit) return;
			const item = seg.it;
			const col = cols[columnIndex];
			const element = event.currentTarget.closest(".gds-sched-ev");
			if (!element) return;
			const duration = Math.max(schedDiff(item.e, item.s), 15);
			const startMinute = schedMin(item.s, col.date);
			const grab = getRawMinute(columnIndex, event.clientY) - startMinute;
			function onMove(x, y) {
				let next;
				if (kind === "move") {
					const target = getNearestColumn(x);
					const targetCol = cols[target];
					const rawMinute = getRawMinute(target, y);
					const minute = Math.max(rangeStart, Math.min(rangeEnd - slot, snapMinute(rawMinute - grab)));
					const start = schedAt(targetCol.date, minute);
					next = {
						e: schedAdd(start, duration),
						id: item.id,
						kind: "move",
						rid: getSchedResourceId(targetCol, item.rid),
						s: start
					};
				} else {
					const rawMinute = getRawMinute(columnIndex, y);
					const endMinute = Math.max(startMinute + slot, Math.min(rangeEnd, snapMinute(rawMinute)));
					next = {
						e: schedAt(col.date, endMinute),
						id: item.id,
						kind: "resize",
						rid: item.rid,
						s: item.s
					};
				}
				latestRef.current = next;
				setDrag(next);
			}
			function onEnd(isCancelled, isStarted) {
				const last = latestRef.current;
				latestRef.current = null;
				setDrag(null);
				const isIgnored = isCancelled || !isStarted;
				const hasNoMove = !last || last.kind === "create";
				if (isIgnored || hasNoMove) return;
				commitMove(item, last);
			}
			trackPointer(event, element, {
				end: onEnd,
				move: onMove
			});
		}
		function nudge(event, seg, columnIndex) {
			const item = seg.it;
			const col = cols[columnIndex];
			const startMinute = schedMin(item.s, col.date);
			const duration = Math.max(schedDiff(item.e, item.s), 15);
			const isUp = event.key === "ArrowUp";
			const isDown = event.key === "ArrowDown";
			let move;
			if (event.shiftKey) {
				if (!isUp && !isDown) return;
				const itemEnd = schedMin(item.e, col.date);
				const steppedEnd = isDown ? Math.floor(itemEnd / slot) + 1 : Math.ceil(itemEnd / slot) - 1;
				const endMinute = Math.max(startMinute + slot, Math.min(rangeEnd, steppedEnd * slot));
				move = {
					e: schedAt(col.date, endMinute),
					id: item.id,
					rid: item.rid,
					s: item.s
				};
			} else if (isUp || isDown) {
				const steppedStart = isDown ? Math.floor(startMinute / slot) + 1 : Math.ceil(startMinute / slot) - 1;
				const minute = Math.max(rangeStart, Math.min(rangeEnd - slot, steppedStart * slot));
				const start = schedAt(col.date, minute);
				move = {
					e: schedAdd(start, duration),
					id: item.id,
					rid: item.rid,
					s: start
				};
			} else {
				const target = columnIndex + (event.key === "ArrowRight" ? 1 : -1);
				const isBeforeFirst = target < 0;
				const isAfterLast = target >= cols.length;
				if (isBeforeFirst || isAfterLast) return;
				const targetCol = cols[target];
				const start = schedAt(targetCol.date, startMinute);
				move = {
					e: schedAdd(start, duration),
					id: item.id,
					rid: getSchedResourceId(targetCol, item.rid),
					s: start
				};
			}
			commitMove(item, move);
		}
		function onEventKey(event, entryKey, schedEvent, seg, columnIndex) {
			const { key } = event;
			if (key === "Enter" || key === " ") {
				event.preventDefault();
				openEvent(schedEvent);
				return;
			}
			const hasModifier = event.altKey && !event.ctrlKey && !event.metaKey;
			const isNudgeKey = NUDGE_KEYS.includes(key);
			if (hasModifier && isNudgeKey && seg && columnIndex !== void 0) {
				event.preventDefault();
				if (canEdit) nudge(event, seg, columnIndex);
				return;
			}
			const arrow = SCHED_ARROWS[key];
			if (!arrow) return;
			let listIndex = -1;
			let entryIndex = -1;
			for (const [listPosition, list] of navRef.current.entries()) for (const [entryPosition, entry] of list.entries()) if (entry.key === entryKey) {
				listIndex = listPosition;
				entryIndex = entryPosition;
			}
			if (listIndex < 0) return;
			const lists = navRef.current;
			let target = null;
			if (arrow.row) target = lists[listIndex][entryIndex + arrow.row];
			else {
				var _lists$nextIndex;
				let nextIndex = listIndex + arrow.column;
				const from = lists[listIndex][entryIndex].start;
				while (((_lists$nextIndex = lists[nextIndex]) === null || _lists$nextIndex === void 0 ? void 0 : _lists$nextIndex.length) === 0) nextIndex += arrow.column;
				if (lists[nextIndex]) target = getSchedNearest(lists[nextIndex], from);
			}
			if (!target) return;
			event.preventDefault();
			elementsRef.current[target.key].focus();
		}
		function getEventRef(key) {
			function setEventRef(element) {
				if (element) elementsRef.current[key] = element;
				else delete elementsRef.current[key];
			}
			return setEventRef;
		}
		function renderEventContent(schedEvent, tone, time) {
			if (renderEvent) return renderEvent(schedEvent);
			return h(react.Fragment, null, h("span", { className: "gds-sched-ev-main" }, renderSchedIcon(tone), h("span", { className: "gds-sched-ev-title" }, schedEvent.title)), h("span", { className: "gds-sched-ev-time" }, time), schedEvent.location && h("span", { className: "gds-sched-ev-loc" }, schedEvent.location));
		}
		function renderSeg(seg, columnIndex) {
			const item = seg.it;
			const schedEvent = item.ev;
			const tone = schedEvent.tone || "neutral";
			const key = schedKey(item.id, cols[columnIndex]);
			const minutes = seg.e - seg.s;
			const status = schedStatus(t, schedEvent);
			const time = schedRange(timeFormat, item);
			const isDragging = isDragMove && drag.id === item.id;
			const label = [
				schedEvent.title,
				time,
				status
			].filter(Boolean).join(", ");
			function onFocus() {
				setActive(key);
			}
			function onPointerDown(event) {
				onEventDown(event, seg, columnIndex, "move");
			}
			function onClick() {
				if (draggedRef.current) draggedRef.current = false;
				else openEvent(schedEvent);
			}
			function onKeyDown(event) {
				onEventKey(event, key, schedEvent, seg, columnIndex);
			}
			function onResizeDown(event) {
				event.stopPropagation();
				onEventDown(event, seg, columnIndex, "resize");
			}
			return h("div", {
				key,
				ref: getEventRef(key),
				"aria-label": label,
				className: cx("gds-sched-ev", "gds-sched-ev--" + tone, minutes <= 30 && "is-short", minutes >= 60 && "is-tall", (seg.col || 0) > 0 && "is-sub", isDragging && "is-dragging", canEdit && "gds-sched-grab"),
				"data-eid": item.id,
				role: "button",
				style: {
					height: minutes / range * 100 + "%",
					left: (seg.col || 0) / (seg.cols || 1) * 100 + "%",
					top: (seg.s - rangeStart) / range * 100 + "%",
					width: 100 / (seg.cols || 1) + "%"
				},
				tabIndex: key === activeKey ? 0 : -1,
				onClick,
				onFocus,
				onKeyDown,
				onPointerDown
			}, renderEventContent(schedEvent, tone, time), status && h("span", { className: "gds-sr" }, ", " + status), canEdit && !seg.bot && h("span", {
				"aria-hidden": true,
				className: "gds-sched-resize",
				onPointerDown: onResizeDown
			}));
		}
		function renderAll(item, columnIndex) {
			const schedEvent = item.ev;
			const tone = schedEvent.tone || "neutral";
			const key = schedKey(item.id, cols[columnIndex]);
			const status = schedStatus(t, schedEvent);
			const label = [
				schedEvent.title,
				t("schedule.allDay", "All day"),
				status
			].filter(Boolean).join(", ");
			function onFocus() {
				setActive(key);
			}
			function onClick() {
				openEvent(schedEvent);
			}
			function onKeyDown(event) {
				onEventKey(event, key, schedEvent);
			}
			return h("div", {
				key,
				ref: getEventRef(key),
				"aria-label": label,
				className: cx("gds-sched-chip", "gds-sched-chip--" + tone),
				"data-eid": item.id,
				role: "button",
				tabIndex: key === activeKey ? 0 : -1,
				onClick,
				onFocus,
				onKeyDown
			}, renderSchedIcon(tone), h("span", { className: "gds-sched-chip-title" }, schedEvent.title));
		}
		const hours = [];
		const rules = [];
		const hourRules = [];
		for (let hour = Math.ceil(rangeStart / 60); hour * 60 < rangeEnd; hour++) hours.push(hour);
		for (let minute = rangeStart; minute < rangeEnd; minute += slot) {
			const isHour = (minute - rangeStart) % 60 === 0;
			const line = h("div", {
				key: minute,
				className: cx("gds-sched-ln", isHour && "is-hour"),
				style: { top: (minute - rangeStart) / range * 100 + "%" }
			});
			rules.push(line);
			if (isHour) hourRules.push(line);
		}
		const columnRules = h("div", {
			"aria-hidden": true,
			className: "gds-sched-lines"
		}, rules);
		const gutterRules = h("div", { className: "gds-sched-lines" }, hourRules);
		const rootStyle = {
			"--gds-sched-hour": hourPx + "px",
			"--gds-sched-hours": range / 60,
			"--gds-sched-n": cols.length,
			"--gds-sched-slot": slotPx + "px",
			maxHeight: height
		};
		function renderHeadRow() {
			return h("div", {
				className: "gds-sched-row gds-sched-head",
				role: "row"
			}, h("div", {
				"aria-hidden": true,
				className: "gds-sched-gutter"
			}), cols.map((col) => {
				return h("div", {
					key: col.key,
					"aria-current": col.today ? "date" : void 0,
					className: cx("gds-sched-colhead", col.today && "is-today"),
					role: "columnheader"
				}, col.head);
			}));
		}
		function renderAllDayRow() {
			return h("div", {
				className: "gds-sched-row gds-sched-allday",
				role: "row"
			}, h("div", {
				className: "gds-sched-gutter gds-sched-alldaylabel",
				role: "rowheader"
			}, t("schedule.allDay", "All day")), data.map((column, columnIndex) => {
				return h("div", {
					key: column.col.key,
					"aria-label": column.col.aria,
					className: "gds-sched-adcell",
					role: "gridcell"
				}, column.allDayItems.map((item) => renderAll(item, columnIndex)));
			}));
		}
		function getCreateDrag(columnIndex) {
			if ((drag === null || drag === void 0 ? void 0 : drag.kind) !== "create") return null;
			if (drag.columnIndex === columnIndex) return drag;
			return null;
		}
		function renderBodyColumn(column, columnIndex) {
			const nowMinute = Boolean(now) && sameDay(now, column.col.date) ? schedMin(now, column.col.date) : -1;
			const hasNow = nowMinute >= rangeStart && nowMinute <= rangeEnd;
			const ghost = getCreateDrag(columnIndex);
			const ghostStart = ghost ? timeFormat.format(schedAt(column.col.date, ghost.start)) : "";
			const ghostEnd = ghost ? timeFormat.format(schedAt(column.col.date, ghost.end)) : "";
			function setColumnRef(element) {
				if (element) columnsRef.current[columnIndex] = element;
			}
			function onPointerDown(event) {
				onColumnDown(event, columnIndex);
			}
			return h("div", {
				key: column.col.key,
				ref: setColumnRef,
				"aria-label": column.col.aria,
				className: cx("gds-sched-col", canEdit && "gds-sched-grab"),
				"data-col": columnIndex,
				role: "gridcell",
				onPointerDown
			}, columnRules, column.offRanges.map((offRange, index) => {
				return h("div", {
					key: "o" + index,
					className: "gds-sched-off",
					style: {
						height: offRange[1] - offRange[0] + "%",
						top: offRange[0] + "%"
					}
				});
			}), column.segments.map((seg) => renderSeg(seg, columnIndex)), hasNow && h("div", {
				className: "gds-sched-now",
				style: { top: (nowMinute - rangeStart) / range * 100 + "%" }
			}), ghost && h("div", {
				"aria-hidden": true,
				className: "gds-sched-ghost",
				style: {
					height: (ghost.end - ghost.start) / range * 100 + "%",
					top: (ghost.start - rangeStart) / range * 100 + "%"
				}
			}, ghostStart + " - " + ghostEnd));
		}
		function renderBodyRow() {
			return h("div", {
				className: "gds-sched-row gds-sched-body",
				role: "row"
			}, h("div", {
				"aria-hidden": true,
				className: "gds-sched-gutter gds-sched-hours"
			}, gutterRules, hours.map((hour) => {
				return h("span", {
					key: hour,
					className: "gds-sched-hr",
					style: { top: (hour * 60 - rangeStart) / range * 100 + "%" }
				}, timeFormat.format(new Date(2e3, 0, 1, hour)));
			})), data.map(renderBodyColumn));
		}
		return h(react.Fragment, null, h("div", {
			ref: rootRef,
			"aria-describedby": autoId + "h",
			"aria-label": label,
			"aria-readonly": isReadOnly || void 0,
			className: cx("gds-sched", className),
			role: "grid",
			style: rootStyle
		}, h("p", {
			"aria-hidden": true,
			className: "gds-sr",
			id: autoId + "h"
		}, t("schedule.help", SCHED_HELP)), h("div", {
			className: "gds-sched-inner",
			role: "presentation"
		}, renderHeadRow(), hasAll && renderAllDayRow(), renderBodyRow())), h("div", {
			"aria-live": "polite",
			className: "gds-sr"
		}, message));
	}
	// packages/react/src/components/Agenda/Agenda.ts
	function compareAgendaItems(first, second) {
		return schedDay(first.s).getTime() - schedDay(second.s).getTime() || schedCmp(first, second);
	}
	function isAgendaItemShown(item, from, to) {
		if (!from) return true;
		const day = schedDay(item.s);
		return day >= from && (!to || day < to);
	}
	function getAgendaNames(resources) {
		const names = {};
		for (const resource of resources) names[resource.id] = resource.name;
		return names;
	}
	function groupAgendaItems(items) {
		const groups = [];
		for (const item of items) {
			const day = schedDay(item.s);
			const last = groups[groups.length - 1];
			const isSameDay = (last === null || last === void 0 ? void 0 : last.day.getTime()) === day.getTime();
			if (last && isSameDay) last.items.push(item);
			else groups.push({
				day,
				items: [item]
			});
		}
		return groups;
	}
	function Agenda(props) {
		const { className, date: dateProp, days, events, label, locale: localeProp, now: nowProp, pageSize, resources: resourcesProp, onLoadMore, onSelect } = props;
		const resources = resourcesProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const now = useSchedNow(nowProp);
		const step = pageSize || 8;
		const [limit, setLimit] = useState(step);
		const timeFormat = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const dayFormat = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "short",
			weekday: "short"
		});
		const date = schedDate(dateProp);
		const from = date ? schedDay(date) : null;
		let to = null;
		if (from && days) to = addDays(from, days);
		const names = getAgendaNames(resources);
		const items = schedNorm(events).filter((item) => isAgendaItemShown(item, from, to)).sort(compareAgendaItems);
		const shown = items.slice(0, limit);
		const groups = groupAgendaItems(shown);
		const rowTag = onSelect ? "button" : "div";
		function onLoadMoreClick() {
			setLimit(limit + step);
			onLoadMore === null || onLoadMore === void 0 || onLoadMore();
		}
		function renderItem(item) {
			const event = item.ev;
			const tone = event.tone || "neutral";
			const resourceName = names[String(item.rid)];
			const subtitle = [event.location, resourceName].filter(Boolean).join(", ");
			const status = schedStatus(t, event, true);
			const rowProps = {};
			let time = t("schedule.allDay", "All day");
			if (!item.allDay) time = schedRange(timeFormat, item);
			function onClick() {
				onSelect === null || onSelect === void 0 || onSelect(event);
			}
			if (onSelect) {
				rowProps.onClick = onClick;
				rowProps.type = "button";
			}
			return h("li", { key: item.id }, h(rowTag, {
				...rowProps,
				className: "gds-agenda-row"
			}, h("span", { className: "gds-agenda-time" }, time), h("span", { className: "gds-agenda-main" }, h("span", { className: cx("gds-agenda-title", tone === "danger" && "is-cancelled") }, event.title), subtitle && h("span", { className: "gds-agenda-sub" }, subtitle)), h(Badge, { tone }, status)));
		}
		function renderGroup(group) {
			const key = toISO(group.day);
			const isToday = sameDay(group.day, now);
			const heading = dayFormat.format(group.day);
			return h("div", {
				key,
				className: "gds-agenda-day"
			}, h("h3", {
				"aria-current": isToday ? "date" : void 0,
				className: "gds-agenda-head"
			}, heading), h("ul", { className: "gds-agenda-list" }, group.items.map(renderItem)));
		}
		return h("section", {
			"aria-label": label || t("schedule.agendaLabel", "Agenda"),
			className: cx("gds-agenda", className)
		}, groups.map(renderGroup), !items.length && h("div", { className: "gds-agenda-empty" }, t("schedule.empty", "No events")), items.length > shown.length && h("div", { className: "gds-agenda-foot" }, h(Button, { onClick: onLoadMoreClick }, t("schedule.loadMore", "Load more"))));
	}
	// packages/react/src/shared/feedback.ts
	const ALERT_ICON = {
		danger: "danger",
		info: "info",
		neutral: "info",
		success: "success",
		warning: "warning"
	};
	// packages/react/src/components/Alert/Alert.ts
	function getAlertRole(tone) {
		if (tone === "danger" || tone === "warning") return "alert";
		return "status";
	}
	function AlertTitle(props) {
		const { children } = props;
		return h("strong", { className: "gds-alert-title" }, children);
	}
	function AlertContent(props) {
		const { children } = props;
		return h("div", { className: "gds-alert-text" }, children);
	}
	function AlertActions(props) {
		const { children } = props;
		return h("div", { className: "gds-alert-action" }, children);
	}
	function Alert(props) {
		const { children, className, role: roleProp, tone: toneProp } = props;
		const tone = toneProp || "neutral";
		const role = roleProp === void 0 ? getAlertRole(tone) : roleProp;
		const { parts: actions, rest } = splitParts(children, AlertActions);
		return h("div", {
			className: cx("gds-alert", "gds-alert--" + tone, className),
			role: role !== null && role !== void 0 ? role : void 0
		}, h(Icon, { name: ALERT_ICON[tone] }), h("div", { className: "gds-alert-body" }, rest), actions);
	}
	const AlertExport = Object.assign(Alert, {
		Actions: AlertActions,
		Content: AlertContent,
		Title: AlertTitle
	});
	// packages/web/src/placement.ts
	const PLACEMENT_EDGE = 8;
	const PLACEMENT_TOLERANCE = .5;
	const OPPOSITE = {
		bottom: "top",
		left: "right",
		right: "left",
		top: "bottom"
	};
	function getSpan(box, isHorizontal) {
		return isHorizontal ? [box.left, box.right] : [box.top, box.bottom];
	}
	function getCrossShift(panel, viewport) {
		const min = viewport[0] + PLACEMENT_EDGE;
		const max = viewport[1] - PLACEMENT_EDGE;
		if (panel[1] > max) return Math.min(0, Math.max(max - panel[1], min - panel[0]));
		return panel[0] < min ? min - panel[0] : 0;
	}
	/**
	* Where a panel that CSS put on one side of its anchor goes so it stays in the viewport: it flips to
	* the opposite side when it does not fit and the other side has more room, then shifts along the
	* other axis. A panel that fits is not moved.
	*/
	function placePanel(input) {
		const { anchor, flip, panel, side, viewport } = input;
		const isHorizontal = side === "left" || side === "right";
		const isAfter = side === "bottom" || side === "right";
		const [panelStart, panelEnd] = getSpan(panel, isHorizontal);
		const [anchorStart, anchorEnd] = getSpan(anchor, isHorizontal);
		const [viewStart, viewEnd] = getSpan(viewport, isHorizontal);
		const size = panelEnd - panelStart;
		const gap = isAfter ? panelStart - anchorEnd : anchorStart - panelEnd;
		const roomAfter = viewEnd - PLACEMENT_EDGE - anchorEnd - gap;
		const roomBefore = anchorStart - gap - viewStart - PLACEMENT_EDGE;
		const room = isAfter ? roomAfter : roomBefore;
		const other = isAfter ? roomBefore : roomAfter;
		const shouldFlip = flip && size > room + PLACEMENT_TOLERANCE && (size <= other || other > room);
		let main = 0;
		if (shouldFlip) main = isAfter ? anchorStart - gap - size - panelStart : anchorEnd + gap - panelStart;
		const cross = getCrossShift(getSpan(panel, !isHorizontal), getSpan(viewport, !isHorizontal));
		return {
			side: shouldFlip ? OPPOSITE[side] : side,
			x: isHorizontal ? main : cross,
			y: isHorizontal ? cross : main
		};
	}
	function getPointShift(panel, point, viewport) {
		const size = panel[1] - panel[0];
		if (panel[1] <= viewport[1] - PLACEMENT_EDGE + PLACEMENT_TOLERANCE) return [getCrossShift(panel, viewport), false];
		if (point - size >= viewport[0] + PLACEMENT_EDGE - PLACEMENT_TOLERANCE) return [point - size - panel[0], true];
		return [getCrossShift(panel, viewport), false];
	}
	/**
	* Where a panel that opens at a point goes, like a native context menu: right and down from the point,
	* to the left of it and above it when it does not fit, and shifted only when neither side fits.
	*/
	function placePanelAtPoint(input) {
		const { panel, point, viewport } = input;
		const [x] = getPointShift([panel.left, panel.right], point.x, [viewport.left, viewport.right]);
		const [y, isAbove] = getPointShift([panel.top, panel.bottom], point.y, [viewport.top, viewport.bottom]);
		return {
			side: isAbove ? "top" : "bottom",
			x,
			y
		};
	}
	// packages/react/src/shared/anchor.ts
	function useDismissal(ref, isActive, dismiss, hasFocusOut = true) {
		useDismiss(ref, isActive, dismiss);
		useDismissOnFocusOut(ref, isActive && hasFocusOut, dismiss);
	}
	const PANEL_SELECTOR = ".gds-pop, .gds-anchor-content";
	const ESCAPE_PROPERTIES = [
		"position",
		"top",
		"right",
		"bottom",
		"left",
		"margin",
		"width",
		"min-width"
	];
	const escapedPanels = /* @__PURE__ */ new WeakMap();
	function restorePanel(panel) {
		const previous = escapedPanels.get(panel);
		if (!previous) return;
		ESCAPE_PROPERTIES.forEach((property, index) => {
			var _previous$index;
			panel.style.setProperty(property, (_previous$index = previous[index]) !== null && _previous$index !== void 0 ? _previous$index : "");
		});
		escapedPanels.delete(panel);
	}
	function isClipped(panel, box) {
		const doc = panel.ownerDocument;
		const view = doc.defaultView;
		if (!view || view.getComputedStyle(panel).position !== "absolute") return false;
		let element = panel.parentElement;
		while (element && element !== doc.body && element !== doc.documentElement) {
			const style = view.getComputedStyle(element);
			if (style.overflowX !== "visible" || style.overflowY !== "visible") {
				const clip = element.getBoundingClientRect();
				if (box.top < clip.top - 1 || box.left < clip.left - 1 || box.bottom > clip.bottom + 1 || box.right > clip.right + 1) return true;
			}
			element = element.parentElement;
		}
		return false;
	}
	function isOutOfView(element) {
		const doc = element.ownerDocument;
		const rect = element.getBoundingClientRect();
		let parent = element.parentElement;
		while (parent && parent !== doc.body && parent !== doc.documentElement) {
			var _doc$defaultView;
			const style = (_doc$defaultView = doc.defaultView) === null || _doc$defaultView === void 0 ? void 0 : _doc$defaultView.getComputedStyle(parent);
			if (style && (style.overflowX !== "visible" || style.overflowY !== "visible")) {
				const clip = parent.getBoundingClientRect();
				if (rect.bottom <= clip.top || rect.top >= clip.bottom || rect.right <= clip.left || rect.left >= clip.right) return true;
			}
			parent = parent.parentElement;
		}
		return false;
	}
	function measurePanel(panel) {
		const animations = typeof panel.getAnimations === "function" ? panel.getAnimations() : [];
		const times = animations.map((animation) => animation.currentTime);
		for (const animation of animations) {
			var _animation$effect$get, _animation$effect;
			animation.currentTime = (_animation$effect$get = (_animation$effect = animation.effect) === null || _animation$effect === void 0 ? void 0 : _animation$effect.getComputedTiming().endTime) !== null && _animation$effect$get !== void 0 ? _animation$effect$get : 0;
		}
		const rect = panel.getBoundingClientRect();
		animations.forEach((animation, index) => {
			var _times$index;
			animation.currentTime = (_times$index = times[index]) !== null && _times$index !== void 0 ? _times$index : null;
		});
		return rect;
	}
	function usePlacement(getPanel, isOpen, options = {}) {
		const { flip = true, point, side = "bottom" } = options;
		function place(event) {
			const panel = getPanel();
			if (!panel) return;
			const doc = panel.ownerDocument;
			const target = event === null || event === void 0 ? void 0 : event.target;
			if (Boolean(doc.defaultView && target instanceof doc.defaultView.Node && panel.contains(target))) return;
			const root = doc.documentElement;
			panel.style.translate = "";
			restorePanel(panel);
			const anchor = panel.offsetParent;
			if (!anchor && !point) return;
			const rect = measurePanel(panel);
			const viewport = {
				bottom: root.clientHeight,
				left: 0,
				right: root.clientWidth,
				top: 0
			};
			const startX = point ? point.x - rect.left : 0;
			const startY = point ? point.y - rect.top : 0;
			const box = {
				bottom: rect.bottom + startY,
				left: rect.left + startX,
				right: rect.right + startX,
				top: rect.top + startY
			};
			const anchorBox = anchor === null || anchor === void 0 ? void 0 : anchor.getBoundingClientRect();
			const placement = point ? placePanelAtPoint({
				panel: box,
				point,
				viewport
			}) : anchorBox && placePanel({
				anchor: anchorBox,
				flip,
				panel: box,
				side,
				viewport
			});
			if (!placement) return;
			const x = startX + placement.x;
			const y = startY + placement.y;
			panel.dataset.side = placement.side;
			const left = rect.left + x;
			const top = rect.top + y;
			if (!point && isClipped(panel, {
				bottom: top + rect.height,
				left,
				right: left + rect.width,
				top
			}) && !(anchor && isOutOfView(anchor))) {
				escape(panel, rect.width, left, top);
				return;
			}
			if (x !== 0 || y !== 0) panel.style.translate = x + "px " + y + "px";
		}
		function escape(panel, width, left, top) {
			escapedPanels.set(panel, ESCAPE_PROPERTIES.map((property) => panel.style.getPropertyValue(property)));
			const values = [
				"fixed",
				"0",
				"auto",
				"auto",
				"0",
				"0",
				width + "px",
				width + "px"
			];
			ESCAPE_PROPERTIES.forEach((property, index) => {
				var _values$index;
				panel.style.setProperty(property, (_values$index = values[index]) !== null && _values$index !== void 0 ? _values$index : "");
			});
			const moved = measurePanel(panel);
			panel.style.translate = left - moved.left + "px " + (top - moved.top) + "px";
		}
		const placeRef = useRef(place);
		useIsoLayoutEffect(() => {
			placeRef.current = place;
			if (isOpen) place();
		});
		useEffect(() => {
			var _panel$ownerDocument$;
			if (!isOpen) return;
			const panel = getPanel();
			const view = (_panel$ownerDocument$ = panel === null || panel === void 0 ? void 0 : panel.ownerDocument.defaultView) !== null && _panel$ownerDocument$ !== void 0 ? _panel$ownerDocument$ : window;
			const observer = panel && typeof ResizeObserver !== "undefined" ? new view.ResizeObserver(() => placeRef.current()) : null;
			function onChange(event) {
				placeRef.current(event);
			}
			if (panel) observer === null || observer === void 0 || observer.observe(panel);
			const doc = panel === null || panel === void 0 ? void 0 : panel.ownerDocument;
			const running = panel && typeof (doc === null || doc === void 0 ? void 0 : doc.getAnimations) === "function" ? doc.getAnimations() : [];
			for (const animation of running) {
				const target = animation.effect && "target" in animation.effect ? animation.effect.target : null;
				if (target instanceof Element && target !== panel && target.contains(panel)) animation.finished.then(() => placeRef.current(), () => void 0);
			}
			view.addEventListener("resize", onChange, { passive: true });
			view.addEventListener("scroll", onChange, {
				capture: true,
				passive: true
			});
			return () => {
				observer === null || observer === void 0 || observer.disconnect();
				view.removeEventListener("resize", onChange);
				view.removeEventListener("scroll", onChange, { capture: true });
			};
		}, [
			isOpen,
			point === null || point === void 0 ? void 0 : point.x,
			point === null || point === void 0 ? void 0 : point.y
		]);
	}
	function useAnchor(options) {
		const { active = true, closeOnBlur = false, flip = true, focusOut = true, frozen = false, handle, getTrigger: getTriggerProp, panel, point, restoreFocus = true, side = "bottom" } = options;
		const [isOpenRaw, setOpen, resetOpen] = useOpen({
			defaultOpen: Boolean(options.defaultOpen) && !frozen,
			open: options.open,
			onClose: options.onClose,
			onOpen: options.onOpen
		});
		const isOpen = isOpenRaw && !frozen;
		const wrapRef = useRef(null);
		const triggerRef = useRef(null);
		const userRef = useRef(false);
		const startedOpenRef = useRef(isOpen);
		const focus = useFocusWithin();
		function getTrigger() {
			return getTriggerProp ? getTriggerProp() : triggerRef.current;
		}
		function hide() {
			setOpen(false);
		}
		function show() {
			if (frozen) return;
			userRef.current = true;
			setOpen(true);
		}
		function toggle() {
			if (isOpen) hide();
			else show();
		}
		function close(restore = true) {
			hide();
			if (restore && restoreFocus) {
				var _getTrigger;
				(_getTrigger = getTrigger()) === null || _getTrigger === void 0 || _getTrigger.focus({ preventScroll: true });
			}
		}
		function dismiss() {
			focus.within.current = false;
			hide();
		}
		useOpenHandle(handle !== null && handle !== void 0 ? handle : null, (next) => {
			if (next) show();
			else hide();
		});
		useDismissal(wrapRef, isOpen && active, dismiss, focusOut);
		usePlacement(() => {
			var _ref, _panel$current, _wrapRef$current;
			return (_ref = (_panel$current = panel === null || panel === void 0 ? void 0 : panel.current) !== null && _panel$current !== void 0 ? _panel$current : (_wrapRef$current = wrapRef.current) === null || _wrapRef$current === void 0 ? void 0 : _wrapRef$current.querySelector(PANEL_SELECTOR)) !== null && _ref !== void 0 ? _ref : null;
		}, isOpen, {
			flip,
			point,
			side
		});
		useEffect(() => {
			if (frozen && isOpenRaw) resetOpen(false);
		}, [frozen]);
		useEffect(() => {
			var _wrapRef$current2;
			if (isOpen) {
				const target = panel === null || panel === void 0 ? void 0 : panel.current;
				if (!startedOpenRef.current && target) (target.querySelector(OVERLAY_FOCUSABLE) || target).focus({ preventScroll: true });
				return;
			}
			startedOpenRef.current = false;
			userRef.current = false;
			const current = document.activeElement;
			const isFocusLost = !current || current === document.body || Boolean((_wrapRef$current2 = wrapRef.current) === null || _wrapRef$current2 === void 0 ? void 0 : _wrapRef$current2.contains(current));
			if (restoreFocus && focus.within.current && isFocusLost) {
				var _getTrigger2;
				(_getTrigger2 = getTrigger()) === null || _getTrigger2 === void 0 || _getTrigger2.focus({ preventScroll: true });
			}
		}, [isOpen]);
		function onBlur(event) {
			focus.props.onBlur(event);
			const next = event.relatedTarget;
			const isInside = next instanceof Node && event.currentTarget.contains(next);
			if (next !== null || isInside) return;
			const { target } = event;
			if (target instanceof Node && target.isConnected) {
				focus.within.current = false;
				if (closeOnBlur) hide();
			}
		}
		function onKeyDown(event) {
			if (event.key !== "Escape" || event.defaultPrevented || event.isPropagationStopped() || !isOpen || !active) return;
			event.preventDefault();
			event.stopPropagation();
			close();
		}
		return {
			close,
			hide,
			open: isOpen,
			props: {
				onBlur,
				onFocus: focus.props.onFocus,
				onKeyDown
			},
			resetOpen,
			setOpen,
			show,
			toggle,
			trigger: triggerRef,
			user: userRef,
			wrap: wrapRef
		};
	}
	// packages/react/src/components/Anchor/Anchor.ts
	const ANCHOR_POPUP_ROLES = [
		"dialog",
		"grid",
		"listbox",
		"menu",
		"tree"
	];
	const HOVER_OPEN_DELAY = 300;
	const HOVER_CLOSE_DELAY = 150;
	function AnchorTrigger(props) {
		return props.children;
	}
	function AnchorContent(props) {
		return h(react.Fragment, null, props.children);
	}
	function isAnchorElement(node) {
		const isHtml = node instanceof HTMLElement;
		const isSvg = node instanceof SVGElement;
		return isHtml || isSvg;
	}
	function AnchorField(props, ref) {
		var _contentProps$role;
		const { align = "start", children, defaultOpen, flip, mode, offset = 4, open, side = "bottom", onClose, onOpen } = props;
		const autoId = useId();
		const isHover = mode === "hover";
		const panelRef = useRef(null);
		const timerRef = useRef(0);
		const anchor = useAnchor({
			defaultOpen,
			flip,
			focusOut: !isHover,
			getTrigger: getTriggerElement,
			handle: ref,
			open,
			panel: isHover ? void 0 : panelRef,
			restoreFocus: !isHover,
			side,
			onClose,
			onOpen
		});
		const isOpen = anchor.open;
		const triggerPart = findPart(children, AnchorTrigger);
		const contentPart = findPart(children, AnchorContent);
		warnLooseParts("Anchor", children, [AnchorTrigger, AnchorContent], [AnchorTrigger, AnchorContent]);
		function getTriggerElement() {
			var _anchor$wrap$current$, _anchor$wrap$current;
			const first = (_anchor$wrap$current$ = (_anchor$wrap$current = anchor.wrap.current) === null || _anchor$wrap$current === void 0 ? void 0 : _anchor$wrap$current.firstElementChild) !== null && _anchor$wrap$current$ !== void 0 ? _anchor$wrap$current$ : null;
			return isAnchorElement(first) ? first : null;
		}
		useEffect(() => () => clearTimeout(timerRef.current), []);
		function scheduleOpen(next, delay) {
			clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => anchor.setOpen(next), delay);
		}
		function onHoverEnter() {
			scheduleOpen(true, HOVER_OPEN_DELAY);
		}
		function onHoverLeave() {
			scheduleOpen(false, HOVER_CLOSE_DELAY);
		}
		function onBlur(event) {
			if (isHover) scheduleOpen(false, 0);
			else anchor.props.onBlur(event);
		}
		function onFocus() {
			anchor.props.onFocus();
			if (isHover) scheduleOpen(true, 0);
		}
		const child = triggerPart === null || triggerPart === void 0 ? void 0 : triggerPart.props.children;
		const source = react.isValidElement(child) ? child : void 0;
		const contentProps = contentPart === null || contentPart === void 0 ? void 0 : contentPart.props;
		const role = (_contentProps$role = contentProps === null || contentProps === void 0 ? void 0 : contentProps.role) !== null && _contentProps$role !== void 0 ? _contentProps$role : (contentProps === null || contentProps === void 0 ? void 0 : contentProps.label) ? "group" : void 0;
		function getTriggerAttributes(element) {
			if (isHover) return { "aria-describedby": isOpen ? autoId : void 0 };
			return {
				"aria-controls": autoId,
				"aria-expanded": isOpen,
				"aria-haspopup": role && ANCHOR_POPUP_ROLES.includes(role) ? role : void 0,
				onClick: overlayChain(element, anchor.toggle)
			};
		}
		const contentStyle = {
			...contentProps === null || contentProps === void 0 ? void 0 : contentProps.style,
			"--gds-anchor-offset": offset + "px"
		};
		return h("div", {
			ref: anchor.wrap,
			className: "gds-pop-wrap gds-inline",
			onBlur,
			onFocus,
			onKeyDown: anchor.props.onKeyDown,
			onMouseEnter: isHover ? onHoverEnter : void 0,
			onMouseLeave: isHover ? onHoverLeave : void 0
		}, source && react.cloneElement(source, getTriggerAttributes(source)), isOpen && contentPart && h("div", {
			ref: panelRef,
			"aria-label": contentProps === null || contentProps === void 0 ? void 0 : contentProps.label,
			className: cx("gds-anchor-content", contentProps === null || contentProps === void 0 ? void 0 : contentProps.className),
			"data-align": align,
			"data-place": side,
			id: autoId,
			role,
			style: contentStyle,
			tabIndex: isHover ? void 0 : -1
		}, contentProps === null || contentProps === void 0 ? void 0 : contentProps.children));
	}
	const AnchorBase = react.forwardRef(AnchorField);
	const Anchor = Object.assign(AnchorBase, {
		Content: AnchorContent,
		Trigger: AnchorTrigger
	});
	// packages/react/src/components/AppBar/AppBar.ts
	/**
	* How much of the large title text is under the bar, from 0 (still fully visible) to 1 (fully
	* covered). It drives both opacities, so the bar title is complete when the large one is gone.
	*/
	function collapseProgress(barBottom, titleTop, titleHeight) {
		if (titleHeight <= 0) return 1;
		return Math.min(1, Math.max(0, (barBottom - titleTop) / titleHeight));
	}
	function AppBar(props) {
		const { actions: actionsProp, backLabel, className, large, scrollRef, title, onBack } = props;
		const t = useT();
		const [isCollapsed, setCollapsed] = useState(false);
		const barRef = useRef(null);
		const largeRef = useRef(null);
		const actions = (actionsProp || []).slice(0, 2);
		const isLarge = Boolean(large);
		useEffect(() => {
			if (!isLarge) {
				setCollapsed(false);
				return;
			}
			const target = (scrollRef === null || scrollRef === void 0 ? void 0 : scrollRef.current) || window;
			function update() {
				const largeElement = largeRef.current;
				const barElement = barRef.current;
				if (!largeElement || !barElement) return;
				const titleElement = largeElement.querySelector(".gds-mob-large-title");
				if (!titleElement) return;
				const titleBox = titleElement.getBoundingClientRect();
				const progress = collapseProgress(barElement.getBoundingClientRect().bottom, titleBox.top, titleBox.height);
				barElement.style.setProperty("--gds-appbar-p", String(progress));
				largeElement.style.setProperty("--gds-appbar-p", String(progress));
				setCollapsed(progress >= 1);
			}
			update();
			target.addEventListener("scroll", update, { passive: true });
			return () => {
				target.removeEventListener("scroll", update);
			};
		}, [isLarge, scrollRef]);
		function renderTitle() {
			if (isLarge) return h("span", {
				"aria-hidden": true,
				className: "gds-mob-appbar-title"
			}, title);
			return h("h1", { className: "gds-mob-appbar-title" }, title);
		}
		function renderAction(action, index) {
			return h(IconButton, {
				key: index,
				"aria-label": action.label,
				className: "gds-mob-act",
				icon: action.icon,
				variant: "ghost",
				onClick: action.onClick
			});
		}
		return h(react.Fragment, null, h("header", {
			ref: barRef,
			className: cx("gds-mob-appbar", isLarge && "has-large", isCollapsed && "is-collapsed", className)
		}, h("div", { className: "gds-mob-appbar-row" }, onBack && h(IconButton, {
			"aria-label": backLabel || t("mobile.back", "Back"),
			className: "gds-mob-act gds-mob-back",
			icon: "arrow_back",
			variant: "ghost",
			onClick: onBack
		}), renderTitle(), h("div", { className: "gds-mob-appbar-actions" }, actions.map(renderAction)))), isLarge && h("div", {
			ref: largeRef,
			className: "gds-mob-large"
		}, h("h1", { className: "gds-mob-large-title" }, title)));
	}
	// packages/react/src/shared/link.ts
	const LinkCtx = react.createContext(null);
	/** A click the browser handles itself, such as Cmd or Ctrl to open a new tab. */
	function isModifiedClick(event) {
		return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
	}
	/** An `<a>`, or the client router's link when the app set one. */
	function renderLink(link, props, ...content) {
		if (link) return h(link, props, ...content);
		return h("a", props, ...content);
	}
	// packages/react/src/components/Breadcrumb/Breadcrumb.ts
	function renderBreadcrumbLink(item, isLast, link) {
		const content = item.icon ? [h(react.Fragment, { key: "i" }, renderIcon(item.icon)), h("span", {
			key: "l",
			className: "gds-crumb-text"
		}, item.label)] : item.label;
		if (isLast) return h("span", {
			"aria-current": "page",
			className: item.icon ? "gds-crumb--icon" : void 0
		}, content);
		const props = {
			className: cx("gds-crumb-link", item.icon && "gds-crumb--icon"),
			onClick: item.onClick
		};
		if (item.href) return renderLink(link, {
			...props,
			href: item.href
		}, content);
		return h("a", props, content);
	}
	function Breadcrumb(props) {
		const { className, items: itemsProp, label } = props;
		const items = itemsProp || [];
		const t = useT();
		const link = react.useContext(LinkCtx);
		return h("nav", {
			"aria-label": label || t("breadcrumb.label"),
			className: cx("gds-crumbs", className)
		}, h("ol", null, items.map((item, index) => {
			const isLast = index === items.length - 1;
			return h("li", { key: index }, renderBreadcrumbLink(item, isLast, link), !isLast && h("span", {
				"aria-hidden": true,
				className: "gds-crumb-sep"
			}, "/"));
		})));
	}
	// packages/react/src/components/Dialog/Dialog.ts
	const DIALOG_AUTOFOCUS = [
		"[data-autofocus]",
		"input:not(:disabled)",
		"select:not(:disabled)",
		"textarea:not(:disabled)",
		".gds-dialog-foot button"
	].join(", ");
	const DialogTrigger = createOverlayTrigger("DialogTrigger");
	const DialogContext = react.createContext({ close: () => void 0 });
	function DialogHeader(props) {
		const { children, className } = props;
		return h("header", { className: cx("gds-dialog-head", className) }, children);
	}
	function DialogTitle(props) {
		const { children, className } = props;
		const ids = usePartIds();
		return h("h2", {
			className: cx("gds-dialog-title", className),
			id: ids === null || ids === void 0 ? void 0 : ids.titleId
		}, children);
	}
	function DialogDescription(props) {
		const { children, className } = props;
		const ids = usePartIds();
		return h("p", {
			className: cx("gds-dialog-desc", className),
			id: ids === null || ids === void 0 ? void 0 : ids.descriptionId
		}, children);
	}
	function DialogContent(props) {
		const { children, className } = props;
		return h("div", { className: cx("gds-dialog-body", className) }, children);
	}
	function DialogFooter(props) {
		const { children, className } = props;
		const { close } = react.useContext(DialogContext);
		return h("footer", { className: cx("gds-dialog-foot", className) }, typeof children === "function" ? children(close) : children);
	}
	function DialogLayerField(props, ref) {
		const { children, defaultOpen, dismissible, label, open, role, showClose: showCloseProp, side, width, onClose: onCloseProp, onOpen: onOpenProp } = props;
		const isDismissible = dismissible !== false;
		const isAlert = role === "alertdialog";
		const autoId = useId();
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose: onCloseProp,
			onOpen: onOpenProp
		});
		const panelRef = useRef(null);
		const backRef = useRef(null);
		useOpenHandle(ref, setOpen);
		useEffect(() => {
			const panel = panelRef.current;
			if (!isOpen || !panel) return;
			const active = document.activeElement;
			const isHtml = active instanceof HTMLElement;
			const isSvg = active instanceof SVGElement;
			backRef.current = isHtml || isSvg ? active : null;
			const focusable = panel.querySelector(DIALOG_AUTOFOCUS);
			const release = overlayInert(panel.parentNode);
			if (focusable) focusWithRing(focusable);
			else panel.focus({ preventScroll: true });
			return () => {
				var _backRef$current;
				release();
				(_backRef$current = backRef.current) === null || _backRef$current === void 0 || _backRef$current.focus();
			};
		}, [isOpen]);
		function onClose() {
			setOpen(false);
		}
		function onOpen() {
			setOpen(true);
		}
		function onKey(event) {
			const panel = panelRef.current;
			const isTab = event.key === "Tab";
			if (event.key === "Escape") {
				event.stopPropagation();
				if (isDismissible) setOpen(false);
				return;
			}
			if (!isTab || !panel) return;
			overlayTrap(event, panel);
		}
		function onBackdropDown(event) {
			if (event.target === event.currentTarget && isDismissible && !isAlert) onClose();
		}
		const t = useT();
		const shouldShowClose = isDismissible && !isAlert && showCloseProp !== false;
		const { rest: body } = splitParts(children, DialogTrigger);
		const through = [DialogHeader, DialogContent];
		const hasTitle = Boolean(findPart(children, DialogTitle, through));
		const hasDescription = Boolean(findPart(children, DialogDescription, through));
		warnLooseParts("Dialog", children, [
			DialogTrigger,
			DialogHeader,
			DialogTitle,
			DialogDescription,
			DialogContent,
			DialogFooter
		], [DialogTrigger]);
		if (!hasTitle && !label) warnOnce("Dialog:name", "Dialog has no accessible name. Add a Dialog.Title or pass `label`.");
		const ids = {
			descriptionId: autoId + "d",
			titleId: autoId + "t"
		};
		return h(react.Fragment, null, renderOverlayTrigger(children, DialogTrigger, onOpen), isOpen && h("div", {
			className: cx("gds-overlay", side && "gds-overlay--" + side),
			onPointerDown: onBackdropDown
		}, h("div", {
			ref: panelRef,
			"aria-describedby": hasDescription ? ids.descriptionId : void 0,
			"aria-label": hasTitle ? void 0 : label,
			"aria-labelledby": hasTitle ? ids.titleId : void 0,
			"aria-modal": true,
			className: cx("gds-dialog", side && "gds-sheet gds-sheet--" + side),
			role: role !== null && role !== void 0 ? role : "dialog",
			style: width ? { width } : void 0,
			tabIndex: -1,
			onKeyDown: onKey
		}, shouldShowClose && h("button", {
			"aria-label": t("dialog.close"),
			className: "gds-btn gds-btn--ghost gds-btn--icon gds-dialog-x",
			type: "button",
			onClick: onClose
		}, h(Icon, { name: "close" })), h(DialogContext.Provider, { value: { close: onClose } }, h(PartIdsProvider, { ids }, body)))));
	}
	const DialogLayer = react.forwardRef(DialogLayerField);
	function DialogField(props, ref) {
		return h(DialogLayer, {
			...props,
			ref,
			role: "dialog"
		});
	}
	const DialogBase = react.forwardRef(DialogField);
	const Dialog = Object.assign(DialogBase, {
		Content: DialogContent,
		Description: DialogDescription,
		Footer: DialogFooter,
		Header: DialogHeader,
		Title: DialogTitle,
		Trigger: DialogTrigger
	});
	// packages/react/src/shared/menu.ts
	const MENU_ITEM = "[role=\"menuitem\"]:not([aria-disabled=\"true\"])";
	const MENU_AHEAD_MS = 700;
	const MENU_CHAR = /^[^\s\p{Cc}]$/u;
	function renderMenuAction(item, index, onClose) {
		function onClick() {
			var _item$onSelect;
			if (item.disabled) return;
			(_item$onSelect = item.onSelect) === null || _item$onSelect === void 0 || _item$onSelect.call(item);
			onClose(true);
		}
		return h("button", {
			key: index,
			"aria-disabled": item.disabled || void 0,
			className: cx("gds-menu-item", item.tone === "danger" && "is-danger"),
			role: "menuitem",
			tabIndex: -1,
			type: "button",
			onClick
		}, item.icon && h(Icon, { name: item.icon }), h("span", { className: "gds-menu-text" }, item.label), item.shortcut && renderShortcut(item.shortcut));
	}
	function renderShortcut(shortcut, className) {
		return h("kbd", {
			"aria-hidden": true,
			className: cx("gds-menu-kbd", className)
		}, shortcutKeys(shortcut).map((key, index) => h("kbd", {
			key: index,
			className: "gds-kbd"
		}, key)));
	}
	function renderMenuItem(item, index, onClose) {
		if (item.type === "separator") return h("div", {
			key: index,
			className: "gds-menu-sep",
			role: "separator"
		});
		if (item.type === "label") return h("div", {
			key: index,
			className: "gds-menu-label"
		}, item.label);
		return renderMenuAction(item, index, onClose);
	}
	/** Lets an open menu know whether a pointer opened it. Call it in the component that owns the menu. */
	function useMenuInput() {
		useEffect(() => {
			trackInputKind(document);
		}, []);
	}
	function preventDefault(event) {
		event.preventDefault();
	}
	function MenuPanel(props) {
		const { autoFocus, className, id, items, label, labelledBy, style, onClose } = props;
		const rootRef = useRef(null);
		const aheadRef = useRef({
			at: 0,
			text: ""
		});
		useEffect(() => {
			if (!autoFocus || !rootRef.current) return;
			if (lastInputWasPointer(rootRef.current.ownerDocument)) {
				rootRef.current.focus({ preventScroll: true });
				return;
			}
			const first = rootRef.current.querySelector(MENU_ITEM);
			first === null || first === void 0 || first.focus({ preventScroll: true });
		}, []);
		function onKeyDown(event) {
			if (!rootRef.current) return;
			const { key } = event;
			const nodes = rootRef.current.querySelectorAll(MENU_ITEM);
			const elements = Array.from(nodes);
			const count = elements.length;
			const index = elements.findIndex((element) => element === document.activeElement);
			let next;
			switch (key) {
				case "ArrowDown":
					next = elements[(index + 1) % count];
					break;
				case "ArrowUp":
					next = elements[index < 0 ? count - 1 : (index - 1 + count) % count];
					break;
				case "Home":
					next = elements[0];
					break;
				case "End":
					next = elements[count - 1];
					break;
				case "Escape":
					event.preventDefault();
					event.stopPropagation();
					onClose(true);
					return;
				case "Tab":
					onClose(false);
					return;
			}
			if (next) {
				event.preventDefault();
				next.focus();
				return;
			}
			if (!MENU_CHAR.test(key) || event.ctrlKey || event.metaKey || count === 0) return;
			event.preventDefault();
			const now = Date.now();
			const ahead = aheadRef.current;
			ahead.text = (now - ahead.at > MENU_AHEAD_MS ? "" : ahead.text) + key.toLowerCase();
			ahead.at = now;
			const start = ahead.text.length === 1 ? index + 1 : Math.max(index, 0);
			for (let offset = 0; offset < count; offset++) {
				var _candidate$querySelec, _candidate$querySelec2;
				const candidate = elements[(start + offset) % count];
				if (((_candidate$querySelec = (_candidate$querySelec2 = candidate.querySelector(".gds-menu-text")) === null || _candidate$querySelec2 === void 0 ? void 0 : _candidate$querySelec2.textContent) !== null && _candidate$querySelec !== void 0 ? _candidate$querySelec : "").toLowerCase().startsWith(ahead.text)) {
					candidate.focus();
					break;
				}
			}
		}
		return h("div", {
			ref: rootRef,
			"aria-label": label,
			"aria-labelledby": labelledBy,
			className: cx("gds-pop gds-menu", className),
			id,
			role: "menu",
			style,
			tabIndex: -1,
			onContextMenu: preventDefault,
			onKeyDown
		}, items.map((item, index) => renderMenuItem(item, index, onClose)));
	}
	// packages/react/src/components/Tooltip/Tooltip.ts
	const TOOLTIP_GAP = 6;
	const WINDOW_MARGIN = 8;
	function renderTooltipPortal(node) {
		return react_dom.createPortal(node, document.body);
	}
	function TooltipField(props, ref) {
		const { children, content, defaultOpen, delay, open, side, onClose, onOpen } = props;
		const autoId = useId();
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose,
			onOpen
		});
		const [position, setPosition] = useState(null);
		const wrapRef = useRef(null);
		const tipRef = useRef(null);
		const timerRef = useRef(0);
		const isBottom = side === "bottom";
		useOpenHandle(ref, setOpen);
		useEffect(() => () => clearTimeout(timerRef.current), []);
		useIsoLayoutEffect(() => {
			if (!isOpen) return;
			function place() {
				var _tipRef$current$offse, _tipRef$current, _tipRef$current$offse2, _tipRef$current2, _densityRoot$getAttri2, _themeRoot$getAttribu2;
				const wrapper = wrapRef.current;
				if (!wrapper) return;
				const rect = wrapper.getBoundingClientRect();
				const themeRoot = wrapper.closest("[data-gds-theme]");
				const densityRoot = wrapper.closest("[data-gds-density]");
				const root = wrapper.ownerDocument.documentElement;
				const width = (_tipRef$current$offse = (_tipRef$current = tipRef.current) === null || _tipRef$current === void 0 ? void 0 : _tipRef$current.offsetWidth) !== null && _tipRef$current$offse !== void 0 ? _tipRef$current$offse : 0;
				const height = (_tipRef$current$offse2 = (_tipRef$current2 = tipRef.current) === null || _tipRef$current2 === void 0 ? void 0 : _tipRef$current2.offsetHeight) !== null && _tipRef$current$offse2 !== void 0 ? _tipRef$current$offse2 : 0;
				const fitsAbove = rect.top - TOOLTIP_GAP - height >= WINDOW_MARGIN;
				const fitsBelow = rect.bottom + TOOLTIP_GAP + height <= root.clientHeight - WINDOW_MARGIN;
				const isBelow = isBottom ? fitsBelow || !fitsAbove : !fitsAbove && fitsBelow;
				const center = rect.left + rect.width / 2;
				const lowest = WINDOW_MARGIN + width / 2;
				const highest = root.clientWidth - WINDOW_MARGIN - width / 2;
				const left = lowest > highest ? center : Math.min(Math.max(center, lowest), highest);
				if (side === "right") {
					var _densityRoot$getAttri, _themeRoot$getAttribu;
					const fitsRight = rect.right + TOOLTIP_GAP + width <= root.clientWidth - WINDOW_MARGIN;
					setPosition({
						density: (_densityRoot$getAttri = densityRoot === null || densityRoot === void 0 ? void 0 : densityRoot.getAttribute("data-gds-density")) !== null && _densityRoot$getAttri !== void 0 ? _densityRoot$getAttri : null,
						isBelow: false,
						left: fitsRight ? rect.right + TOOLTIP_GAP : rect.left - TOOLTIP_GAP,
						side: fitsRight ? "right" : "left",
						theme: (_themeRoot$getAttribu = themeRoot === null || themeRoot === void 0 ? void 0 : themeRoot.getAttribute("data-gds-theme")) !== null && _themeRoot$getAttribu !== void 0 ? _themeRoot$getAttribu : null,
						top: rect.top + rect.height / 2
					});
					return;
				}
				setPosition({
					density: (_densityRoot$getAttri2 = densityRoot === null || densityRoot === void 0 ? void 0 : densityRoot.getAttribute("data-gds-density")) !== null && _densityRoot$getAttri2 !== void 0 ? _densityRoot$getAttri2 : null,
					isBelow,
					left,
					side: null,
					theme: (_themeRoot$getAttribu2 = themeRoot === null || themeRoot === void 0 ? void 0 : themeRoot.getAttribute("data-gds-theme")) !== null && _themeRoot$getAttribu2 !== void 0 ? _themeRoot$getAttribu2 : null,
					top: isBelow ? rect.bottom + TOOLTIP_GAP : rect.top - TOOLTIP_GAP
				});
			}
			place();
			window.addEventListener("scroll", place, true);
			window.addEventListener("resize", place);
			return () => {
				window.removeEventListener("scroll", place, true);
				window.removeEventListener("resize", place);
			};
		}, [isOpen, side]);
		function show() {
			clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setOpen(true), delay !== null && delay !== void 0 ? delay : 400);
		}
		function hide() {
			clearTimeout(timerRef.current);
			setOpen(false);
		}
		function onKeyDown(event) {
			if (event.key === "Escape") hide();
		}
		const anchor = children;
		const tip = h("span", {
			ref: tipRef,
			"data-gds-density": (position === null || position === void 0 ? void 0 : position.density) || void 0,
			"data-gds-theme": (position === null || position === void 0 ? void 0 : position.theme) || void 0,
			className: cx("gds-tip", (position ? position.isBelow : isBottom) && "is-bottom", (position === null || position === void 0 ? void 0 : position.side) && `is-${position.side}`),
			id: autoId,
			role: "tooltip",
			style: position ? {
				left: position.left,
				top: position.top
			} : { visibility: "hidden" }
		}, content);
		return h("span", {
			ref: wrapRef,
			className: "gds-tip-wrap",
			onBlur: hide,
			onFocus: show,
			onKeyDown,
			onMouseEnter: show,
			onMouseLeave: hide
		}, react.cloneElement(anchor, { "aria-describedby": isOpen ? autoId : void 0 }), isOpen && renderTooltipPortal(tip));
	}
	const Tooltip = react.forwardRef(TooltipField);
	// packages/react/src/components/Sidebar/Sidebar.ts
	function SidebarHeader(props) {
		const { children } = props;
		return h("div", { className: "gds-sidebar-head" }, children);
	}
	function SidebarFooter(props) {
		const { children } = props;
		return h("div", { className: "gds-sidebar-foot" }, children);
	}
	function renderSidebarLead(item, isCollapsed) {
		if (item.icon || !isCollapsed) return renderIcon(item.icon);
		const initial = typeof item.label === "string" ? item.label.charAt(0) : "·";
		return h("span", {
			"aria-hidden": true,
			className: "gds-side-initial"
		}, initial);
	}
	function renderSidebarBadge(badge, isCollapsed) {
		if (!isCollapsed || typeof badge === "string" || typeof badge === "number") return h("span", { className: "gds-side-badge" }, badge);
		return [h("span", {
			key: "d",
			"aria-hidden": true,
			className: "gds-side-dot"
		}), h("span", {
			key: "b",
			className: "gds-sr"
		}, badge)];
	}
	function renderSidebarItem(item, index, render) {
		const { isCollapsed, link } = render;
		const hasBadge = item.badge !== void 0 && item.badge !== null;
		const props = {
			"aria-current": item.active ? "page" : void 0,
			className: "gds-side-item",
			onClick: item.onClick
		};
		const content = [
			renderSidebarLead(item, isCollapsed),
			h("span", { className: isCollapsed ? "gds-sr" : "gds-menu-text" }, item.label),
			hasBadge && renderSidebarBadge(item.badge, isCollapsed),
			!isCollapsed && item.shortcut && renderShortcut(item.shortcut, "gds-side-kbd")
		];
		const control = item.href ? renderLink(link, {
			...props,
			href: item.href
		}, ...content) : h("button", {
			...props,
			type: "button"
		}, ...content);
		if (!isCollapsed) return h("li", { key: index }, control);
		const tip = h(react.Fragment, null, item.label, hasBadge && h("span", { className: "gds-side-tip-badge" }, item.badge));
		return h("li", { key: index }, h(Tooltip, {
			content: tip,
			side: "right",
			children: control
		}));
	}
	function renderSidebarSection(section, index, render) {
		return h("div", {
			key: index,
			className: "gds-sidebar-section"
		}, section.label && h("div", { className: render.isCollapsed ? "gds-sr" : "gds-menu-label" }, section.label), h("ul", null, section.items.map((item, position) => renderSidebarItem(item, position, render))));
	}
	function revealSidebarItem(body, item) {
		const area = body.getBoundingClientRect();
		const box = item.getBoundingClientRect();
		if (box.top < area.top) body.scrollTop -= area.top - box.top;
		else if (box.bottom > area.bottom) body.scrollTop += box.bottom - area.bottom;
	}
	function Sidebar(props) {
		const { children, className, collapsed, defaultCollapsed, label, sections: sectionsProp, showCollapseToggle, onCollapsedChange } = props;
		const sections = sectionsProp || [];
		const t = useT();
		const link = react.useContext(LinkCtx);
		const [isCollapsed, setCollapsed] = useControlled(collapsed, Boolean(defaultCollapsed));
		const bodyRef = useRef(null);
		const items = sections.flatMap((section) => section.items);
		const activeIndex = items.findIndex((item) => item.active);
		useIsoLayoutEffect(() => {
			const body = bodyRef.current;
			const item = body === null || body === void 0 ? void 0 : body.querySelector("[aria-current=\"page\"]");
			if (body && item) revealSidebarItem(body, item);
		}, [activeIndex, items.length]);
		warnLooseParts("Sidebar", children, [SidebarHeader, SidebarFooter], [SidebarHeader, SidebarFooter]);
		function renderToggle() {
			const text = isCollapsed ? t("sidebar.expand") : t("sidebar.collapse");
			function onToggle() {
				setCollapsed(!isCollapsed);
				onCollapsedChange === null || onCollapsedChange === void 0 || onCollapsedChange(!isCollapsed);
			}
			const button = h("button", {
				className: "gds-side-item",
				type: "button",
				onClick: onToggle
			}, h(Icon, { name: isCollapsed ? "left_panel_open" : "left_panel_close" }), h("span", { className: isCollapsed ? "gds-sr" : "gds-menu-text" }, text));
			return h("div", { className: "gds-sidebar-toggle" }, h(Tooltip, {
				content: text,
				open: isCollapsed ? void 0 : false,
				side: "right",
				children: button
			}));
		}
		return h("nav", {
			"aria-label": label || t("sidebar.label"),
			className: cx("gds-sidebar", isCollapsed && "is-collapsed", className)
		}, findPart(children, SidebarHeader), h("div", {
			ref: bodyRef,
			className: "gds-sidebar-body gds-scroll"
		}, sections.map((section, index) => renderSidebarSection(section, index, {
			isCollapsed,
			link
		}))), showCollapseToggle && renderToggle(), findPart(children, SidebarFooter));
	}
	const SidebarExport = Object.assign(Sidebar, {
		Footer: SidebarFooter,
		Header: SidebarHeader
	});
	// packages/react/src/components/AppShell/AppShell.ts
	const AppShellHeader = createPart("AppShellHeader");
	const AppShellFooter = createPart("AppShellFooter");
	const AppShellSearch = createPart("AppShellSearch");
	const AppShellActions = createPart("AppShellActions");
	const AppShellTabBar = createPart("AppShellTabBar");
	const APP_SHELL_BREAKPOINT = 800;
	const APP_SHELL_ASIDE_BREAKPOINT = 1200;
	const MainIdContext = react.createContext(void 0);
	function AppShellAside(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	AppShellAside.displayName = "AppShellAside";
	function AppShellContent(props) {
		const { children, className } = props;
		const id = react.useContext(MainIdContext);
		return h("main", {
			className: cx("gds-shell-content gds-scroll", className),
			id,
			tabIndex: id ? -1 : void 0
		}, children);
	}
	function AppShell(props) {
		const { asideBreakpoint = APP_SHELL_ASIDE_BREAKPOINT, breadcrumb, breakpoint = APP_SHELL_BREAKPOINT, children, className, collapsed, defaultCollapsed, height, label, menuTitle, sections, showCollapseToggle, onCollapsedChange } = props;
		const t = useT();
		const mainId = useId();
		const [isCollapsed, setCollapsed] = useControlled(collapsed, Boolean(defaultCollapsed));
		const [isOpen, setOpen] = useState(false);
		const isNarrow = useMediaQuery(`(max-width: ${breakpoint}px)`);
		const isStacked = useMediaQuery(`(max-width: ${asideBreakpoint}px)`);
		const header = findPart(children, AppShellHeader);
		const footer = findPart(children, AppShellFooter);
		const search = findPart(children, AppShellSearch);
		const actions = findPart(children, AppShellActions);
		const aside = findPart(children, AppShellAside);
		const tabBar = findPart(children, AppShellTabBar);
		const content = findPart(children, AppShellContent);
		const parts = [
			AppShellHeader,
			AppShellFooter,
			AppShellSearch,
			AppShellActions,
			AppShellContent,
			AppShellAside,
			AppShellTabBar
		];
		warnLooseParts("AppShell", children, parts, parts);
		const nav = {
			label,
			sections: sections || []
		};
		function onSidebarCollapsedChange(next) {
			setCollapsed(next);
			onCollapsedChange === null || onCollapsedChange === void 0 || onCollapsedChange(next);
		}
		function renderSidebar(props) {
			return h(SidebarExport, props, header && h(SidebarExport.Header, null, header.props.children), footer && h(SidebarExport.Footer, null, footer.props.children));
		}
		function onOpenMenu() {
			setOpen(true);
		}
		function onCloseMenu() {
			setOpen(false);
		}
		function onMenuClick(event) {
			if (event.target instanceof Element && Boolean(event.target.closest("a.gds-side-item")) && !isModifiedClick(event)) setOpen(false);
		}
		function onSkip(event) {
			var _event$currentTarget$;
			event.preventDefault();
			(_event$currentTarget$ = event.currentTarget.ownerDocument.getElementById(mainId)) === null || _event$currentTarget$ === void 0 || _event$currentTarget$.focus();
		}
		useIsoLayoutEffect(() => {
			if (!isNarrow) setOpen(false);
		}, [isNarrow]);
		return h("div", {
			className: cx("gds-shell", breakpoint === APP_SHELL_BREAKPOINT && "gds-shell--auto", asideBreakpoint === APP_SHELL_ASIDE_BREAKPOINT && "gds-shell--auto-aside", isNarrow && "is-narrow", aside && isStacked && "is-stacked", aside && "has-aside", tabBar && "has-tabs", className),
			style: height ? { height } : void 0
		}, content && h("a", {
			className: "gds-shell-skip",
			href: "#" + mainId,
			onClick: onSkip
		}, t("appShell.skip")), h("div", { className: "gds-shell-side" }, renderSidebar({
			...nav,
			collapsed: isCollapsed,
			showCollapseToggle,
			onCollapsedChange: onSidebarCollapsedChange
		})), h(Dialog, {
			open: isOpen,
			side: "left",
			onClose: onCloseMenu
		}, h(Dialog.Header, null, h(Dialog.Title, null, menuTitle || t("appShell.menu"))), h(Dialog.Content, null, h("div", {
			className: "gds-shell-nav",
			onClick: onMenuClick
		}, renderSidebar(nav)))), h("div", { className: "gds-shell-main" }, h("div", { className: "gds-shell-bar" }, h(IconButton, {
			"aria-haspopup": "dialog",
			"aria-label": t("appShell.openMenu"),
			className: "gds-shell-menu",
			icon: "menu",
			variant: "ghost",
			onClick: onOpenMenu
		}), breadcrumb && h(Breadcrumb, {
			className: "gds-shell-crumbs",
			items: breadcrumb
		}), search && h("div", { className: "gds-shell-search" }, search.props.children), actions && h("div", { className: "gds-shell-actions" }, actions.props.children)), h("div", { className: "gds-shell-body" }, h(MainIdContext.Provider, { value: mainId }, content), aside && h("aside", {
			"aria-label": aside.props.label || t("appShell.aside"),
			className: cx("gds-shell-aside gds-scroll", aside.props.className)
		}, aside.props.children)), tabBar && h("div", { className: "gds-shell-tabs" }, tabBar.props.children)));
	}
	const AppShellExport = Object.assign(AppShell, {
		Actions: AppShellActions,
		Aside: AppShellAside,
		Content: AppShellContent,
		Footer: AppShellFooter,
		Header: AppShellHeader,
		Search: AppShellSearch,
		TabBar: AppShellTabBar
	});
	// packages/react/src/components/Avatar/Avatar.ts
	function getAvatarInitials(name) {
		return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
	}
	function Avatar(props) {
		const { className, name, size, src } = props;
		const t = useT();
		const [hasFailed, setHasFailed] = useState(false);
		const initials = getAvatarInitials(name || "");
		const hasImage = src && !hasFailed;
		function onError() {
			setHasFailed(true);
		}
		let content = initials || h(Icon, { name: "user" });
		if (hasImage) content = h("img", {
			alt: "",
			src,
			onError
		});
		return h("span", {
			"aria-label": name || t("avatar.label"),
			className: cx("gds-avatar", "gds-avatar--" + (size || "md"), className),
			role: "img"
		}, content);
	}
	// packages/react/src/components/Banner/Banner.ts
	const BANNER_ICON = {
		danger: "danger",
		info: "info",
		neutral: "info",
		warning: "warning"
	};
	function BannerTitle(props) {
		const { children } = props;
		return h("strong", { className: "gds-banner-title" }, children);
	}
	function BannerContent(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function BannerActions(props) {
		const { children } = props;
		return h("div", { className: "gds-banner-action" }, children);
	}
	function Banner(props) {
		const { children, className, dismissible, icon, sticky, tone: toneProp, onClose } = props;
		const tone = toneProp || "neutral";
		const t = useT();
		const [isHidden, setHidden] = useState(false);
		const isUrgent = tone === "danger" || tone === "warning";
		const { parts: actions, rest } = splitParts(children, BannerActions);
		function onHide() {
			setHidden(true);
			onClose === null || onClose === void 0 || onClose();
		}
		if (isHidden) return null;
		return h("div", {
			className: cx("gds-banner", "gds-banner--" + tone, sticky && "is-sticky", className),
			role: isUrgent ? "alert" : "status"
		}, h(Icon, { name: icon || BANNER_ICON[tone] }), h("div", { className: "gds-banner-text" }, rest), actions, dismissible && h(IconButton, {
			"aria-label": t("extras.banner.dismiss", "Dismiss"),
			icon: "close",
			size: "sm",
			variant: "ghost",
			onClick: onHide
		}));
	}
	const BannerExport = Object.assign(Banner, {
		Actions: BannerActions,
		Content: BannerContent,
		Title: BannerTitle
	});
	// packages/web/src/charts.ts
	const CHARTS_PLANS = [
		["days", 1],
		["days", 2],
		["days", 7],
		["days", 14],
		["months", 1],
		["months", 2],
		["months", 3],
		["months", 6],
		["months", 12],
		["months", 24],
		["months", 60]
	];
	const CHARTS_DAY_FORMAT = {
		day: "numeric",
		month: "short"
	};
	const CHARTS_MONTH_FORMAT = {
		month: "short",
		year: "2-digit"
	};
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
		success: "var(--gds-success)",
		warning: "var(--gds-warning)"
	};
	const CHARTS_STEPS = [
		1,
		2,
		2.5,
		5,
		10
	];
	function getChartsPlanDate(start, plan, index) {
		const [unit, amount] = plan;
		if (unit === "days") return addDays(start, index * amount);
		return addMonths(start, index * amount);
	}
	function getChartsNext(key, index, count) {
		const isForward = key === "ArrowRight" || key === "ArrowDown";
		const isBackward = key === "ArrowLeft" || key === "ArrowUp";
		if (isForward) return Math.min(count - 1, index + 1);
		if (isBackward) return Math.max(0, index - 1);
		if (key === "Home") return 0;
		if (key === "End") return count - 1;
		return null;
	}
	function chartsPoint(value) {
		if (typeof value === "number") return value;
		const text = String(value);
		if (text.length > 10) return new Date(text).getTime();
		const date = fromISO(text);
		const parts = text.split("-");
		if (!date) return NaN;
		const isMonth = date.getMonth() === +parts[1] - 1;
		const isDay = date.getDate() === +parts[2];
		if (isMonth && isDay) return date.getTime();
		return NaN;
	}
	function chartsDateTicks(low, high, max, locale) {
		const start = new Date(low);
		let ticks = [];
		let plan = CHARTS_PLANS[0];
		if (!isFinite(low) || !isFinite(high)) return [];
		for (const current of CHARTS_PLANS) {
			plan = current;
			ticks = [];
			for (let index = 0;; index++) {
				const time = getChartsPlanDate(start, plan, index).getTime();
				if (time > high) break;
				ticks.push(time);
			}
			if (ticks.length <= max) break;
		}
		const options = plan[0] === "days" ? CHARTS_DAY_FORMAT : CHARTS_MONTH_FORMAT;
		return ticks.map((tick) => ({
			t: tick,
			label: new Date(tick).toLocaleDateString(locale, options)
		}));
	}
	function chartsStyle(index) {
		return CHARTS_SERIES[index % CHARTS_SERIES.length];
	}
	function chartsFormat(locale) {
		return (value) => Number(value).toLocaleString(locale);
	}
	function chartsTicks(low, high, count) {
		const top = high === low ? low + 1 : high;
		const raw = (top - low) / Math.max(1, count - 1);
		const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
		let step = magnitude;
		for (const factor of CHARTS_STEPS) {
			step = factor * magnitude;
			if (step >= raw) break;
		}
		const decimals = Math.max(0, -Math.floor(Math.log10(step)) + 1);
		const first = Math.floor(low / step + 1e-9) * step;
		const last = Math.ceil(top / step - 1e-9) * step;
		const ticks = [];
		for (let value = first; value <= last + step / 2; value += step) ticks.push(Number(value.toFixed(decimals)));
		return {
			hi: ticks[ticks.length - 1],
			lo: ticks[0],
			ticks
		};
	}
	function chartsKey(event, index, count) {
		const next = getChartsNext(event.key, index, count);
		if (next !== null) event.preventDefault();
		return next;
	}
	// packages/react/src/shared/charts.ts
	function chartsWidth(ref) {
		const [width, setWidth] = useState(0);
		useEffect(() => {
			if (!ref.current) return;
			const element = ref.current;
			function measure() {
				setWidth(Math.round(element.getBoundingClientRect().width));
			}
			measure();
			if (window.ResizeObserver) {
				const observer = new window.ResizeObserver(measure);
				observer.observe(element);
				return () => {
					observer.disconnect();
				};
			}
			window.addEventListener("resize", measure);
			return () => {
				window.removeEventListener("resize", measure);
			};
		}, []);
		return width;
	}
	function renderChartsSwatch(index, kind) {
		const style = chartsStyle(index);
		if (kind === "bar") return h("svg", {
			"aria-hidden": true,
			className: "gds-chart-sw",
			height: 8,
			width: 8
		}, h("rect", {
			fill: style.c,
			height: 8,
			width: 8
		}));
		return h("svg", {
			"aria-hidden": true,
			className: "gds-chart-sw",
			height: 8,
			width: 16
		}, h("line", {
			stroke: style.c,
			strokeDasharray: style.d || void 0,
			strokeWidth: 2,
			x1: 0,
			x2: 16,
			y1: 4,
			y2: 4
		}));
	}
	function chartsLegend(series, kind) {
		return h("ul", { className: "gds-chart-legend" }, series.map((item, index) => {
			return h("li", { key: index }, renderChartsSwatch(index, kind), item.name);
		}));
	}
	function chartsTip(title, rows, x, y, width, kind) {
		const shouldFlip = x > width / 2;
		return h("div", {
			"aria-hidden": true,
			className: "gds-chart-tip",
			style: {
				left: shouldFlip ? x - 10 : x + 10,
				top: Math.max(0, y),
				transform: shouldFlip ? "translateX(-100%)" : void 0
			}
		}, h("div", { className: "gds-chart-tip-t" }, title), rows.map((row, index) => {
			return h("div", {
				key: index,
				className: "gds-chart-tip-r"
			}, renderChartsSwatch(row.i, kind), h("span", { className: "gds-chart-tip-n" }, row.name), h("span", { className: "gds-chart-tip-v" }, row.value));
		}));
	}
	function renderChartsCell(cell, index) {
		if (index === 0) return h("th", {
			key: index,
			scope: "row"
		}, cell);
		return h("td", { key: index }, cell);
	}
	function chartsTable(label, head, rows) {
		return h("table", { className: "gds-sr" }, h("caption", null, label), h("thead", null, h("tr", null, head.map((cell, index) => {
			return h("th", {
				key: index,
				scope: "col"
			}, cell);
		}))), h("tbody", null, rows.map((row, index) => {
			return h("tr", { key: index }, row.map(renderChartsCell));
		})));
	}
	function chartsThresholds(thresholds, scale, isHorizontal, x0, x1, y0, y1, format) {
		return (thresholds !== null && thresholds !== void 0 ? thresholds : []).map((threshold, index) => {
			const color = CHARTS_TONE[threshold.tone || "danger"];
			const position = scale(threshold.value);
			const text = threshold.label || format(threshold.value);
			if (isHorizontal) {
				const isEnd = position > x1 - text.length * 7 - 8;
				return h("g", {
					key: "t" + index,
					className: "gds-chart-thr"
				}, h("line", {
					stroke: color,
					strokeDasharray: "4 3",
					x1: position,
					x2: position,
					y1: y0,
					y2: y1
				}), h("text", {
					fill: color,
					textAnchor: isEnd ? "end" : "start",
					x: isEnd ? position - 4 : position + 4,
					y: y0 - 6
				}, text));
			}
			const isBelow = position < y0 + 14;
			return h("g", {
				key: "t" + index,
				className: "gds-chart-thr"
			}, h("line", {
				stroke: color,
				strokeDasharray: "4 3",
				x1: x0,
				x2: x1,
				y1: position,
				y2: position
			}), h("text", {
				fill: color,
				textAnchor: "end",
				x: x1 - 4,
				y: isBelow ? position + 13 : position - 5
			}, text));
		});
	}
	// packages/react/src/components/BarChart/BarChart.ts
	const BAR_MARGIN_BOTTOM = 26;
	const BAR_MARGIN_RIGHT = 14;
	function getBarActive(isClosed, hover, focus) {
		if (isClosed) return null;
		if (hover !== null) return hover;
		if (focus) return focus.category;
		return null;
	}
	function getBarFocusIndex(focus, seriesCount) {
		if (!focus) return 0;
		return focus.category * seriesCount + focus.series;
	}
	function BarChart(props) {
		const { axisFormat, categories: categoriesProp, className, data: dataProp, format, height, label, locale: localeProp, name, orientation, series: seriesProp, thresholds: thresholdsProp } = props;
		const categories = categoriesProp || [];
		const data = dataProp || [];
		const thresholds = thresholdsProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const [hover, setHover] = useState(null);
		const [focus, setFocus] = useState(null);
		const [isClosed, setIsClosed] = useState(false);
		const plotRef = useRef(null);
		const barRefs = useRef([]);
		const width = chartsWidth(plotRef);
		const isHorizontal = orientation === "horizontal";
		const chartHeight = height || 240;
		const defaultSeries = [{
			data,
			name: name || t("charts.value")
		}];
		const series = seriesProp || defaultSeries;
		const seriesCount = series.length;
		const count = categories.length;
		const formatValue = format || chartsFormat(locale);
		const formatAxis = axisFormat || formatValue;
		const values = [0];
		for (const item of series) values.push(...item.data);
		for (const threshold of thresholds) values.push(threshold.value);
		let maxLength = 0;
		for (const category of categories) maxLength = Math.max(maxLength, String(category).length);
		const marginTop = isHorizontal && thresholds.length > 0 ? 22 : 10;
		const plotHeight = chartHeight - marginTop - BAR_MARGIN_BOTTOM;
		let tickCount = 5;
		if (!isHorizontal) {
			const fitTickCount = Math.floor(plotHeight / 44) + 1;
			tickCount = Math.max(3, Math.min(6, fitTickCount));
		}
		const axis = chartsTicks(Math.min(...values), Math.max(...values), tickCount);
		let tickWidth = 0;
		for (const tick of axis.ticks) tickWidth = Math.max(tickWidth, formatAxis(tick).length);
		let marginLeft = tickWidth * 7.2 + 14;
		if (isHorizontal) {
			const labelWidth = Math.max(48, maxLength * 6.6 + 16);
			marginLeft = Math.min(150, labelWidth);
		}
		const x0 = marginLeft;
		const x1 = width - BAR_MARGIN_RIGHT;
		const y0 = marginTop;
		const y1 = chartHeight - BAR_MARGIN_BOTTOM;
		const plotStart = isHorizontal ? y0 : x0;
		const band = (isHorizontal ? y1 - y0 : x1 - x0) / Math.max(1, count);
		const barWidth = Math.min(isHorizontal ? 28 : 56, band * .72 / seriesCount);
		const groupWidth = barWidth * seriesCount + (seriesCount - 1);
		const rects = [];
		const labelSize = isHorizontal ? 18 : maxLength * 6.6 + 10;
		const labelRatio = Math.ceil(labelSize / Math.max(1, band));
		const labelStep = Math.max(1, labelRatio);
		const active = getBarActive(isClosed, hover, focus);
		const focusIndex = getBarFocusIndex(focus, seriesCount);
		const title = label || t("charts.bar");
		const seriesNames = series.map((item) => item.name);
		let summary = t("charts.barSummary", {
			label: title,
			n: count
		});
		function scale(value) {
			const ratio = (value - axis.lo) / (axis.hi - axis.lo);
			if (isHorizontal) return x0 + ratio * (x1 - x0);
			return y1 - ratio * (y1 - y0);
		}
		if (seriesCount > 1) summary = t("charts.barSummaryMulti", {
			label: title,
			n: count,
			names: seriesNames.join(" " + t("charts.and") + " ")
		});
		for (let categoryIndex = 0; categoryIndex < count; categoryIndex++) {
			const offset = plotStart + band * categoryIndex + (band - groupWidth) / 2;
			for (let seriesIndex = 0; seriesIndex < seriesCount; seriesIndex++) {
				const end = scale(series[seriesIndex].data[categoryIndex]);
				const start = scale(0);
				const position = offset + seriesIndex * (barWidth + 1);
				const length = Math.abs(end - start);
				const lower = Math.min(start, end);
				if (isHorizontal) rects.push({
					category: categoryIndex,
					height: barWidth,
					series: seriesIndex,
					width: length,
					x: lower,
					y: position
				});
				else rects.push({
					category: categoryIndex,
					height: length,
					series: seriesIndex,
					width: barWidth,
					x: position,
					y: lower
				});
			}
		}
		function focusBar(index) {
			var _barRefs$current$inde;
			(_barRefs$current$inde = barRefs.current[index]) === null || _barRefs$current$inde === void 0 || _barRefs$current$inde.focus();
		}
		function onKey(event, index) {
			if (event.key === "Escape") {
				setIsClosed(true);
				setHover(null);
				return;
			}
			const next = chartsKey(event, index, count * seriesCount);
			if (next !== null) {
				setIsClosed(false);
				focusBar(next);
			}
		}
		function onHitPointerLeave(event) {
			if (event.pointerType === "mouse") setHover(null);
		}
		function renderTick(tick) {
			const position = scale(tick);
			const text = formatAxis(tick);
			if (isHorizontal) return h("g", { key: "g" + tick }, h("line", {
				className: "gds-chart-grid",
				x1: position,
				x2: position,
				y1: y0,
				y2: y1
			}), h("text", {
				className: "gds-chart-tick",
				textAnchor: "middle",
				x: position,
				y: y1 + 16
			}, text));
			return h("g", { key: "g" + tick }, h("line", {
				className: "gds-chart-grid",
				x1: x0,
				x2: x1,
				y1: position,
				y2: position
			}), h("text", {
				className: "gds-chart-tick",
				textAnchor: "end",
				x: x0 - 8,
				y: position + 4
			}, text));
		}
		function renderCategoryLabel(category, index) {
			if (index % labelStep !== 0) return null;
			const middle = plotStart + band * (index + .5);
			let text = String(category);
			const isTooLong = text.length * 6.6 > marginLeft - 16;
			if (isHorizontal && isTooLong) text = text.slice(0, Math.floor((marginLeft - 16) / 6.6) - 1) + "…";
			if (isHorizontal) return h("text", {
				key: "c" + index,
				className: "gds-chart-cat",
				textAnchor: "end",
				x: x0 - 8,
				y: middle + 4
			}, text);
			return h("text", {
				key: "c" + index,
				className: "gds-chart-cat",
				textAnchor: "middle",
				x: middle,
				y: y1 + 16
			}, text);
		}
		function renderHighlight() {
			if (active === null) return null;
			if (isHorizontal) return h("rect", {
				className: "gds-chart-hl",
				height: band,
				width: x1 - x0,
				x: x0,
				y: y0 + band * active
			});
			return h("rect", {
				className: "gds-chart-hl",
				height: y1 - y0,
				width: band,
				x: x0 + band * active,
				y: y0
			});
		}
		function renderAxisLine() {
			const zero = scale(0);
			if (isHorizontal) return h("line", {
				className: "gds-chart-axis",
				x1: zero,
				x2: zero,
				y1: y0,
				y2: y1
			});
			return h("line", {
				className: "gds-chart-axis",
				x1: x0,
				x2: x1,
				y1: zero,
				y2: zero
			});
		}
		function renderRect(rect) {
			return h("rect", {
				key: rect.category + "-" + rect.series,
				fill: chartsStyle(rect.series).c,
				height: rect.height,
				width: rect.width,
				x: rect.x,
				y: rect.y
			});
		}
		function renderTip(index) {
			const extent = rects.slice(index * seriesCount, index * seriesCount + seriesCount);
			const rows = series.map((item, seriesIndex) => ({
				i: seriesIndex,
				name: item.name,
				value: formatValue(item.data[index])
			}));
			let tipX = x0 + band * (index + .5);
			let tipY = Math.min(...extent.map((rect) => rect.y)) - 8;
			if (isHorizontal) {
				tipX = Math.max(...extent.map((rect) => rect.x + rect.width));
				tipY = y0 + band * index;
			}
			return chartsTip(String(categories[index]), rows, tipX, tipY, width, "bar");
		}
		function renderBand(index) {
			function onPointer() {
				setIsClosed(false);
				setHover(index);
			}
			let style = {
				height: y1 - y0,
				left: x0 + band * index,
				top: y0,
				width: band
			};
			if (isHorizontal) style = {
				height: band,
				left: x0,
				top: y0 + band * index,
				width: x1 - x0
			};
			return h("div", {
				key: "b" + index,
				className: "gds-chart-band",
				style,
				onPointerDown: onPointer,
				onPointerMove: onPointer
			});
		}
		function renderFocus(rect, index) {
			const seriesLabel = seriesCount > 1 ? ", " + series[rect.series].name : "";
			const value = formatValue(series[rect.series].data[rect.category]);
			function setRef(element) {
				barRefs.current[index] = element;
			}
			function onFocus() {
				setIsClosed(false);
				setFocus({
					category: rect.category,
					series: rect.series
				});
			}
			function onBlur() {
				setFocus(null);
			}
			function onKeyDown(event) {
				onKey(event, index);
			}
			return h("div", {
				key: "f" + index,
				ref: setRef,
				"aria-label": categories[rect.category] + seriesLabel + ": " + value,
				className: "gds-chart-focus",
				role: "img",
				style: {
					height: Math.max(rect.height, 1) + 6,
					left: rect.x - 3,
					top: rect.y - 3,
					width: Math.max(rect.width, 1) + 6
				},
				tabIndex: index === focusIndex ? 0 : -1,
				onBlur,
				onFocus,
				onKeyDown
			});
		}
		function renderBody() {
			if (width <= 0) return null;
			const svg = h("svg", {
				"aria-label": summary,
				className: "gds-chart-svg",
				height: chartHeight,
				role: "img",
				width
			}, renderHighlight(), axis.ticks.map(renderTick), renderAxisLine(), rects.map(renderRect), categories.map(renderCategoryLabel), chartsThresholds(thresholds, scale, isHorizontal, x0, x1, y0, y1, formatValue));
			const hit = h("div", {
				"aria-label": t("charts.barValues", { label: title }),
				className: "gds-chart-hit",
				role: "group",
				onPointerLeave: onHitPointerLeave
			}, categories.map((_, index) => renderBand(index)), rects.map(renderFocus));
			return h(react.Fragment, null, svg, hit, active === null ? null : renderTip(active));
		}
		const body = renderBody();
		const tableHead = [t("charts.category")].concat(seriesNames);
		const tableRows = categories.map((category, index) => {
			const cells = series.map((item) => formatValue(item.data[index]));
			return [String(category)].concat(cells);
		});
		return h("div", { className: cx("gds-chart", className) }, seriesCount > 1 && chartsLegend(series, "bar"), h("div", {
			ref: plotRef,
			className: "gds-chart-plot",
			style: { height: chartHeight }
		}, body), chartsTable(title, tableHead, tableRows));
	}
	// packages/react/src/components/Calendar/Calendar.ts
	const CALENDAR_DAYS = 42;
	const CALENDAR_STEPS = {
		ArrowDown: 7,
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -7
	};
	function getCalendarTarget(key, focus, weekStart) {
		const step = CALENDAR_STEPS[key];
		const weekday = (focus.getDay() - weekStart + 7) % 7;
		if (step !== void 0) return addDays(focus, step);
		if (key === "PageUp") return addMonths(focus, -1);
		if (key === "PageDown") return addMonths(focus, 1);
		if (key === "Home") return addDays(focus, -weekday);
		if (key === "End") return addDays(focus, 6 - weekday);
		return null;
	}
	function Calendar(props) {
		const { autoFocus, focus, locale: localeProp, max, min, setFocus, value, weekStart: weekStartProp, onClose, onSelect } = props;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const locale = useLocale(localeProp);
		const gridRef = useRef(null);
		const year = focus.getFullYear();
		const month = focus.getMonth();
		const first = new Date(year, month, 1);
		const start = addDays(first, -((first.getDay() - weekStart + 7) % 7));
		const days = [];
		const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const fullFormat = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
		const title = new Intl.DateTimeFormat(locale, {
			month: "long",
			year: "numeric"
		}).format(first);
		const today = /* @__PURE__ */ new Date();
		for (let index = 0; index < CALENDAR_DAYS; index++) days.push(addDays(start, index));
		useEffect(() => {
			const element = gridRef.current;
			if (!element) return;
			const isInside = element.contains(document.activeElement);
			if (!autoFocus && !isInside) return;
			const button = element.querySelector("[tabindex=\"0\"]");
			button === null || button === void 0 || button.focus({ preventScroll: true });
		}, [focus.getTime()]);
		function isBlocked(date) {
			return Boolean(min && date < min) || Boolean(max && date > max);
		}
		function onKeyDown(event) {
			if (event.key === "Escape") {
				event.preventDefault();
				onClose();
				return;
			}
			const target = getCalendarTarget(event.key, focus, weekStart);
			if (target) {
				event.preventDefault();
				setFocus(target);
			}
		}
		function renderNav(label, icon, offset) {
			function onClick() {
				setFocus(addMonths(focus, offset));
			}
			return h("button", {
				"aria-label": label,
				className: "gds-btn gds-btn--ghost gds-cal-nav",
				type: "button",
				onClick
			}, h(Icon, { name: icon }));
		}
		function renderWeekday(date, index) {
			return h("div", {
				key: `w${index}`,
				"aria-hidden": true,
				className: "gds-cal-wd"
			}, weekdayFormat.format(date));
		}
		function renderDay(date) {
			const isToday = sameDay(date, today);
			const isOutsideMonth = date.getMonth() !== month;
			function onClick() {
				onSelect(date);
			}
			return h("button", {
				key: toISO(date),
				"aria-current": isToday ? "date" : void 0,
				"aria-label": fullFormat.format(date),
				"aria-pressed": sameDay(date, value),
				className: cx("gds-day", isOutsideMonth && "is-out", isToday && "is-today"),
				disabled: isBlocked(date),
				tabIndex: sameDay(date, focus) ? 0 : -1,
				type: "button",
				onClick
			}, date.getDate());
		}
		return h("div", { className: "gds-cal" }, h("div", { className: "gds-cal-head" }, renderNav(t("calendar.previous"), "left", -1), h("div", {
			"aria-live": "polite",
			className: "gds-cal-title"
		}, title), renderNav(t("calendar.next"), "right", 1)), h("div", {
			ref: gridRef,
			className: "gds-cal-grid",
			onKeyDown
		}, days.slice(0, 7).map(renderWeekday), days.map(renderDay)));
	}
	function CalendarBox(props) {
		const { className, defaultValue: defaultValueProp, locale, max, min, value: controlledValue, weekStart, onValueChange } = props;
		const [value, setValue] = useControlled(controlledValue, defaultValueProp || "");
		const selected = fromISO(value);
		const [focus, setFocus] = useState(selected || /* @__PURE__ */ new Date());
		const minDate = fromISO(min);
		const maxDate = fromISO(max);
		function onClose() {}
		function onSelect(date) {
			const iso = toISO(date);
			setValue(iso);
			setFocus(date);
			onValueChange === null || onValueChange === void 0 || onValueChange(iso);
		}
		return h("div", { className: cx("gds-cal-box", className) }, h(Calendar, {
			focus,
			locale,
			max: maxDate,
			min: minDate,
			setFocus,
			value: selected,
			weekStart,
			onClose,
			onSelect
		}));
	}
	// packages/react/src/components/Card/Card.ts
	const CardLevelContext = react.createContext(3);
	function CardActions(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function CardHeader(props) {
		const { children, className } = props;
		const { parts, rest } = splitParts(children, CardActions);
		return h("header", { className: cx("gds-card-head", className) }, h("div", null, rest), parts);
	}
	function CardTitle(props) {
		const { children, className } = props;
		const level = react.useContext(CardLevelContext);
		return h("h" + level, { className: cx("gds-card-title", className) }, children);
	}
	function CardDescription(props) {
		const { children, className } = props;
		return h("p", { className: cx("gds-card-desc", className) }, children);
	}
	function CardContent(props) {
		const { children, className } = props;
		return h("div", { className: cx("gds-card-body", className) }, children);
	}
	function CardFooter(props) {
		const { children, className } = props;
		return h("footer", { className: cx("gds-card-foot", className) }, children);
	}
	function Card(props) {
		const { children, className, headingLevel } = props;
		return h("section", { className: cx("gds-card", className) }, h(CardLevelContext.Provider, { value: headingLevel || 3 }, children));
	}
	const CardExport = Object.assign(Card, {
		Actions: CardActions,
		Content: CardContent,
		Description: CardDescription,
		Footer: CardFooter,
		Header: CardHeader,
		Title: CardTitle
	});
	// packages/react/src/components/Carousel/Carousel.ts
	function Carousel(props) {
		const { children, className, label, slideWidth } = props;
		const t = useT();
		const trackRef = useRef(null);
		const slides = react.Children.toArray(children);
		const trackStyle = { "--gds-slide": slideWidth || "80%" };
		function step(direction) {
			const track = trackRef.current;
			if (!track || !(track.firstChild instanceof Element)) return;
			const isReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const slideSize = track.firstChild.getBoundingClientRect().width;
			track.scrollBy({
				behavior: isReducedMotion ? "auto" : "smooth",
				left: direction * slideSize
			});
		}
		function onKeyDown(event) {
			switch (event.key) {
				case "ArrowRight":
					event.preventDefault();
					step(1);
					break;
				case "ArrowLeft":
					event.preventDefault();
					step(-1);
			}
		}
		function onPrevious() {
			step(-1);
		}
		function onNext() {
			step(1);
		}
		return h("section", {
			"aria-label": label,
			"aria-roledescription": "carousel",
			className: cx("gds-carousel", className),
			onKeyDown
		}, h("div", {
			ref: trackRef,
			className: "gds-carousel-track",
			style: trackStyle,
			tabIndex: 0
		}, slides.map((slide, index) => h("div", {
			key: index,
			"aria-label": t("carousel.slide", {
				i: index + 1,
				n: slides.length
			}),
			"aria-roledescription": "slide",
			className: "gds-carousel-slide",
			role: "group"
		}, slide))), h("div", { className: "gds-carousel-nav gds-group" }, h(IconButton, {
			"aria-label": t("carousel.previous"),
			icon: "left",
			onClick: onPrevious
		}), h(IconButton, {
			"aria-label": t("carousel.next"),
			icon: "right",
			onClick: onNext
		})));
	}
	// packages/web/src/audio.ts
	function getAudioGain(volume, unit, min) {
		if (unit !== "percent") return volume;
		if (volume <= 0) return min;
		return 20 * Math.log(volume / 100) / Math.LN10;
	}
	function isBelowNextAudioStop(stops, index, value) {
		if (!(index < stops.length - 2)) return false;
		return value < stops[index + 1];
	}
	function audioStops(min, max, ticks) {
		const middle = ticks.filter((tick) => tick > min && tick < max).sort((first, second) => second - first);
		return [max].concat(middle, [min]);
	}
	function audioToFrac(value, stops) {
		const clamped = audioClamp(value, stops[stops.length - 1], stops[0]);
		let index = 0;
		while (isBelowNextAudioStop(stops, index, clamped)) index++;
		const position = (stops[index] - clamped) / (stops[index] - stops[index + 1]);
		return 1 - (index + position) / (stops.length - 1);
	}
	function audioFromFrac(fraction, stops) {
		const scaled = (1 - audioClamp(fraction, 0, 1)) * (stops.length - 1);
		const index = Math.min(Math.floor(scaled), stops.length - 2);
		return stops[index] - (scaled - index) * (stops[index] - stops[index + 1]);
	}
	function audioSendMeter(level, volume, unit, min) {
		const gain = getAudioGain(volume, unit, min);
		function add(value) {
			return audioClamp(value + gain, min, 0);
		}
		if (Array.isArray(level)) return [add(level[0]), add(level[1])];
		return add(level);
	}
	function audioVisible(element, onChange) {
		let isSeen = false;
		function sync() {
			onChange(isSeen && !document.hidden);
		}
		const observer = new IntersectionObserver((entries) => {
			isSeen = entries[0].isIntersecting;
			sync();
		});
		observer.observe(element);
		document.addEventListener("visibilitychange", sync);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", sync);
			onChange(false);
		};
	}
	function audioBands(bins, rate, count, minFreq, maxFreq, min) {
		const binCount = bins.length;
		const binWidth = rate / 2 / binCount;
		const ratio = maxFreq / minFreq;
		const bands = [];
		for (let band = 0; band < count; band++) {
			const low = minFreq * Math.pow(ratio, band / count) / binWidth;
			const high = minFreq * Math.pow(ratio, (band + 1) / count) / binWidth;
			let value = -1e400;
			if (high - low < 1) {
				const center = (low + high) / 2;
				const index = Math.min(binCount - 2, Math.max(0, Math.floor(center)));
				const lowValue = bins[index];
				value = lowValue + (bins[index + 1] - lowValue) * Math.min(1, Math.max(0, center - index));
			} else {
				const first = Math.max(0, Math.floor(low));
				const last = Math.min(binCount - 1, Math.floor(high));
				for (let bin = first; bin <= last; bin++) if (bins[bin] > value) value = bins[bin];
			}
			bands.push(isFinite(value) ? value : min);
		}
		return bands;
	}
	function audioClamp(value, minValue, maxValue) {
		return Math.min(maxValue, Math.max(minValue, value));
	}
	function audioSnap(value, minValue, maxValue, step) {
		const snapped = Math.round((value - minValue) / step) * step + minValue;
		return audioClamp(Math.round(snapped * 1e4) / 1e4, minValue, maxValue);
	}
	function audioDb(value, min) {
		if (value <= min) return "-inf";
		if (Math.abs(value) < .05) return "0.0 dB";
		return (value > 0 ? "+" : "") + value.toFixed(1) + " dB";
	}
	function audioKey(event, value, minValue, maxValue, step) {
		const { key } = event;
		const isIncrease = key === "ArrowUp" || key === "ArrowRight";
		const isDecrease = key === "ArrowDown" || key === "ArrowLeft";
		if (isIncrease) return audioClamp(value + step, minValue, maxValue);
		if (isDecrease) return audioClamp(value - step, minValue, maxValue);
		if (key === "PageUp") return audioClamp(value + step * 10, minValue, maxValue);
		if (key === "PageDown") return audioClamp(value - step * 10, minValue, maxValue);
		if (key === "Home") return audioClamp(minValue, minValue, maxValue);
		if (key === "End") return audioClamp(maxValue, minValue, maxValue);
		return null;
	}
	function audioPan(value, t) {
		if (value === 0) return t("audio.center");
		return t(value < 0 ? "audio.left" : "audio.right") + Math.abs(value);
	}
	function audioTime(time, hasMs, total) {
		const seconds = Math.max(0, time || 0);
		const rest = seconds - Math.floor(seconds / 60) * 60;
		const reference = total !== null && total !== void 0 ? total : seconds;
		let minutes = Math.floor(seconds / 60);
		let hours = 0;
		if (reference >= 3600) {
			hours = Math.floor(minutes / 60);
			minutes -= hours * 60;
		}
		const head = hours ? hours + ":" + pad(minutes) : pad(minutes);
		if (!hasMs) return head + ":" + pad(Math.floor(rest + 1e-6));
		const millis = String(Math.floor(rest % 1 * 1e3 + 1e-6)).padStart(3, "0");
		return head + ":" + pad(Math.floor(rest)) + "." + millis;
	}
	// packages/react/src/components/Meter/Meter.ts
	function getMeterCellTone(position, warn, clip) {
		if (position > clip + 1e-9) return "is-clip";
		if (position > warn + 1e-9) return "is-warn";
		return null;
	}
	function getMeterPeakIndex(state, index, fraction) {
		const peak = state.values[index];
		if (state.isTick) {
			if (peak > fraction + .004) return Math.round(peak * 1e3) / 1e3;
			return -1;
		}
		const cell = Math.ceil(peak * state.count - 1e-9) - 1;
		const isAbove = peak > fraction;
		const isPastLit = cell >= Math.ceil(fraction * state.count - 1e-9);
		if (isAbove && isPastLit) return cell;
		return -1;
	}
	function Meter(props) {
		const { className, clip: hasClip = false, clipAt, label, labels: hasLabels, length, max: maxProp, min: minProp, orientation, peak: peakProp, peakDecay: peakDecayProp, peakHold, peakStyle, segments, thickness, unit, value, warnAt, onClipReset } = props;
		const hasPeak = peakProp !== false;
		const peakDecay = peakDecayProp !== null && peakDecayProp !== void 0 ? peakDecayProp : .5;
		const t = useT();
		const isDb = unit !== "linear";
		const min = minProp !== null && minProp !== void 0 ? minProp : isDb ? -60 : 0;
		const max = maxProp !== null && maxProp !== void 0 ? maxProp : isDb ? 0 : 1;
		const isVertical = orientation !== "horizontal";
		const count = segments || (isVertical ? 24 : 32);
		const isTick = peakStyle === "tick";
		const values = Array.isArray(value) ? value : [value !== null && value !== void 0 ? value : min];
		function formatLevel(level) {
			if (isDb) return audioDb(level, min);
			return level.toFixed(2);
		}
		function getFraction(level) {
			return audioClamp((level - min) / (max - min), 0, 1);
		}
		const fractions = values.map(getFraction);
		const warn = getFraction(warnAt !== null && warnAt !== void 0 ? warnAt : isDb ? -12 : .7);
		const clipFraction = getFraction(clipAt !== null && clipAt !== void 0 ? clipAt : isDb ? -3 : .92);
		const [isClipped, setClipped] = useState(false);
		const [peaks, setPeaks] = useState([]);
		const stateRef = useRef({
			count,
			decay: 0,
			fractions,
			hold: 0,
			isTick: false,
			last: 0,
			frameId: 0,
			setPeaks: null,
			times: [],
			values: []
		});
		const key = fractions.join(",");
		const state = stateRef.current;
		state.fractions = fractions;
		state.count = count;
		state.setPeaks = setPeaks;
		state.hold = peakHold !== null && peakHold !== void 0 ? peakHold : isTick ? 1500 : 1200;
		state.isTick = isTick;
		state.decay = peakDecay;
		useEffect(() => {
			if (!hasPeak) return;
			const peakState = stateRef.current;
			const now = performance.now();
			for (let index = 0; index < fractions.length; index++) {
				const fraction = fractions[index];
				const current = peakState.values[index];
				if (current === void 0 || fraction >= current) {
					peakState.values[index] = fraction;
					peakState.times[index] = now;
				}
			}
			if (peakState.frameId) return;
			peakState.last = now;
			function step(time) {
				const delta = (time - peakState.last) / 1e3;
				const indexes = [];
				let isBusy = false;
				peakState.last = time;
				for (let index = 0; index < peakState.fractions.length; index++) {
					const fraction = peakState.fractions[index];
					if (peakState.values[index] > fraction) {
						isBusy = true;
						if (time - peakState.times[index] > peakState.hold) peakState.values[index] = Math.max(fraction, peakState.values[index] - peakState.decay * delta);
					}
					indexes.push(getMeterPeakIndex(peakState, index, fraction));
				}
				if (peakState.setPeaks) peakState.setPeaks((previous) => {
					if (previous.join() === indexes.join()) return previous;
					return indexes;
				});
				if (isBusy) peakState.frameId = requestAnimationFrame(step);
				else peakState.frameId = 0;
			}
			peakState.frameId = requestAnimationFrame(step);
		}, [
			key,
			hasPeak,
			isTick
		]);
		useEffect(() => () => {
			cancelAnimationFrame(stateRef.current.frameId);
			stateRef.current.frameId = 0;
		}, []);
		const topLevel = Math.max(...values);
		const isHit = hasClip && topLevel >= max - (max - min) * .002;
		useEffect(() => {
			if (isHit && !isClipped) setClipped(true);
		}, [isHit, isClipped]);
		const names = values.length > 1 ? [t("audio.left"), t("audio.right")] : [];
		const style = {
			"--gds-len": `${length || (isVertical ? 160 : 200)}px`,
			"--gds-th": `${thickness || 10}px`
		};
		const valueNow = Math.round(audioClamp(topLevel, min, max) * 100) / 100;
		function formatChannel(level, index) {
			const channelName = names[index];
			if (channelName) return `${channelName} ${formatLevel(level)}`;
			return formatLevel(level);
		}
		function onReset() {
			setClipped(false);
			onClipReset === null || onClipReset === void 0 || onClipReset();
		}
		function renderChannel(fraction, channel) {
			const lit = Math.ceil(fraction * count - 1e-9);
			const cells = [];
			const tickStyle = { "--gds-pk": peaks[channel] };
			for (let index = 0; index < count; index++) {
				const position = (index + 1) / count;
				cells.push(h("i", {
					key: index,
					className: cx(getMeterCellTone(position, warn, clipFraction), index < lit && "is-on", hasPeak && !isTick && peaks[channel] === index && "is-peak")
				}));
			}
			return h("div", {
				key: channel,
				"aria-hidden": true,
				className: "gds-meter-c"
			}, hasLabels && names[channel] && h("span", { className: "gds-meter-lab" }, names[channel]), h("span", { className: "gds-meter-ch" }, cells, hasPeak && isTick && peaks[channel] >= 0 && h("b", {
				className: "gds-meter-tick",
				style: tickStyle
			})));
		}
		const meter = h("div", {
			"aria-label": label || t("meter.label"),
			"aria-valuemax": max,
			"aria-valuemin": min,
			"aria-valuenow": valueNow,
			"aria-valuetext": values.map(formatChannel).join(", "),
			className: cx("gds-meter", isVertical ? "gds-meter--v" : "gds-meter--h", className),
			role: "meter",
			style
		}, fractions.map(renderChannel));
		if (!hasClip) return meter;
		const wrapClass = cx("gds-meter-wrap", isVertical ? "is-v" : "is-h");
		return h("div", { className: wrapClass }, meter, h("button", {
			"aria-label": t(isClipped ? "meter.clipped" : "meter.clip", { label: label || t("meter.label") }),
			className: cx("gds-meter-clip", isClipped && "is-on"),
			type: "button",
			onClick: onReset
		}));
	}
	// packages/react/src/components/Fader/Fader.ts
	const FADER_PERCENT_TICKS = [
		0,
		25,
		50,
		75,
		100
	];
	const FADER_DB_TICKS = [
		0,
		-6,
		-12,
		-24,
		-40
	];
	function getFaderTickLabel(tick, min, isPercent) {
		if (isPercent) return `${tick}%`;
		if (tick <= min) return "-inf";
		if (tick > 0) return `+${tick}`;
		return String(tick);
	}
	function Fader(props) {
		const { className, defaultValue, disabled, format, id, label, length, max: maxProp, meter: meterValue, meterProps, min: minProp, orientation, showValue: showValueProp, step: stepProp, ticks, unit, value: valueProp, onValueChange } = props;
		const shouldShowValue = showValueProp !== false;
		const t = useT();
		const isVertical = orientation !== "horizontal";
		const isPercent = unit === "percent";
		const defaultMin = isPercent ? 0 : -60;
		const defaultMax = isPercent ? 100 : 6;
		const defaultStep = isPercent ? 1 : .5;
		const defaultLength = isVertical ? 200 : 240;
		const min = minProp !== null && minProp !== void 0 ? minProp : defaultMin;
		const max = maxProp !== null && maxProp !== void 0 ? maxProp : defaultMax;
		const step = stepProp || defaultStep;
		const initial = defaultValue !== null && defaultValue !== void 0 ? defaultValue : audioClamp(0, min, max);
		const [value, setValue] = useControlled(valueProp, initial);
		const dragRef = useRef(null);
		const stops = audioStops(min, max, ticks || (isPercent ? FADER_PERCENT_TICKS : FADER_DB_TICKS));
		const trackLength = length || defaultLength;
		const fraction = audioToFrac(value, stops);
		const bodyStyle = { "--gds-len": `${trackLength}px` };
		const trackStyle = { "--gds-p": `${fraction * 100}%` };
		function formatValue(next) {
			if (format) return format(next);
			if (isPercent) return `${next}%`;
			return audioDb(next, min);
		}
		const formatted = formatValue(value);
		function commit(next) {
			const snapped = audioSnap(next, min, max, step);
			if (snapped === value) return;
			setValue(snapped);
			onValueChange === null || onValueChange === void 0 || onValueChange(snapped);
		}
		function getPosition(event) {
			const rect = event.currentTarget.getBoundingClientRect();
			if (isVertical) return 1 - (event.clientY - rect.top) / rect.height;
			return (event.clientX - rect.left) / rect.width;
		}
		function onPointerDown(event) {
			const isNotPrimary = event.button !== 0;
			if (disabled || isNotPrimary) return;
			event.currentTarget.setPointerCapture(event.pointerId);
			const isOnCap = event.target instanceof Element && event.target.classList.contains("gds-fader-cap");
			const position = getPosition(event);
			const drag = {
				at: position,
				fraction: isOnCap ? fraction : position
			};
			dragRef.current = drag;
			if (!isOnCap) commit(audioFromFrac(drag.fraction, stops));
		}
		function onPointerMove(event) {
			const drag = dragRef.current;
			if (!drag) return;
			const position = getPosition(event);
			const scale = event.shiftKey ? .1 : 1;
			drag.fraction = audioClamp(drag.fraction + (position - drag.at) * scale, 0, 1);
			drag.at = position;
			commit(audioFromFrac(drag.fraction, stops));
		}
		function onPointerEnd() {
			dragRef.current = null;
		}
		function onKeyDown(event) {
			if (disabled) return;
			const next = audioKey(event, value, min, max, step);
			if (next === null) return;
			event.preventDefault();
			commit(next);
		}
		function onDoubleClick() {
			if (!disabled) commit(initial);
		}
		function renderTick(tick, index) {
			const tickStyle = { "--gds-p": `${audioToFrac(tick, stops) * 100}%` };
			return h("span", {
				key: index,
				className: cx("gds-fader-tick", !isPercent && tick === 0 && "is-zero"),
				style: tickStyle
			}, h("span", null, getFaderTickLabel(tick, min, isPercent)), h("i"));
		}
		const meter = meterValue !== void 0 && meterValue !== null && h(Meter, {
			label: t("fader.level", { label: label || t("fader.label") }),
			length: trackLength,
			orientation: isVertical ? "vertical" : "horizontal",
			unit: "db",
			...meterProps,
			value: meterValue
		});
		return h("div", { className: cx("gds-fader", isVertical ? "gds-fader--v" : "gds-fader--h", disabled && "is-disabled", className) }, h("div", {
			className: "gds-fader-body",
			style: bodyStyle
		}, h("div", {
			"aria-hidden": true,
			className: "gds-fader-scale"
		}, stops.map(renderTick)), h("div", {
			"aria-disabled": disabled || void 0,
			"aria-label": label || t("fader.volume"),
			"aria-orientation": isVertical ? "vertical" : "horizontal",
			"aria-valuemax": max,
			"aria-valuemin": min,
			"aria-valuenow": value,
			"aria-valuetext": String(formatted),
			className: "gds-fader-track",
			id,
			role: "slider",
			style: trackStyle,
			tabIndex: disabled ? -1 : 0,
			onDoubleClick,
			onKeyDown,
			onPointerCancel: onPointerEnd,
			onPointerDown,
			onPointerMove,
			onPointerUp: onPointerEnd
		}, h("span", { className: "gds-fader-cap" })), meter), shouldShowValue && h("output", { className: "gds-fader-val" }, formatted));
	}
	// packages/react/src/components/Group/Group.ts
	function getGroupPads(root) {
		return Array.from(root.querySelectorAll(".gds-pad")).filter((pad) => pad.closest(".gds-group") === root);
	}
	function Group(props) {
		const { children, className, label, layout, minWidth } = props;
		const rootRef = useRef(null);
		const isGrid = layout === "grid";
		const isVertical = layout === "vertical";
		const style = isGrid && minWidth ? { "--gds-min": `${minWidth}px` } : void 0;
		useEffect(() => {
			if (rootRef.current) roveBetween(getGroupPads(rootRef.current), document.activeElement);
		});
		function onFocus(event) {
			const pads = getGroupPads(event.currentTarget);
			const target = event.target;
			if (pads.some((pad) => pad === target)) roveBetween(pads, target);
		}
		function onKeyDown(event) {
			const pads = getGroupPads(event.currentTarget);
			if (pads.some((pad) => pad === event.target)) moveBetween(pads, event, true);
		}
		return h("div", {
			ref: rootRef,
			"aria-label": label,
			className: cx("gds-group", isGrid && "gds-group--grid", isVertical && "gds-group--v", className),
			role: "group",
			style,
			onFocus,
			onKeyDown
		}, children);
	}
	// packages/react/src/components/Knob/Knob.ts
	function getKnobPoint(fraction, radius) {
		const angle = (-135 + 270 * fraction) * Math.PI / 180;
		return [24 + radius * Math.sin(angle), 24 - radius * Math.cos(angle)];
	}
	function getKnobArc(first, second) {
		const low = Math.min(first, second);
		const high = Math.max(first, second);
		if (high - low < .002) return null;
		const start = getKnobPoint(low, 17);
		const end = getKnobPoint(high, 17);
		const largeArcFlag = (high - low) * 270 > 180 ? 1 : 0;
		return "M" + start[0].toFixed(2) + " " + start[1].toFixed(2) + "A17 17 0 " + largeArcFlag + " 1 " + end[0].toFixed(2) + " " + end[1].toFixed(2);
	}
	function Knob(props) {
		const { "aria-label": ariaLabel, bipolar: bipolarProp, className, defaultValue, disabled: isDisabled = false, format, id, label, layout, max: maxProp, min: minProp, showValue: showValueProp, size: sizeProp, step: stepProp, value: valueProp, onValueChange } = props;
		const min = minProp !== null && minProp !== void 0 ? minProp : 0;
		const max = maxProp !== null && maxProp !== void 0 ? maxProp : 100;
		const step = stepProp || 1;
		const shouldBeBipolar = Boolean(bipolarProp);
		const shouldShowValue = showValueProp !== false;
		const size = sizeProp || "md";
		const isBipolar = shouldBeBipolar && min < 0 && max > 0;
		const initial = defaultValue !== null && defaultValue !== void 0 ? defaultValue : isBipolar ? 0 : min;
		const [value, setValue] = useControlled(valueProp, initial);
		const [isDragging, setDragging] = useState(false);
		const dialRef = useRef(null);
		const wheelRef = useRef(null);
		const dragRef = useRef(null);
		function commit(next) {
			const snapped = audioSnap(next, min, max, step);
			if (snapped === value) return;
			setValue(snapped);
			onValueChange === null || onValueChange === void 0 || onValueChange(snapped);
		}
		function onWheelMove(event) {
			if (!(document.activeElement === dialRef.current) || !event.deltaY) return;
			const isAtMin = value <= min;
			const isAtMax = value >= max;
			if (event.deltaY > 0 ? isAtMin : isAtMax) return;
			const direction = event.deltaY < 0 ? 1 : -1;
			const multiplier = event.shiftKey ? 1 : 5;
			event.preventDefault();
			commit(value + direction * step * multiplier);
		}
		wheelRef.current = onWheelMove;
		useEffect(() => {
			const element = dialRef.current;
			if (!element) return;
			function onWheel(event) {
				if (!isDisabled) {
					var _wheelRef$current;
					(_wheelRef$current = wheelRef.current) === null || _wheelRef$current === void 0 || _wheelRef$current.call(wheelRef, event);
				}
			}
			element.addEventListener("wheel", onWheel, { passive: false });
			return () => {
				element.removeEventListener("wheel", onWheel);
			};
		}, [isDisabled]);
		function onPointerDown(event) {
			const isNotPrimary = event.button !== 0;
			if (isDisabled || isNotPrimary) return;
			event.currentTarget.setPointerCapture(event.pointerId);
			dragRef.current = {
				raw: value,
				y: event.clientY
			};
			setDragging(true);
		}
		function onPointerMove(event) {
			const drag = dragRef.current;
			if (!drag) return;
			const divisor = event.shiftKey ? 1500 : 150;
			drag.raw = audioClamp(drag.raw + (drag.y - event.clientY) * (max - min) / divisor, min, max);
			drag.y = event.clientY;
			commit(drag.raw);
		}
		function onPointerEnd() {
			dragRef.current = null;
			setDragging(false);
		}
		function onKeyDown(event) {
			if (isDisabled) return;
			const next = audioKey(event, value, min, max, step);
			if (next === null) return;
			event.preventDefault();
			commit(next);
		}
		function onDoubleClick() {
			if (!isDisabled) commit(initial);
		}
		const fraction = (value - min) / (max - min);
		const center = isBipolar ? -min / (max - min) : 0;
		const tip = getKnobPoint(fraction, 14);
		const base = getKnobPoint(fraction, 5);
		const trackArc = getKnobArc(0, 1);
		const activeArc = getKnobArc(center, fraction);
		let shown = String(value);
		if (format) shown = format(value);
		const text = typeof shown === "string" ? shown : String(value);
		return h("div", { className: cx("gds-knob", `gds-knob--${size}`, layout === "inline" && "gds-knob--inline", isDisabled && "is-disabled", className) }, h("div", {
			ref: dialRef,
			"aria-disabled": isDisabled || void 0,
			"aria-label": ariaLabel || label,
			"aria-valuemax": max,
			"aria-valuemin": min,
			"aria-valuenow": value,
			"aria-valuetext": text,
			className: cx("gds-knob-dial", isDragging && "is-drag"),
			id,
			role: "slider",
			tabIndex: isDisabled ? -1 : 0,
			onDoubleClick,
			onKeyDown,
			onPointerCancel: onPointerEnd,
			onPointerDown,
			onPointerMove,
			onPointerUp: onPointerEnd
		}, h("svg", {
			"aria-hidden": true,
			focusable: "false",
			viewBox: "0 0 48 48"
		}, h("rect", {
			className: "gds-knob-body",
			height: 47,
			width: 47,
			x: .5,
			y: .5
		}), h("path", {
			className: "gds-knob-track",
			d: trackArc !== null && trackArc !== void 0 ? trackArc : void 0
		}), isBipolar && h("line", {
			className: "gds-knob-mid",
			x1: 24,
			x2: 24,
			y1: 3.5,
			y2: 8
		}), activeArc && h("path", {
			className: "gds-knob-arc",
			d: activeArc
		}), h("line", {
			className: "gds-knob-ind",
			x1: base[0],
			x2: tip[0],
			y1: base[1],
			y2: tip[1]
		}))), (label || shouldShowValue) && h("div", { className: "gds-knob-txt" }, label && h("span", { className: "gds-knob-lab" }, label), shouldShowValue && h("output", { className: "gds-knob-val" }, shown)));
	}
	// packages/react/src/components/Toggle/Toggle.ts
	function Toggle(props) {
		const { children, className, defaultPressed: defaultPressedProp, icon, pressed, size: sizeProp, onPressedChange, ...rest } = props;
		const defaultPressed = Boolean(defaultPressedProp);
		const size = sizeProp || "md";
		const [isOn, setIsOn] = useControlled(pressed, defaultPressed);
		function onClick() {
			setIsOn(!isOn);
			onPressedChange === null || onPressedChange === void 0 || onPressedChange(!isOn);
		}
		return h("button", {
			type: "button",
			...rest,
			"aria-pressed": isOn,
			className: cx("gds-btn gds-toggle", `gds-btn--${size}`, !children && "gds-btn--icon", className),
			onClick
		}, icon && h(Icon, { name: icon }), children);
	}
	// packages/react/src/components/ChannelStrip/ChannelStrip.ts
	function ChannelStrip(props) {
		const { className, defaultMuted: defaultMutedProp, defaultPan: defaultPanProp, defaultSolo: defaultSoloProp, defaultVolume: defaultVolumeProp, disabled, label: name, length, level, muted, pan: panProp, solo: soloProp, volume: volumeProp, onMutedChange, onPanChange, onSoloChange, onVolumeChange } = props;
		const defaultMuted = Boolean(defaultMutedProp);
		const defaultPan = defaultPanProp || 0;
		const defaultSolo = Boolean(defaultSoloProp);
		const defaultVolume = defaultVolumeProp !== null && defaultVolumeProp !== void 0 ? defaultVolumeProp : 0;
		const t = useT();
		const [volume, setVolume] = useControlled(volumeProp, defaultVolume);
		const [pan, setPan] = useControlled(panProp, defaultPan);
		const [isMuted, setMuted] = useControlled(muted, defaultMuted);
		const [isSolo, setSolo] = useControlled(soloProp, defaultSolo);
		function onChangePan(value) {
			setPan(value);
			onPanChange === null || onPanChange === void 0 || onPanChange(value);
		}
		function onChangeVolume(value) {
			setVolume(value);
			onVolumeChange === null || onVolumeChange === void 0 || onVolumeChange(value);
		}
		function onChangeMuted(value) {
			setMuted(value);
			onMutedChange === null || onMutedChange === void 0 || onMutedChange(value);
		}
		function onChangeSolo(value) {
			setSolo(value);
			onSoloChange === null || onSoloChange === void 0 || onSoloChange(value);
		}
		return h("div", {
			"aria-label": name,
			className: cx("gds-strip", isMuted && "is-muted", className),
			role: "group"
		}, h("div", {
			className: "gds-strip-name",
			title: name
		}, name), h("div", { className: "gds-strip-pan" }, h(Knob, {
			"aria-label": t("strip.panOf", { name }),
			bipolar: true,
			disabled,
			format: (value) => audioPan(value, t),
			label: t("strip.pan"),
			max: 100,
			min: -100,
			size: "sm",
			value: pan,
			onValueChange: onChangePan
		})), h("div", { className: "gds-strip-fader" }, h(Fader, {
			disabled,
			label: t("strip.volume", { name }),
			length: length || 160,
			meter: level,
			meterProps: {
				label: t("strip.level", { name }),
				thickness: 8
			},
			value: volume,
			onValueChange: onChangeVolume
		})), h(Group, {
			className: "gds-strip-btns",
			label: t("strip.switches", { name })
		}, h(Toggle, {
			"aria-label": t("strip.mute", { name }),
			disabled,
			pressed: isMuted,
			size: "sm",
			onPressedChange: onChangeMuted
		}, t("strip.muteShort")), h(Toggle, {
			"aria-label": t("strip.solo", { name }),
			disabled,
			pressed: isSolo,
			size: "sm",
			onPressedChange: onChangeSolo
		}, t("strip.soloShort"))));
	}
	// packages/react/src/components/ChatComposer/ChatComposer.ts
	function ChatComposerLeading(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function ChatComposerTrailing(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function ChatComposerAction(props) {
		const { children } = props;
		return h(react.Fragment, null, typeof children === "function" ? null : children);
	}
	function isChatComposerLeading(child) {
		return react.isValidElement(child) && child.type === ChatComposerLeading;
	}
	function isChatComposerTrailing(child) {
		return react.isValidElement(child) && child.type === ChatComposerTrailing;
	}
	function isChatComposerAction(child) {
		return react.isValidElement(child) && child.type === ChatComposerAction;
	}
	function getChatComposerSlots(children) {
		const slots = {};
		for (const child of react.Children.toArray(children)) {
			if (isChatComposerLeading(child)) slots.leading = child;
			if (isChatComposerTrailing(child)) slots.trailing = child;
			if (isChatComposerAction(child)) slots.action = child;
		}
		return slots;
	}
	function ChatComposer(props) {
		const { autoFocus, children, className, defaultValue: defaultValueProp, disabled, label, maxRows, placeholder, textareaRef, value: valueProp, onAttach, onSend, onValueChange } = props;
		const defaultValue = defaultValueProp || "";
		const t = useT();
		const [value, setValue] = useControlled(valueProp, defaultValue);
		const inputRef = useRef(null);
		const slots = getChatComposerSlots(children);
		const isEmpty = !value.trim();
		const isDisabled = Boolean(disabled);
		const isBlocked = isDisabled || isEmpty || !onSend;
		useFitHeight(inputRef, value, maxRows || 6);
		function setRefs(element) {
			inputRef.current = element;
			if (typeof textareaRef === "function") textareaRef(element);
			else if (textareaRef) textareaRef.current = element;
		}
		function send() {
			const text = value.trim();
			if (isBlocked || !onSend) return;
			onSend(text);
			setValue("");
		}
		function onTextChange(event) {
			setValue(event.target.value);
			onValueChange === null || onValueChange === void 0 || onValueChange(event.target.value);
		}
		function onKeyDown(event) {
			if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
				event.preventDefault();
				send();
			}
		}
		function renderAction() {
			if (!slots.action) return h(IconButton, {
				"aria-label": t("extras.chat.send", "Send"),
				disabled: isBlocked,
				icon: "send",
				variant: "primary",
				onClick: send
			});
			const custom = slots.action.props.children;
			if (typeof custom === "function") return custom({
				send,
				value,
				empty: isEmpty,
				disabled: isDisabled
			});
			return custom;
		}
		return h("div", { className: cx("gds-chat-composer", className) }, onAttach && h(IconButton, {
			"aria-label": t("extras.chat.attach", "Attach file"),
			disabled,
			icon: "attach_file",
			onClick: onAttach
		}), slots.leading && h("div", { className: "gds-chat-slot" }, slots.leading.props.children), h("textarea", {
			ref: setRefs,
			"aria-label": label || t("extras.chat.message", "Message"),
			autoFocus,
			className: "gds-input gds-textarea gds-chat-input",
			disabled,
			placeholder: placeholder || t("extras.chat.placeholder", "Write a message"),
			rows: 1,
			value,
			onChange: onTextChange,
			onKeyDown
		}), slots.trailing && h("div", { className: "gds-chat-slot" }, slots.trailing.props.children), renderAction());
	}
	const ChatComposerExport = Object.assign(ChatComposer, {
		Action: ChatComposerAction,
		Leading: ChatComposerLeading,
		Trailing: ChatComposerTrailing
	});
	// packages/react/src/components/ChatMessage/ChatMessage.ts
	const CHAT_MESSAGE_STATE = {
		delivered: "done_all",
		read: "done_all",
		sent: "check"
	};
	function ChatMessageActions(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function isChatMessageActions(child) {
		return react.isValidElement(child) && child.type === ChatMessageActions;
	}
	function getChatMessageDate(time) {
		const value = time !== null && time !== void 0 ? time : null;
		if (value === null) return null;
		return new Date(value);
	}
	function renderChatMessageAttachment(attachment, index) {
		const { href, name, size } = attachment;
		const inner = [
			h(Icon, {
				key: "i",
				name: "description"
			}),
			h("span", {
				key: "n",
				className: "gds-chat-file-name"
			}, name),
			size && h("span", {
				key: "s",
				className: "gds-chat-file-size"
			}, size)
		];
		if (href) return h("li", { key: index }, h("a", {
			className: "gds-chat-file",
			download: name,
			href
		}, inner));
		return h("li", { key: index }, h("span", { className: "gds-chat-file" }, inner));
	}
	function ChatMessage(props) {
		const { attachments, author, children, className, grouped: isGrouped, locale: localeProp, own: isOwn, status, time } = props;
		const t = useT();
		const locale = useLocale(localeProp);
		const content = [];
		let actions = null;
		for (const child of react.Children.toArray(children)) if (isChatMessageActions(child)) actions = child;
		else content.push(child);
		const date = getChatMessageDate(time);
		const stateLabel = {
			delivered: t("extras.chat.delivered", "Delivered"),
			read: t("extras.chat.read", "Read"),
			sent: t("extras.chat.sent", "Sent")
		};
		function renderTime(value) {
			const text = chatTime(value, locale);
			const dateTime = value.toISOString();
			return h("time", {
				className: "gds-chat-time",
				dateTime
			}, text);
		}
		function renderState(value) {
			return h("span", {
				"aria-label": stateLabel[value],
				className: cx("gds-chat-state", "is-" + value),
				role: "img"
			}, h(Icon, {
				name: CHAT_MESSAGE_STATE[value],
				size: 14
			}));
		}
		return h("div", { className: cx("gds-chat-msg", isOwn && "is-own", isGrouped && "is-grouped", className) }, !isGrouped && h("div", { className: "gds-chat-meta" }, !isOwn && author && h("strong", { className: "gds-chat-author" }, author), date && renderTime(date)), h("div", { className: "gds-chat-bubble" }, content.length > 0 && h("div", { className: "gds-chat-text" }, content), attachments && attachments.length > 0 && h("ul", { className: "gds-chat-files" }, attachments.map(renderChatMessageAttachment)), isOwn && status && renderState(status)), actions && h("div", { className: "gds-chat-actions" }, actions.props.children));
	}
	const ChatMessageExport = Object.assign(ChatMessage, { Actions: ChatMessageActions });
	// packages/react/src/components/ChatThread/ChatThread.ts
	const CHAT_THREAD_GROUP_MS = 3e5;
	const CHAT_THREAD_NEAR_PX = 48;
	const CHAT_THREAD_REPEAT_MS = 60;
	function ChatThreadFooter(props) {
		const { children, className } = props;
		return h("div", { className: cx("gds-chat-foot", className) }, children);
	}
	function ChatThreadEmpty(props) {
		const { children, className } = props;
		return h("div", { className: cx("gds-chat-empty", className) }, children);
	}
	function toAnnouncement(spoken) {
		if (typeof spoken === "string") return {
			level: "polite",
			text: spoken
		};
		return spoken;
	}
	function isChatThreadGrouped(previous, message, date, isNewDay) {
		if (!previous || isNewDay) return false;
		const isSameAuthor = previous.message.author === message.author;
		const isSameOwner = Boolean(previous.message.own) === Boolean(message.own);
		const isClose = date.getTime() - previous.date.getTime() < CHAT_THREAD_GROUP_MS;
		return isSameAuthor && isSameOwner && isClose;
	}
	function ChatThread(props) {
		const { announce, children, className, height, label, locale: localeProp, maxWidth, messages: messagesProp, renderMessage } = props;
		const messages = messagesProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const [said, setSaid] = useState(null);
		const boxRef = useRef(null);
		const columnRef = useRef(null);
		const seenRef = useRef(null);
		const saidRef = useRef(null);
		const timerRef = useRef(void 0);
		const pinnedRef = useRef(true);
		const offsetRef = useRef(0);
		const footer = findPart(children, ChatThreadFooter);
		const empty = findPart(children, ChatThreadEmpty);
		const last = messages[messages.length - 1];
		const lastId = last === null || last === void 0 ? void 0 : last.id;
		warnLooseParts("ChatThread", children, [ChatThreadFooter, ChatThreadEmpty], [ChatThreadFooter, ChatThreadEmpty]);
		function pinToBottom() {
			const element = boxRef.current;
			if (element && element.clientHeight > 0) element.scrollTop = element.scrollHeight;
		}
		function say(announcement) {
			const previous = saidRef.current;
			const isRepeat = (previous === null || previous === void 0 ? void 0 : previous.text) === announcement.text && previous.level === announcement.level;
			clearTimeout(timerRef.current);
			saidRef.current = announcement;
			if (!isRepeat) {
				setSaid(announcement);
				return;
			}
			setSaid(null);
			timerRef.current = setTimeout(() => setSaid(announcement), CHAT_THREAD_REPEAT_MS);
		}
		useIsoLayoutEffect(() => {
			if (last === null || last === void 0 ? void 0 : last.own) pinnedRef.current = true;
		}, [messages.length]);
		useIsoLayoutEffect(() => {
			if (pinnedRef.current) pinToBottom();
		});
		useIsoLayoutEffect(() => {
			const element = boxRef.current;
			const column = columnRef.current;
			if (!element || !column || typeof ResizeObserver === "undefined") return;
			let wasHidden = element.clientHeight === 0;
			const observer = new ResizeObserver(() => {
				if (element.clientHeight === 0) {
					wasHidden = true;
					return;
				}
				if (pinnedRef.current) pinToBottom();
				else if (wasHidden) element.scrollTop = offsetRef.current;
				wasHidden = false;
			});
			observer.observe(element);
			observer.observe(column);
			return () => observer.disconnect();
		}, []);
		useEffect(() => () => clearTimeout(timerRef.current), []);
		useEffect(() => {
			const isNotFirst = seenRef.current !== null;
			const hasChanged = lastId !== seenRef.current;
			if (isNotFirst && hasChanged && last && !last.own) {
				const spoken = getAnnouncement(last);
				if (spoken !== null && spoken !== void 0) say(toAnnouncement(spoken));
			}
			seenRef.current = lastId !== null && lastId !== void 0 ? lastId : "";
		}, [lastId]);
		function getAnnouncement(message) {
			if (announce) return announce(message);
			if (message.text === void 0 || message.text === null) return null;
			return t("extras.chat.newMessage", "New message from {author}").replace("{author}", message.author || "") + ": " + message.text;
		}
		function getDayLabel(date) {
			const now = /* @__PURE__ */ new Date();
			if (sameDay(date, now)) return t("extras.chat.today", "Today");
			if (sameDay(date, addDays(now, -1))) return t("extras.chat.yesterday", "Yesterday");
			const isSameYear = date.getFullYear() === now.getFullYear();
			return date.toLocaleDateString(locale, {
				day: "numeric",
				month: "long",
				year: isSameYear ? void 0 : "numeric"
			});
		}
		function onScroll(event) {
			const element = event.currentTarget;
			if (element.clientHeight === 0) return;
			const distance = element.scrollHeight - element.scrollTop - element.clientHeight;
			pinnedRef.current = distance < CHAT_THREAD_NEAR_PX;
			offsetRef.current = element.scrollTop;
		}
		const rows = [];
		let previous = null;
		for (let index = 0; index < messages.length; index++) {
			const message = messages[index];
			const date = new Date(message.time);
			const isNewDay = !previous || !sameDay(previous.date, date);
			const isGrouped = isChatThreadGrouped(previous, message, date, isNewDay);
			if (isNewDay) {
				const separator = h("div", {
					key: "day" + message.id,
					className: "gds-chat-day",
					role: "separator"
				}, h("span", null, getDayLabel(date)));
				rows.push(separator);
			}
			if (renderMessage) {
				const content = renderMessage(message, {
					grouped: isGrouped,
					index,
					locale,
					newDay: isNewDay
				});
				const row = h(react.Fragment, { key: message.id }, content);
				rows.push(row);
			} else {
				const row = h(ChatMessageExport, {
					key: message.id,
					attachments: message.attachments,
					author: message.author,
					grouped: isGrouped,
					locale,
					own: message.own,
					status: message.status,
					time: message.time
				}, message.text);
				rows.push(row);
			}
			previous = {
				date,
				message
			};
		}
		const columnStyle = maxWidth === void 0 ? void 0 : { maxWidth };
		const isEmpty = messages.length === 0;
		const name = label || t("extras.chat.messages", "Messages");
		const polite = (said === null || said === void 0 ? void 0 : said.level) === "polite" ? said.text : "";
		const assertive = (said === null || said === void 0 ? void 0 : said.level) === "assertive" ? said.text : "";
		return h("div", { className: cx("gds-chat", className) }, h("div", {
			ref: boxRef,
			"aria-label": name,
			className: "gds-chat-scroll gds-scroll",
			role: "region",
			style: height ? { height } : void 0,
			tabIndex: 0,
			onScroll
		}, h("div", {
			ref: columnRef,
			className: "gds-chat-column",
			style: columnStyle
		}, h("div", {
			"aria-label": name,
			"aria-live": "off",
			className: "gds-chat-list",
			role: "log"
		}, rows), isEmpty && empty, footer)), h("div", {
			"aria-live": "polite",
			className: "gds-sr",
			role: "status"
		}, polite), h("div", {
			"aria-live": "assertive",
			className: "gds-sr",
			role: "alert"
		}, assertive));
	}
	const ChatThreadExport = Object.assign(ChatThread, {
		Empty: ChatThreadEmpty,
		Footer: ChatThreadFooter
	});
	// packages/web/src/clipboard.ts
	function copyLegacy(text) {
		const textarea = document.createElement("textarea");
		let isCopied = false;
		textarea.value = text;
		textarea.setAttribute("readonly", "");
		textarea.style.cssText = "position:fixed;top:0;opacity:0";
		document.body.appendChild(textarea);
		textarea.select();
		try {
			isCopied = document.execCommand("copy");
		} catch (_unused) {
			isCopied = false;
		}
		document.body.removeChild(textarea);
		return isCopied;
	}
	function copyText(text) {
		var _navigator$clipboard;
		if ((_navigator$clipboard = navigator.clipboard) === null || _navigator$clipboard === void 0 ? void 0 : _navigator$clipboard.writeText) return navigator.clipboard.writeText(text).then(() => true, () => copyLegacy(text));
		return Promise.resolve(copyLegacy(text));
	}
	// packages/react/src/components/CodeBlock/CodeBlock.ts
	const CODE_BLOCK_COPIED_MS = 1500;
	function renderCodeBlockLine(line, index) {
		return h("span", {
			key: index,
			className: "gds-cb-line"
		}, line || " ");
	}
	function CodeBlock(props) {
		const { className, code: codeProp, copy, language, lineNumbers, maxHeight, title, wrap } = props;
		const code = codeProp || "";
		const t = useT();
		const [isCopied, setIsCopied] = useState(false);
		const timerRef = useRef(void 0);
		const lines = code.replace(/\n$/, "").split("\n");
		const hasCopy = copy !== false;
		const hasHead = Boolean(title) || hasCopy;
		const copiedLabel = t("extras.code.copied", "Copied");
		const style = { "--gds-ln": String(lines.length).length };
		useEffect(() => {
			return () => {
				clearTimeout(timerRef.current);
			};
		}, []);
		function onCopy() {
			copyText(code).then((isOk) => {
				if (!isOk) return;
				setIsCopied(true);
				clearTimeout(timerRef.current);
				timerRef.current = setTimeout(() => {
					setIsCopied(false);
				}, CODE_BLOCK_COPIED_MS);
			});
		}
		return h("figure", { className: cx("gds-cb", lineNumbers && "has-lines", wrap && "is-wrap", className) }, hasHead && h("figcaption", { className: "gds-cb-head" }, h("span", { className: "gds-cb-title" }, title), hasCopy && h(Button, {
			icon: isCopied ? "check" : "content_copy",
			size: "sm",
			variant: "ghost",
			onClick: onCopy
		}, isCopied ? copiedLabel : t("extras.code.copy", "Copy")), h("span", {
			className: "gds-sr",
			role: "status"
		}, isCopied ? copiedLabel : "")), h("div", {
			"aria-label": title || t("extras.code.label", "Code"),
			className: "gds-cb-scroll gds-scroll",
			role: "region",
			style: maxHeight === void 0 ? void 0 : { maxHeight },
			tabIndex: 0
		}, h("pre", {
			className: "gds-cb-pre",
			style
		}, h("code", { className: language ? "language-" + language : void 0 }, lines.map(renderCodeBlockLine)))));
	}
	// packages/react/src/shared/field.ts
	function Field(props) {
		const { children, className, error, hint, id, label, style } = props;
		const description = error || hint;
		return h("div", {
			className: cx("gds-field", error && "is-invalid", className),
			style
		}, label && h("label", {
			className: "gds-label",
			htmlFor: id,
			id: id && id + "-label"
		}, label), children, description && h("div", {
			className: error ? "gds-error" : "gds-hint",
			id: id + "-d"
		}, description));
	}
	// packages/react/src/shared/input.ts
	function inputId(props) {
		const autoId = useId();
		return props.id || autoId;
	}
	function omitUndefinedAttrs(source) {
		const result = {};
		for (const [key, value] of Object.entries(source)) if (value !== void 0) result[key] = value;
		return result;
	}
	function inputCall(props, name, event) {
		var _props$nativeProps;
		const top = props;
		const nativeHandler = ((_props$nativeProps = props.nativeProps) !== null && _props$nativeProps !== void 0 ? _props$nativeProps : {})[name];
		const ownHandler = top[name];
		nativeHandler === null || nativeHandler === void 0 || nativeHandler(event);
		ownHandler === null || ownHandler === void 0 || ownHandler(event);
	}
	function getInputHandler(props, name) {
		var _props$nativeProps2;
		const top = props;
		const native = (_props$nativeProps2 = props.nativeProps) !== null && _props$nativeProps2 !== void 0 ? _props$nativeProps2 : {};
		if (!top[name] && !native[name]) return;
		function onEvent(event) {
			inputCall(props, name, event);
		}
		return onEvent;
	}
	function inputChain(props, name, handler) {
		var _props$nativeProps3;
		const native = (_props$nativeProps3 = props.nativeProps) !== null && _props$nativeProps3 !== void 0 ? _props$nativeProps3 : {};
		function onEvent(event) {
			const nativeHandler = native[name];
			nativeHandler === null || nativeHandler === void 0 || nativeHandler(event);
			if (!event.defaultPrevented) handler(event);
		}
		return onEvent;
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
	function inputLockKeys(event, hasTypeahead) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;
		const isMoveKey = INPUT_KEYS_MOVE.includes(event.key);
		const isTypeKey = Boolean(hasTypeahead) && event.key.length === 1;
		if (isMoveKey || isTypeKey) event.preventDefault();
	}
	function getInputDescribedBy(props, id) {
		var _props$nativeProps$ar, _props$nativeProps4;
		const nativeIds = (_props$nativeProps$ar = (_props$nativeProps4 = props.nativeProps) === null || _props$nativeProps4 === void 0 ? void 0 : _props$nativeProps4["aria-describedby"]) !== null && _props$nativeProps$ar !== void 0 ? _props$nativeProps$ar : "";
		const ownIds = Boolean(props.error || props.hint) ? [id + "-d"] : [];
		const ids = [];
		for (const item of nativeIds.split(/\s+/).concat(ownIds)) if (item && !ids.includes(item)) ids.push(item);
		if (ids.length === 0) return;
		return ids.join(" ");
	}
	function inputAttrs(props, id, defaults) {
		const describedBy = getInputDescribedBy(props, id);
		const onBlur = getInputHandler(props, "onBlur");
		const onFocus = getInputHandler(props, "onFocus");
		const onKeyDown = getInputHandler(props, "onKeyDown");
		const defined = omitUndefinedAttrs({
			"aria-describedby": describedBy,
			"aria-invalid": props.error ? true : void 0,
			"aria-label": props["aria-label"],
			"aria-readonly": props.locked || void 0,
			autoComplete: props.autoComplete,
			autoFocus: props.autoFocus,
			"data-testid": props["data-testid"],
			disabled: props.disabled || void 0,
			id,
			maxLength: props.maxLength,
			minLength: props.minLength,
			name: props.name,
			placeholder: props.placeholder,
			readOnly: props.locked || void 0,
			required: props.required || void 0,
			onBlur,
			onFocus,
			onKeyDown
		});
		return {
			...defaults,
			...props.nativeProps,
			...defined
		};
	}
	function inputGroupAttrs(props, id) {
		return {
			...inputAttrs(props, id),
			"aria-readonly": void 0,
			autoComplete: void 0,
			autoFocus: void 0,
			name: void 0,
			placeholder: void 0,
			readOnly: void 0,
			required: void 0
		};
	}
	function inputGroupStop(options, isOn) {
		let first = -1;
		for (let index = 0; index < options.length; index++) {
			const option = options[index];
			if (!option.disabled) {
				if (isOn(option.value)) return index;
				if (first < 0) first = index;
			}
		}
		return first;
	}
	function inputWrap(props, id, body, className) {
		return h(Field, {
			className: cx(className, props.size === "sm" && "gds-size-sm", props.size === "lg" && "gds-size-lg", props.locked && "is-locked", props.className),
			error: props.error,
			hint: props.hint,
			id,
			label: props.label,
			style: props.style
		}, body);
	}
	function inputAddon(node) {
		return h("span", { className: "gds-addon" }, node);
	}
	function inputBox(props, control, lead, trail) {
		const left = props.prefix ? inputAddon(props.prefix) : lead;
		const right = props.suffix ? inputAddon(props.suffix) : null;
		if (!left && !right && !trail) return control;
		return h("div", { className: "gds-affix" }, left, control, right, trail);
	}
	function inputHidden(name, value, isDisabled) {
		if (!name) return null;
		return (Array.isArray(value) ? value : [value]).map((item, index) => {
			return h("input", {
				key: index,
				disabled: isDisabled || void 0,
				name,
				type: "hidden",
				value: item === null || item === void 0 ? "" : String(item)
			});
		});
	}
	function inputRef(ref, own) {
		return react.useCallback((element) => {
			own.current = element;
			if (typeof ref === "function") ref(element);
			else if (ref) ref.current = element;
		}, [ref]);
	}
	function inputText(props, ref, config) {
		var _props$defaultValue;
		const { check, keydown, lead, tag: tagProp, trail } = config;
		const tag = tagProp || "input";
		const id = inputId(props);
		const [value, setValue] = useControlled(props.value, (_props$defaultValue = props.defaultValue) !== null && _props$defaultValue !== void 0 ? _props$defaultValue : "");
		const [isBlurred, setIsBlurred] = useState(false);
		const ownRef = useRef(null);
		const setRef = inputRef(ref, ownRef);
		const message = Boolean(check && value && !props.locked && !check(value)) ? config.message : "";
		const hasFormatError = Boolean(message) && isBlurred && !props.error;
		inputReport(props, message);
		const hostProps = hasFormatError ? {
			...props,
			error: message
		} : props;
		const attrs = inputAttrs(hostProps, id, config.attrs);
		function setText(next) {
			var _props$onValueChange;
			setValue(next);
			(_props$onValueChange = props.onValueChange) === null || _props$onValueChange === void 0 || _props$onValueChange.call(props, next);
		}
		function focusInput() {
			var _ownRef$current;
			(_ownRef$current = ownRef.current) === null || _ownRef$current === void 0 || _ownRef$current.focus();
		}
		const context = {
			focus: focusInput,
			set: setText,
			value
		};
		function onChange(event) {
			var _props$onValueChange2;
			if (props.locked) return;
			setValue(event.target.value);
			inputCall(props, "onChange", event);
			(_props$onValueChange2 = props.onValueChange) === null || _props$onValueChange2 === void 0 || _props$onValueChange2.call(props, event.target.value);
		}
		function onBlur(event) {
			setIsBlurred(true);
			inputCall(props, "onBlur", event);
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (keydown && !props.locked && !props.disabled) keydown(event, context);
		}
		const element = h(tag, {
			...attrs,
			ref: setRef,
			className: cx("gds-input", config.cls),
			value,
			onBlur,
			onChange,
			onKeyDown
		});
		if (tag === "textarea") return inputWrap(hostProps, id, element, config.wrap);
		return inputWrap(hostProps, id, inputBox(hostProps, element, lead === null || lead === void 0 ? void 0 : lead(context), trail === null || trail === void 0 ? void 0 : trail(context)), config.wrap);
	}
	function isInputRuleSet(value) {
		return !(value === null || value === void 0) && !(value === false);
	}
	function getInputRules(props) {
		const rules = {};
		if (isInputRuleSet(props.required)) rules.required = props.required;
		if (isInputRuleSet(props.minLength)) rules.minLength = props.minLength;
		if (isInputRuleSet(props.maxLength)) rules.maxLength = props.maxLength;
		if (isInputRuleSet(props.min)) rules.min = props.min;
		if (isInputRuleSet(props.max)) rules.max = props.max;
		if (isInputRuleSet(props.validate)) rules.validate = props.validate;
		return rules;
	}
	function inputReport(props, message) {
		if (props.formEntry) props.formEntry.builtin = message || "";
	}
	function inputField(render, config) {
		const { empty, pick } = config || {};
		const Plain = react.forwardRef((props, ref) => render(props, ref));
		const Bound = react.forwardRef(function InputBound(rawProps, ref) {
			const props = rawProps;
			const t = useT();
			const rules = getInputRules(props);
			const label = typeof props.label === "string" ? props.label : void 0;
			function getEmpty() {
				return empty(props);
			}
			const field = useFormField({
				defaultValue: props.defaultValue,
				empty: typeof empty === "function" ? getEmpty : empty,
				id: props.id,
				label,
				name: props.name || "",
				pick,
				rules,
				value: props.value
			});
			const hint = field.checking ? t("form.checking", "Checking...") : props.hint;
			function onValueChange(value) {
				var _props$onValueChange3;
				field.setValue(value);
				(_props$onValueChange3 = props.onValueChange) === null || _props$onValueChange3 === void 0 || _props$onValueChange3.call(props, value);
			}
			function onBlur(event) {
				var _props$onBlur;
				field.onBlur();
				(_props$onBlur = props.onBlur) === null || _props$onBlur === void 0 || _props$onBlur.call(props, event);
			}
			return render({
				...props,
				defaultValue: void 0,
				disabled: field.disabled || props.disabled,
				error: field.error || props.error,
				formEntry: field.entry,
				hint,
				id: field.id,
				name: field.name,
				validate: void 0,
				value: field.value,
				onBlur,
				onValueChange
			}, ref);
		});
		return react.forwardRef(function InputField(props, ref) {
			const Component = Boolean(react.useContext(FormCtx)) && Boolean(props.name) ? Bound : Plain;
			return h(Component, {
				...props,
				ref
			});
		});
	}
	// packages/react/src/components/CodeEditor/CodeEditor.ts
	const CODE_EDITOR_COPIED_MS = 1500;
	const CODE_EDITOR_MODIFIERS = [
		"Alt",
		"Control",
		"Meta",
		"Shift"
	];
	function renderCodeEditorNumber(count, errorLine) {
		const numbers = [];
		for (let line = 1; line <= count; line++) numbers.push(h("span", {
			key: line,
			className: cx("gds-ce-num", line === errorLine && "is-error")
		}, line));
		return numbers;
	}
	function CodeEditorField(props, ref) {
		var _props$defaultValue;
		const { copy, errorLine, highlight, language, lineNumbers = true, maxRows, minRows = 4, tabSize = 2, title } = props;
		const t = useT();
		const id = inputId(props);
		const [value, setValue] = useControlled(props.value, (_props$defaultValue = props.defaultValue) !== null && _props$defaultValue !== void 0 ? _props$defaultValue : "");
		const [bar, setBar] = useState(0);
		const [isCopied, setIsCopied] = useState(false);
		const ownRef = useRef(null);
		const setRef = inputRef(ref, ownRef);
		const gutterRef = useRef(null);
		const stageRef = useRef(null);
		const selectionRef = useRef(null);
		const isEscapedRef = useRef(false);
		const timerRef = useRef(void 0);
		const count = codeLineCount(value);
		const rows = Math.max(minRows, Math.min(count, maxRows !== null && maxRows !== void 0 ? maxRows : count));
		const hasCopy = copy !== false;
		const hasHead = Boolean(title) || hasCopy;
		const hasMark = errorLine !== void 0 && errorLine >= 1 && errorLine <= count;
		const hasLayer = Boolean(highlight) || hasMark;
		const copiedLabel = t("extras.code.copied", "Copied");
		const style = {
			"--gds-ce-bar": bar + "px",
			"--gds-ce-err": (errorLine !== null && errorLine !== void 0 ? errorLine : 1) - 1,
			"--gds-ce-rows": rows,
			"--gds-ce-tab": tabSize
		};
		inputReport(props, "");
		useEffect(() => {
			return () => {
				clearTimeout(timerRef.current);
			};
		}, []);
		function syncScroll() {
			const element = ownRef.current;
			if (!element) return;
			if (gutterRef.current) gutterRef.current.style.transform = "translateY(" + -element.scrollTop + "px)";
			if (stageRef.current) stageRef.current.style.transform = "translate(" + -element.scrollLeft + "px," + -element.scrollTop + "px)";
		}
		useIsoLayoutEffect(() => {
			const element = ownRef.current;
			if (!element) return;
			const pending = selectionRef.current;
			if (pending && pending.value === element.value) element.setSelectionRange(pending.start, pending.end);
			selectionRef.current = null;
			syncScroll();
			setBar(element.scrollWidth > element.clientWidth ? element.offsetHeight - element.clientHeight : 0);
		});
		function setText(next) {
			var _props$onValueChange;
			setValue(next);
			(_props$onValueChange = props.onValueChange) === null || _props$onValueChange === void 0 || _props$onValueChange.call(props, next);
		}
		function onChange(event) {
			var _props$onValueChange2;
			if (props.locked) return;
			setValue(event.target.value);
			inputCall(props, "onChange", event);
			(_props$onValueChange2 = props.onValueChange) === null || _props$onValueChange2 === void 0 || _props$onValueChange2.call(props, event.target.value);
		}
		function applyEdit(element, edit) {
			const change = codeDiff(element.value, edit.value);
			let isDone = false;
			if (change.start === change.end && !change.insert) {
				element.setSelectionRange(edit.start, edit.end);
				return;
			}
			element.setSelectionRange(change.start, change.end);
			try {
				isDone = change.insert ? element.ownerDocument.execCommand("insertText", false, change.insert) : element.ownerDocument.execCommand("delete");
			} catch (_unused) {
				isDone = false;
			}
			if (isDone) {
				element.setSelectionRange(edit.start, edit.end);
				return;
			}
			selectionRef.current = edit;
			setText(edit.value);
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (event.defaultPrevented || props.locked || props.disabled) return;
			if (CODE_EDITOR_MODIFIERS.includes(event.key)) return;
			const element = event.currentTarget;
			const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
			const wasEscaped = isEscapedRef.current;
			isEscapedRef.current = event.key === "Escape";
			if (hasModifier) return;
			if (event.key === "Tab") {
				if (wasEscaped) return;
				event.preventDefault();
				const start = element.selectionStart;
				const end = element.selectionEnd;
				applyEdit(element, event.shiftKey ? codeOutdent(element.value, start, end, tabSize) : codeIndent(element.value, start, end, tabSize));
				return;
			}
			if (event.key === "Enter" && !event.nativeEvent.isComposing) {
				const start = element.selectionStart;
				const edit = codeNewline(element.value, start, element.selectionEnd);
				if (edit.start - start > 1) {
					event.preventDefault();
					applyEdit(element, edit);
				}
			}
		}
		function onBlur(event) {
			isEscapedRef.current = false;
			inputCall(props, "onBlur", event);
		}
		function onWheel(event) {
			if (ownRef.current) ownRef.current.scrollTop += event.deltaY;
		}
		function onCopy() {
			copyText(value).then((isOk) => {
				if (!isOk) return;
				setIsCopied(true);
				clearTimeout(timerRef.current);
				timerRef.current = setTimeout(() => {
					setIsCopied(false);
				}, CODE_EDITOR_COPIED_MS);
			});
		}
		const attrs = inputAttrs(props, id, {
			"aria-label": props.label ? void 0 : title,
			autoCapitalize: "off",
			autoComplete: "off",
			autoCorrect: "off",
			spellCheck: false,
			wrap: "off"
		});
		const lineId = id + "-line";
		if (hasMark) attrs["aria-describedby"] = [attrs["aria-describedby"], lineId].filter(Boolean).join(" ");
		return inputWrap(props, id, h("div", {
			className: cx("gds-ce", lineNumbers && "has-lines", highlight && "has-highlight", props.disabled && "is-disabled"),
			style
		}, hasHead && h("div", { className: "gds-cb-head" }, h("span", { className: "gds-cb-title" }, title), hasCopy && h(Button, {
			disabled: props.disabled,
			icon: isCopied ? "check" : "content_copy",
			size: "sm",
			variant: "ghost",
			onClick: onCopy
		}, isCopied ? copiedLabel : t("extras.code.copy", "Copy")), h("span", {
			className: "gds-sr",
			role: "status"
		}, isCopied ? copiedLabel : "")), h("div", { className: "gds-ce-body" }, lineNumbers && h("div", {
			"aria-hidden": true,
			className: "gds-ce-gutter",
			onWheel
		}, h("div", {
			ref: gutterRef,
			className: "gds-ce-nums"
		}, renderCodeEditorNumber(count, hasMark ? errorLine : void 0))), h("div", { className: "gds-ce-main" }, hasLayer && h("div", {
			"aria-hidden": true,
			className: "gds-ce-layer"
		}, h("div", {
			ref: stageRef,
			className: "gds-ce-stage"
		}, hasMark && h("div", { className: "gds-ce-band" }), highlight && h("pre", { className: "gds-ce-pre" }, h("code", { className: language ? "language-" + language : void 0 }, highlight(value))))), h("textarea", {
			...attrs,
			ref: setRef,
			className: cx("gds-ce-input gds-scroll", language && "language-" + language),
			value,
			onBlur,
			onChange,
			onKeyDown,
			onScroll: syncScroll
		}))), hasMark && h("span", {
			className: "gds-sr",
			id: lineId
		}, t("extras.code.line", { n: errorLine }))));
	}
	const CodeEditor = inputField(CodeEditorField, { empty: "" });
	// packages/react/src/components/Command/Command.ts
	const CommandEmpty = createPart("CommandEmpty");
	const CommandTrigger = createOverlayTrigger("CommandTrigger");
	function getCommandMatches(groups, query) {
		const search = norm(query.trim());
		const flat = [];
		const sections = [];
		for (const group of groups) {
			const entries = [];
			for (const item of group.items) {
				const text = norm(`${item.label} ${item.keywords || ""}`);
				if (!search || text.includes(search)) {
					entries.push({
						index: flat.length,
						item
					});
					flat.push(item);
				}
			}
			if (entries.length) sections.push({
				entries,
				label: group.label
			});
		}
		return {
			flat,
			sections
		};
	}
	function CommandPanel(props) {
		const { autoFocus, children, className, defaultQuery: defaultQueryProp, groups: groupsProp, label, placeholder, onClose, onSelect } = props;
		const defaultQuery = defaultQueryProp || "";
		const groups = groupsProp || [];
		const t = useT();
		const empty = findPart(children, CommandEmpty);
		const baseId = useId();
		const [query, setQuery] = useState(defaultQuery);
		const [active, setActive] = useState(0);
		const listRef = useRef(null);
		const inputRef = useRef(null);
		const { flat, sections } = getCommandMatches(groups, query);
		useEffect(() => {
			if (autoFocus && inputRef.current) inputRef.current.focus({ preventScroll: true });
		}, []);
		useEffect(() => {
			const list = listRef.current;
			const element = list === null || list === void 0 ? void 0 : list.querySelector(`[data-i="${active}"]`);
			if (!list || !element) return;
			const top = element.offsetTop;
			const bottom = top + element.offsetHeight;
			if (top < list.scrollTop) list.scrollTop = top;
			else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
		}, [active]);
		function run(item) {
			var _item$onSelect;
			if (!item || item.disabled) return;
			(_item$onSelect = item.onSelect) === null || _item$onSelect === void 0 || _item$onSelect.call(item);
			onSelect === null || onSelect === void 0 || onSelect(item);
		}
		function onKeyDown(event) {
			const nextActive = flat.length ? (active + 1) % flat.length : 0;
			const previousActive = flat.length ? (active - 1 + flat.length) % flat.length : 0;
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					setActive(nextActive);
					break;
				case "ArrowUp":
					event.preventDefault();
					setActive(previousActive);
					break;
				case "Tab":
					event.preventDefault();
					setActive(event.shiftKey ? previousActive : nextActive);
					break;
				case "Enter":
					event.preventDefault();
					run(flat[active]);
					break;
				case "Escape": if (onClose) {
					event.preventDefault();
					onClose();
				}
			}
		}
		function onChange(event) {
			setQuery(event.target.value);
			setActive(0);
		}
		function renderEntry(entry) {
			const isActive = entry.index === active;
			function onClick() {
				run(entry.item);
			}
			function onPointerMove() {
				setActive(entry.index);
			}
			return h("div", {
				key: entry.index,
				"aria-disabled": entry.item.disabled || void 0,
				"aria-selected": isActive,
				className: cx("gds-menu-item", isActive && "is-active"),
				"data-i": entry.index,
				id: `${baseId}o${entry.index}`,
				role: "option",
				onClick,
				onPointerMove
			}, entry.item.icon && h(Icon, { name: entry.item.icon }), h("span", { className: "gds-menu-text" }, entry.item.label), entry.item.shortcut && renderShortcut(entry.item.shortcut));
		}
		function renderOptions() {
			if (!sections.length) return h("div", { className: "gds-command-empty" }, empty ? empty.props.children : t("command.empty"));
			return sections.map((section, index) => {
				return h("div", {
					key: index,
					"aria-label": section.label,
					className: "gds-command-group",
					role: "group"
				}, section.label && h("div", {
					"aria-hidden": true,
					className: "gds-menu-label"
				}, section.label), section.entries.map(renderEntry));
			});
		}
		return h("div", { className: cx("gds-command", className) }, h("div", { className: "gds-command-search" }, h(Icon, { name: "search" }), h("input", {
			ref: inputRef,
			"aria-activedescendant": flat[active] ? `${baseId}o${active}` : void 0,
			"aria-controls": `${baseId}l`,
			"aria-expanded": true,
			"aria-label": label || t("command.search"),
			className: "gds-command-input",
			placeholder: placeholder || t("command.placeholder"),
			role: "combobox",
			value: query,
			onChange,
			onKeyDown
		})), h("div", {
			ref: listRef,
			"aria-label": label || t("command.list"),
			className: "gds-command-list",
			id: `${baseId}l`,
			role: "listbox"
		}, renderOptions()));
	}
	function commandHotkey(hotkey) {
		if (!hotkey) return "";
		return hotkey.includes("+") ? hotkey : `mod+${hotkey}`;
	}
	function CommandModal(props) {
		const { handleRef, ...commandProps } = props;
		const { children, defaultOpen, hotkey, label, open, onClose: onCloseProp, onOpen: onOpenProp, onSelect } = commandProps;
		const t = useT();
		const panelRef = useRef(null);
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose: onCloseProp,
			onOpen: onOpenProp
		});
		useOpenHandle(handleRef, setOpen);
		useHotkey({
			keys: commandHotkey(hotkey),
			label: label || t("command.dialog"),
			within: () => isOpen ? [panelRef] : void 0,
			run: () => {
				setOpen(!isOpen);
			}
		});
		useEffect(() => {
			var _panel$querySelector;
			const panel = panelRef.current;
			if (!isOpen || !panel) return;
			const active = document.activeElement;
			const canReturn = active instanceof HTMLElement || active instanceof SVGElement;
			const release = overlayInert(panel.parentNode);
			(_panel$querySelector = panel.querySelector("input")) === null || _panel$querySelector === void 0 || _panel$querySelector.focus({ preventScroll: true });
			return () => {
				release();
				if (canReturn) active.focus();
			};
		}, [isOpen]);
		function onPointerDown(event) {
			if (event.target === event.currentTarget) setOpen(false);
		}
		function onKeyDown(event) {
			if (event.key === "Escape") event.stopPropagation();
		}
		function onOpen() {
			setOpen(true);
		}
		function onClose() {
			setOpen(false);
		}
		function onItemSelect(item) {
			setOpen(false);
			onSelect === null || onSelect === void 0 || onSelect(item);
		}
		return h(react.Fragment, null, renderOverlayTrigger(children, CommandTrigger, onOpen), isOpen && h("div", {
			className: "gds-overlay gds-overlay--top",
			onKeyDown,
			onPointerDown
		}, h("div", {
			ref: panelRef,
			"aria-label": label || t("command.dialog"),
			"aria-modal": true,
			className: "gds-dialog gds-command-dialog",
			role: "dialog"
		}, h(CommandPanel, {
			...commandProps,
			autoFocus: false,
			onClose,
			onSelect: onItemSelect
		}))));
	}
	function CommandField(props, ref) {
		if (props.inline) return h(CommandPanel, props);
		return h(CommandModal, {
			...props,
			handleRef: ref
		});
	}
	const CommandBase = react.forwardRef(CommandField);
	const Command = Object.assign(CommandBase, {
		Empty: CommandEmpty,
		Trigger: CommandTrigger
	});
	// packages/web/src/queue.ts
	function createQueue() {
		const listeners = /* @__PURE__ */ new Set();
		let items = [];
		function update(next) {
			items = next;
			for (const listener of listeners) listener();
		}
		return {
			add(item) {
				update([...items, item]);
			},
			getItems() {
				return items;
			},
			remove(item) {
				if (items.includes(item)) update(items.filter((other) => other !== item));
			},
			subscribe(listener) {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			}
		};
	}
	// packages/react/src/shared/host.ts
	const hosts = [];
	/** Whether a `GridProvider` above already draws the toasts and confirmations. */
	const HostCtx = react.createContext(false);
	function notifyHosts() {
		hosts.forEach((listener, index) => {
			listener(index === 0);
		});
	}
	/**
	* Providers side by side each have a host. Only the first one mounted draws, or everything would show twice.
	* It starts active, so that a dialog open from the first render finds the toasts and does not make them inert.
	*/
	function useActiveHost() {
		const [isActive, setActive] = useState(true);
		useIsoLayoutEffect(() => {
			hosts.push(setActive);
			notifyHosts();
			return () => {
				hosts.splice(hosts.indexOf(setActive), 1);
				notifyHosts();
			};
		}, []);
		return isActive;
	}
	/** Runs `onMissing` when no `GridProvider` is mounted. It waits a tick, for calls made while the app mounts. */
	function whenHostMissing(onMissing) {
		setTimeout(() => {
			if (!hosts.length) onMissing();
		});
	}
	// packages/react/src/components/Confirm/Confirm.ts
	function ConfirmLayerField(props, ref) {
		const { actionLabel, cancelLabel, children, defaultOpen, description, destructive, isAlert, open, title, width, onAction, onClose, onOpen } = props;
		const t = useT();
		const autoId = useId();
		const [isOpen, setOpenRaw] = useOpen({
			defaultOpen,
			open,
			onClose,
			onOpen
		});
		const [isBusy, setBusy] = useState(false);
		const [error, setError] = useState(null);
		const busyRef = useRef(false);
		useOpenHandle(ref, setOpen);
		useEffect(() => {
			if (!isOpen) setError(null);
		}, [isOpen]);
		useEffect(() => {
			const cancel = error && document.getElementById(autoId + "c");
			if (cancel) cancel.focus();
		}, [error]);
		function setOpen(next) {
			if (busyRef.current && !next) return;
			setOpenRaw(next);
		}
		function fail(reason) {
			const message = reason instanceof Error ? reason.message : "";
			busyRef.current = false;
			setBusy(false);
			setError(message || t("extras.confirm.error", "Something went wrong. Try again."));
		}
		function runAction() {
			let result;
			setError(null);
			try {
				result = onAction === null || onAction === void 0 ? void 0 : onAction();
			} catch (reason) {
				fail(reason);
				return;
			}
			const isPromise = typeof (result === null || result === void 0 ? void 0 : result.then) === "function";
			if (result && isPromise) {
				busyRef.current = true;
				setBusy(true);
				result.then(() => {
					busyRef.current = false;
					setBusy(false);
					setOpen(false);
				}, fail);
				return;
			}
			setOpen(false);
		}
		function onCancel() {
			setOpen(false);
		}
		function onOpenRequest() {
			setOpen(true);
		}
		const { parts: triggers, rest: content } = splitParts(children, DialogTrigger);
		const cancelProps = {
			"data-autofocus": true,
			disabled: isBusy,
			id: autoId + "c",
			onClick: onCancel
		};
		const actionProps = {
			"data-autofocus": isAlert,
			loading: isBusy,
			tone: destructive ? "danger" : "neutral",
			variant: "primary",
			onClick: runAction
		};
		const actionText = isAlert ? t("extras.confirm.ok", "OK") : t("extras.confirm.confirm", "Confirm");
		return h(DialogLayer, {
			open: isOpen,
			role: "alertdialog",
			width,
			onClose: onCancel,
			onOpen: onOpenRequest
		}, ...triggers, h(Dialog.Header, null, h(Dialog.Title, null, title)), h(Dialog.Content, null, description && h(Dialog.Description, null, description), content, error && h(AlertExport, {
			className: "gds-confirm-error",
			tone: "danger"
		}, h(AlertExport.Content, null, error))), h(Dialog.Footer, null, !isAlert && h(Button, cancelProps, cancelLabel || t("extras.confirm.cancel", "Cancel")), h(Button, actionProps, actionLabel || actionText)));
	}
	const ConfirmLayer = react.forwardRef(ConfirmLayerField);
	function ConfirmField(props, ref) {
		return h(ConfirmLayer, {
			...props,
			ref
		});
	}
	const requests = createQueue();
	let lastRequestId = 0;
	function requestConfirm(name, options) {
		return new Promise((resolve, reject) => {
			const request = {
				id: ++lastRequestId,
				options,
				resolve
			};
			requests.add(request);
			whenHostMissing(() => {
				requests.remove(request);
				reject(/* @__PURE__ */ new Error(`Grid: ${name} needs a mounted GridProvider, which draws the dialog.`));
			});
		});
	}
	function askConfirm(options) {
		return requestConfirm("Confirm.ask", options);
	}
	async function alertConfirm(options) {
		await requestConfirm("Confirm.alert", {
			...options,
			isAlert: true
		});
	}
	/** Draws the calls to `Confirm.ask` and `Confirm.alert`, one at a time. Drawn once by `GridProvider`. */
	function ConfirmHost() {
		const [request] = react.useSyncExternalStore(requests.subscribe, requests.getItems, requests.getItems);
		if (!request) return null;
		const { id, options, resolve } = request;
		function answer(isConfirmed) {
			requests.remove(request);
			resolve(isConfirmed);
		}
		function onAction() {
			var _options$onAction;
			const result = (_options$onAction = options.onAction) === null || _options$onAction === void 0 ? void 0 : _options$onAction.call(options);
			if (result) return result.then(() => {
				answer(true);
			});
			answer(true);
		}
		function onClose() {
			answer(false);
		}
		return h(ConfirmLayer, {
			...options,
			key: id,
			open: true,
			onAction,
			onClose
		});
	}
	const ConfirmBase = react.forwardRef(ConfirmField);
	const Confirm = Object.assign(ConfirmBase, {
		Trigger: DialogTrigger,
		alert: alertConfirm,
		ask: askConfirm
	});
	// packages/react/src/components/DataList/DataList.ts
	function renderDataListItem(item, index) {
		const { label, value } = item;
		return h("div", {
			key: index,
			className: "gds-datalist-row"
		}, h("dt", null, label), h("dd", null, value));
	}
	function DataList(props) {
		const { className, items: itemsProp } = props;
		const items = itemsProp || [];
		return h("dl", { className: cx("gds-datalist", className) }, items.map(renderDataListItem));
	}
	// packages/react/src/components/DayView/DayView.ts
	function DayView(props) {
		const { date: dateProp, events, label, locale: localeProp, now: nowProp, resources } = props;
		const t = useT();
		const locale = useLocale(localeProp);
		const now = useSchedNow(nowProp);
		const day = schedDay(schedDate(dateProp) || /* @__PURE__ */ new Date());
		const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const dayNumberFormat = new Intl.DateTimeFormat(locale, { day: "numeric" });
		const fullDate = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "long",
			weekday: "long"
		}).format(day);
		const isToday = sameDay(day, now);
		function getResourceCol(resource) {
			return {
				aria: resource.name + ", " + fullDate,
				date: day,
				head: h("span", { className: "gds-sched-res" }, h("span", { className: "gds-sched-res-name" }, resource.name), resource.sub && h("span", { className: "gds-sched-res-sub" }, resource.sub)),
				key: String(resource.id),
				rid: resource.id,
				today: isToday
			};
		}
		function getDayViewCols() {
			if (resources === null || resources === void 0 ? void 0 : resources.length) return resources.map(getResourceCol);
			return [{
				aria: fullDate,
				date: day,
				head: h(react.Fragment, null, h("span", { className: "gds-sched-wd" }, weekdayFormat.format(day)), h("span", { className: "gds-sched-dn gds-tnum" }, dayNumberFormat.format(day))),
				key: toISO(day),
				today: isToday
			}];
		}
		const cols = getDayViewCols();
		return h(SchedGrid, {
			...props,
			cols,
			items: schedNorm(events),
			label: label || t("schedule.dayLabel", "Day schedule"),
			now
		});
	}
	// packages/web/src/files.ts
	function saveFile(data, filename) {
		const url = typeof data === "string" ? data : URL.createObjectURL(data);
		const link = document.createElement("a");
		link.href = url;
		link.download = filename || "";
		link.rel = "noopener";
		link.style.display = "none";
		document.body.appendChild(link);
		link.click();
		link.remove();
		if (typeof data !== "string") setTimeout(() => {
			URL.revokeObjectURL(url);
		}, 1e3);
	}
	function fileSize(bytes) {
		if (bytes < 1024) return bytes + " B";
		if (bytes < 1048576) return (bytes / 1024).toFixed(bytes < 10240 ? 1 : 0) + " KB";
		return (bytes / 1048576).toFixed(1) + " MB";
	}
	function fileAccept(accept) {
		let rules = [];
		if (Array.isArray(accept)) rules = accept.map((rule) => String(rule).trim().toLowerCase()).filter((rule) => {
			return Boolean(rule) && !(rule === "*" || rule === "*/*");
		});
		function allows(file) {
			if (!rules.length) return true;
			const name = file.name.toLowerCase();
			const type = (file.type || "").toLowerCase();
			return rules.some((rule) => {
				if (rule.charAt(0) === ".") return name.slice(-rule.length) === rule;
				if (rule.slice(-2) === "/*") return type.indexOf(rule.slice(0, -1)) === 0;
				return type === rule;
			});
		}
		return {
			allows,
			attr: rules.length ? rules.join(",") : void 0
		};
	}
	function fileSame(first, second) {
		const isSameName = first.name === second.name;
		const isSameSize = first.size === second.size;
		const isSameDate = first.lastModified === second.lastModified;
		return isSameName && isSameSize && isSameDate;
	}
	function fileList(value) {
		if (value === null || value === void 0) return [];
		if (Array.isArray(value)) return value;
		return [value];
	}
	// packages/react/src/components/DownloadButton/DownloadButton.ts
	const DOWNLOAD_DONE_MS = 2e3;
	const DOWNLOAD_ICON = {
		done: "check",
		error: "refresh",
		idle: "download",
		working: "download"
	};
	function DownloadButton(props) {
		const { children, className, disabled, errorText, filename, href, progress, size, sizeLabel, tone, variant, onDownload } = props;
		const t = useT();
		const baseId = useId();
		const [status, setStatus] = useState("idle");
		const isAliveRef = useRef(true);
		const timerRef = useRef(0);
		const isWorking = status === "working";
		const hasProgress = progress !== void 0 && progress !== null;
		const errorId = `${baseId}-e`;
		useEffect(() => {
			isAliveRef.current = true;
			return () => {
				isAliveRef.current = false;
				clearTimeout(timerRef.current);
			};
		}, []);
		function finish() {
			setStatus("done");
			clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => {
				if (isAliveRef.current) setStatus("idle");
			}, DOWNLOAD_DONE_MS);
		}
		function onDownloaded(data) {
			if (data !== void 0 && data !== null) saveFile(data, filename);
			if (isAliveRef.current) finish();
		}
		function onDownloadFailed() {
			if (isAliveRef.current) setStatus("error");
		}
		function run() {
			if (isWorking) return;
			if (onDownload) {
				setStatus("working");
				Promise.resolve().then(onDownload).then(onDownloaded, onDownloadFailed);
				return;
			}
			if (href) {
				saveFile(href, filename);
				finish();
			}
		}
		function getLabel() {
			if (status === "done") return t("download.done");
			if (status === "error") return t("download.retry");
			if (isWorking && hasProgress) return t("download.progress", { n: Math.round(progress) });
			return children || t("download.label");
		}
		const label = getLabel();
		const percent = Math.max(0, Math.min(100, progress !== null && progress !== void 0 ? progress : 0));
		return h("span", { className: cx("gds-dl", className) }, h(Button, {
			"aria-describedby": status === "error" ? errorId : void 0,
			className: "gds-dl-btn",
			disabled,
			icon: DOWNLOAD_ICON[status],
			loading: isWorking,
			size,
			tone,
			variant,
			onClick: run
		}, h("span", null, label), status === "idle" && sizeLabel && h("span", { className: "gds-dl-size gds-mono" }, sizeLabel), isWorking && hasProgress && h("span", {
			"aria-hidden": true,
			className: "gds-dl-bar",
			style: { width: `${percent}%` }
		})), status === "error" && h("span", {
			className: "gds-error",
			id: errorId,
			role: "alert"
		}, errorText || t("download.failed")), h("span", {
			"aria-live": "polite",
			className: "gds-sr"
		}, status === "done" ? t("download.done") : ""));
	}
	// packages/react/src/components/EmptyState/EmptyState.ts
	function EmptyStateTitle(props) {
		const { children } = props;
		return h("p", { className: "gds-empty-title" }, children);
	}
	function EmptyStateDescription(props) {
		const { children } = props;
		return h("p", { className: "gds-empty-desc" }, children);
	}
	function EmptyStateActions(props) {
		const { children } = props;
		return h("div", { className: "gds-empty-action" }, children);
	}
	function EmptyState(props) {
		const { children, className, icon: iconProp } = props;
		const icon = iconProp || "inbox";
		return h("div", { className: cx("gds-empty-state", className) }, h("span", {
			"aria-hidden": true,
			className: "gds-empty-icon"
		}, h(Icon, {
			name: icon,
			size: 20
		})), children);
	}
	const EmptyStateExport = Object.assign(EmptyState, {
		Actions: EmptyStateActions,
		Description: EmptyStateDescription,
		Title: EmptyStateTitle
	});
	// packages/web/src/flow.ts
	function flowTrace(edges, from, direction) {
		const seen = {};
		const hit = {};
		const stack = [from];
		const source = direction === "down" ? "from" : "to";
		const target = direction === "down" ? "to" : "from";
		seen[from] = true;
		while (stack.length) {
			const current = stack.pop();
			for (const [index, edge] of edges.entries()) if (edge[source] === current) {
				hit[index] = true;
				if (!seen[edge[target]]) {
					seen[edge[target]] = true;
					stack.push(edge[target]);
				}
			}
		}
		return {
			edges: hit,
			nodes: seen
		};
	}
	function flowPath(x1, y1, x2, y2) {
		const dx = Math.max(24, Math.abs(x2 - x1) / 2);
		return "M" + x1 + "," + y1 + "C" + (x1 + dx) + "," + y1 + " " + (x2 - dx) + "," + y2 + " " + x2 + "," + y2;
	}
	function flowEdgeClass(style, tone) {
		return "gds-flow-edge gds-flow-edge--" + (style || "solid") + " gds-flow-tone--" + (tone || "ink");
	}
	// packages/react/src/components/FlowGraph/FlowGraph.ts
	function roundFlowValue(value) {
		return Math.round(value * 10) / 10;
	}
	function getFlowTabId(current, selected, byId, nodes) {
		var _nodes$;
		const hasCurrentNode = current !== null && Boolean(byId[current]);
		const hasSelectedNode = selected !== null && Boolean(byId[selected]);
		if (hasCurrentNode) return current;
		if (hasSelectedNode) return selected;
		return (_nodes$ = nodes[0]) === null || _nodes$ === void 0 ? void 0 : _nodes$.id;
	}
	function FlowGraph(props) {
		const { actions, className, columns: columnsProp, defaultSelected, description, edges: edgesProp, label, legend, nodes: nodesProp, selected: selectedProp, title, onSelect } = props;
		const columns = columnsProp || [];
		const edges = edgesProp || [];
		const nodes = nodesProp || [];
		const t = useT();
		const [selectedValue, setSelected] = useControlled(selectedProp, defaultSelected);
		const autoId = useId();
		const [current, setCurrent] = useState(null);
		const [geometry, setGeometry] = useState(null);
		const [message, setMessage] = useState("");
		const innerRef = useRef(null);
		const elementsRef = useRef({});
		const lastKeyRef = useRef("");
		const previousSelectedRef = useRef(null);
		const selected = selectedValue !== null && selectedValue !== void 0 ? selectedValue : null;
		const byId = {};
		for (const node of nodes) byId[node.id] = node;
		const columnNodes = columns.map((column) => nodes.filter((node) => node.column === column.id));
		const nodeKey = nodes.map((node) => node.id).join("|");
		function select(id) {
			setSelected(id);
			onSelect === null || onSelect === void 0 || onSelect(id);
		}
		function measure() {
			const root = innerRef.current;
			if (!root) return;
			const rootBox = root.getBoundingClientRect();
			const positions = {};
			for (const id of Object.keys(elementsRef.current)) {
				const element = elementsRef.current[id];
				if (!element) continue;
				const box = element.getBoundingClientRect();
				positions[id] = {
					x1: roundFlowValue(box.left - rootBox.left),
					x2: roundFlowValue(box.right - rootBox.left),
					y: roundFlowValue((box.top + box.bottom) / 2 - rootBox.top)
				};
			}
			const next = {
				height: root.offsetHeight,
				positions,
				width: root.offsetWidth
			};
			const key = JSON.stringify(next);
			if (key === lastKeyRef.current) return;
			lastKeyRef.current = key;
			setGeometry(next);
		}
		useIsoLayoutEffect(measure);
		useEffect(() => {
			const root = innerRef.current;
			if (typeof ResizeObserver === "undefined" || !root) return;
			const observer = new ResizeObserver(measure);
			const fonts = document.fonts;
			observer.observe(root);
			for (const id of Object.keys(elementsRef.current)) {
				const element = elementsRef.current[id];
				if (element) observer.observe(element);
			}
			if (fonts === null || fonts === void 0 ? void 0 : fonts.ready) fonts.ready.then(measure);
			return () => {
				observer.disconnect();
			};
		}, [nodeKey]);
		let path = null;
		if (selected !== null && Boolean(byId[selected])) {
			const up = flowTrace(edges, selected, "up");
			const down = flowTrace(edges, selected, "down");
			path = {
				edges: {
					...up.edges,
					...down.edges
				},
				nodes: {
					...up.nodes,
					...down.nodes
				}
			};
		}
		useEffect(() => {
			if (selected === previousSelectedRef.current) return;
			previousSelectedRef.current = selected;
			const node = selected === null ? null : byId[selected];
			if (!node) {
				setMessage(t("flow.cleared"));
				return;
			}
			const column = columns.find((item) => item.id === node.column);
			const feederTitles = [];
			const consumerTitles = [];
			const selectedKey = column ? "flow.selectedIn" : "flow.selected";
			for (const edge of edges) {
				const isFeeder = edge.to === node.id && Boolean(byId[edge.from]);
				const isConsumer = edge.from === node.id && Boolean(byId[edge.to]);
				if (isFeeder) feederTitles.push(byId[edge.from].title);
				if (isConsumer) consumerTitles.push(byId[edge.to].title);
			}
			const selectedText = t(selectedKey, {
				column: column === null || column === void 0 ? void 0 : column.label,
				title: node.title
			});
			let feederText = t("flow.noInputs");
			let consumerText = t("flow.noOutputs");
			if (feederTitles.length) feederText = t("flow.fedBy", { list: feederTitles.join(", ") });
			if (consumerTitles.length) consumerText = t("flow.feeds", { list: consumerTitles.join(", ") });
			setMessage(selectedText + " " + feederText + " " + consumerText);
		}, [selected]);
		const tabId = getFlowTabId(current, selected, byId, nodes);
		const minWidth = columns.length * 160 + Math.max(0, columns.length - 1) * 40;
		function focusNode(id) {
			var _elementsRef$current$;
			(_elementsRef$current$ = elementsRef.current[id]) === null || _elementsRef$current$ === void 0 || _elementsRef$current$.focus();
		}
		function getNodeY(id) {
			var _geometry$positions$i, _geometry$positions$i2;
			return (_geometry$positions$i = geometry === null || geometry === void 0 || (_geometry$positions$i2 = geometry.positions[id]) === null || _geometry$positions$i2 === void 0 ? void 0 : _geometry$positions$i2.y) !== null && _geometry$positions$i !== void 0 ? _geometry$positions$i : 0;
		}
		function isColumnOutOfRange(index) {
			return index < 0 || index >= columns.length;
		}
		function getNextNode(event, node, id) {
			const columnIndex = columns.map((column) => column.id).indexOf(node.column);
			const isVertical = event.key === "ArrowUp" || event.key === "ArrowDown";
			const isHorizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
			const isEdge = event.key === "Home" || event.key === "End";
			if (isVertical) {
				const list = columnNodes[columnIndex];
				const step = event.key === "ArrowDown" ? 1 : -1;
				const index = list.indexOf(node) + step;
				const cappedIndex = Math.min(list.length - 1, index);
				return list[Math.max(0, cappedIndex)];
			}
			if (isHorizontal) {
				const step = event.key === "ArrowRight" ? 1 : -1;
				let targetColumn = columnIndex + step;
				while (!isColumnOutOfRange(targetColumn) && !columnNodes[targetColumn].length) targetColumn += step;
				if (isColumnOutOfRange(targetColumn)) {
					event.preventDefault();
					return;
				}
				const linked = {};
				for (const edge of edges) {
					if (edge.from === id) linked[edge.to] = true;
					if (edge.to === id) linked[edge.from] = true;
				}
				const near = columnNodes[targetColumn].filter((item) => linked[item.id]);
				const pool = near.length ? near : columnNodes[targetColumn];
				const nodeY = getNodeY(id);
				return pool.slice().sort((first, second) => {
					return Math.abs(getNodeY(first.id) - nodeY) - Math.abs(getNodeY(second.id) - nodeY);
				})[0];
			}
			if (isEdge) {
				const list = columnNodes[columnIndex];
				return event.key === "Home" ? list[0] : list[list.length - 1];
			}
		}
		function onKeyDown(event) {
			if (event.key === "Escape") {
				if (selected !== null) {
					event.preventDefault();
					select(null);
				}
				return;
			}
			const target = event.target instanceof Element ? event.target.closest("[data-flow-node]") : null;
			if (!target) return;
			const id = target.getAttribute("data-flow-node") || "";
			const node = byId[id];
			if (!node) return;
			const next = getNextNode(event, node, id);
			if (!next) return;
			event.preventDefault();
			focusNode(next.id);
		}
		function onRootClick(event) {
			const isOnNode = event.target instanceof Element && event.target.closest("[data-flow-node]");
			if (selected !== null && !isOnNode) select(null);
		}
		function renderEdge(currentGeometry, edge, index) {
			const from = currentGeometry.positions[edge.from];
			const to = currentGeometry.positions[edge.to];
			if (!from || !to) return null;
			const pathData = flowPath(from.x2, from.y, to.x1, to.y);
			const isSolid = (edge.style || "solid") === "solid";
			const edgeClass = flowEdgeClass(edge.style, edge.tone);
			const isDimmed = Boolean(path && !path.edges[index]);
			return h("g", {
				key: index,
				className: cx("gds-flow-edgeg", isDimmed && "is-dim")
			}, h("path", {
				className: edgeClass,
				d: pathData
			}), edge.animated && isSolid && h("path", {
				className: "gds-flow-flow gds-flow-tone--" + (edge.tone || "ink"),
				d: pathData
			}));
		}
		function renderGraph(currentGeometry) {
			return h("svg", {
				"aria-hidden": true,
				className: "gds-flow-svg",
				focusable: "false",
				height: currentGeometry.height,
				viewBox: "0 0 " + currentGeometry.width + " " + currentGeometry.height,
				width: currentGeometry.width
			}, edges.map((edge, index) => renderEdge(currentGeometry, edge, index)));
		}
		function renderNode(node) {
			const isSelected = selected === node.id;
			const isDimmed = Boolean(path && !path.nodes[node.id]);
			function setRef(element) {
				elementsRef.current[node.id] = element;
			}
			function onFocus() {
				setCurrent(node.id);
			}
			function onClick() {
				select(isSelected ? null : node.id);
			}
			return h("button", {
				key: node.id,
				ref: setRef,
				"aria-pressed": isSelected,
				className: cx("gds-flow-node", "gds-flow-tone--" + (node.tone || "ink"), isSelected && "is-on", isDimmed && "is-dim"),
				"data-flow-node": node.id,
				tabIndex: node.id === tabId ? 0 : -1,
				type: "button",
				onClick,
				onFocus
			}, node.icon && h(Icon, {
				className: "gds-flow-nodeicon",
				name: node.icon
			}), h("span", { className: "gds-flow-nodetext" }, h("span", { className: "gds-flow-nodetitle" }, node.title), node.subtitle && h("span", { className: "gds-flow-nodesub" }, node.subtitle)));
		}
		function renderColumn(column, index) {
			return h("div", {
				key: column.id,
				"aria-label": column.label,
				className: "gds-flow-col",
				role: "group"
			}, h("div", { className: "gds-flow-colhead" }, column.icon && h(Icon, { name: column.icon }), h("span", null, column.label)), h("div", { className: cx("gds-flow-colbody", column.align === "start" && "is-start") }, columnNodes[index].map(renderNode)));
		}
		function renderLegendItem(item, index) {
			return h("li", {
				key: index,
				className: "gds-flow-legenditem"
			}, h("svg", {
				"aria-hidden": true,
				focusable: "false",
				height: 8,
				viewBox: "0 0 28 8",
				width: 28
			}, h("path", {
				className: flowEdgeClass(item.style, item.tone),
				d: "M0,4H28"
			})), h("span", null, item.label));
		}
		const head = (title || description || actions) && h("header", { className: "gds-flow-head" }, h("div", { className: "gds-flow-headtext" }, title && h("h3", {
			className: "gds-card-title",
			id: autoId + "-t"
		}, title), description && h("p", { className: "gds-card-desc" }, description)), actions);
		const fallbackLabel = label || t("flow.label");
		return h("section", {
			"aria-label": title ? void 0 : fallbackLabel,
			"aria-labelledby": title ? autoId + "-t" : void 0,
			className: cx("gds-flow", className)
		}, head, h("div", { className: "gds-flow-scroll gds-scroll" }, h("div", {
			ref: innerRef,
			className: "gds-flow-inner",
			style: { minWidth },
			onClick: onRootClick,
			onKeyDown
		}, geometry && renderGraph(geometry), h("div", { className: "gds-flow-cols" }, columns.map(renderColumn)))), legend && legend.length > 0 && h("ul", { className: "gds-flow-legend" }, legend.map(renderLegendItem)), h("div", {
			"aria-live": "polite",
			className: "gds-sr",
			role: "status"
		}, message));
	}
	// packages/react/src/components/Input/Input.ts
	function InputField(props, ref) {
		return inputText(props, ref, { attrs: { type: "text" } });
	}
	const Input = inputField(InputField, { empty: "" });
	// packages/react/src/components/Form/Form.ts
	const FORM_OMITTED_PROPS = [
		"children",
		"className",
		"initialValues",
		"onSubmit",
		"schema",
		"validate",
		"validateDelay"
	];
	function useFormStore(name) {
		const store = react.useContext(FormCtx);
		if (!store) throw new Error(`${name} must be used inside Form`);
		return store;
	}
	function useFormScope() {
		return react.useContext(FormScopeCtx) || {
			initial: {},
			prefix: ""
		};
	}
	function getFormKit() {
		return {
			Input,
			Scope: FormScope,
			List: FormList,
			useField
		};
	}
	function getFormListMoved(entries, key, to) {
		const index = entries.findIndex((entry) => entry.key === key);
		if (index < 0 || to < 0 || to >= entries.length) return entries;
		const moved = entries.slice();
		const entry = moved.splice(index, 1)[0];
		moved.splice(to, 0, entry);
		return moved;
	}
	function FormSummary(props) {
		const { store } = props;
		const t = useT();
		function getSnapshot() {
			const list = formErrorList(store);
			return {
				count: list.length,
				formError: store.formError,
				key: list.map((item) => item.e.path + item.msg).join("|"),
				slots: store.slots,
				submitCount: store.submitCount
			};
		}
		formUse(store, getSnapshot, "*");
		const list = formErrorList(store);
		const hasSubmitted = store.submitCount > 0;
		const hasManyErrors = list.length >= 3;
		const hasFormError = Boolean(store.formError);
		const hasNoSlots = store.slots === 0;
		const shouldShowList = hasSubmitted && hasManyErrors;
		const hasLoneError = hasFormError && hasNoSlots;
		if (!(shouldShowList || hasLoneError)) return null;
		function renderError(item) {
			function onClick(event) {
				event.preventDefault();
				formFocus(store, item.e);
			}
			return h("li", { key: item.e.path }, h("a", {
				className: "gds-link",
				href: `#${item.e.id}`,
				onClick
			}, `${item.e.label}: ${item.msg}`));
		}
		const title = t("form.summary.title", "Fix {n} errors to continue");
		const hasMessage = shouldShowList && hasLoneError;
		return h(AlertExport, {
			className: "gds-form-summary",
			tone: "danger"
		}, shouldShowList && h(AlertExport.Title, null, gridFmt(title, { n: list.length })), h(AlertExport.Content, null, hasMessage && h("p", { className: "gds-form-summary-msg" }, store.formError), shouldShowList && h("ul", { className: "gds-form-summary-list" }, list.map(renderError)), !shouldShowList && store.formError));
	}
	function Form(props) {
		const { children, className, initialValues, schema } = props;
		const t = useT();
		const [key, setKey] = useState(0);
		const storeRef = useRef(null);
		if (!storeRef.current) storeRef.current = formStore();
		const store = storeRef.current;
		function setForm(element) {
			store.form = element;
		}
		function onReset() {
			setKey((current) => current + 1);
		}
		if (!store.setForm) store.setForm = setForm;
		store.props = props;
		store.t = t;
		store.shape = schema ? schema.shape : null;
		store.std = schema ? schema.std : null;
		store.onReset = onReset;
		useEffect(() => {
			store.dead = false;
			return () => {
				store.dead = true;
				formClearTimers(store);
				store.gen++;
			};
		}, []);
		function onSubmit(event) {
			formSubmit(store, event);
		}
		const rest = omit(props, FORM_OMITTED_PROPS);
		return h(FormCtx.Provider, { value: store }, h(FormScopeCtx.Provider, { value: {
			initial: initialValues || {},
			prefix: ""
		} }, h("form", {
			noValidate: true,
			...rest,
			ref: store.setForm,
			className: cx("gds-form", className),
			onSubmit
		}, h(FormSummary, { store }), h(react.Fragment, { key }, children))));
	}
	function FormSubmit(props) {
		const { children, disabled, loading, ...rest } = props;
		const store = useFormStore("Form.Submit");
		const t = useT();
		const state = formUse(store, () => ({ submitting: store.submitting }), "*");
		return h(Button, {
			type: "submit",
			variant: "primary",
			...rest,
			disabled,
			loading: state.submitting || loading
		}, children !== null && children !== void 0 ? children : t("form.submit", "Submit"));
	}
	function FormResetButton(props) {
		const { children, disabled, onClick, ...rest } = props;
		const store = useFormStore("Form.Reset");
		const t = useT();
		const state = formUse(store, () => ({ submitting: store.submitting }), "*");
		function onResetClick(event) {
			onClick === null || onClick === void 0 || onClick(event);
			formReset(store);
		}
		return h(Button, {
			type: "button",
			...rest,
			disabled: state.submitting || disabled,
			onClick: onResetClick
		}, children !== null && children !== void 0 ? children : t("form.reset", "Reset"));
	}
	function FormError(props) {
		const { className } = props;
		const store = useFormStore("Form.Error");
		const state = formUse(store, () => ({ formError: store.formError }), "*");
		useEffect(() => {
			store.slots++;
			formNotify(store, null);
			return () => {
				store.slots--;
				formNotify(store, null);
			};
		}, []);
		if (!state.formError) return null;
		return h(AlertExport, {
			className: cx("gds-form-error", className),
			tone: "danger"
		}, h(AlertExport.Content, null, state.formError));
	}
	function FormScope(props) {
		const { children, name } = props;
		const scope = useFormScope();
		const inner = {
			initial: formGet(scope.initial, name) || {},
			prefix: formJoin(scope.prefix, name)
		};
		const content = typeof children === "function" ? children(getFormKit()) : children;
		return h(FormScopeCtx.Provider, { value: inner }, content);
	}
	function FormList(props) {
		const { add: addProp, children, max, name } = props;
		const store = react.useContext(FormCtx);
		const scope = useFormScope();
		const path = formJoin(scope.prefix, name);
		const sequenceRef = useRef(0);
		const [items, setItems] = useState(() => {
			const initial = formGet(scope.initial, name);
			return (Array.isArray(initial) ? initial : []).map((item) => ({
				initial: item || {},
				key: ++sequenceRef.current
			}));
		});
		const isFull = items.length >= (max !== null && max !== void 0 ? max : 1e400);
		useEffect(() => {
			if (!store) return;
			store.lists[path] = true;
			if (store.shape) {
				const node = formShapeAt(store.shape, path);
				if (!Array.isArray(node)) formWarn(store, `list:${path}`, `the list "${name}" is not in the schema at "${path}".`);
			}
			formStructure(store);
			return () => {
				delete store.lists[path];
				formStructure(store);
			};
		}, [store, path]);
		function add(initial) {
			if (isFull) return;
			const entry = {
				initial: initial || {},
				key: ++sequenceRef.current
			};
			setItems((current) => current.concat(entry));
		}
		function removeKey(key) {
			if (store) store.schemaErr = {};
			setItems((current) => current.filter((entry) => entry.key !== key));
		}
		function moveKey(key, to) {
			if (store) store.schemaErr = {};
			setItems((current) => getFormListMoved(current, key, to));
		}
		function onAdd() {
			add();
		}
		function renderControl() {
			if (typeof addProp === "function") return addProp(add, {
				count: items.length,
				full: isFull
			});
			if (addProp) return h(Button, {
				disabled: isFull,
				type: "button",
				variant: "secondary",
				onClick: onAdd
			}, addProp);
			return null;
		}
		function renderItem(item, index) {
			function onRemove() {
				removeKey(item.key);
			}
			function onMove(to) {
				moveKey(item.key, to);
			}
			const helpers = {
				index,
				count: items.length,
				remove: onRemove,
				move: onMove
			};
			const content = typeof children === "function" ? children(getFormKit(), helpers) : children;
			return h(FormScopeCtx.Provider, {
				key: item.key,
				value: {
					initial: item.initial,
					prefix: `${path}[${index}]`
				}
			}, content);
		}
		return h(react.Fragment, null, items.map(renderItem), renderControl());
	}
	function createForm(source) {
		const schema = formSource(source);
		function SchemaForm(props) {
			return h(Form, {
				...props,
				schema
			});
		}
		return {
			Form: Object.assign(SchemaForm, {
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
	// packages/web/src/toast.ts
	const TOAST_DURATION = 5e3;
	const toasts = {
		id: 0,
		items: [],
		subs: []
	};
	const timers = /* @__PURE__ */ new Map();
	let isHeld = false;
	function startTimer(id, timer) {
		timer.startedAt = Date.now();
		timer.id = setTimeout(() => {
			closeToast(id);
		}, timer.left);
	}
	function dropTimer(id) {
		var _timers$get;
		clearTimeout((_timers$get = timers.get(id)) === null || _timers$get === void 0 ? void 0 : _timers$get.id);
		timers.delete(id);
	}
	/** Stops the time of every toast while someone reads or uses one, and goes on with what was left. */
	function holdToasts(held) {
		if (held === isHeld) return;
		isHeld = held;
		for (const [id, timer] of timers) if (held) {
			clearTimeout(timer.id);
			timer.left = Math.max(0, timer.left - (Date.now() - timer.startedAt));
		} else startTimer(id, timer);
	}
	function emitToasts() {
		for (const subscriber of toasts.subs) subscriber();
	}
	function subscribeToasts(listener) {
		toasts.subs.push(listener);
		return () => {
			toasts.subs = toasts.subs.filter((subscriber) => subscriber !== listener);
		};
	}
	function closeToast(id) {
		var _gone$0$onClose, _gone$;
		const gone = toasts.items.filter((item) => item.id === id);
		if (!gone.length) return;
		dropTimer(id);
		toasts.items = toasts.items.filter((item) => item.id !== id);
		emitToasts();
		(_gone$0$onClose = (_gone$ = gone[0]).onClose) === null || _gone$0$onClose === void 0 || _gone$0$onClose.call(_gone$);
	}
	function toast(options) {
		const id = ++toasts.id;
		const item = {
			duration: TOAST_DURATION,
			id,
			tone: "neutral",
			...typeof options === "string" ? { title: options } : options
		};
		const all = toasts.items.concat(item);
		toasts.items = all.slice(-3);
		emitToasts();
		for (const old of all.slice(0, -3)) {
			var _old$onClose;
			dropTimer(old.id);
			(_old$onClose = old.onClose) === null || _old$onClose === void 0 || _old$onClose.call(old);
		}
		if (item.duration !== 1e400) {
			const timer = {
				left: item.duration,
				startedAt: 0
			};
			timers.set(id, timer);
			if (!isHeld) startTimer(id, timer);
		}
		return id;
	}
	// packages/react/src/components/Toast/Toast.ts
	const TOAST_PHONE_WIDTH = 800;
	const TOAST_BAR_GAP = 48;
	const TOAST_BARS = ".gds-mob-tabbar, .gds-chat-composer";
	function showToast(options) {
		whenHostMissing(() => {
			warnOnce("Toast:host", "Toast.show needs a mounted GridProvider, which draws the toasts.");
		});
		return toast(options);
	}
	function getToasts() {
		return toasts.items;
	}
	const Toast = {
		close: closeToast,
		show: showToast
	};
	/**
	* How much of the bottom of a phone screen the tab bar and the chat composer take, so toasts do not
	* cover their buttons. 0 on a wider window.
	*/
	function getToastClearance(doc) {
		const view = doc.defaultView;
		if (!view || view.innerWidth > TOAST_PHONE_WIDTH && !doc.querySelector(".gds-shell.is-narrow")) return 0;
		const bars = Array.from(doc.querySelectorAll(TOAST_BARS)).map((element) => element.getBoundingClientRect()).filter((rect) => rect.height > 0).sort((first, second) => second.bottom - first.bottom);
		let clearance = 0;
		for (const rect of bars) {
			const edge = view.innerHeight - clearance;
			if (rect.top < edge && rect.bottom >= edge - TOAST_BAR_GAP) clearance = view.innerHeight - rect.top;
		}
		return clearance;
	}
	function watchToastClearance(view, onChange) {
		const doc = view.document;
		const observer = typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(measure);
		const mutations = new view.MutationObserver(measure);
		const observed = /* @__PURE__ */ new WeakSet();
		function measure() {
			doc.querySelectorAll(TOAST_BARS).forEach((bar) => {
				if (!observed.has(bar)) {
					observed.add(bar);
					observer === null || observer === void 0 || observer.observe(bar);
				}
			});
			onChange(getToastClearance(doc));
		}
		measure();
		mutations.observe(doc.body, {
			childList: true,
			subtree: true
		});
		view.addEventListener("resize", measure, { passive: true });
		view.addEventListener("scroll", measure, {
			capture: true,
			passive: true
		});
		return () => {
			observer === null || observer === void 0 || observer.disconnect();
			mutations.disconnect();
			view.removeEventListener("resize", measure);
			view.removeEventListener("scroll", measure, { capture: true });
		};
	}
	/** Drawn once by `GridProvider`. */
	function Toaster() {
		const t = useT();
		const items = react.useSyncExternalStore(subscribeToasts, getToasts, getToasts);
		const regionRef = react.useRef(null);
		const [clearance, setClearance] = react.useState(0);
		const hasItems = items.length > 0;
		const isHoveredRef = react.useRef(false);
		useIsoLayoutEffect(() => {
			var _regionRef$current;
			const doc = (_regionRef$current = regionRef.current) === null || _regionRef$current === void 0 ? void 0 : _regionRef$current.ownerDocument;
			const view = doc === null || doc === void 0 ? void 0 : doc.defaultView;
			if (!doc || !view || !hasItems) return;
			return watchToastClearance(view, setClearance);
		}, [hasItems]);
		function updateHold(isFocused) {
			holdToasts(isHoveredRef.current || isFocused);
		}
		function isFocusInside() {
			const region = regionRef.current;
			return Boolean(region === null || region === void 0 ? void 0 : region.contains(region.ownerDocument.activeElement));
		}
		useIsoLayoutEffect(() => {
			isHoveredRef.current = false;
			updateHold(isFocusInside());
		}, [items]);
		useIsoLayoutEffect(() => () => {
			holdToasts(false);
		}, []);
		function onPointerMove(event) {
			if (event.pointerType !== "touch") {
				isHoveredRef.current = true;
				updateHold(isFocusInside());
			}
		}
		function onPointerLeave() {
			isHoveredRef.current = false;
			updateHold(isFocusInside());
		}
		function onFocus() {
			updateHold(true);
		}
		function onBlur(event) {
			updateHold(event.currentTarget.contains(event.relatedTarget));
		}
		function renderToast(item) {
			const tone = item.tone;
			const description = item.description;
			const title = item.title;
			const { action } = item;
			function onActionClick() {
				action === null || action === void 0 || action.onClick();
				closeToast(item.id);
			}
			function onCloseClick() {
				closeToast(item.id);
			}
			return h("div", {
				key: item.id,
				className: cx("gds-toast", "gds-toast--" + tone),
				role: tone === "danger" ? "alert" : "status"
			}, tone !== "neutral" && h(Icon, { name: ALERT_ICON[tone] }), h("div", { className: "gds-toast-body" }, h("strong", { className: "gds-toast-title" }, title), description && h("div", { className: "gds-toast-desc" }, description)), action && h(Button, {
				size: "sm",
				onClick: onActionClick
			}, action.label), h("button", {
				"aria-label": t("toast.dismiss"),
				className: "gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon",
				type: "button",
				onClick: onCloseClick
			}, h(Icon, { name: "close" })));
		}
		return h("div", {
			"aria-label": t("toast.region"),
			className: cx("gds-toaster", clearance > 0 && "is-raised"),
			ref: regionRef,
			role: "region",
			style: clearance > 0 ? { bottom: clearance } : void 0,
			onBlur,
			onFocus,
			onPointerLeave,
			onPointerMove
		}, items.map(renderToast));
	}
	// packages/react/src/shared/brazil.ts
	const MasksCtx = react.createContext(null);
	// packages/react/src/components/GridProvider/GridProvider.ts
	function FeedbackHost() {
		if (!useActiveHost()) return null;
		return h(react.Fragment, null, h(ConfirmHost), h(Toaster));
	}
	function GridProvider(props) {
		const { children, linkComponent, locale, masks, shortcuts, strings } = props;
		const parentLink = react.useContext(LinkCtx);
		const parentMasks = react.useContext(MasksCtx);
		const hasOuterHost = react.useContext(HostCtx);
		const parentShortcuts = react.useContext(ShortcutsCtx);
		const stringsValue = react.useMemo(() => {
			return {
				locale,
				strings: strings || null
			};
		}, [strings, locale]);
		const masksValue = react.useMemo(() => {
			if (masks) return {
				...parentMasks,
				...masks
			};
			return parentMasks;
		}, [masks, parentMasks]);
		const shortcutsValue = react.useMemo(() => {
			if (shortcuts) return {
				...parentShortcuts,
				...shortcuts
			};
			return parentShortcuts;
		}, [shortcuts, parentShortcuts]);
		return h(LinkCtx.Provider, { value: linkComponent !== null && linkComponent !== void 0 ? linkComponent : parentLink }, h(MasksCtx.Provider, { value: masksValue }, h(StringsCtx.Provider, { value: stringsValue }, h(ShortcutsCtx.Provider, { value: shortcutsValue }, h(HostCtx.Provider, { value: true }, children), !hasOuterHost && h(FeedbackHost)))));
	}
	// packages/react/src/components/HoldButton/HoldButton.ts
	function isHoldActionKey(event) {
		return event.key === " " || event.key === "Enter";
	}
	function getHoldHandler(name, userHandler, handler) {
		const isGuarded = name === "onPointerDown" || name === "onKeyDown";
		function onEvent(event) {
			userHandler === null || userHandler === void 0 || userHandler(event);
			if (!event.defaultPrevented || !isGuarded) handler(event);
		}
		return onEvent;
	}
	function HoldButton(props) {
		const { children, className, defaultPressed: defaultPressedProp, disabled: isDisabled, holdThreshold, icon, pressed, pressedIcon, releaseDelay: releaseDelayProp, size: sizeProp, tone, variant: variantProp, onBlur, onKeyDown, onKeyUp, onPointerCancel, onPointerDown, onPointerUp, onPressedChange, ...rest } = props;
		const defaultPressed = Boolean(defaultPressedProp);
		const releaseDelay = releaseDelayProp || 0;
		const size = sizeProp || "md";
		const variant = variantProp || "secondary";
		const t = useT();
		const helpId = useId();
		const [isPressed, setIsPressed] = useControlled(pressed, defaultPressed);
		const state = useRef({
			downAt: 0,
			end: null,
			isDown: false,
			isPressed,
			isWaiting: false,
			onPressedChange,
			releaseTimer: 0,
			shouldSkipClick: false,
			wasPressed: false
		}).current;
		const threshold = holdThreshold !== null && holdThreshold !== void 0 ? holdThreshold : 300;
		state.isPressed = isPressed;
		state.onPressedChange = onPressedChange;
		function setPressed(value, how) {
			state.isPressed = value;
			setIsPressed(value);
			onPressedChange === null || onPressedChange === void 0 || onPressedChange(value, how);
		}
		function start() {
			if (state.isDown) return;
			clearTimeout(state.releaseTimer);
			state.isWaiting = false;
			state.isDown = true;
			state.wasPressed = state.isPressed;
			state.downAt = Date.now();
			if (!state.isPressed) setPressed(true, "press");
		}
		function end(isCancel) {
			if (!state.isDown) return;
			state.isDown = false;
			if (state.wasPressed) {
				if (!isCancel) setPressed(false, "latch");
				return;
			}
			if (isCancel) {
				setPressed(false, "cancel");
				return;
			}
			if (Date.now() - state.downAt < threshold) {
				onPressedChange === null || onPressedChange === void 0 || onPressedChange(true, "latch");
				return;
			}
			if (releaseDelay > 0) {
				state.isWaiting = true;
				state.releaseTimer = setTimeout(() => {
					state.isWaiting = false;
					setPressed(false, "hold");
				}, releaseDelay);
				return;
			}
			setPressed(false, "hold");
		}
		state.end = end;
		useEffect(() => {
			function release() {
				if (state.isDown && state.end) state.end(true);
			}
			function onVisibilityChange() {
				if (document.visibilityState === "hidden") release();
			}
			window.addEventListener("blur", release);
			document.addEventListener("visibilitychange", onVisibilityChange);
			return () => {
				window.removeEventListener("blur", release);
				document.removeEventListener("visibilitychange", onVisibilityChange);
				clearTimeout(state.releaseTimer);
				const callback = state.onPressedChange;
				const isCancelled = state.isDown && !state.wasPressed;
				if (callback && state.isWaiting) callback(false, "hold");
				else if (callback && isCancelled) callback(false, "cancel");
			};
		}, []);
		function onPress(event) {
			if (!(event.button === 0) || isDisabled) return;
			if (event.currentTarget.setPointerCapture) try {
				event.currentTarget.setPointerCapture(event.pointerId);
			} catch (_unused) {}
			start();
		}
		function onRelease() {
			if (state.isDown) {
				state.shouldSkipClick = true;
				setTimeout(() => {
					state.shouldSkipClick = false;
				}, 0);
			}
			end(false);
		}
		function onAbort() {
			end(true);
		}
		function onKeyPress(event) {
			if (!isHoldActionKey(event)) return;
			event.preventDefault();
			if (!event.repeat && !isDisabled) start();
		}
		function onKeyRelease(event) {
			if (!isHoldActionKey(event)) return;
			event.preventDefault();
			end(false);
		}
		function onFocusLost() {
			if (state.isDown) end(true);
		}
		function onClick() {
			if (state.shouldSkipClick) {
				state.shouldSkipClick = false;
				return;
			}
			if (!isDisabled) setPressed(!state.isPressed, "latch");
		}
		const shownIcon = isPressed && pressedIcon ? pressedIcon : icon;
		const buttonProps = {
			type: "button",
			...rest,
			"aria-describedby": helpId,
			"aria-pressed": isPressed,
			className: cx("gds-btn gds-hold", `gds-btn--${variant}`, `gds-btn--${size}`, tone === "danger" && "gds-btn--danger", className, !children && "gds-btn--icon"),
			disabled: isDisabled,
			onBlur: getHoldHandler("onBlur", onBlur, onFocusLost),
			onClick,
			onKeyDown: getHoldHandler("onKeyDown", onKeyDown, onKeyPress),
			onKeyUp: getHoldHandler("onKeyUp", onKeyUp, onKeyRelease),
			onPointerCancel: getHoldHandler("onPointerCancel", onPointerCancel, onAbort),
			onPointerDown: getHoldHandler("onPointerDown", onPointerDown, onPress),
			onPointerUp: getHoldHandler("onPointerUp", onPointerUp, onRelease)
		};
		return h(react.Fragment, null, h("button", buttonProps, shownIcon && h(Icon, { name: shownIcon }), children), h("span", {
			className: "gds-sr",
			id: helpId
		}, t("hold.help")));
	}
	// packages/react/src/components/HoverCard/HoverCard.ts
	const HoverCardTrigger = createOverlayTrigger("HoverCardTrigger");
	function HoverCardContent(props) {
		return h(react.Fragment, null, props.children);
	}
	let shown = null;
	function claim(next) {
		const previous = shown;
		shown = next;
		if (previous && previous.id !== next.id) previous.close();
	}
	function release(id) {
		if ((shown === null || shown === void 0 ? void 0 : shown.id) === id) shown = null;
	}
	function HoverCardField(props, ref) {
		var _findPart;
		const { align, children, className, closeDelay, defaultOpen, open, openDelay, width, onClose, onOpen } = props;
		const autoId = useId();
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose,
			onOpen
		});
		const triggerChild = (_findPart = findPart(children, HoverCardTrigger)) === null || _findPart === void 0 ? void 0 : _findPart.props.children;
		const content = findPart(children, HoverCardContent);
		const wrapRef = useRef(null);
		const timerRef = useRef(0);
		const openAfter = openDelay !== null && openDelay !== void 0 ? openDelay : 700;
		const closeAfter = closeDelay !== null && closeDelay !== void 0 ? closeDelay : 300;
		warnLooseParts("HoverCard", children, [HoverCardTrigger, HoverCardContent], [HoverCardTrigger, HoverCardContent]);
		if (!react.isValidElement(triggerChild)) warnOnce("HoverCard:trigger", "HoverCard has no trigger. Put one element in HoverCard.Trigger.");
		useOpenHandle(ref, setOpen);
		usePlacement(() => {
			var _wrapRef$current$quer, _wrapRef$current;
			return (_wrapRef$current$quer = (_wrapRef$current = wrapRef.current) === null || _wrapRef$current === void 0 ? void 0 : _wrapRef$current.querySelector(".gds-hovercard")) !== null && _wrapRef$current$quer !== void 0 ? _wrapRef$current$quer : null;
		}, isOpen);
		useEffect(() => {
			return () => {
				clearTimeout(timerRef.current);
				release(autoId);
			};
		}, [autoId]);
		useEffect(() => {
			if (isOpen) claim({
				id: autoId,
				close
			});
			else release(autoId);
		}, [autoId, isOpen]);
		function close() {
			clearTimeout(timerRef.current);
			setOpen(false);
		}
		function scheduleOpen(next, delay) {
			clearTimeout(timerRef.current);
			timerRef.current = setTimeout(() => setOpen(next), delay);
		}
		function onPointer(event, next) {
			if (event.pointerType !== "touch") scheduleOpen(next, next ? openAfter : closeAfter);
		}
		function onPointerEnter(event) {
			onPointer(event, true);
		}
		function onPointerLeave(event) {
			onPointer(event, false);
		}
		function onFocus() {
			scheduleOpen(true, openAfter);
		}
		function onBlur(event) {
			const wrapper = wrapRef.current;
			const next = event.relatedTarget instanceof Node ? event.relatedTarget : null;
			if (wrapper && !wrapper.contains(next)) scheduleOpen(false, closeAfter);
		}
		function onKeyDown(event) {
			if (event.key === "Escape" && isOpen) {
				event.stopPropagation();
				close();
			}
		}
		return h("span", {
			ref: wrapRef,
			className: "gds-pop-wrap gds-inline",
			onBlur,
			onFocus,
			onKeyDown,
			onPointerEnter,
			onPointerLeave
		}, react.isValidElement(triggerChild) && react.cloneElement(triggerChild, { "aria-describedby": isOpen ? autoId : void 0 }), isOpen && h("div", {
			className: cx("gds-pop gds-hovercard", align === "end" && "is-end", className),
			id: autoId,
			style: width ? { width } : void 0
		}, content === null || content === void 0 ? void 0 : content.props.children));
	}
	const HoverCardBase = react.forwardRef(HoverCardField);
	const HoverCard = Object.assign(HoverCardBase, {
		Content: HoverCardContent,
		Trigger: HoverCardTrigger
	});
	// packages/react/src/shared/check.ts
	function getCheckStyle(minWidth) {
		if (!minWidth) return;
		return { "--gds-min": `${minWidth}px` };
	}
	function renderCheckText(option) {
		const label = h("span", { className: "gds-check-label" }, option.label);
		if (!option.description) return label;
		return h("span", { className: "gds-check-text" }, label, h("span", { className: "gds-check-desc" }, option.description));
	}
	function checkGroup(props, ref, config) {
		const { autoFocus, disabled, label, layout, locked, minWidth, name, options: optionsProp, orientation, required } = props;
		const { isOn, multiple, toggle } = config;
		const options = optionsProp || [];
		const id = inputId(props);
		const autoName = useId();
		const groupName = name || autoName;
		const isCells = layout === "cells";
		const isFrozen = locked || disabled;
		const stop = inputGroupStop(options, isOn);
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (locked) inputLockKeys(event);
		}
		function renderOption(option, index) {
			const isDisabled = option.disabled || disabled;
			const isStop = index === stop;
			function onChange() {
				if (isFrozen) return;
				toggle(option.value);
			}
			return h("label", {
				key: option.value,
				className: cx(isCells ? "gds-check-cell" : "gds-check", isDisabled && "is-disabled")
			}, h("input", {
				ref: isStop ? ref : void 0,
				"aria-readonly": multiple && locked || void 0,
				autoFocus: isStop ? autoFocus : void 0,
				checked: isOn(option.value),
				className: "gds-check-input",
				disabled: isDisabled || void 0,
				name: groupName,
				type: multiple ? "checkbox" : "radio",
				value: option.value,
				onChange
			}), h("span", {
				"aria-hidden": true,
				className: multiple ? "gds-check-box" : "gds-radio-dot"
			}, multiple && h(Icon, {
				className: "gds-check-mark",
				name: "check",
				size: 12
			})), renderCheckText(option));
		}
		const items = options.map(renderOption);
		const group = h("fieldset", {
			...inputGroupAttrs(props, id),
			"aria-readonly": !multiple && locked || void 0,
			"aria-required": !multiple && required || void 0,
			className: cx("gds-check-group", !isCells && orientation === "horizontal" && "is-row"),
			role: multiple ? void 0 : "radiogroup",
			onKeyDown
		}, label && h("legend", { className: "gds-label" }, label), isCells ? h("div", {
			className: "gds-check-cells",
			style: getCheckStyle(minWidth)
		}, items) : items);
		return inputWrap({
			...props,
			label: null
		}, id, group);
	}
	// packages/react/src/components/InputCheckbox/InputCheckbox.ts
	function InputCheckboxField(props, ref) {
		const { defaultValue = false, disabled, label, locked, value: valueProp, onValueChange } = props;
		const id = inputId(props);
		const [value, setValue] = useControlled(valueProp, defaultValue);
		const ownRef = useRef(null);
		const setRef = inputRef(ref, ownRef);
		const isFrozen = locked || disabled;
		const isIndeterminate = value === null || value === void 0;
		useEffect(() => {
			if (ownRef.current) ownRef.current.indeterminate = isIndeterminate;
		});
		function onChange(event) {
			if (isFrozen) {
				event.target.indeterminate = isIndeterminate;
				return;
			}
			const next = value !== true;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		const box = h("label", {
			className: cx("gds-check", disabled && "is-disabled"),
			htmlFor: id
		}, h("input", {
			...inputAttrs(props, id),
			ref: setRef,
			"aria-checked": isIndeterminate ? "mixed" : void 0,
			checked: value === true,
			className: "gds-check-input",
			placeholder: void 0,
			readOnly: void 0,
			type: "checkbox",
			onChange: inputChain(props, "onChange", onChange)
		}), h("span", {
			"aria-hidden": true,
			className: "gds-check-box"
		}, h(Icon, {
			className: "gds-check-mark",
			name: "check",
			size: 12
		}), h("span", { className: "gds-check-dash" })), label && h("span", { className: "gds-check-label" }, label));
		return inputWrap({
			...props,
			label: null
		}, id, box);
	}
	function InputCheckboxGroupField(props, ref) {
		const { defaultValue, value: controlledValue, onValueChange } = props;
		const [value, setValue] = useControlled(controlledValue, defaultValue !== null && defaultValue !== void 0 ? defaultValue : []);
		function toggle(optionValue) {
			const next = value.includes(optionValue) ? value.filter((item) => item !== optionValue) : value.concat(optionValue);
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		return checkGroup(props, ref, {
			isOn: (optionValue) => value.includes(optionValue),
			multiple: true,
			toggle
		});
	}
	const InputCheckboxSingle = inputField(InputCheckboxField, {
		empty: false,
		pick: true
	});
	const InputCheckboxGroup = inputField(InputCheckboxGroupField, {
		empty: [],
		pick: true
	});
	const InputCheckbox = react.forwardRef(function InputCheckbox(props, ref) {
		if (props.options) return h(InputCheckboxGroup, {
			...props,
			ref
		});
		return h(InputCheckboxSingle, {
			...props,
			ref
		});
	});
	Input.Checkbox = InputCheckbox;
	// packages/web/src/color.ts
	const COLOR_HEX = /^#[0-9a-f]{6}$/i;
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
	function getColorChannel(color, offset) {
		const sector = (offset + color.h / 60) % 6;
		return color.v - color.v * color.s * Math.max(0, Math.min(sector, 4 - sector, 1));
	}
	function colorHsv(hex) {
		const number = parseInt(hex.slice(1), 16);
		const red = (number >> 16 & 255) / 255;
		const green = (number >> 8 & 255) / 255;
		const blue = (number & 255) / 255;
		const max = Math.max(red, green, blue);
		const delta = max - Math.min(red, green, blue);
		let hue = 0;
		if (delta) {
			if (max === red) hue = (green - blue) / delta % 6;
			else if (max === green) hue = (blue - red) / delta + 2;
			else hue = (red - green) / delta + 4;
			hue *= 60;
			if (hue < 0) hue += 360;
		}
		return {
			h: hue,
			s: max ? delta / max : 0,
			v: max
		};
	}
	function colorHex(color) {
		const channels = [
			getColorChannel(color, 5),
			getColorChannel(color, 3),
			getColorChannel(color, 1)
		];
		let hex = "#";
		for (const channel of channels) {
			const part = Math.round(channel * 255).toString(16);
			hex += part.length < 2 ? "0" + part : part;
		}
		return hex;
	}
	function colorNorm(value, fallback) {
		let text = typeof value === "string" ? value.trim().toLowerCase() : "";
		if (/^#[0-9a-f]{3}$/.test(text)) text = "#" + text.charAt(1) + text.charAt(1) + text.charAt(2) + text.charAt(2) + text.charAt(3) + text.charAt(3);
		return COLOR_HEX.test(text) ? text : fallback;
	}
	// packages/react/src/shared/pickers.ts
	function pickerState(props, ref, onShow, onShut) {
		const isFrozen = Boolean(props.locked || props.disabled);
		const anchor = useAnchor({
			defaultOpen: props.defaultOpen,
			frozen: isFrozen,
			open: props.open,
			onClose: props.onClose,
			onOpen: props.onOpen
		});
		const setRef = inputRef(ref, anchor.trigger);
		const isOpen = anchor.open;
		const seenRef = useRef(isOpen);
		function toggle() {
			anchor.toggle();
		}
		function close() {
			anchor.close();
		}
		useIsoLayoutEffect(() => {
			if (isOpen === seenRef.current) return;
			seenRef.current = isOpen;
			if (isOpen) onShow === null || onShow === void 0 || onShow();
			else {
				anchor.user.current = false;
				onShut === null || onShut === void 0 || onShut();
			}
		}, [isOpen]);
		return {
			btn: anchor.trigger,
			close,
			frozen: isFrozen,
			open: isOpen,
			props: anchor.props,
			setRef,
			show: anchor.show,
			shut: anchor.hide,
			toggle,
			user: anchor.user,
			wrap: anchor.wrap
		};
	}
	function pickerAttrs(props, id) {
		return {
			...inputAttrs(props, id, {}),
			"aria-required": props.required || void 0,
			autoComplete: void 0,
			maxLength: void 0,
			minLength: void 0,
			name: void 0,
			placeholder: void 0,
			readOnly: void 0,
			required: void 0
		};
	}
	function pickerTrigger(props, id, state, body, icon, clear) {
		const attrs = pickerAttrs(props, id);
		const onClick = inputChain(props, "onClick", state.toggle);
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (event.defaultPrevented || state.frozen) return;
			const { key } = event;
			const isOpenKey = key === "ArrowDown" && !state.open;
			const canClear = Boolean(clear) && (key === "Delete" || key === "Backspace");
			if (isOpenKey) {
				event.preventDefault();
				state.show();
			} else if (clear && canClear) {
				event.preventDefault();
				clear();
			}
		}
		const triggerAttrs = {
			...attrs,
			ref: state.setRef,
			"aria-controls": state.open ? id + "-pop" : void 0,
			"aria-expanded": state.open,
			"aria-haspopup": "dialog",
			className: "gds-input gds-trigger",
			role: "combobox",
			type: "button",
			onClick,
			onKeyDown
		};
		return h("button", triggerAttrs, body, h(Icon, { name: icon }));
	}
	function pickerShell(props, id, state, trigger, pop, trail, hidden) {
		const prefix = props.prefix ? inputAddon(props.prefix) : null;
		const suffix = props.suffix ? inputAddon(props.suffix) : null;
		const box = h("div", {
			...state.props,
			ref: state.wrap,
			className: "gds-pop-wrap"
		}, trigger, pop);
		const affix = h("div", { className: "gds-affix" }, prefix, box, suffix, trail);
		return inputWrap(props, id, h(react.Fragment, null, affix, hidden));
	}
	function pickerName(props, id, fallback) {
		if (props["aria-label"]) return { "aria-label": props["aria-label"] };
		if (props.label) return { "aria-labelledby": id + "-label" };
		return { "aria-label": fallback };
	}
	function pickerClear(label, onClick) {
		return h(IconButton, {
			"aria-label": label,
			icon: "close",
			onClick
		});
	}
	// packages/react/src/components/InputColor/InputColor.ts
	const INPUT_COLOR_DEFAULT = "#111111";
	const INPUT_COLOR_AREA_STEPS = {
		ArrowDown: [0, -1],
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, 1]
	};
	const INPUT_COLOR_HUE_STEPS = {
		ArrowDown: -1,
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: 1
	};
	function getInputColorDrag(ref, handler) {
		function onPointerDown(event) {
			if (!ref.current) return;
			ref.current.setPointerCapture(event.pointerId);
			handler(event, ref.current.getBoundingClientRect());
		}
		function onPointerMove(event) {
			const isPressed = (event.buttons & 1) !== 0;
			if (ref.current && isPressed) handler(event, ref.current.getBoundingClientRect());
		}
		return {
			onPointerDown,
			onPointerMove
		};
	}
	function InputColorField(props, ref) {
		const { defaultValue, disabled, locked, name, presets, value: controlledValue, onValueChange } = props;
		const t = useT();
		const id = inputId(props);
		const state = pickerState(props, ref);
		const [rawValue, setValue] = useControlled(controlledValue, colorNorm(defaultValue, INPUT_COLOR_DEFAULT));
		const value = colorNorm(rawValue, INPUT_COLOR_DEFAULT);
		const [hsv, setHsv] = useState(() => colorHsv(value));
		const [text, setText] = useState(value);
		const areaRef = useRef(null);
		const hueRef = useRef(null);
		const hueColor = colorHex({
			h: hsv.h,
			s: 1,
			v: 1
		});
		const saturation = Math.round(hsv.s * 100);
		const brightness = Math.round(hsv.v * 100);
		useEffect(() => {
			if (value !== colorHex(hsv)) {
				const nextHsv = colorHsv(value);
				setHsv(nextHsv);
			}
			setText(value);
		}, [value]);
		function commit(color) {
			if (locked) return;
			const hex = colorHex(color);
			setHsv(color);
			setValue(hex);
			setText(hex);
			onValueChange === null || onValueChange === void 0 || onValueChange(hex);
		}
		function onArea(event, rect) {
			commit({
				h: hsv.h,
				s: clamp((event.clientX - rect.left) / rect.width),
				v: 1 - clamp((event.clientY - rect.top) / rect.height)
			});
		}
		function onHue(event, rect) {
			const position = clamp((event.clientX - rect.left) / rect.width);
			commit({
				h: Math.min(359.9, position * 360),
				s: hsv.s,
				v: hsv.v
			});
		}
		function onAreaKeyDown(event) {
			const step = INPUT_COLOR_AREA_STEPS[event.key];
			if (!step) return;
			event.preventDefault();
			const amount = event.shiftKey ? .1 : .01;
			commit({
				h: hsv.h,
				s: clamp(hsv.s + step[0] * amount),
				v: clamp(hsv.v + step[1] * amount)
			});
		}
		function onHueKeyDown(event) {
			const step = INPUT_COLOR_HUE_STEPS[event.key];
			if (!step) return;
			event.preventDefault();
			const amount = event.shiftKey ? 10 : 1;
			commit({
				h: (hsv.h + step * amount + 360) % 360,
				s: hsv.s,
				v: hsv.v
			});
		}
		function onHexChange(event) {
			const typed = event.target.value;
			const hex = typed.charAt(0) === "#" ? typed : `#${typed}`;
			setText(typed);
			if (COLOR_HEX.test(hex)) commit(colorHsv(hex));
		}
		function onHexBlur() {
			setText(value);
		}
		function renderPreset(color) {
			function onClick() {
				commit(colorHsv(color));
			}
			const isPressed = colorNorm(color, "") === value;
			return h("button", {
				key: color,
				"aria-label": color,
				"aria-pressed": isPressed,
				className: "gds-color-preset",
				style: { background: color },
				type: "button",
				onClick
			}, isPressed && h("span", {
				"aria-hidden": true,
				className: "gds-color-mark"
			}, h(Icon, {
				name: "check",
				size: 14
			})));
		}
		const areaDrag = getInputColorDrag(areaRef, onArea);
		const hueDrag = getInputColorDrag(hueRef, onHue);
		const swatch = h("span", {
			className: "gds-swatch",
			style: { background: value }
		});
		const trigger = pickerTrigger(props, id, state, h("span", { className: "gds-color-val" }, swatch, h("span", { className: "gds-mono" }, value)), "caret");
		const popName = pickerName(props, id, t("colorPicker.label"));
		const areaValueText = t("colorPicker.areaValue", {
			s: saturation,
			v: brightness
		});
		return pickerShell(props, id, state, trigger, state.open && h("div", {
			...popName,
			className: "gds-pop gds-color",
			id: `${id}-pop`,
			role: "dialog"
		}, h("div", {
			...areaDrag,
			ref: areaRef,
			"aria-label": t("colorPicker.area"),
			"aria-valuemax": 100,
			"aria-valuemin": 0,
			"aria-valuenow": saturation,
			"aria-valuetext": areaValueText,
			className: "gds-color-area",
			role: "slider",
			style: { backgroundColor: hueColor },
			tabIndex: 0,
			onKeyDown: onAreaKeyDown
		}, h("span", {
			className: "gds-color-thumb",
			style: {
				background: value,
				left: `${hsv.s * 100}%`,
				top: `${(1 - hsv.v) * 100}%`
			}
		})), h("div", {
			...hueDrag,
			ref: hueRef,
			"aria-label": t("colorPicker.hue"),
			"aria-valuemax": 360,
			"aria-valuemin": 0,
			"aria-valuenow": Math.round(hsv.h),
			className: "gds-color-hue",
			role: "slider",
			tabIndex: 0,
			onKeyDown: onHueKeyDown
		}, h("span", {
			className: "gds-color-thumb gds-color-thumb--bar",
			style: {
				background: hueColor,
				left: `${hsv.h / 360 * 100}%`
			}
		})), h("div", { className: "gds-color-presets" }, (presets || COLOR_PRESETS).map(renderPreset)), h("input", {
			"aria-label": t("colorPicker.hex"),
			className: "gds-input gds-mono",
			spellCheck: false,
			value: text,
			onBlur: onHexBlur,
			onChange: onHexChange
		})), null, inputHidden(name, value, disabled));
	}
	const InputColor = inputField(InputColorField, {
		empty: INPUT_COLOR_DEFAULT,
		pick: true
	});
	Input.Color = InputColor;
	// packages/react/src/shared/options.ts
	/** The options of each section together, sections in the order they first appear. */
	function orderInputOptions(options) {
		const sections = /* @__PURE__ */ new Map();
		for (const option of options) {
			var _option$group;
			const key = (_option$group = option.group) !== null && _option$group !== void 0 ? _option$group : "";
			const section = sections.get(key);
			if (section) section.push(option);
			else sections.set(key, [option]);
		}
		return Array.from(sections.values()).flat();
	}
	function isInputOptionMatch(option, search) {
		var _option$description, _option$keywords;
		return [
			option.label,
			(_option$description = option.description) !== null && _option$description !== void 0 ? _option$description : "",
			...(_option$keywords = option.keywords) !== null && _option$keywords !== void 0 ? _option$keywords : []
		].some((text) => norm(text).indexOf(search) >= 0);
	}
	function renderInputOptionMark(text, search) {
		const index = search ? norm(text).indexOf(search) : -1;
		if (index < 0) return text;
		const end = index + search.length;
		const before = text.slice(0, index);
		const match = text.slice(index, end);
		const after = text.slice(end);
		return [
			before,
			h("mark", {
				key: "m",
				className: "gds-match"
			}, match),
			after
		];
	}
	/**
	* Custom content for an option or the chosen value: it is hidden from assistive tech, which gets
	* the plain label instead.
	*/
	function renderInputOptionMask(content, label) {
		return [h("span", {
			key: "c",
			"aria-hidden": true,
			className: "gds-option-custom"
		}, content), h("span", {
			key: "l",
			className: "gds-sr"
		}, label)];
	}
	function renderInputOptionBody(option, id, custom, search = "") {
		const labelId = `${id}-label`;
		const descriptionId = option.description ? `${id}-desc` : void 0;
		if (custom !== void 0) return {
			attrs: {
				"aria-describedby": descriptionId,
				"aria-label": option.label
			},
			content: [h("span", {
				key: "c",
				"aria-hidden": true,
				className: "gds-option-custom"
			}, custom), descriptionId && h("span", {
				key: "d",
				className: "gds-sr",
				id: descriptionId
			}, option.description)]
		};
		const lead = option.icon && h("span", {
			key: "i",
			className: "gds-option-lead"
		}, renderIcon(option.icon));
		const label = renderInputOptionMark(option.label, search);
		if (!descriptionId) return {
			attrs: {},
			content: [lead, h("span", {
				key: "t",
				className: "gds-option-text"
			}, label)]
		};
		return {
			attrs: {
				"aria-describedby": descriptionId,
				"aria-labelledby": labelId
			},
			content: [lead, h("span", {
				key: "t",
				className: "gds-option-text"
			}, h("span", { id: labelId }, label), h("span", {
				className: "gds-option-desc",
				id: descriptionId
			}, option.description))]
		};
	}
	/** The options of a listbox, already ordered, with a labelled group around each section. */
	function renderInputOptions(options, id, renderOption) {
		const items = options.map(renderOption);
		const nodes = [];
		let start = 0;
		while (start < options.length) {
			const group = options[start].group;
			let end = start + 1;
			while (end < options.length && options[end].group === group) end++;
			if (group) {
				const labelId = `${id}-g${start}`;
				nodes.push(h("li", {
					key: "group:" + group,
					className: "gds-option-group",
					role: "presentation"
				}, h("div", {
					className: "gds-menu-label",
					id: labelId
				}, group), h("ul", {
					"aria-labelledby": labelId,
					role: "group"
				}, items.slice(start, end))));
			} else nodes.push(...items.slice(start, end));
			start = end;
		}
		return nodes;
	}
	/** Scrolls the list only as far as needed to show the option, with its section name when it is the first. */
	function scrollInputOptionActive(list, id) {
		const option = list.querySelector(`[id="${id}"]`);
		if (!option) return;
		const group = !option.previousElementSibling ? option.closest(".gds-option-group") : null;
		const top = (group !== null && group !== void 0 ? group : option).offsetTop;
		const bottom = option.offsetTop + option.offsetHeight;
		if (top < list.scrollTop) list.scrollTop = top;
		else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
	}
	// packages/react/src/components/InputCombobox/InputCombobox.ts
	const InputComboboxEmpty = createPart("InputComboboxEmpty");
	function getInputComboboxShown(options, search, isSelectedQuery) {
		if (!search || isSelectedQuery) return options;
		return options.filter((option) => isInputOptionMatch(option, search));
	}
	function InputComboboxField(props, ref) {
		var _ref;
		const { children, defaultOpen, defaultQuery, defaultValue: defaultValueProp, disabled, locked, name, open, options: optionsProp, value: controlledValue, onClose, onOpen, onValueChange, renderOption, renderValue } = props;
		const defaultValue = defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : null;
		const options = orderInputOptions(optionsProp || []);
		const t = useT();
		const empty = findPart(children, InputComboboxEmpty);
		const id = inputId(props);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const selected = options.find((option) => option.value === value);
		const selectedLabel = selected ? selected.label : null;
		const [query, setQuery] = useState((_ref = defaultQuery !== null && defaultQuery !== void 0 ? defaultQuery : selectedLabel) !== null && _ref !== void 0 ? _ref : "");
		const [isEditing, setIsEditing] = useState(defaultQuery !== void 0);
		const isFrozen = locked || disabled;
		const anchor = useAnchor({
			closeOnBlur: true,
			defaultOpen,
			frozen: isFrozen,
			getTrigger: getInput,
			open,
			onClose,
			onOpen
		});
		const isOpen = anchor.open;
		const [active, setActive] = useState(0);
		const listRef = useRef(null);
		const previousRef = useRef(value);
		const isValueHidden = Boolean(renderValue) && !isEditing;
		const text = isValueHidden ? "" : query;
		const trimmed = text.trim();
		const search = norm(trimmed);
		const isSelectedQuery = Boolean(selected && text === selected.label);
		const shown = getInputComboboxShown(options, search, isSelectedQuery);
		const hasActive = isOpen && Boolean(shown[active]);
		const isMasked = Boolean(isValueHidden && selected);
		const hasValue = value !== null && value !== void 0;
		const isLeadShown = Boolean(!renderValue && (selected === null || selected === void 0 ? void 0 : selected.icon) && query === selectedLabel);
		function getInput() {
			var _anchor$wrap$current$, _anchor$wrap$current;
			return (_anchor$wrap$current$ = (_anchor$wrap$current = anchor.wrap.current) === null || _anchor$wrap$current === void 0 ? void 0 : _anchor$wrap$current.querySelector("input")) !== null && _anchor$wrap$current$ !== void 0 ? _anchor$wrap$current$ : null;
		}
		useIsoLayoutEffect(() => {
			if (previousRef.current === value) return;
			previousRef.current = value;
			setQuery(selectedLabel !== null && selectedLabel !== void 0 ? selectedLabel : "");
			setIsEditing(false);
		}, [value]);
		useEffect(() => {
			const isQueryEmpty = !query;
			const isValueSynced = value === previousRef.current;
			if (selected && isQueryEmpty && isValueSynced) setQuery(selected.label);
		}, [selectedLabel]);
		useEffect(() => {
			const list = listRef.current;
			if (!isOpen || !list) return;
			scrollInputOptionActive(list, `${id}-o${active}`);
		}, [active, isOpen]);
		function change(next) {
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function choose(option) {
			if (!option || option.disabled) return;
			previousRef.current = option.value;
			if (option.value !== value) change(option.value);
			setQuery(option.label);
			setIsEditing(false);
			anchor.hide();
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (isFrozen) return;
			if (isValueHidden && hasValue && (event.key === "Backspace" || event.key === "Delete")) {
				event.preventDefault();
				previousRef.current = null;
				setQuery("");
				change(null);
				return;
			}
			const item = shown[active];
			const nextActive = Math.min(active + 1, shown.length - 1);
			const previousActive = Math.max(active - 1, 0);
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					if (isOpen) setActive(nextActive);
					else {
						anchor.setOpen(true);
						setActive(0);
					}
					break;
				case "ArrowUp":
					event.preventDefault();
					setActive(previousActive);
					break;
				case "Enter":
					if (isOpen && item) {
						event.preventDefault();
						choose(item);
					}
					break;
				case "Escape": if (isOpen) {
					event.preventDefault();
					event.stopPropagation();
					anchor.hide();
				} else setQuery("");
			}
		}
		function onInputChange(event) {
			if (locked) return;
			const typed = event.target.value;
			setQuery(typed);
			setIsEditing(true);
			anchor.setOpen(true);
			setActive(0);
			if (!typed && hasValue) {
				previousRef.current = null;
				change(null);
			}
		}
		function onClick() {
			if (!isFrozen) anchor.setOpen(true);
		}
		function onBlur(event) {
			setQuery(selectedLabel !== null && selectedLabel !== void 0 ? selectedLabel : "");
			setIsEditing(false);
			inputCall(props, "onBlur", event);
		}
		function renderListOption(option, index) {
			const isSelected = option.value === value;
			function onPointerMove() {
				if (!option.disabled) setActive(index);
			}
			function onPointerDown(event) {
				event.preventDefault();
			}
			function onOptionClick() {
				choose(option);
			}
			const optionId = `${id}-o${index}`;
			const body = renderInputOptionBody(option, optionId, renderOption === null || renderOption === void 0 ? void 0 : renderOption(option, {
				query: isSelectedQuery ? "" : trimmed,
				selected: isSelected
			}), isSelectedQuery ? "" : search);
			return h("li", {
				...body.attrs,
				key: option.value,
				"aria-disabled": option.disabled || void 0,
				"aria-selected": isSelected,
				className: cx("gds-option", index === active && "is-active"),
				id: optionId,
				role: "option",
				onClick: onOptionClick,
				onPointerDown,
				onPointerMove
			}, body.content, isSelected && h(Icon, { name: "check" }));
		}
		function renderItems() {
			if (shown.length) return renderInputOptions(shown, id, renderListOption);
			return h("li", {
				className: "gds-option gds-empty",
				role: "presentation"
			}, empty ? empty.props.children : t("combobox.empty"));
		}
		const baseAttrs = inputAttrs(props, id, {
			autoComplete: "off",
			type: "text"
		});
		const describedBy = baseAttrs["aria-describedby"];
		const isRequired = Boolean(baseAttrs.required);
		const valueId = `${id}-v`;
		const attrs = {
			...baseAttrs,
			ref,
			"aria-activedescendant": hasActive ? `${id}-o${active}` : void 0,
			"aria-autocomplete": "list",
			"aria-controls": `${id}-l`,
			"aria-expanded": isOpen,
			"aria-describedby": isMasked ? cx(describedBy, valueId) : describedBy,
			"aria-required": isRequired || void 0,
			className: "gds-input gds-combo-input",
			name: void 0,
			placeholder: isMasked ? void 0 : props.placeholder,
			required: isValueHidden && hasValue ? false : isRequired,
			role: "combobox",
			value: text,
			onBlur,
			onChange: inputChain(props, "onChange", onInputChange),
			onClick: inputChain(props, "onClick", onClick),
			onKeyDown
		};
		const input = h("input", attrs);
		const lead = isLeadShown ? h("span", { className: "gds-combo-icon" }, renderIcon(selected === null || selected === void 0 ? void 0 : selected.icon)) : h(Icon, {
			className: "gds-combo-icon",
			name: "search"
		});
		const combo = h("div", { className: "gds-combo" }, lead, input, isMasked && selected && h("div", {
			"aria-hidden": true,
			className: "gds-combo-value"
		}, renderValue === null || renderValue === void 0 ? void 0 : renderValue(selected)), isMasked && h("span", {
			className: "gds-sr",
			id: valueId
		}, selectedLabel));
		return inputWrap(props, id, h("div", {
			...anchor.props,
			ref: anchor.wrap,
			className: "gds-pop-wrap"
		}, inputBox(props, combo), isOpen && h("ul", {
			ref: listRef,
			className: "gds-pop gds-list",
			id: `${id}-l`,
			role: shown.length ? "listbox" : "presentation"
		}, renderItems()), inputHidden(name, value, disabled)));
	}
	const InputComboboxBase = inputField(InputComboboxField, {
		empty: null,
		pick: true
	});
	const InputCombobox = Object.assign(InputComboboxBase, { Empty: InputComboboxEmpty });
	Input.Combobox = InputCombobox;
	// packages/react/src/components/InputDate/InputDate.ts
	function InputDateField(props, ref) {
		const { defaultValue = null, disabled, locale: localeProp, locked, max, min, name, placeholder, value: controlledValue, weekStart, onValueChange } = props;
		const t = useT();
		const id = inputId(props);
		const locale = useLocale(localeProp);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const selected = fromISO(value);
		const [focus, setFocus] = useState(selected || /* @__PURE__ */ new Date());
		const format = new Intl.DateTimeFormat(locale, {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
		function onShow() {
			setFocus(selected || /* @__PURE__ */ new Date());
		}
		const state = pickerState(props, ref, onShow);
		function commit(next) {
			if (locked) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function clear() {
			commit(null);
		}
		function onSelect(date) {
			commit(toISO(date));
			state.close();
		}
		function onClear() {
			var _state$btn$current;
			clear();
			(_state$btn$current = state.btn.current) === null || _state$btn$current === void 0 || _state$btn$current.focus();
		}
		function getLabel() {
			if (selected) return format.format(selected);
			return placeholder || t("datePicker.placeholder");
		}
		function renderTrail() {
			if (value === null || value === void 0 || state.frozen) return null;
			return pickerClear(t("inputPicker.clear"), onClear);
		}
		const label = getLabel();
		const trigger = pickerTrigger(props, id, state, h("span", { className: selected ? "gds-value gds-tnum" : "gds-placeholder" }, label), "calendar", clear);
		const popName = pickerName(props, id, t("datePicker.label"));
		const minDate = fromISO(min);
		const maxDate = fromISO(max);
		return pickerShell(props, id, state, trigger, state.open && h("div", {
			...popName,
			className: "gds-pop gds-pop--fit",
			id: `${id}-pop`,
			role: "dialog"
		}, h(Calendar, {
			autoFocus: state.user.current,
			focus,
			locale: localeProp,
			max: maxDate,
			min: minDate,
			setFocus,
			value: selected,
			weekStart,
			onClose: state.close,
			onSelect
		})), renderTrail(), inputHidden(name, value, disabled));
	}
	const InputDate = inputField(InputDateField, {
		empty: null,
		pick: true
	});
	Input.Date = InputDate;
	// packages/react/src/components/InputDateRange/InputDateRange.ts
	const INPUT_DATE_RANGE_STEPS = {
		ArrowDown: 7,
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -7
	};
	function isInputDateRangeWide() {
		if (typeof window === "undefined") return true;
		if (!window.matchMedia) return true;
		return window.matchMedia("(min-width: 640px)").matches;
	}
	function isInputDateRangeDayFocused(box) {
		const active = document.activeElement;
		if (!active) return false;
		if (!box.contains(active)) return false;
		return active.classList.contains("gds-day");
	}
	function getInputDateRangeTarget(key, focus, weekStart) {
		const step = INPUT_DATE_RANGE_STEPS[key];
		const weekday = (focus.getDay() - weekStart + 7) % 7;
		if (step !== void 0) return addDays(focus, step);
		if (key === "PageUp") return addMonths(focus, -1);
		if (key === "PageDown") return addMonths(focus, 1);
		if (key === "Home") return addDays(focus, -weekday);
		if (key === "End") return addDays(focus, 6 - weekday);
		return null;
	}
	function InputDateRangeMonth(props) {
		const { focus, hasNext, hasPrev, locale, max, min, month, rangeEnd, rangeStart, weekStart: weekStartProp, onHover, onNav, onPick } = props;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const monthIndex = month.getMonth();
		const first = new Date(month.getFullYear(), monthIndex, 1);
		const lead = (first.getDay() - weekStart + 7) % 7;
		const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const fullFormat = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
		const title = new Intl.DateTimeFormat(locale, {
			month: "long",
			year: "numeric"
		}).format(first);
		const today = /* @__PURE__ */ new Date();
		const cells = [];
		for (let index = 0; index < 42; index++) cells.push(addDays(first, index - lead));
		function renderNav(direction, label, icon) {
			function onClick() {
				onNav(direction);
			}
			return h("button", {
				"aria-label": label,
				className: "gds-btn gds-btn--ghost gds-cal-nav",
				type: "button",
				onClick
			}, h(Icon, { name: icon }));
		}
		function renderWeekday(date, index) {
			return h("div", {
				key: `w${index}`,
				"aria-hidden": true,
				className: "gds-cal-wd"
			}, weekdayFormat.format(date));
		}
		function renderCell(date) {
			if (date.getMonth() !== monthIndex) return h("div", {
				key: toISO(date),
				"aria-hidden": true,
				className: "gds-drp-pad"
			});
			const isStart = sameDay(date, rangeStart);
			const isEnd = sameDay(date, rangeEnd);
			const isInside = rangeStart !== null && date > rangeStart && rangeEnd !== null && date < rangeEnd;
			const isToday = sameDay(date, today);
			const isBeforeMin = Boolean(min && date < min);
			const isAfterMax = Boolean(max && date > max);
			function onClick() {
				onPick(date);
			}
			function onPointerEnter() {
				onHover(date);
			}
			function onPointerLeave() {
				onHover(null);
			}
			return h("button", {
				key: toISO(date),
				"aria-current": isToday ? "date" : void 0,
				"aria-label": fullFormat.format(date),
				"aria-pressed": isStart || isEnd,
				className: cx("gds-day", isInside && "is-range", isToday && "is-today"),
				disabled: isBeforeMin || isAfterMax,
				tabIndex: sameDay(date, focus) ? 0 : -1,
				type: "button",
				onClick,
				onPointerEnter,
				onPointerLeave
			}, date.getDate());
		}
		const spacer = h("span", {
			"aria-hidden": true,
			className: "gds-cal-nav"
		});
		let prevNav = spacer;
		let nextNav = spacer;
		if (hasPrev) prevNav = renderNav(-1, t("calendar.previous"), "left");
		if (hasNext) nextNav = renderNav(1, t("calendar.next"), "right");
		return h("div", { className: "gds-drp-month" }, h("div", { className: "gds-cal-head" }, prevNav, h("div", {
			"aria-live": "polite",
			className: "gds-cal-title"
		}, title), nextNav), h("div", { className: "gds-cal-grid" }, cells.slice(0, 7).map(renderWeekday), cells.map(renderCell)));
	}
	function InputDateRangeField(props, ref) {
		const { defaultValue = null, disabled, locale: localeProp, locked, max, min, name, placeholder, presets: presetsProp, value: controlledValue, weekStart: weekStartProp, onValueChange } = props;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const locale = useLocale(localeProp);
		const id = inputId(props);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const start = value ? fromISO(value.start) : null;
		const end = value ? fromISO(value.end) : null;
		const [isWide, setIsWide] = useState(isInputDateRangeWide);
		const [view, setView] = useState(dateRangeFirst(start || /* @__PURE__ */ new Date()));
		const [focus, setFocusRaw] = useState(start || /* @__PURE__ */ new Date());
		const [anchor, setAnchor] = useState(null);
		const [hover, setHover] = useState(null);
		const monthsRef = useRef(null);
		const state = pickerState(props, ref, onShow, onShut);
		const minDate = fromISO(min);
		const maxDate = fromISO(max);
		const span = isWide ? 1 : 0;
		const format = new Intl.DateTimeFormat(locale, {
			day: "2-digit",
			month: "short",
			year: "numeric"
		});
		useEffect(() => {
			if (!window.matchMedia) return;
			const query = window.matchMedia("(min-width: 640px)");
			function onChange() {
				setIsWide(query.matches);
			}
			query.addEventListener("change", onChange);
			return () => {
				query.removeEventListener("change", onChange);
			};
		}, []);
		useEffect(() => {
			const box = monthsRef.current;
			if (!state.open || !box) return;
			if (!state.user.current && !isInputDateRangeDayFocused(box)) return;
			const button = box.querySelector(".gds-day[tabindex=\"0\"]");
			button === null || button === void 0 || button.focus({ preventScroll: true });
		}, [
			focus.getTime(),
			view.getTime(),
			state.open
		]);
		function onShow() {
			const next = start || /* @__PURE__ */ new Date();
			const nextView = dateRangeFirst(next);
			setFocusRaw(next);
			setView(nextView);
			setAnchor(null);
		}
		function onShut() {
			setAnchor(null);
			setHover(null);
		}
		function reveal(date, current) {
			const index = dateRangeIndex(date);
			const low = dateRangeIndex(current);
			if (index < low) return dateRangeFirst(date);
			if (index > low + span) return dateRangeFirst(addMonths(date, -span));
			return current;
		}
		function getBounded(date) {
			let bounded = date;
			if (minDate && bounded < minDate) bounded = minDate;
			if (maxDate && bounded > maxDate) bounded = maxDate;
			return bounded;
		}
		function setFocus(date) {
			const bounded = getBounded(date);
			const nextView = reveal(bounded, view);
			setFocusRaw(bounded);
			setView(nextView);
		}
		function commit(next) {
			if (locked) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function clear() {
			commit(null);
		}
		function onClear() {
			var _state$btn$current;
			clear();
			(_state$btn$current = state.btn.current) === null || _state$btn$current === void 0 || _state$btn$current.focus();
		}
		function onPick(date) {
			setFocusRaw(date);
			if (!anchor) {
				setAnchor(date);
				return;
			}
			const isForward = anchor < date;
			const from = isForward ? anchor : date;
			const to = isForward ? date : anchor;
			commit({
				start: toISO(from),
				end: toISO(to)
			});
			state.close();
		}
		function onNav(direction) {
			const moved = addMonths(focus, direction);
			const isOutside = Boolean(minDate && moved < minDate) || Boolean(maxDate && moved > maxDate);
			const nextView = addMonths(view, direction);
			let nextFocus = moved;
			if (isOutside) nextFocus = focus;
			setView(nextView);
			setFocusRaw(nextFocus);
		}
		function onKeyDown(event) {
			const target = getInputDateRangeTarget(event.key, focus, weekStart);
			const isDay = event.target instanceof Element && event.target.classList.contains("gds-day");
			if (target && isDay) {
				event.preventDefault();
				setFocus(target);
			}
		}
		function onMonthsPointerLeave() {
			setHover(null);
		}
		function getPresets() {
			if (presetsProp === false) return [];
			return presetsProp || dateRangePresets(t);
		}
		function getLabel() {
			if (start && end) return t("dateRange.to", {
				end: format.format(end),
				start: format.format(start)
			});
			return null;
		}
		function renderPreset(preset) {
			const range = typeof preset.value === "function" ? preset.value() : preset.value;
			const presetStart = fromISO(range.start);
			const presetEnd = fromISO(range.end);
			const isBeforeMin = Boolean(minDate) && (!presetEnd || Boolean(presetEnd && minDate && presetEnd < minDate));
			const isAfterMax = Boolean(maxDate && presetStart && presetStart > maxDate);
			const isSameStart = value !== null && value.start === range.start;
			const isSameEnd = value !== null && value.end === range.end;
			const isActive = isSameStart && isSameEnd;
			function onClick() {
				commit(range);
				state.close();
			}
			return h("button", {
				key: preset.label,
				"aria-pressed": isActive,
				className: "gds-drp-preset",
				disabled: isBeforeMin || isAfterMax,
				type: "button",
				onClick
			}, preset.label);
		}
		function renderTrail() {
			if (value === null || value === void 0 || state.frozen) return null;
			return pickerClear(t("inputPicker.clear"), onClear);
		}
		function renderHidden() {
			var _value$start, _value$end;
			if (!name) return null;
			return [h("input", {
				key: "s",
				disabled: disabled || void 0,
				name: `${name}.start`,
				type: "hidden",
				value: (_value$start = value === null || value === void 0 ? void 0 : value.start) !== null && _value$start !== void 0 ? _value$start : ""
			}), h("input", {
				key: "e",
				disabled: disabled || void 0,
				name: `${name}.end`,
				type: "hidden",
				value: (_value$end = value === null || value === void 0 ? void 0 : value.end) !== null && _value$end !== void 0 ? _value$end : ""
			})];
		}
		let shown = null;
		let rangeStart = start;
		let rangeEnd = end;
		if (anchor) shown = hover || focus;
		if (anchor && shown) {
			const isBefore = shown < anchor;
			rangeStart = isBefore ? shown : anchor;
			rangeEnd = isBefore ? anchor : shown;
		}
		const label = getLabel();
		const panels = [view];
		if (isWide) panels.push(addMonths(dateRangeFirst(view), 1));
		function renderMonth(month, index) {
			return h(InputDateRangeMonth, {
				key: index,
				focus,
				hasNext: index === panels.length - 1,
				hasPrev: index === 0,
				locale,
				max: maxDate,
				min: minDate,
				month,
				rangeEnd,
				rangeStart,
				weekStart: weekStartProp,
				onHover: setHover,
				onNav,
				onPick
			});
		}
		const presets = getPresets();
		const trigger = pickerTrigger(props, id, state, h("span", { className: label ? "gds-value gds-tnum" : "gds-placeholder" }, label || placeholder || t("dateRange.placeholder")), "calendar", clear);
		const popName = pickerName(props, id, t("dateRange.label"));
		return pickerShell(props, id, state, trigger, state.open && h("div", {
			...popName,
			className: "gds-pop gds-pop--fit gds-drp",
			id: `${id}-pop`,
			role: "dialog",
			onKeyDown
		}, presets.length > 0 && h("div", { className: "gds-drp-presets" }, presets.map(renderPreset)), h("div", {
			ref: monthsRef,
			className: "gds-drp-months",
			onPointerLeave: onMonthsPointerLeave
		}, panels.map(renderMonth))), renderTrail(), renderHidden());
	}
	const InputDateRange = inputField(InputDateRangeField, {
		empty: null,
		pick: true
	});
	Input.DateRange = InputDateRange;
	// packages/react/src/components/InputEmail/InputEmail.ts
	const INPUT_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	function isInputEmailValid(value, isMultiple) {
		return (isMultiple ? value.split(",") : [value]).every((email) => INPUT_EMAIL_PATTERN.test(email.trim()));
	}
	function InputEmailField(props, ref) {
		const { multiple } = props;
		const t = useT();
		function check(value) {
			return isInputEmailValid(value, multiple);
		}
		return inputText(props, ref, {
			attrs: {
				autoComplete: "email",
				inputMode: "email",
				multiple: multiple || void 0,
				type: "email"
			},
			check,
			message: t("input.invalidEmail")
		});
	}
	const InputEmail = inputField(InputEmailField, { empty: "" });
	Input.Email = InputEmail;
	// packages/react/src/components/Progress/Progress.ts
	function hasProgressValue(value) {
		return value !== void 0 && value !== null;
	}
	function getProgressPercent(value) {
		if (!hasProgressValue(value)) return;
		return Math.max(0, Math.min(100, value));
	}
	function getProgressBarStyle(percent) {
		if (percent === void 0) return;
		return { width: percent + "%" };
	}
	function Progress(props) {
		const { className, label, tone, value } = props;
		const percent = getProgressPercent(value);
		return h("div", {
			"aria-label": label,
			"aria-valuemax": 100,
			"aria-valuemin": 0,
			"aria-valuenow": percent,
			className: cx("gds-progress", percent === void 0 && "is-indeterminate", tone && "gds-progress--" + tone, className),
			role: "progressbar"
		}, h("div", {
			className: "gds-progress-bar",
			style: getProgressBarStyle(percent)
		}));
	}
	// packages/react/src/components/InputFile/InputFile.ts
	function getInputFileEmpty(props) {
		return props.multiple ? [] : null;
	}
	function hasInputFileTypes(event) {
		const types = event.dataTransfer.types || [];
		return Array.prototype.indexOf.call(types, "Files") >= 0;
	}
	function InputFileField(props, ref) {
		const { accept, defaultValue, disabled, locked, maxFiles, maxSize, multiple, name, progress: progressProp, required, value: controlledValue, layout, onValueChange } = props;
		const progress = progressProp || {};
		const t = useT();
		const id = inputId(props);
		const isMultiple = Boolean(multiple);
		const [value, setValue] = useControlled(controlledValue, defaultValue === void 0 ? isMultiple ? [] : null : defaultValue);
		const files = fileList(value);
		const [rejected, setRejected] = useState([]);
		const [isOver, setIsOver] = useState(false);
		const nativeRef = useRef(null);
		const isCompact = layout === "button";
		const filter = fileAccept(Array.isArray(accept) ? accept.slice() : void 0);
		const isFrozen = locked || disabled;
		function mirror(list) {
			var _element$files;
			const element = nativeRef.current;
			if (!element || typeof DataTransfer === "undefined") return;
			const current = Array.from((_element$files = element.files) !== null && _element$files !== void 0 ? _element$files : []);
			const hasSameLength = current.length === list.length;
			const hasSameFiles = current.every((file, index) => file === list[index]);
			if (hasSameLength && hasSameFiles) return;
			const transfer = new DataTransfer();
			for (const file of list) transfer.items.add(file);
			element.files = transfer.files;
		}
		useEffect(() => {
			mirror(files);
		});
		function commit(next) {
			let result = next;
			if (!isMultiple) result = next[0] || null;
			setValue(result);
			onValueChange === null || onValueChange === void 0 || onValueChange(result);
		}
		function add(list) {
			if (isFrozen) return;
			const base = isMultiple ? files.slice() : [];
			const limit = isMultiple ? maxFiles : 1;
			const sizeLimit = maxSize !== null && maxSize !== void 0 ? maxSize : 1e400;
			const bad = [];
			let added = 0;
			for (const file of Array.from(list)) {
				if (!filter.allows(file)) {
					bad.push(t("fileInput.rejectType", { name: file.name }));
					continue;
				}
				if (file.size > sizeLimit) {
					bad.push(t("fileInput.rejectSize", {
						name: file.name,
						size: fileSize(sizeLimit)
					}));
					continue;
				}
				if (base.some((item) => fileSame(item, file))) continue;
				if (base.length >= (limit !== null && limit !== void 0 ? limit : 1e400)) {
					if (limit === 1) bad.push(t("fileInput.rejectOne", { name: file.name }));
					else bad.push(t("fileInput.rejectLimit", {
						name: file.name,
						n: limit
					}));
					continue;
				}
				base.push(file);
				added++;
			}
			setRejected(bad);
			if (added) commit(base);
		}
		function removeAt(index) {
			if (locked) return;
			setRejected([]);
			commit(files.filter((item, position) => position !== index));
		}
		function onBrowse() {
			if (!isFrozen) {
				var _nativeRef$current;
				(_nativeRef$current = nativeRef.current) === null || _nativeRef$current === void 0 || _nativeRef$current.click();
			}
		}
		function onClearAll() {
			setRejected([]);
			commit([]);
		}
		function onNativeChange(event) {
			var _event$target$files;
			const selected = Array.from((_event$target$files = event.target.files) !== null && _event$target$files !== void 0 ? _event$target$files : []);
			event.target.value = "";
			add(selected);
			mirror(files);
		}
		function onDragEnter(event) {
			if (!hasInputFileTypes(event)) return;
			event.preventDefault();
			if (!isFrozen) setIsOver(true);
		}
		function onDragOver(event) {
			if (!hasInputFileTypes(event)) return;
			event.preventDefault();
			event.dataTransfer.dropEffect = isFrozen ? "none" : "copy";
			if (!isFrozen) setIsOver(true);
		}
		function onDragLeave(event) {
			const related = event.relatedTarget;
			if (!(related instanceof Node && event.currentTarget.contains(related))) setIsOver(false);
		}
		function onDrop(event) {
			event.preventDefault();
			setIsOver(false);
			add(event.dataTransfer.files);
		}
		function getCompactLabel() {
			if (!files.length) return t("fileInput.none");
			if (files.length === 1) return files[0].name;
			return t("fileInput.count", { n: files.length });
		}
		function getRemoveLabel() {
			if (files.length === 1) return t("fileInput.remove", { name: files[0].name });
			return t("fileInput.removeAll");
		}
		const native = h("input", {
			ref: nativeRef,
			accept: filter.attr,
			"aria-hidden": true,
			className: "gds-file-native",
			disabled: disabled || void 0,
			multiple: isMultiple,
			name,
			required: required || void 0,
			tabIndex: -1,
			type: "file",
			onChange: onNativeChange
		});
		const trigger = {
			...pickerAttrs(props, id),
			ref,
			"aria-disabled": locked || void 0,
			"aria-readonly": void 0,
			onClick: inputChain(props, "onClick", onBrowse)
		};
		function renderCompact() {
			const label = getCompactLabel();
			return h("div", { className: "gds-file-btn" }, native, h("button", {
				...trigger,
				className: "gds-btn gds-btn--secondary gds-btn--md",
				type: "button"
			}, h(Icon, { name: "upload" }), t(isMultiple ? "fileInput.chooseMany" : "fileInput.chooseOne")), h("span", {
				className: cx("gds-file-btn-name", !files.length && "is-empty"),
				title: label
			}, label), files.length > 0 && !locked && h(IconButton, {
				"aria-label": getRemoveLabel(),
				disabled,
				icon: "close",
				size: "sm",
				variant: "ghost",
				onClick: onClearAll
			}));
		}
		function renderDropzone() {
			const dropText = `${t("fileInput.drop")} `;
			return h("div", {
				className: cx("gds-drop", isOver && "is-over", disabled && "is-disabled"),
				onDragEnter,
				onDragLeave,
				onDragOver,
				onDrop
			}, native, h(Icon, {
				className: "gds-drop-icon",
				name: "upload"
			}), h("div", { className: "gds-drop-text" }, dropText, h("button", {
				...trigger,
				className: "gds-drop-browse",
				type: "button"
			}, t("fileInput.browse"))));
		}
		function renderStatus(state, isBusy) {
			var _state$value;
			const hasValue = state.value !== void 0 && state.value !== null;
			const doneIcon = h(Icon, {
				key: "i",
				name: "check"
			});
			const className = cx("gds-file-status", state.status === "done" && "is-done", state.status === "error" && "is-error");
			return h("span", { className }, isBusy && hasValue && h("span", { className: "gds-mono gds-tnum" }, `${Math.round((_state$value = state.value) !== null && _state$value !== void 0 ? _state$value : 0)}%`), state.status === "done" && [doneIcon, state.message || t("fileInput.uploaded")], state.status === "error" && (state.message || t("fileInput.failed")));
		}
		function renderFile(file, index) {
			const state = progress[file.name];
			const stateValue = state === null || state === void 0 ? void 0 : state.value;
			const hasStateValue = stateValue !== void 0 && stateValue !== null;
			const isUploading = (state === null || state === void 0 ? void 0 : state.status) === "uploading";
			const isPending = state !== void 0 && !state.status && hasStateValue;
			const isBusy = isUploading || isPending;
			function onRemove() {
				removeAt(index);
			}
			return h("li", {
				key: file.name + index,
				className: "gds-file"
			}, h(Icon, {
				className: "gds-file-icon",
				name: "description"
			}), h("span", {
				className: "gds-file-name",
				title: file.name
			}, file.name), h("span", { className: "gds-file-size gds-mono" }, fileSize(file.size)), state && renderStatus(state, isBusy), !locked && h(IconButton, {
				"aria-label": t("fileInput.remove", { name: file.name }),
				disabled,
				icon: "close",
				size: "sm",
				variant: "ghost",
				onClick: onRemove
			}), isBusy && h(Progress, {
				className: "gds-file-bar",
				label: t("fileInput.uploading", { name: file.name }),
				value: stateValue
			}));
		}
		function renderRejected(message, index) {
			return h("p", { key: index }, message);
		}
		const control = isCompact ? renderCompact() : renderDropzone();
		return inputWrap(props, id, h(react.Fragment, null, control, rejected.length > 0 && h("div", {
			className: "gds-file-rejected gds-error",
			role: "alert"
		}, rejected.map(renderRejected)), !isCompact && files.length > 0 && h("ul", {
			"aria-label": t("fileInput.list"),
			className: "gds-files"
		}, files.map(renderFile))));
	}
	const InputFile = inputField(InputFileField, {
		empty: getInputFileEmpty,
		pick: true
	});
	Input.File = InputFile;
	// packages/web/src/masks.ts
	/** Returns the masks unchanged, typed so their names can be listed in `Register` */
	function defineMasks(definitions) {
		return definitions;
	}
	function getMaskPreset(name) {
		if (name === "phone") return {
			mask: brPhoneMask,
			placeholder: "(00) 00000-0000",
			sanitize: brPhoneStrip,
			validate: (raw, t) => {
				const length = brDigits(raw).length;
				return length === 10 || length === 11 || t("br.phone.invalid");
			}
		};
		if (name === "cpf") return {
			mask: "000.000.000-00",
			placeholder: "000.000.000-00",
			validate: (raw, t) => isCpf(raw) || t("br.cpf.invalid")
		};
		if (name === "cnpj") return {
			mask: "**.***.***/****-00",
			placeholder: "00.000.000/0000-00",
			uppercase: true,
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
		return getMaskPreset(mask) || { mask };
	}
	function maskCaret(mask, raw, count, tokens) {
		if (count <= 0) return 0;
		const resolved = brResolve(mask, raw);
		let filled = 0;
		for (let i = 0; i < resolved.length; i++) if (brIsSlot(resolved.charAt(i), tokens)) {
			filled++;
			if (filled === count) return i + 1;
		}
		return brFormat(mask, raw, false, tokens).length;
	}
	// packages/react/src/components/InputMask/InputMask.ts
	function getInputMaskType(event) {
		const native = event.nativeEvent;
		if (!("inputType" in native)) return "";
		const { inputType } = native;
		if (typeof inputType === "string") return inputType;
		return "";
	}
	function getInputMaskError(found, isVisible) {
		if (typeof found === "string" && isVisible) return found;
	}
	function InputMaskField(props, ref) {
		const { defaultValue: defaultValueProp, disabled, locked, mask: maskDefinition, name, sanitize: sanitizeProp, uppercase, value: controlledValue, onValueChange } = props;
		const defaultValue = defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : "";
		const id = inputId(props);
		const t = useT();
		const definition = maskDef(maskDefinition, react.useContext(MasksCtx));
		const { mask, tokens } = definition;
		const isUpper = Boolean(uppercase !== null && uppercase !== void 0 ? uppercase : definition.uppercase);
		const sanitize = sanitizeProp || definition.sanitize;
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const [tick, setTick] = useState(0);
		const [isBlurred, setIsBlurred] = useState(false);
		const caretRef = useRef(null);
		const ownRef = useRef(null);
		const setRef = inputRef(ref, ownRef);
		const raw = brClean(mask, String(value !== null && value !== void 0 ? value : ""), isUpper, tokens);
		const emptyMask = brResolve(mask, "");
		const rawMask = brResolve(mask, raw);
		const emptySlots = brSlots(emptyMask, tokens);
		const rawSlots = brSlots(rawMask, tokens);
		const isDigitsOnly = emptySlots.every((slot) => brToken(tokens, slot) === BR_TOKENS["0"]);
		const isFull = raw.length >= rawSlots.length;
		let found = true;
		if (raw && !locked && definition.validate) found = definition.validate(raw, t);
		inputReport(props, typeof found === "string" ? found : "");
		const error = props.error || getInputMaskError(found, isBlurred || isFull);
		useIsoLayoutEffect(() => {
			const element = ownRef.current;
			const caret = caretRef.current;
			const isFocused = document.activeElement === element;
			if (caret !== null && element && isFocused) element.setSelectionRange(caret, caret);
			caretRef.current = null;
		});
		function onChange(event) {
			if (locked) return;
			const element = event.target;
			const text = element.value;
			const type = getInputMaskType(event);
			const clean = sanitize ? sanitize(text, type === "insertFromPaste" || type === "insertFromDrop") : text;
			let next = brClean(mask, clean, isUpper, tokens);
			let position = next.length;
			if (clean === text) {
				var _element$selectionSta;
				const before = text.slice(0, (_element$selectionSta = element.selectionStart) !== null && _element$selectionSta !== void 0 ? _element$selectionSta : 0);
				position = brClean(mask, before, isUpper, tokens).length;
				const isSame = next === raw;
				const isBackspace = isSame && type === "deleteContentBackward" && position > 0;
				const isDelete = isSame && type === "deleteContentForward" && position < raw.length;
				if (isBackspace) {
					next = raw.slice(0, position - 1) + raw.slice(position);
					position--;
				} else if (isDelete) next = raw.slice(0, position) + raw.slice(position + 1);
			}
			caretRef.current = maskCaret(mask, next, position, tokens);
			setTick(tick + 1);
			inputCall(props, "onChange", event);
			if (next === raw) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function onBlur(event) {
			var _props$onBlur;
			setIsBlurred(true);
			(_props$onBlur = props.onBlur) === null || _props$onBlur === void 0 || _props$onBlur.call(props, event);
		}
		const hostProps = {
			...props,
			error,
			onBlur
		};
		const formatted = brFormat(mask, raw, isUpper, tokens);
		const attrs = {
			...inputAttrs(hostProps, id, {
				autoCapitalize: isUpper ? "characters" : void 0,
				inputMode: isDigitsOnly ? "numeric" : void 0,
				placeholder: definition.placeholder,
				type: "text"
			}),
			ref: setRef,
			className: "gds-input",
			name: void 0,
			value: formatted,
			onChange
		};
		const input = h("input", attrs);
		return inputWrap(hostProps, id, h(react.Fragment, null, inputBox(hostProps, input), inputHidden(name, raw, disabled)), "gds-masked");
	}
	const InputMask = inputField(InputMaskField, { empty: "" });
	Input.Mask = InputMask;
	// packages/react/src/components/InputMultiSelect/InputMultiSelect.ts
	const InputMultiSelectEmpty = createPart("InputMultiSelectEmpty");
	function InputMultiSelectField(props, ref) {
		const { children, creatable, defaultOpen, defaultValue, disabled, error, label, locked, max, name, open, options: optionsProp, placeholder, required, value: controlledValue, onClose, onOpen, onValueChange, renderOption, renderValue } = props;
		const options = orderInputOptions(optionsProp || []);
		const t = useT();
		const empty = findPart(children, InputMultiSelectEmpty);
		const id = inputId(props);
		const ariaLabel = props["aria-label"];
		const [value, setValue] = useControlled(controlledValue, defaultValue || []);
		const [query, setQuery] = useState("");
		const isFrozen = locked || disabled;
		const anchor = useAnchor({
			closeOnBlur: true,
			defaultOpen,
			frozen: isFrozen,
			getTrigger: () => inputElementRef.current,
			open,
			onClose,
			onOpen
		});
		const isOpen = anchor.open;
		const [active, setActive] = useState(0);
		const [message, setMessage] = useState("");
		const listRef = useRef(null);
		const inputElementRef = useRef(null);
		const setRef = inputRef(ref, inputElementRef);
		function getLabel(optionValue) {
			var _option$label;
			const option = options.find((item) => item.value === optionValue);
			return (_option$label = option === null || option === void 0 ? void 0 : option.label) !== null && _option$label !== void 0 ? _option$label : optionValue;
		}
		const raw = query.trim();
		const search = norm(raw);
		const isFull = value.length >= (max !== null && max !== void 0 ? max : 1e400);
		let items = options.filter((option) => {
			const isPicked = value.indexOf(option.value) >= 0;
			const isMatch = !search || isInputOptionMatch(option, search);
			return !isPicked && isMatch;
		});
		if (creatable && raw) {
			const isOption = options.some((option) => {
				const isLabelMatch = norm(option.label) === search;
				const isValueMatch = norm(option.value) === search;
				return isLabelMatch || isValueMatch;
			});
			const isValue = value.some((item) => norm(getLabel(item)) === search);
			if (!isOption && !isValue) items = items.concat([{
				create: true,
				label: raw,
				value: raw
			}]);
		}
		const current = Math.min(active, items.length - 1);
		const isShown = isOpen && !isFull && !isFrozen;
		useEffect(() => {
			const list = listRef.current;
			if (!isShown || !list) return;
			scrollInputOptionActive(list, `${id}-o${current}`);
		}, [current, isShown]);
		function change(next) {
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function add(item) {
			if (!item || item.disabled || isFull || isFrozen) return;
			change(value.concat([item.value]));
			setMessage(t("multiSelect.added", { name: item.label }));
			setQuery("");
			setActive(0);
		}
		function remove(item) {
			var _inputElementRef$curr;
			if (isFrozen) return;
			change(value.filter((entry) => entry !== item));
			setMessage(t("multiSelect.removed", { name: getLabel(item) }));
			(_inputElementRef$curr = inputElementRef.current) === null || _inputElementRef$curr === void 0 || _inputElementRef$curr.focus();
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (isFrozen) return;
			const item = items[current];
			const nextActive = Math.min(current + 1, items.length - 1);
			const previousActive = Math.max(current - 1, 0);
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					if (isShown) setActive(nextActive);
					else {
						anchor.setOpen(true);
						setActive(0);
					}
					break;
				case "ArrowUp":
					event.preventDefault();
					setActive(previousActive);
					break;
				case "Enter":
					if (isShown && item) {
						event.preventDefault();
						add(item);
					} else if (raw) event.preventDefault();
					break;
				case ",":
					if (creatable && raw) {
						event.preventDefault();
						add(items.find((entry) => entry.create));
					}
					break;
				case "Backspace":
					if (!query && value.length) remove(value[value.length - 1]);
					break;
				case "Escape": if (isOpen) {
					event.preventDefault();
					event.stopPropagation();
					anchor.hide();
				} else if (query) setQuery("");
			}
		}
		function onInputChange(event) {
			if (isFrozen) return;
			setQuery(event.target.value);
			anchor.setOpen(true);
			setActive(0);
		}
		function onBoxClick(event) {
			if (isFrozen) return;
			if (!(event.target instanceof Element && Boolean(event.target.closest("button"))) && inputElementRef.current) {
				inputElementRef.current.focus();
				anchor.setOpen(true);
			}
		}
		function renderTagContent(item) {
			const option = options.find((entry) => entry.value === item);
			const text = getLabel(item);
			if (option && renderValue) return h("span", { className: "gds-tag-label" }, renderInputOptionMask(renderValue(option), text));
			return [(option === null || option === void 0 ? void 0 : option.icon) && h("span", {
				key: "i",
				className: "gds-option-lead"
			}, renderIcon(option.icon, 14)), h("span", {
				key: "t",
				className: "gds-tag-label",
				title: text
			}, text)];
		}
		function renderTag(item) {
			const text = getLabel(item);
			function onRemove() {
				remove(item);
			}
			return h("span", {
				key: item,
				className: "gds-tag"
			}, renderTagContent(item), !locked && h("button", {
				"aria-label": t("multiSelect.remove", { name: text }),
				className: "gds-tag-x",
				disabled,
				type: "button",
				onClick: onRemove
			}, h(Icon, {
				name: "close",
				size: 12
			})));
		}
		function renderListOption(option, index) {
			const prefix = option.create ? "new:" : "";
			function onPointerMove() {
				if (!option.disabled) setActive(index);
			}
			function onPointerDown(event) {
				event.preventDefault();
			}
			function onClick() {
				add(option);
			}
			const optionId = `${id}-o${index}`;
			const custom = option.create ? void 0 : renderOption === null || renderOption === void 0 ? void 0 : renderOption(option, {
				query: raw,
				selected: false
			});
			const body = option.create ? {
				attrs: {},
				content: h("span", null, t("multiSelect.create", { name: option.label }))
			} : renderInputOptionBody(option, optionId, custom, search);
			return h("li", {
				...body.attrs,
				key: prefix + option.value,
				"aria-disabled": option.disabled || void 0,
				"aria-selected": false,
				className: cx("gds-option", index === current && "is-active"),
				id: optionId,
				role: "option",
				onClick,
				onPointerDown,
				onPointerMove
			}, body.content, option.create && h(Icon, { name: "plus" }));
		}
		function renderItems() {
			if (items.length) return renderInputOptions(items, id, renderListOption);
			return h("li", {
				className: "gds-option gds-empty",
				role: "presentation"
			}, empty ? empty.props.children : t("multiSelect.empty"));
		}
		const hasActiveItem = isShown && Boolean(items[current]);
		const isLabelledByLabel = Boolean(!ariaLabel && label);
		const attrs = {
			...inputAttrs(props, id, {
				autoComplete: "off",
				type: "text"
			}),
			ref: setRef,
			"aria-activedescendant": hasActiveItem ? `${id}-o${current}` : void 0,
			"aria-autocomplete": "list",
			"aria-controls": `${id}-l`,
			"aria-expanded": isShown,
			"aria-required": required || void 0,
			className: "gds-ms-input",
			name: void 0,
			placeholder: value.length ? void 0 : placeholder,
			required: void 0,
			role: "combobox",
			value: query,
			onChange: inputChain(props, "onChange", onInputChange),
			onKeyDown
		};
		return inputWrap(props, id, h("div", {
			...anchor.props,
			ref: anchor.wrap,
			className: "gds-pop-wrap"
		}, h("div", {
			className: cx("gds-ms", error && "is-invalid", disabled && "is-disabled"),
			onClick: onBoxClick
		}, value.map(renderTag), h("input", attrs)), isShown && h("ul", {
			ref: listRef,
			"aria-label": ariaLabel,
			"aria-labelledby": isLabelledByLabel ? `${id}-label` : void 0,
			"aria-multiselectable": true,
			className: "gds-pop gds-list",
			id: `${id}-l`,
			role: "listbox"
		}, renderItems()), h("div", {
			"aria-live": "polite",
			className: "gds-sr"
		}, message), inputHidden(name, value, disabled)));
	}
	const InputMultiSelectBase = inputField(InputMultiSelectField, {
		empty: [],
		pick: true
	});
	const InputMultiSelect = Object.assign(InputMultiSelectBase, { Empty: InputMultiSelectEmpty });
	Input.MultiSelect = InputMultiSelect;
	// packages/web/src/numbers.ts
	function numberDecimals(value) {
		const match = String(value).match(/(?:\.(\d+))?(?:e-(\d+))?$/);
		if (!match) return 0;
		return (match[1] ? match[1].length : 0) + (match[2] ? +match[2] : 0);
	}
	function numberSeps(locale) {
		const separators = {
			dec: ".",
			group: ","
		};
		for (const part of new Intl.NumberFormat(locale).formatToParts(1000000.1)) if (part.type === "decimal") separators.dec = part.value;
		else if (part.type === "group") separators.group = part.value;
		return separators;
	}
	function numberParse(text, separators) {
		let normalized = text.replace(/[\s  ]/g, "");
		if (!normalized) return null;
		if (normalized.indexOf(separators.dec) >= 0) normalized = normalized.split(separators.group).join("").replace(separators.dec, ".");
		else if (separators.group === ".") {
			if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(normalized)) normalized = normalized.split(".").join("");
		} else normalized = normalized.split(separators.group).join("");
		return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(normalized) ? Number(normalized) : NaN;
	}
	// packages/react/src/components/InputNumber/InputNumber.ts
	function isInputNumber(value) {
		return value !== void 0 && value !== null;
	}
	function InputNumberField(props, ref) {
		const { decrementLabel, defaultValue: defaultValueProp, disabled, incrementLabel, locale: localeProp, locked, max, min, name, precision, prefix, step: stepProp, suffix, value: controlledValue, onValueChange } = props;
		const defaultValue = defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : null;
		const t = useT();
		const id = inputId(props);
		const step = stepProp || 1;
		const locale = useLocale(localeProp) || "en-US";
		const digits = precision !== null && precision !== void 0 ? precision : numberDecimals(step);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const separators = numberSeps(locale);
		const [text, setText] = useState(() => format(value));
		const isEditingRef = useRef(false);
		const currentRef = useRef(value);
		const ownRef = useRef(null);
		const delayRef = useRef(0);
		const tickRef = useRef(0);
		const setRef = inputRef(ref, ownRef);
		const isFrozen = locked || disabled;
		const isAtMin = isInputNumber(value) && isInputNumber(min) && value <= min;
		const isAtMax = isInputNumber(value) && isInputNumber(max) && value >= max;
		currentRef.current = value;
		useEffect(() => {
			if (!isEditingRef.current) setText(format(value));
		}, [
			value,
			locale,
			precision,
			step
		]);
		useEffect(() => stopRepeat, []);
		function format(target) {
			if (target === null || target === void 0) return "";
			return new Intl.NumberFormat(locale, {
				maximumFractionDigits: precision !== null && precision !== void 0 ? precision : Math.max(digits, 10),
				minimumFractionDigits: precision !== null && precision !== void 0 ? precision : 0
			}).format(target);
		}
		function clampValue(target) {
			return Math.min(max !== null && max !== void 0 ? max : 1e400, Math.max(min !== null && min !== void 0 ? min : -1e400, target));
		}
		function snap(target) {
			return Number(target.toFixed(digits));
		}
		function emit(next) {
			if (next === currentRef.current) return false;
			currentRef.current = next;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
			return true;
		}
		function stepBy(count) {
			var _currentRef$current;
			const next = clampValue(snap(((_currentRef$current = currentRef.current) !== null && _currentRef$current !== void 0 ? _currentRef$current : 0) + count * step));
			const hasChanged = emit(next);
			setText(format(next));
			return hasChanged;
		}
		function stopRepeat() {
			clearTimeout(delayRef.current);
			clearInterval(tickRef.current);
		}
		function onStepStart(direction, event) {
			var _event$currentTarget$, _event$currentTarget, _ownRef$current;
			if (!(event.button === 0) || isFrozen) return;
			function onTick() {
				if (!stepBy(direction)) stopRepeat();
			}
			function onDelay() {
				tickRef.current = setInterval(onTick, 60);
			}
			(_event$currentTarget$ = (_event$currentTarget = event.currentTarget).setPointerCapture) === null || _event$currentTarget$ === void 0 || _event$currentTarget$.call(_event$currentTarget, event.pointerId);
			(_ownRef$current = ownRef.current) === null || _ownRef$current === void 0 || _ownRef$current.focus();
			stopRepeat();
			stepBy(direction);
			delayRef.current = setTimeout(onDelay, 400);
		}
		function onTextChange(event) {
			if (locked) return;
			const typed = event.target.value;
			const parsed = numberParse(typed, separators);
			setText(typed);
			if (parsed === null) emit(null);
			else if (!Number.isNaN(parsed)) emit(parsed);
		}
		function onFocus(event) {
			isEditingRef.current = true;
			inputCall(props, "onFocus", event);
		}
		function onBlur(event) {
			isEditingRef.current = false;
			if (!locked) {
				const parsed = numberParse(text, separators);
				if (parsed === null) {
					emit(null);
					setText("");
				} else if (Number.isNaN(parsed)) setText(format(currentRef.current));
				else {
					const next = clampValue(isInputNumber(precision) ? snap(parsed) : parsed);
					emit(next);
					setText(format(next));
				}
			}
			inputCall(props, "onBlur", event);
		}
		function getEdge(key) {
			if (key === "Home") return min !== null && min !== void 0 ? min : void 0;
			if (key === "End") return max !== null && max !== void 0 ? max : void 0;
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (locked || event.altKey || event.ctrlKey || event.metaKey) return;
			const key = event.key;
			const isUp = key === "ArrowUp" || key === "PageUp";
			if (isUp || key === "ArrowDown" || key === "PageDown") {
				const direction = isUp ? 1 : -1;
				const amount = key.charAt(0) === "P" ? 10 : 1;
				event.preventDefault();
				stepBy(direction * amount);
				return;
			}
			const edge = getEdge(key);
			if (edge === void 0) return;
			event.preventDefault();
			emit(edge);
			setText(format(edge));
		}
		function renderStepper(direction, icon, label, isOff) {
			function onMouseDown(event) {
				event.preventDefault();
			}
			function onPointerDown(event) {
				onStepStart(direction, event);
			}
			function onClick(event) {
				if (event.detail === 0 && !isOff && !locked) stepBy(direction);
			}
			return h(IconButton, {
				"aria-disabled": isOff || locked || void 0,
				"aria-label": label,
				className: "gds-num-btn",
				disabled,
				icon,
				tabIndex: -1,
				onClick,
				onLostPointerCapture: stopRepeat,
				onMouseDown,
				onPointerCancel: stopRepeat,
				onPointerDown,
				onPointerUp: stopRepeat
			});
		}
		const attrs = {
			...inputAttrs(props, id, {
				autoComplete: "off",
				inputMode: "decimal",
				type: "text"
			}),
			ref: setRef,
			"aria-valuemax": max,
			"aria-valuemin": min,
			"aria-valuenow": value !== null && value !== void 0 ? value : void 0,
			"aria-valuetext": isInputNumber(value) ? format(value) : void 0,
			className: "gds-input gds-num-input",
			name: void 0,
			role: "spinbutton",
			value: text,
			onBlur,
			onChange: onTextChange,
			onFocus,
			onKeyDown
		};
		return inputWrap(props, id, h("div", { className: "gds-num" }, renderStepper(-1, "remove", decrementLabel || t("numberInput.decrease"), isAtMin), prefix && inputAddon(prefix), h("input", attrs), suffix && inputAddon(suffix), renderStepper(1, "add", incrementLabel || t("numberInput.increase"), isAtMax), inputHidden(name, value, disabled)));
	}
	const InputNumber = inputField(InputNumberField, { empty: null });
	Input.Number = InputNumber;
	// packages/react/src/components/InputOTP/InputOTP.ts
	function cleanInputOTP(text, isAlphanumeric) {
		if (isAlphanumeric) return text.replace(/[^0-9a-z]/gi, "").toUpperCase();
		return text.replace(/\D/g, "");
	}
	function getInputOTPGroups(length, size) {
		const cells = [];
		const groups = [];
		for (let index = 0; index < length; index++) cells.push(index);
		for (let start = 0; start < length; start += size) groups.push(cells.slice(start, start + size));
		return groups;
	}
	function InputOTPField(props, ref) {
		const { defaultValue, disabled, error, groupSize, hint, label, length, locked, name, pattern, value: controlledValue, onComplete, onValueChange } = props;
		const t = useT();
		const cellCount = length || 6;
		const id = inputId(props);
		const isAlphanumeric = pattern === "alphanumeric";
		const ariaLabel = props["aria-label"];
		const [value, setValue] = useControlled(controlledValue, defaultValue || "");
		const cellRefs = useRef([]);
		const firstRef = useRef(null);
		const setFirst = inputRef(ref, firstRef);
		const pendingRef = useRef(null);
		const groups = getInputOTPGroups(cellCount, groupSize || cellCount);
		useEffect(() => {
			if (pendingRef.current !== null) {
				focusAt(pendingRef.current);
				pendingRef.current = null;
			}
		}, [value]);
		function update(text) {
			const next = text.slice(0, cellCount);
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
			if (next.length === cellCount && onComplete) onComplete(next);
		}
		function focusAt(index) {
			const lastIndex = Math.min(cellCount - 1, index);
			const cellIndex = Math.max(0, lastIndex);
			const element = cellIndex === 0 ? firstRef.current : cellRefs.current[cellIndex];
			if (element) {
				element.focus();
				element.select();
			}
		}
		function onCellChange(index, event) {
			if (locked) return;
			const typed = event.target.value;
			const previousChar = value.charAt(index);
			let text = cleanInputOTP(typed, isAlphanumeric);
			if (!text) {
				if (!typed && previousChar) update(value.slice(0, index) + value.slice(index + 1));
				return;
			}
			const hasPastedText = Boolean(previousChar) && text.length > 1;
			const repeatsPreviousChar = text.charAt(0) === previousChar;
			if (hasPastedText && repeatsPreviousChar) text = text.slice(1);
			const position = Math.min(index, value.length);
			pendingRef.current = position + text.length;
			update(value.slice(0, position) + text + value.slice(position + text.length));
		}
		function onCellKeyDown(index, event) {
			inputCall(props, "onKeyDown", event);
			switch (event.key) {
				case "Backspace":
					event.preventDefault();
					if (locked) return;
					if (index < value.length) update(value.slice(0, index) + value.slice(index + 1));
					else if (index > 0) {
						pendingRef.current = index - 1;
						update(value.slice(0, index - 1));
					}
					break;
				case "ArrowLeft":
					event.preventDefault();
					focusAt(index - 1);
					break;
				case "ArrowRight":
					event.preventDefault();
					focusAt(Math.min(index + 1, value.length));
			}
		}
		function getLabel() {
			if (ariaLabel) return ariaLabel;
			if (label) return;
			return t("otp.label");
		}
		function renderCell(index) {
			var _props$nativeProps;
			const isFirst = index === 0;
			function setCell(element) {
				cellRefs.current[index] = element;
			}
			function onFocus(event) {
				if (index > value.length) focusAt(value.length);
				else event.target.select();
				inputCall(props, "onFocus", event);
			}
			function onChange(event) {
				onCellChange(index, event);
			}
			function onKeyDown(event) {
				onCellKeyDown(index, event);
			}
			const attrs = {
				...inputAttrs(props, id, { inputMode: isAlphanumeric ? "text" : "numeric" }),
				key: index,
				ref: isFirst ? setFirst : setCell,
				"aria-describedby": void 0,
				"aria-label": t("otp.character", {
					i: index + 1,
					n: cellCount
				}),
				autoComplete: isFirst ? "one-time-code" : "off",
				className: "gds-input gds-otp-cell",
				"data-testid": void 0,
				id: isFirst ? id : void 0,
				name: void 0,
				placeholder: void 0,
				tabIndex: index > value.length ? -1 : (_props$nativeProps = props.nativeProps) === null || _props$nativeProps === void 0 ? void 0 : _props$nativeProps.tabIndex,
				value: value.charAt(index),
				onChange,
				onFocus,
				onKeyDown
			};
			return h("input", attrs);
		}
		function renderGroup(cells, groupIndex) {
			return h(react.Fragment, { key: groupIndex }, groupIndex > 0 && h("span", {
				"aria-hidden": true,
				className: "gds-otp-sep"
			}), h("div", { className: "gds-otp-group" }, cells.map(renderCell)));
		}
		return inputWrap(props, id, h("div", {
			"aria-describedby": Boolean(error || hint) ? `${id}-d` : void 0,
			"aria-label": getLabel(),
			"aria-labelledby": !ariaLabel && label ? `${id}-label` : void 0,
			className: "gds-otp",
			"data-testid": props["data-testid"],
			role: "group"
		}, groups.map(renderGroup), inputHidden(name, value, disabled)));
	}
	const InputOTP = inputField(InputOTPField, { empty: "" });
	Input.OTP = InputOTP;
	// packages/react/src/components/InputPassword/InputPassword.ts
	function InputPasswordField(props, ref) {
		const { disabled } = props;
		const t = useT();
		const [isShown, setIsShown] = useState(false);
		function onToggle() {
			setIsShown(!isShown);
		}
		function renderTrail() {
			return h(IconButton, {
				"aria-label": t("input.showPassword"),
				"aria-pressed": isShown,
				disabled,
				icon: isShown ? "visibility_off" : "visibility",
				onClick: onToggle
			});
		}
		return inputText(props, ref, {
			attrs: { type: isShown ? "text" : "password" },
			trail: renderTrail
		});
	}
	const InputPassword = inputField(InputPasswordField, { empty: "" });
	Input.Password = InputPassword;
	// packages/web/src/camera.ts
	function cameraConstraints(camera) {
		if (camera === "front") return {
			audio: false,
			video: { facingMode: { ideal: "user" } }
		};
		if (camera === "back" || !camera) return {
			audio: false,
			video: { facingMode: { ideal: "environment" } }
		};
		return {
			audio: false,
			video: { deviceId: { exact: camera } }
		};
	}
	function cameraError(error, isCustom) {
		const hasName = typeof error === "object" && error !== null && "name" in error;
		let name;
		if (hasName) name = error.name;
		const isDenied = name === "NotAllowedError" || name === "SecurityError";
		const isBusy = name === "NotReadableError" || name === "TrackStartError" || name === "AbortError";
		const isMissing = name === "OverconstrainedError" || name === "NotFoundError" || name === "DevicesNotFoundError";
		if (isDenied) return "photo.denied";
		if (isBusy) return "photo.busy";
		if (isMissing) return isCustom ? "photo.gone" : "photo.noCamera";
		return "photo.failed";
	}
	function cameraStop(stream) {
		if (!stream) return;
		for (const track of stream.getTracks()) track.stop();
	}
	// packages/react/src/components/InputPhoto/InputPhoto.ts
	function getInputPhotoSettings(track) {
		if (track === null || track === void 0 ? void 0 : track.getSettings) return track.getSettings();
		return {};
	}
	function InputPhotoField(props, ref) {
		const { camera: cameraProp, defaultValue = null, disabled, locked, name, value: controlledValue, onCamerasChange, onValueChange } = props;
		const t = useT();
		const id = inputId(props);
		const [file, setFile] = useControlled(controlledValue, defaultValue);
		const [stage, setStage] = useState("idle");
		const [error, setError] = useState(null);
		const [cameras, setCameras] = useState([]);
		const [active, setActive] = useState("");
		const [shot, setShot] = useState(null);
		const [url, setUrl] = useState(null);
		const [isReady, setIsReady] = useState(false);
		const [isMirrored, setIsMirrored] = useState(false);
		const isFrozen = Boolean(locked || disabled);
		const nativeRef = useRef(null);
		const mainRef = useRef(null);
		const videoRef = useRef(null);
		const streamRef = useRef(null);
		const runRef = useRef(0);
		const focusNextRef = useRef(false);
		const seenRef = useRef("");
		const cameraRef = useRef(cameraProp);
		const runningRef = useRef(null);
		const trackRef = useRef({
			id: "",
			label: ""
		});
		const setMain = inputRef(ref, mainRef);
		const onCamerasRef = useRef(void 0);
		const cameraPropRef = useRef(cameraProp);
		onCamerasRef.current = onCamerasChange;
		function stopCamera() {
			runRef.current++;
			cameraStop(streamRef.current);
			streamRef.current = null;
		}
		function reset() {
			stopCamera();
			setStage("idle");
			setShot(null);
		}
		useEffect(() => stopCamera, []);
		useEffect(() => {
			if (isFrozen) reset();
		}, [isFrozen]);
		useEffect(() => {
			if (!file) {
				setUrl(null);
				return;
			}
			const objectUrl = URL.createObjectURL(file);
			setUrl(objectUrl);
			return () => {
				URL.revokeObjectURL(objectUrl);
			};
		}, [file]);
		useEffect(() => {
			if (!shot) return;
			return () => {
				URL.revokeObjectURL(shot.url);
			};
		}, [shot]);
		useEffect(() => {
			var _element$files;
			const element = nativeRef.current;
			if (!element || typeof DataTransfer === "undefined") return;
			const current = Array.from((_element$files = element.files) !== null && _element$files !== void 0 ? _element$files : []);
			const list = file ? [file] : [];
			const hasSameLength = current.length === list.length;
			const hasSameFiles = current.every((item, index) => item === list[index]);
			if (hasSameLength && hasSameFiles) return;
			const transfer = new DataTransfer();
			for (const item of list) transfer.items.add(item);
			element.files = transfer.files;
		});
		useEffect(() => {
			var _mainRef$current;
			if (!focusNextRef.current) return;
			focusNextRef.current = false;
			(_mainRef$current = mainRef.current) === null || _mainRef$current === void 0 || _mainRef$current.focus();
		}, [
			stage,
			shot,
			file
		]);
		function listCameras(runId) {
			const devices = navigator.mediaDevices;
			if (!(devices === null || devices === void 0 ? void 0 : devices.enumerateDevices)) return;
			function onDevices(all) {
				if (runId !== runRef.current) return;
				const list = all.filter((device) => device.kind === "videoinput").map((device, index) => ({
					id: device.deviceId,
					label: device.label || t("photo.camera", { n: index + 1 })
				}));
				setCameras(list);
				if (!trackRef.current.id && trackRef.current.label) {
					const matchingCamera = list.find((camera) => camera.label === trackRef.current.label);
					if (matchingCamera) setActive(matchingCamera.id);
				}
				const key = JSON.stringify(list);
				if (key !== seenRef.current) {
					var _onCamerasRef$current;
					seenRef.current = key;
					(_onCamerasRef$current = onCamerasRef.current) === null || _onCamerasRef$current === void 0 || _onCamerasRef$current.call(onCamerasRef, list);
				}
			}
			devices.enumerateDevices().then(onDevices, () => {});
		}
		function onLost(runId, key) {
			if (runId !== runRef.current) return;
			stopCamera();
			setShot(null);
			setStage("idle");
			setError(key);
		}
		function start(camera) {
			if (isFrozen) return;
			const devices = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
			stopCamera();
			setShot(null);
			setIsReady(false);
			if (!(devices === null || devices === void 0 ? void 0 : devices.getUserMedia)) {
				setError(window.isSecureContext === false ? "photo.insecure" : "photo.noCamera");
				setStage("idle");
				return;
			}
			const requestedCamera = camera === void 0 ? cameraRef.current : camera;
			const isCustom = !(requestedCamera === "front") && !(requestedCamera === "back") && Boolean(requestedCamera);
			const runId = ++runRef.current;
			cameraRef.current = requestedCamera;
			setError(null);
			setStage("starting");
			function onStream(stream) {
				if (runId !== runRef.current) {
					cameraStop(stream);
					return;
				}
				streamRef.current = stream;
				runningRef.current = requestedCamera;
				const videoTrack = stream.getVideoTracks()[0];
				const settings = getInputPhotoSettings(videoTrack);
				trackRef.current = {
					id: settings.deviceId || "",
					label: (videoTrack === null || videoTrack === void 0 ? void 0 : videoTrack.label) || ""
				};
				setActive(trackRef.current.id);
				setIsMirrored(settings.facingMode === "user");
				if (videoTrack === null || videoTrack === void 0 ? void 0 : videoTrack.addEventListener) videoTrack.addEventListener("ended", () => {
					onLost(runId, "photo.noCamera");
				});
				setStage("live");
				listCameras(runId);
			}
			function onFailure(failure) {
				if (runId !== runRef.current) return;
				if (isCustom) cameraRef.current = cameraProp;
				setError(cameraError(failure, isCustom));
				setStage("idle");
			}
			let request;
			try {
				request = devices.getUserMedia(cameraConstraints(requestedCamera));
			} catch (failure) {
				request = Promise.reject(failure);
			}
			request.then(onStream, onFailure);
		}
		useEffect(() => {
			if (cameraPropRef.current === cameraProp) return;
			cameraPropRef.current = cameraProp;
			cameraRef.current = cameraProp;
			if ((stage === "live" || stage === "starting") && !shot) start(cameraProp);
		}, [cameraProp]);
		useEffect(() => {
			const devices = typeof navigator !== "undefined" ? navigator.mediaDevices : null;
			if (!(stage === "live") || !(devices === null || devices === void 0 ? void 0 : devices.addEventListener)) return;
			function onChange() {
				listCameras(runRef.current);
			}
			devices.addEventListener("devicechange", onChange);
			return () => {
				devices.removeEventListener("devicechange", onChange);
			};
		}, [stage]);
		function attach(element) {
			var _element$play;
			videoRef.current = element;
			const stream = streamRef.current;
			const isSameStream = (element === null || element === void 0 ? void 0 : element.srcObject) === stream;
			if (!element || !stream || isSameStream) return;
			element.srcObject = stream;
			const playing = (_element$play = element.play) === null || _element$play === void 0 ? void 0 : _element$play.call(element);
			if (playing === null || playing === void 0 ? void 0 : playing.catch) playing.catch(() => {});
		}
		function onCapture() {
			const video = videoRef.current;
			if (isFrozen || !isReady) return;
			if (!(video === null || video === void 0 ? void 0 : video.videoWidth)) {
				setError("photo.failed");
				return;
			}
			const runId = runRef.current;
			const canvas = document.createElement("canvas");
			canvas.width = video.videoWidth;
			canvas.height = video.videoHeight;
			const context = canvas.getContext("2d");
			context === null || context === void 0 || context.drawImage(video, 0, 0, canvas.width, canvas.height);
			function onBlob(blob) {
				if (runId !== runRef.current) return;
				if (!blob) {
					setError("photo.failed");
					return;
				}
				const now = Date.now();
				const taken = new File([blob], `photo-${now}.jpg`, {
					lastModified: now,
					type: "image/jpeg"
				});
				focusNextRef.current = true;
				setError(null);
				setShot({
					file: taken,
					url: URL.createObjectURL(taken)
				});
			}
			canvas.toBlob(onBlob, "image/jpeg", .92);
		}
		function onConfirm() {
			if (isFrozen || !shot) return;
			const taken = shot.file;
			stopCamera();
			focusNextRef.current = true;
			setShot(null);
			setStage("idle");
			setFile(taken);
			onValueChange === null || onValueChange === void 0 || onValueChange(taken);
		}
		function onRetake() {
			if (isFrozen) return;
			focusNextRef.current = true;
			if (!shot || runningRef.current !== cameraRef.current) start();
			else setShot(null);
		}
		function onCancel() {
			focusNextRef.current = true;
			reset();
		}
		function onRemove() {
			if (locked) return;
			focusNextRef.current = true;
			setFile(null);
			onValueChange === null || onValueChange === void 0 || onValueChange(null);
		}
		function onTake() {
			focusNextRef.current = true;
			start();
		}
		function onReady() {
			setIsReady(true);
		}
		function onCameraChange(event) {
			start(event.target.value);
		}
		const trigger = {
			...pickerAttrs(props, id),
			ref: setMain,
			"aria-disabled": locked || void 0,
			"aria-readonly": void 0,
			type: "button"
		};
		function getButtonProps(variant, onClick) {
			return {
				...trigger,
				className: `gds-btn gds-btn--${variant} gds-btn--md`,
				onClick: inputChain(props, "onClick", onClick)
			};
		}
		function renderButton(variant, label, icon, onClick, extra) {
			function onPlainClick() {
				if (!isFrozen) onClick();
			}
			return h("button", {
				...extra,
				"aria-disabled": locked || void 0,
				className: `gds-btn gds-btn--${variant} gds-btn--md`,
				disabled: disabled || void 0,
				type: "button",
				onClick: onPlainClick
			}, h(Icon, { name: icon }), label);
		}
		function getMessage() {
			if (error) return t(error);
			if (stage !== "idle" && !isReady && !shot) return t("photo.starting");
			if (shot) return t("photo.alt");
			return "";
		}
		function renderCameraOption(camera) {
			return h("option", {
				key: camera.id,
				value: camera.id
			}, camera.label);
		}
		function renderLive() {
			const frame = [
				h("video", {
					key: "v",
					ref: attach,
					"aria-hidden": true,
					autoPlay: true,
					className: cx("gds-photo-media", isMirrored && "gds-photo-mirror"),
					muted: true,
					playsInline: true,
					onLoadedMetadata: onReady,
					onPlaying: onReady
				}),
				shot && h("img", {
					key: "i",
					alt: t("photo.alt"),
					className: "gds-photo-media gds-photo-shot",
					src: shot.url
				}),
				!isReady && h("div", {
					key: "s",
					"aria-hidden": true,
					className: "gds-photo-status"
				}, h(Spinner, {
					label: null,
					size: "sm"
				}), t("photo.starting"))
			];
			if (shot) return {
				bar: [h("button", {
					key: "u",
					...getButtonProps("primary", onConfirm)
				}, h(Icon, { name: "check" }), t("photo.use")), renderButton("secondary", t("photo.retake"), "replay", onRetake, { key: "r" })],
				frame
			};
			return {
				bar: [
					h("button", {
						key: "c",
						...getButtonProps("primary", onCapture),
						"aria-disabled": locked || !isReady || void 0
					}, h(Icon, { name: "photo_camera" }), t("photo.capture")),
					cameras.length > 1 && h("div", {
						key: "w",
						className: "gds-native gds-photo-switch"
					}, h("select", {
						"aria-label": t("photo.switch"),
						className: "gds-input gds-native-select",
						value: active,
						onChange: onCameraChange
					}, cameras.map(renderCameraOption)), h(Icon, {
						className: "gds-native-icon",
						name: "cameraswitch"
					})),
					renderButton("ghost", t("photo.cancel"), "close", onCancel, { key: "x" })
				],
				frame
			};
		}
		function renderTaken() {
			const frame = url && h("img", {
				alt: t("photo.alt"),
				className: "gds-photo-media",
				src: url
			});
			return {
				bar: [h("button", {
					key: "r",
					...getButtonProps("secondary", onRetake)
				}, h(Icon, { name: "replay" }), t("photo.retake")), !locked && renderButton("ghost", t("photo.remove"), "delete", onRemove, { key: "d" })],
				frame
			};
		}
		function renderEmpty() {
			const takeProps = getButtonProps("secondary", onTake);
			return {
				bar: null,
				frame: h("div", { className: "gds-photo-empty" }, h(Icon, {
					className: "gds-photo-icon",
					name: "photo_camera"
				}), h("button", takeProps, t("photo.take")))
			};
		}
		function getParts() {
			if (stage === "live" || stage === "starting") return renderLive();
			if (file) return renderTaken();
			return renderEmpty();
		}
		const { bar, frame } = getParts();
		const message = getMessage();
		const frameClassName = cx("gds-photo-frame", stage !== "idle" && "is-live", stage === "idle" && !file && "is-empty");
		return inputWrap(props, id, h("div", { className: cx("gds-photo", disabled && "is-disabled") }, h("input", {
			ref: nativeRef,
			accept: "image/jpeg",
			"aria-hidden": true,
			className: "gds-file-native",
			disabled: disabled || void 0,
			name,
			tabIndex: -1,
			type: "file"
		}), h("div", { className: frameClassName }, frame), bar && h("div", { className: "gds-photo-bar" }, bar), h("p", {
			"aria-live": "polite",
			className: cx("gds-photo-msg", error ? "gds-error" : "gds-sr")
		}, message)));
	}
	const InputPhoto = inputField(InputPhotoField, {
		empty: null,
		pick: true
	});
	Input.Photo = InputPhoto;
	// packages/react/src/components/InputRadio/InputRadio.ts
	function InputRadioField(props, ref) {
		const { defaultValue: defaultValueProp, value: controlledValue, onValueChange } = props;
		const [value, setValue] = useControlled(controlledValue, defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : null);
		function toggle(optionValue) {
			setValue(optionValue);
			onValueChange === null || onValueChange === void 0 || onValueChange(optionValue);
		}
		return checkGroup(props, ref, {
			isOn: (optionValue) => optionValue === value,
			multiple: false,
			toggle
		});
	}
	const InputRadio = inputField(InputRadioField, {
		empty: null,
		pick: true
	});
	Input.Radio = InputRadio;
	// packages/react/src/components/InputSearch/InputSearch.ts
	function renderInputSearchLead() {
		return inputAddon(h(Icon, { name: "search" }));
	}
	function InputSearchField(props, ref) {
		const { disabled, locked } = props;
		const t = useT();
		function renderTrail(context) {
			function onClear() {
				context.set("");
				context.focus();
			}
			if (!(context.value && !locked && !disabled)) return null;
			return h(IconButton, {
				"aria-label": t("input.clearSearch"),
				icon: "close",
				onClick: onClear
			});
		}
		function onKeyDown(event, context) {
			if (event.key === "Escape" && context.value) {
				event.preventDefault();
				event.stopPropagation();
				context.set("");
			}
		}
		return inputText(props, ref, {
			attrs: {
				enterKeyHint: "search",
				inputMode: "search",
				type: "search"
			},
			cls: "gds-search",
			keydown: onKeyDown,
			lead: renderInputSearchLead,
			trail: renderTrail
		});
	}
	const InputSearch = inputField(InputSearchField, { empty: "" });
	Input.Search = InputSearch;
	// packages/react/src/components/InputSelect/InputSelect.ts
	const INPUT_SELECT_OPEN_KEYS = [
		" ",
		"ArrowDown",
		"ArrowUp",
		"Enter"
	];
	function InputSelectNativeField(props, ref) {
		const { defaultValue: defaultValueProp, locked, nativeProps, options: optionsProp, placeholder, value: controlledValue, onValueChange } = props;
		const defaultValue = defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : null;
		const options = optionsProp || [];
		const id = inputId(props);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const onNativeMouseDown = nativeProps === null || nativeProps === void 0 ? void 0 : nativeProps.onMouseDown;
		function onChange(event) {
			if (locked) return;
			const next = event.target.value === "" ? null : event.target.value;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function onMouseDown(event) {
			onNativeMouseDown === null || onNativeMouseDown === void 0 || onNativeMouseDown(event);
			if (!event.defaultPrevented && locked) {
				event.preventDefault();
				event.currentTarget.focus();
			}
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (locked) inputLockKeys(event, true);
		}
		function renderNativeOption(option) {
			return h("option", {
				key: option.value,
				disabled: option.disabled,
				value: option.value
			}, option.label);
		}
		function renderNativeOptions() {
			const ordered = orderInputOptions(options);
			return Array.from(new Set(ordered.map((option) => option.group))).map((group) => {
				const items = ordered.filter((option) => option.group === group).map(renderNativeOption);
				if (!group) return items;
				return h("optgroup", {
					key: "group:" + group,
					label: group
				}, items);
			});
		}
		const attrs = {
			...inputAttrs(props, id),
			ref,
			className: "gds-input gds-native-select",
			placeholder: void 0,
			value: value !== null && value !== void 0 ? value : "",
			onChange: inputChain(props, "onChange", onChange),
			onKeyDown,
			onMouseDown
		};
		const select = h("select", attrs, (placeholder || value === null || value === void 0) && h("option", {
			disabled: Boolean(placeholder),
			value: ""
		}, placeholder), renderNativeOptions());
		return inputWrap(props, id, inputBox(props, h("div", { className: "gds-native" }, select, h(Icon, {
			className: "gds-native-icon",
			name: "caret"
		}))));
	}
	const InputSelectNative = react.forwardRef(InputSelectNativeField);
	function InputSelectListField(props, ref) {
		const { defaultOpen, defaultValue: defaultValueProp, disabled, locked, name, open, options: optionsProp, placeholder, required, value: controlledValue, onClose, onOpen, onValueChange, renderOption, renderValue } = props;
		const defaultValue = defaultValueProp !== null && defaultValueProp !== void 0 ? defaultValueProp : null;
		const options = orderInputOptions(optionsProp || []);
		const t = useT();
		const id = inputId(props);
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const isFrozen = locked || disabled;
		const anchor = useAnchor({
			defaultOpen,
			frozen: isFrozen,
			open,
			onClose,
			onOpen
		});
		const isOpen = anchor.open;
		const [active, setActive] = useState(0);
		const listRef = useRef(null);
		const setRef = inputRef(ref, anchor.trigger);
		const selected = options.find((option) => option.value === value);
		useEffect(() => {
			if (isOpen && anchor.user.current && listRef.current) listRef.current.focus({ preventScroll: true });
		}, [isOpen]);
		useEffect(() => {
			const list = listRef.current;
			if (!isOpen || !list) return;
			scrollInputOptionActive(list, `${id}-o${active}`);
		}, [active, isOpen]);
		function openList() {
			const index = options.findIndex((option) => option.value === value);
			setActive(Math.max(index, 0));
			anchor.show();
		}
		function closeList() {
			anchor.close();
		}
		function choose(option) {
			if (!option || option.disabled) return;
			if (option.value !== value) {
				setValue(option.value);
				onValueChange === null || onValueChange === void 0 || onValueChange(option.value);
			}
			closeList();
		}
		function move(direction) {
			let index = active;
			for (let step = 0; step < options.length; step++) {
				index = (index + direction + options.length) % options.length;
				if (!options[index].disabled) break;
			}
			setActive(index);
		}
		function isInRange(index) {
			return index >= 0 && index < options.length;
		}
		function getEdge(direction) {
			let index = direction > 0 ? 0 : options.length - 1;
			while (isInRange(index) && options[index].disabled) index += direction;
			if (isInRange(index)) return index;
			return active;
		}
		function onTriggerKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (!isFrozen && INPUT_SELECT_OPEN_KEYS.includes(event.key)) {
				event.preventDefault();
				openList();
			}
		}
		function onListKeyDown(event) {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				choose(options[active]);
				return;
			}
			switch (event.key) {
				case "ArrowDown":
					event.preventDefault();
					move(1);
					break;
				case "ArrowUp":
					event.preventDefault();
					move(-1);
					break;
				case "Home":
					event.preventDefault();
					setActive(getEdge(1));
					break;
				case "End":
					event.preventDefault();
					setActive(getEdge(-1));
					break;
				case "Escape":
					event.preventDefault();
					event.stopPropagation();
					closeList();
					break;
				case "Tab": anchor.hide();
			}
		}
		function onTriggerClick() {
			if (isFrozen) return;
			if (isOpen) anchor.hide();
			else openList();
		}
		function renderTriggerValue() {
			if (!selected) return h("span", { className: "gds-placeholder" }, placeholder || t("select.placeholder"));
			if (renderValue) return h("span", { className: "gds-value gds-value--rich" }, renderInputOptionMask(renderValue(selected), selected.label));
			if (selected.icon) return h("span", { className: "gds-value gds-value--rich" }, renderIcon(selected.icon), h("span", { className: "gds-value" }, selected.label));
			return h("span", { className: "gds-value" }, selected.label);
		}
		function renderListOption(option, index) {
			const isSelected = option.value === value;
			function onPointerMove() {
				if (!option.disabled) setActive(index);
			}
			function onClick() {
				choose(option);
			}
			const optionId = `${id}-o${index}`;
			const body = renderInputOptionBody(option, optionId, renderOption === null || renderOption === void 0 ? void 0 : renderOption(option, {
				query: "",
				selected: isSelected
			}));
			return h("li", {
				...body.attrs,
				key: option.value,
				"aria-disabled": option.disabled || void 0,
				"aria-selected": isSelected,
				className: cx("gds-option", index === active && "is-active"),
				id: optionId,
				role: "option",
				onClick,
				onPointerMove
			}, body.content, isSelected && h(Icon, { name: "check" }));
		}
		const attrs = {
			...inputAttrs(props, id, { type: "button" }),
			ref: setRef,
			"aria-controls": isOpen ? `${id}-l` : void 0,
			"aria-expanded": isOpen,
			"aria-haspopup": "listbox",
			"aria-required": required || void 0,
			autoComplete: void 0,
			className: "gds-input gds-trigger",
			name: void 0,
			placeholder: void 0,
			readOnly: void 0,
			required: void 0,
			role: "combobox",
			onClick: inputChain(props, "onClick", onTriggerClick),
			onKeyDown: onTriggerKeyDown
		};
		const trigger = h("button", attrs, renderTriggerValue(), h(Icon, { name: "caret" }));
		return inputWrap(props, id, h("div", {
			...anchor.props,
			ref: anchor.wrap,
			className: "gds-pop-wrap"
		}, inputBox(props, trigger), isOpen && h("ul", {
			ref: listRef,
			"aria-activedescendant": `${id}-o${active}`,
			"aria-labelledby": id,
			className: "gds-pop gds-list",
			id: `${id}-l`,
			role: "listbox",
			tabIndex: -1,
			onKeyDown: onListKeyDown
		}, renderInputOptions(options, id, renderListOption)), inputHidden(name, value, disabled)));
	}
	const InputSelectList = react.forwardRef(InputSelectListField);
	function InputSelectField(props, ref) {
		if (props.native) return h(InputSelectNative, {
			...props,
			native: true,
			ref
		});
		return h(InputSelectList, {
			...props,
			native: false,
			ref
		});
	}
	const InputSelect = inputField(InputSelectField, {
		empty: null,
		pick: true
	});
	Input.Select = InputSelect;
	// packages/react/src/shared/focus.ts
	const POINTER_FOCUS_ATTRIBUTE = "data-pointer-focus";
	/**
	* Focuses an element from a pointer handler without the focus ring. WebKit matches `:focus-visible`
	* after a script focus even when the mouse caused it. Where `focusVisible` is unsupported the
	* element gets `data-pointer-focus` until it blurs or gets a key press, and the CSS of each
	* caller turns its ring off for `[data-pointer-focus]:focus-visible`.
	*/
	function focusFromPointer(element) {
		if (!element.hasAttribute(POINTER_FOCUS_ATTRIBUTE)) {
			const clear = () => {
				element.removeAttribute(POINTER_FOCUS_ATTRIBUTE);
				element.removeEventListener("blur", clear);
				element.removeEventListener("keydown", clear);
			};
			element.setAttribute(POINTER_FOCUS_ATTRIBUTE, "");
			element.addEventListener("blur", clear);
			element.addEventListener("keydown", clear);
		}
		element.focus({ focusVisible: false });
	}
	// packages/react/src/components/InputSlider/InputSlider.ts
	function getInputSliderEmpty(props) {
		var _props$min;
		return (_props$min = props.min) !== null && _props$min !== void 0 ? _props$min : 0;
	}
	function getInputSliderPercent(value, min, max) {
		if (max <= min) return 0;
		return (value - min) / (max - min) * 100;
	}
	function InputSliderField(props, ref) {
		const { defaultValue, format, label, locked, max: maxProp, min: minProp, nativeProps, showValue: showValueProp, step, value: controlledValue, onValueChange } = props;
		const max = maxProp !== null && maxProp !== void 0 ? maxProp : 100;
		const min = minProp !== null && minProp !== void 0 ? minProp : 0;
		const shouldShowValue = showValueProp !== false;
		const id = inputId(props);
		const [value, setValue] = useControlled(controlledValue, defaultValue !== null && defaultValue !== void 0 ? defaultValue : min);
		const style = { "--gds-p": `${getInputSliderPercent(value, min, max)}%` };
		const onNativeMouseDown = nativeProps === null || nativeProps === void 0 ? void 0 : nativeProps.onMouseDown;
		const shownValue = format ? format(value) : value;
		const head = (label || shouldShowValue) && h("div", { className: "gds-slider-head" }, label && h("label", {
			className: "gds-label",
			htmlFor: id
		}, label), shouldShowValue && h("output", {
			className: "gds-slider-val",
			htmlFor: id
		}, shownValue));
		function onChange(event) {
			if (locked) return;
			const next = Number(event.target.value);
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function onMouseDown(event) {
			onNativeMouseDown === null || onNativeMouseDown === void 0 || onNativeMouseDown(event);
			if (!event.defaultPrevented && locked) {
				event.preventDefault();
				focusFromPointer(event.currentTarget);
			}
		}
		function onKeyDown(event) {
			inputCall(props, "onKeyDown", event);
			if (locked) inputLockKeys(event);
		}
		const input = h("input", {
			...inputAttrs(props, id),
			ref,
			"aria-valuetext": format ? String(format(value)) : void 0,
			autoComplete: void 0,
			className: "gds-slider",
			max,
			min,
			placeholder: void 0,
			readOnly: void 0,
			required: void 0,
			step: step || 1,
			style,
			type: "range",
			value,
			onChange: inputChain(props, "onChange", onChange),
			onKeyDown,
			onMouseDown
		});
		const body = h(react.Fragment, null, head, input);
		return inputWrap({
			...props,
			label: null
		}, id, body);
	}
	const InputSlider = inputField(InputSliderField, {
		empty: getInputSliderEmpty,
		pick: true
	});
	Input.Slider = InputSlider;
	// packages/react/src/components/InputSwitch/InputSwitch.ts
	function InputSwitchField(props, ref) {
		const { defaultValue: defaultValueProp, disabled, label, locked, name, nativeProps, required, value: controlledValue, onValueChange } = props;
		const defaultValue = Boolean(defaultValueProp);
		const id = inputId(props);
		const [isOn, setIsOn] = useControlled(controlledValue, defaultValue);
		const isFrozen = locked || disabled;
		const nativeValue = nativeProps === null || nativeProps === void 0 ? void 0 : nativeProps.value;
		function onClick() {
			if (isFrozen) return;
			const next = !isOn;
			setIsOn(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		const attrs = {
			...inputAttrs(props, id, { type: "button" }),
			ref,
			"aria-checked": isOn,
			"aria-required": required || void 0,
			autoComplete: void 0,
			className: "gds-switch",
			name: void 0,
			placeholder: void 0,
			readOnly: void 0,
			required: void 0,
			role: "switch",
			onClick: inputChain(props, "onClick", onClick)
		};
		const row = h("div", { className: cx("gds-switch-row", disabled && "is-disabled") }, h("button", attrs, h("span", { className: "gds-switch-thumb" })), label && h("label", {
			className: "gds-check-label",
			htmlFor: id
		}, label));
		const body = h(react.Fragment, null, row, isOn && inputHidden(name, nativeValue || "on", disabled));
		return inputWrap({
			...props,
			label: null
		}, id, body);
	}
	const InputSwitch = inputField(InputSwitchField, {
		empty: false,
		pick: true
	});
	Input.Switch = InputSwitch;
	// packages/react/src/components/InputTel/InputTel.ts
	function InputTelField(props, ref) {
		const { mask, nativeProps, prefix, showCountryCode: hasCountryCode, ...rest } = props;
		const native = {
			inputMode: "tel",
			type: "tel",
			...nativeProps
		};
		return h(InputMask, {
			autoComplete: "tel-national",
			...rest,
			ref,
			mask: mask || "phone",
			nativeProps: native,
			prefix: hasCountryCode ? "+55" : prefix
		});
	}
	const InputTel = react.forwardRef(InputTelField);
	Input.Tel = InputTel;
	// packages/react/src/components/InputTextArea/InputTextArea.ts
	function InputTextAreaField(props, ref) {
		return inputText(props, ref, {
			attrs: { rows: 4 },
			cls: "gds-textarea",
			tag: "textarea"
		});
	}
	const InputTextArea = inputField(InputTextAreaField, { empty: "" });
	Input.TextArea = InputTextArea;
	// packages/react/src/components/InputTime/InputTime.ts
	function getInputTimeHours() {
		const hours = [];
		for (let hour = 0; hour < 24; hour++) hours.push(pad(hour));
		return hours;
	}
	function getInputTimeMinutes(step) {
		const minutes = [];
		for (let minute = 0; minute < 60; minute += step) minutes.push(pad(minute));
		return minutes;
	}
	function getInputTimeSibling(element, isDown) {
		if (isDown) return element.nextElementSibling;
		return element.previousElementSibling;
	}
	function scrollInputTimeColumns(popover) {
		for (const column of popover.querySelectorAll(".gds-time-col")) {
			const selected = column.querySelector("[aria-pressed=\"true\"]") || column.querySelector(".gds-time-opt:not(:disabled)");
			const header = column.querySelector(".gds-time-head");
			if (!selected || !header) continue;
			const headHeight = header.offsetHeight;
			const rowHeight = selected.offsetHeight;
			const visibleRows = Math.floor((column.clientHeight - headHeight) / rowHeight);
			const centeredRow = (selected.offsetTop - headHeight) / rowHeight - Math.floor((visibleRows - 1) / 2);
			column.scrollTop = Math.max(0, centeredRow) * rowHeight;
		}
	}
	function InputTimeField(props, ref) {
		const { defaultValue = null, disabled, hourLabel, locked, max, min, minuteLabel, name, placeholder, step: stepProp, value: controlledValue, onValueChange } = props;
		const t = useT();
		const id = inputId(props);
		const step = stepProp || 15;
		const [value, setValue] = useControlled(controlledValue, defaultValue);
		const state = pickerState(props, ref);
		const popRef = useRef(null);
		const [hour, minute] = value ? value.split(":") : [];
		const low = timeMinutes(min);
		const high = timeMinutes(max);
		const hours = getInputTimeHours();
		const minutes = getInputTimeMinutes(step);
		useEffect(() => {
			const popover = popRef.current;
			if (!state.open || !popover) return;
			scrollInputTimeColumns(popover);
			if (state.user.current) {
				const target = popover.querySelector("[aria-pressed=\"true\"]") || popover.querySelector(".gds-time-opt:not(:disabled)");
				target === null || target === void 0 || target.focus({ preventScroll: true });
			}
		}, [state.open]);
		function isAllowed(hour24, minuteText) {
			const total = Number(hour24) * 60 + Number(minuteText);
			return (low === null || total >= low) && (high === null || total <= high);
		}
		function getFirstMinute(hour24) {
			return minutes.find((item) => isAllowed(hour24, item));
		}
		function isHourOff(item) {
			return getFirstMinute(item) === void 0;
		}
		function isMinuteOff(item) {
			if (hour) return !isAllowed(hour, item);
			return hours.every((candidate) => !isAllowed(candidate, item));
		}
		function commit(next) {
			if (locked) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function clear() {
			commit(null);
		}
		function onClear() {
			var _state$btn$current;
			clear();
			(_state$btn$current = state.btn.current) === null || _state$btn$current === void 0 || _state$btn$current.focus();
		}
		function pickHour(item) {
			commit(`${item}:${minute && isAllowed(item, minute) ? minute : getFirstMinute(item)}`);
		}
		function pickMinute(item) {
			commit(`${hour || hours.find((candidate) => isAllowed(candidate, item))}:${item}`);
			state.close();
		}
		function onKeyDown(event) {
			if (event.key === "Escape") {
				event.preventDefault();
				state.close();
				return;
			}
			const element = event.target;
			if (!(element instanceof HTMLElement)) return;
			const isDown = event.key === "ArrowDown";
			const isVertical = isDown || event.key === "ArrowUp";
			if (!element.classList.contains("gds-time-opt") || !isVertical) return;
			event.preventDefault();
			let sibling = getInputTimeSibling(element, isDown);
			while (sibling instanceof HTMLButtonElement && sibling.disabled) sibling = getInputTimeSibling(sibling, isDown);
			if (sibling instanceof HTMLElement && sibling.classList.contains("gds-time-opt")) sibling.focus();
		}
		function renderColumn(label, items, current, isOff, pick) {
			function renderItem(item) {
				function onClick() {
					pick(item);
				}
				return h("button", {
					key: item,
					"aria-pressed": item === current,
					className: "gds-time-opt",
					disabled: isOff(item),
					type: "button",
					onClick
				}, item);
			}
			return h("div", {
				"aria-label": label,
				className: "gds-time-col",
				role: "group"
			}, h("div", {
				"aria-hidden": true,
				className: "gds-time-head"
			}, label), items.map(renderItem));
		}
		function renderTrail() {
			if (value === null || value === void 0 || state.frozen) return null;
			return pickerClear(t("inputPicker.clear"), onClear);
		}
		const trigger = pickerTrigger(props, id, state, h("span", { className: value ? "gds-value gds-mono" : "gds-placeholder" }, value || placeholder || "--:--"), "clock", clear);
		const popName = pickerName(props, id, t("timePicker.label"));
		return pickerShell(props, id, state, trigger, state.open && h("div", {
			...popName,
			ref: popRef,
			className: "gds-pop gds-time",
			id: `${id}-pop`,
			role: "dialog",
			onKeyDown
		}, renderColumn(hourLabel || t("timePicker.hour"), hours, hour, isHourOff, pickHour), renderColumn(minuteLabel || t("timePicker.minute"), minutes, minute, isMinuteOff, pickMinute)), renderTrail(), inputHidden(name, value, disabled));
	}
	const InputTime = inputField(InputTimeField, {
		empty: null,
		pick: true
	});
	Input.Time = InputTime;
	// packages/react/src/components/InputUrl/InputUrl.ts
	const INPUT_URL_PATTERN = /^[a-z][a-z0-9+.-]*:\/\/[^\s\/?#]+\S*$/i;
	function InputUrlField(props, ref) {
		function check(value) {
			return INPUT_URL_PATTERN.test(value.trim());
		}
		return inputText(props, ref, {
			attrs: {
				inputMode: "url",
				type: "url"
			},
			check,
			message: useT()("input.invalidUrl")
		});
	}
	const InputUrl = inputField(InputUrlField, { empty: "" });
	Input.Url = InputUrl;
	// packages/react/src/shared/pwa.ts
	function PwaCard(props) {
		const { action, children, className, dismissLabel, icon, sheet, title, onClose } = props;
		return h("div", {
			"aria-label": title,
			className: cx("gds-pwa", sheet && "is-sheet", className),
			role: "region"
		}, h(Icon, {
			className: "gds-pwa-icon",
			name: icon
		}), h("div", { className: "gds-pwa-text" }, h("strong", { className: "gds-pwa-title" }, title), h("div", { className: "gds-pwa-body" }, children), action && h("div", { className: "gds-pwa-action" }, action)), onClose && h(IconButton, {
			"aria-label": dismissLabel,
			icon: "close",
			size: "sm",
			variant: "ghost",
			onClick: onClose
		}));
	}
	// packages/react/src/components/InstallPrompt/InstallPrompt.ts
	function usePwaSubscription() {
		const [, setCount] = useState(0);
		useEffect(() => {
			return pwaSubscribe(() => {
				setCount((count) => count + 1);
			});
		}, []);
	}
	function InstallPrompt(props) {
		const { className, demo, dismissDays, name, platform, storageKey, layout, onClose, onInstall } = props;
		const t = useT();
		const [isMounted, setIsMounted] = useState(false);
		const [isHidden, setIsHidden] = useState(false);
		const key = storageKey || "grid-pwa-install-dismissed";
		const days = dismissDays !== null && dismissDays !== void 0 ? dismissDays : 30;
		usePwaSubscription();
		function onHide() {
			if (!demo) pwaRemember(key);
			setIsHidden(true);
			onClose === null || onClose === void 0 || onClose();
		}
		function onInstallClick() {
			pwa.promptInstall().then((outcome) => {
				if (outcome === "accepted") setIsHidden(true);
				onInstall === null || onInstall === void 0 || onInstall(outcome);
			});
		}
		useEffect(() => {
			pwa.init();
			setIsMounted(true);
		}, []);
		if (!isMounted || isHidden) return null;
		const currentPlatform = platform || pwa.platform();
		const isStandalone = pwa.isStandalone();
		const wasDismissed = pwaRecall(key, days);
		if (!demo && (isStandalone || wasDismissed)) return null;
		const isIos = currentPlatform === "ios";
		const canPrompt = pwa.canPromptInstall();
		if (!isIos && !demo && !canPrompt) return null;
		let title = t("pwa.install.title", "Install the app");
		if (name) title = gridFmt(t("pwa.install.titleNamed", "Install {name}"), { name });
		const isSheet = layout === "sheet";
		const dismissLabel = t("pwa.install.dismiss", "Dismiss");
		if (isIos) return h(PwaCard, {
			className,
			dismissLabel,
			icon: "add_to_home_screen",
			sheet: isSheet,
			title: name ? title : t("pwa.install.ios.title", "Install on your iPhone"),
			onClose: onHide
		}, h("ol", { className: "gds-pwa-steps" }, h("li", null, t("pwa.install.ios.step1", "Tap the Share button in the browser bar."), " ", h(Icon, {
			className: "gds-pwa-inline",
			name: "ios_share"
		})), h("li", null, t("pwa.install.ios.step2", "Choose Add to Home Screen."), " ", h(Icon, {
			className: "gds-pwa-inline",
			name: "add_box"
		})), h("li", null, t("pwa.install.ios.step3", "Tap Add."))));
		const action = h(Button, {
			size: "sm",
			variant: "primary",
			onClick: onInstallClick
		}, t("pwa.install.button", "Install"));
		return h(PwaCard, {
			action,
			className,
			dismissLabel,
			icon: "add_to_home_screen",
			sheet: isSheet,
			title,
			onClose: onHide
		}, t("pwa.install.body", "Add it to your home screen for quicker access and a full-screen view."));
	}
	// packages/web/src/lists.ts
	/**
	* The card an arrow key, Home or End moves focus to from a card, or null when it stays.
	* Up and Down do not wrap. Left and Right go to the nearest column with cards, at the same index
	* or the last one if it is shorter. `lengths` has the size of each column.
	*/
	function kanbanNeighbor(key, lengths, from) {
		const { col, idx } = from;
		if (key === "ArrowUp") return idx > 0 ? {
			col,
			idx: idx - 1
		} : null;
		if (key === "ArrowDown") return idx < lengths[col] - 1 ? {
			col,
			idx: idx + 1
		} : null;
		if (key === "Home") return {
			col,
			idx: 0
		};
		if (key === "End") return {
			col,
			idx: lengths[col] - 1
		};
		let step = 0;
		if (key === "ArrowLeft") step = -1;
		else if (key === "ArrowRight") step = 1;
		for (let next = col + step; step && next >= 0 && next < lengths.length; next += step) if (lengths[next] > 0) return {
			col: next,
			idx: Math.min(idx, lengths[next] - 1)
		};
		return null;
	}
	function kanbanView(columns, drag) {
		if (!drag) return columns.map((column) => column.items);
		const item = columns[drag.fromCol].items[drag.fromIdx];
		return columns.map((column, index) => {
			const items = column.items.filter((other) => other.id !== drag.id);
			if (index === drag.col) items.splice(drag.over, 0, item);
			return items;
		});
	}
	function pageList(page, count) {
		const pages = [];
		if (count <= 7) {
			for (let i = 1; i <= count; i++) pages.push(i);
			return pages;
		}
		let start = page - 1;
		let end = page + 1;
		if (page >= count - 2) {
			start = count - 4;
			end = count - 1;
		}
		if (page <= 3) {
			start = 2;
			end = 5;
		}
		pages.push(1);
		if (start > 2) pages.push("gap-s");
		for (let i = start; i <= end; i++) pages.push(i);
		if (end < count - 1) pages.push("gap-e");
		pages.push(count);
		return pages;
	}
	function moveItem(items, from, to) {
		const copy = items.slice();
		const moved = copy.splice(from, 1)[0];
		copy.splice(to, 0, moved);
		return copy;
	}
	function treeFlat(nodes, openIds, level, parentId, rows) {
		for (const [index, node] of nodes.entries()) {
			const isFolder = Array.isArray(node.children);
			const isOpen = isFolder && openIds.indexOf(node.id) >= 0;
			rows.push({
				folder: isFolder,
				level,
				node,
				open: isOpen,
				parentId,
				pos: index + 1,
				size: nodes.length
			});
			if (isOpen && node.children) treeFlat(node.children, openIds, level + 1, node.id, rows);
		}
		return rows;
	}
	// packages/react/src/shared/flip.ts
	const FLIP_TOLERANCE = .5;
	function getFlipPoint(element, box) {
		const slide = getFlipSlide(element);
		return {
			x: box.left - slide.x,
			y: box.top - slide.y
		};
	}
	function getFlipSlide(element) {
		const matrix = new DOMMatrixReadOnly(getComputedStyle(element).transform);
		return {
			x: matrix.e,
			y: matrix.f
		};
	}
	function playFlip(element, previous, next) {
		const slide = getFlipSlide(element);
		const deltaX = previous.x - next.x;
		const deltaY = previous.y - next.y;
		if (Math.abs(deltaX) < FLIP_TOLERANCE && Math.abs(deltaY) < FLIP_TOLERANCE) return false;
		element.style.transition = "none";
		element.style.transform = "translate(" + (deltaX + slide.x) + "px," + (deltaY + slide.y) + "px)";
		element.getBoundingClientRect();
		element.style.transition = "transform 150ms cubic-bezier(.2,0,0,1)";
		element.style.transform = "";
		return true;
	}
	// packages/react/src/components/Kanban/Kanban.ts
	const KANBAN_ZONE = 48;
	const KANBAN_ARROWS = [
		"ArrowUp",
		"ArrowDown",
		"ArrowLeft",
		"ArrowRight",
		"Home",
		"End"
	];
	const KANBAN_CONTROLS = "a[href], button, input, select, textarea, summary, audio[controls], video[controls], [contenteditable], [tabindex]";
	function getKanbanRamp(depth) {
		return Math.round(2 + 8 * clamp(depth / KANBAN_ZONE));
	}
	function getKanbanLabel(item) {
		const source = item;
		return String(source.title || source.label || source.id);
	}
	function getKanbanDistance(x, box) {
		if (x < box.left) return box.left - x;
		if (x > box.right) return x - box.right;
		return 0;
	}
	/** The card that holds the Tab stop: the active one, else the one nearest to where it was. */
	function getKanbanStop(columns, activeId, last) {
		for (let col = 0; col < columns.length; col++) {
			const idx = columns[col].items.findIndex((item) => item.id === activeId);
			if (idx >= 0) return {
				col,
				idx
			};
		}
		const lastCol = Math.min(last.col, columns.length - 1);
		let nearest = -1;
		for (let col = 0; col < columns.length; col++) {
			const isCloser = nearest < 0 || Math.abs(col - lastCol) < Math.abs(nearest - lastCol);
			if (columns[col].items.length && isCloser) nearest = col;
		}
		if (nearest < 0) return null;
		return {
			col: nearest,
			idx: Math.min(last.idx, columns[nearest].items.length - 1)
		};
	}
	function getKanbanFocusTarget(card) {
		return card.querySelector(".gds-sort-handle") || card;
	}
	function getKanbanStep(key, backKey, forwardKey) {
		if (key === backKey) return -1;
		if (key === forwardKey) return 1;
		return 0;
	}
	function Kanban(props) {
		const { cardLabel, className, columns: columnsProp, defaultColumns: defaultColumnsProp, disabled: isDisabled = false, footer, handle: handleProp, renderCard, onColumnsChange } = props;
		const defaultColumns = defaultColumnsProp || [];
		const hasHandle = Boolean(handleProp);
		const t = useT();
		const [columns, setColumns] = useControlled(columnsProp, defaultColumns);
		const baseId = useId();
		const [drag, setDrag] = useState(null);
		const [message, setMessage] = useState("");
		const [activeId, setActiveId] = useState(null);
		const boardRef = useRef(null);
		const columnRefs = useRef([]);
		const listRefs = useRef([]);
		const itemRefs = useRef({});
		const previousRef = useRef({});
		const latestRef = useRef(null);
		const focusIdRef = useRef(null);
		const stopRef = useRef({
			col: 0,
			idx: 0
		});
		const getName = cardLabel || getKanbanLabel;
		const view = kanbanView(columns, drag);
		const stop = getKanbanStop(columns, activeId, stopRef.current);
		let stopId = null;
		if (stop) {
			stopRef.current = stop;
			stopId = columns[stop.col].items[stop.idx].id;
		}
		useHoldGuard(boardRef);
		useIsoLayoutEffect(() => {
			const board = boardRef.current;
			if (!board) return;
			const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const next = {};
			const boardBox = board.getBoundingClientRect();
			const scrollY = window.scrollY;
			for (const [id, element] of Object.entries(itemRefs.current)) {
				const box = element.getBoundingClientRect();
				const isDragged = Boolean(drag && !drag.isKeyboard && String(drag.id) === id);
				const point = getFlipPoint(element, box);
				next[id] = {
					x: point.x - boardBox.left + board.scrollLeft,
					y: point.y + scrollY
				};
				const previousPoint = previousRef.current[id];
				if (!previousPoint || isReduced || isDragged) continue;
				playFlip(element, previousPoint, next[id]);
			}
			previousRef.current = next;
			if (focusIdRef.current !== null) {
				const card = itemRefs.current[String(focusIdRef.current)];
				let target = null;
				if (card) target = getKanbanFocusTarget(card);
				focusIdRef.current = null;
				if (target && document.activeElement !== target) target.focus({ preventScroll: true });
			}
		});
		useIsoLayoutEffect(() => {
			for (const [id, card] of Object.entries(itemRefs.current)) {
				const isStop = isDisabled || id === String(stopId);
				for (const control of Array.from(card.querySelectorAll(KANBAN_CONTROLS))) {
					if (control.classList.contains("gds-sort-handle")) continue;
					const saved = control.getAttribute("data-gds-tab");
					if (isStop && saved !== null) {
						if (saved) control.setAttribute("tabindex", saved);
						else control.removeAttribute("tabindex");
						control.removeAttribute("data-gds-tab");
					} else if (!isStop) {
						if (saved === null || control.tabIndex !== -1) control.setAttribute("data-gds-tab", control.getAttribute("tabindex") || "");
						control.tabIndex = -1;
					}
				}
			}
		});
		function locate(id, pointerX, pointerY) {
			let column = 0;
			let bestDistance = 1e400;
			let over = 0;
			for (let index = 0; index < columnRefs.current.length; index++) {
				const element = columnRefs.current[index];
				if (!element) continue;
				const distance = getKanbanDistance(pointerX, element.getBoundingClientRect());
				if (distance < bestDistance) {
					bestDistance = distance;
					column = index;
				}
			}
			const list = listRefs.current[column];
			const y = pointerY - list.getBoundingClientRect().top;
			for (const child of Array.from(list.children)) {
				if (!(child instanceof HTMLElement)) continue;
				if (child.getAttribute("data-id") === String(id)) continue;
				if (child.offsetTop + child.offsetHeight / 2 < y) over++;
			}
			return {
				column,
				over
			};
		}
		function commit(result, item) {
			const from = {
				column: columns[result.fromCol].id,
				index: result.fromIdx
			};
			const to = {
				column: columns[result.col].id,
				index: result.over
			};
			const isSameColumn = result.fromCol === result.col;
			const isSameIndex = result.fromIdx === result.over;
			if (isSameColumn && isSameIndex) {
				setMessage(t("sortable.dropped", { name: getName(item) }));
				return;
			}
			const items = kanbanView(columns, result);
			const next = columns.map((column, index) => ({
				...column,
				items: items[index]
			}));
			setColumns(next);
			onColumnsChange === null || onColumnsChange === void 0 || onColumnsChange(next, {
				itemId: item.id,
				from,
				to
			});
			setMessage(t("kanban.moved", {
				column: columns[result.col].title,
				n: items[result.col].length,
				name: getName(item),
				pos: result.over + 1
			}));
		}
		function onCardPointerDown(event, item, columnIndex, index) {
			if (event.button !== 0 || isDisabled) return;
			const isInteractive = event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [data-no-drag]");
			if (!hasHandle && isInteractive) return;
			const startX = event.clientX;
			const startY = event.clientY;
			const pointerId = event.pointerId;
			const card = itemRefs.current[String(item.id)];
			const cardBox = card.getBoundingClientRect();
			const hold = dragHold(event, card, hasHandle);
			let isStarted = false;
			let frame = 0;
			let lastPoint = null;
			function update(x, y) {
				const dropLocation = locate(item.id, x, y);
				const next = {
					col: dropLocation.column,
					fromCol: columnIndex,
					fromIdx: index,
					height: cardBox.height,
					id: item.id,
					offsetX: startX - cardBox.left,
					offsetY: startY - cardBox.top,
					over: dropLocation.over,
					width: cardBox.width,
					x,
					y
				};
				latestRef.current = next;
				setDrag(next);
			}
			function tick() {
				frame = 0;
				const board = boardRef.current;
				if (!isStarted || !lastPoint || !board) return;
				const boardBox = board.getBoundingClientRect();
				const scrollLeft = board.scrollLeft;
				let isMoved = false;
				if (lastPoint.y < KANBAN_ZONE) {
					window.scrollBy(0, -getKanbanRamp(KANBAN_ZONE - lastPoint.y));
					isMoved = true;
				} else if (lastPoint.y > window.innerHeight - KANBAN_ZONE) {
					window.scrollBy(0, getKanbanRamp(lastPoint.y - window.innerHeight + KANBAN_ZONE));
					isMoved = true;
				}
				if (lastPoint.x < boardBox.left + KANBAN_ZONE) board.scrollLeft -= getKanbanRamp(boardBox.left + KANBAN_ZONE - lastPoint.x);
				else if (lastPoint.x > boardBox.right - KANBAN_ZONE) board.scrollLeft += getKanbanRamp(lastPoint.x - boardBox.right + KANBAN_ZONE);
				if (board.scrollLeft !== scrollLeft) isMoved = true;
				if (isMoved) update(lastPoint.x, lastPoint.y);
				frame = requestAnimationFrame(tick);
			}
			function onMove(moveEvent) {
				if (moveEvent.pointerId !== pointerId) return;
				if (!hold.armed) {
					if (hold.slipped(moveEvent)) stopDrag();
					return;
				}
				if (!isStarted) {
					if (Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) < 5) return;
					isStarted = true;
					const board = boardRef.current;
					if (board === null || board === void 0 ? void 0 : board.setPointerCapture) board.setPointerCapture(pointerId);
					document.body.classList.add("gds-dragging");
					setMessage(t("sortable.picked", { name: getName(item) }));
				}
				moveEvent.preventDefault();
				lastPoint = {
					x: moveEvent.clientX,
					y: moveEvent.clientY
				};
				update(lastPoint.x, lastPoint.y);
				if (!frame) frame = requestAnimationFrame(tick);
			}
			function stopDrag() {
				window.removeEventListener("pointermove", onMove);
				window.removeEventListener("pointerup", onUp);
				window.removeEventListener("pointercancel", onUp);
				hold.end();
				if (frame) cancelAnimationFrame(frame);
			}
			function onUp(upEvent) {
				if (upEvent.pointerId !== pointerId) return;
				stopDrag();
				document.body.classList.remove("gds-dragging");
				if (!isStarted) return;
				const latest = latestRef.current;
				if (latest) {
					let result = latest;
					if (upEvent.type === "pointercancel") result = {
						...latest,
						col: latest.fromCol,
						over: latest.fromIdx
					};
					commit(result, item);
				}
				setDrag(null);
			}
			window.addEventListener("pointermove", onMove, { passive: false });
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
		}
		function onCardArrow(event, columnIndex, index) {
			const hasModifier = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
			if (isDisabled || hasModifier || event.target !== event.currentTarget || !KANBAN_ARROWS.includes(event.key)) return;
			event.preventDefault();
			const next = kanbanNeighbor(event.key, columns.map((column) => column.items.length), {
				col: columnIndex,
				idx: index
			});
			if (!next) return;
			const card = itemRefs.current[String(columns[next.col].items[next.idx].id)];
			if (card) getKanbanFocusTarget(card).focus();
		}
		function onCardKeyDown(event, item, columnIndex, index) {
			const current = drag;
			const isActivateKey = event.key === " " || event.key === "Enter";
			const isCancelKey = event.key === "Escape" || event.key === "Tab";
			if (isActivateKey) {
				if (event.target !== event.currentTarget) return;
				event.preventDefault();
				focusIdRef.current = item.id;
				if (current === null || current === void 0 ? void 0 : current.isKeyboard) {
					commit(current, item);
					setDrag(null);
				} else {
					setDrag({
						col: columnIndex,
						fromCol: columnIndex,
						fromIdx: index,
						id: item.id,
						isKeyboard: true,
						over: index
					});
					setMessage(t("kanban.pickedKeyboard", {
						column: columns[columnIndex].title,
						n: columns[columnIndex].items.length,
						name: getName(item),
						pos: index + 1
					}));
				}
				return;
			}
			if (!(current === null || current === void 0 ? void 0 : current.isKeyboard)) {
				if (!current) onCardArrow(event, columnIndex, index);
				return;
			}
			if (isCancelKey) {
				if (event.key === "Escape") {
					event.preventDefault();
					focusIdRef.current = item.id;
				}
				setDrag(null);
				setMessage(t("sortable.cancelled"));
				return;
			}
			const columnStep = getKanbanStep(event.key, "ArrowLeft", "ArrowRight");
			const rowStep = getKanbanStep(event.key, "ArrowUp", "ArrowDown");
			if (!columnStep && !rowStep) return;
			event.preventDefault();
			const column = Math.max(0, Math.min(columns.length - 1, current.col + columnStep));
			const isSameColumn = column === current.col;
			const columnLength = view[column].length;
			let size = columnLength;
			let target = Math.min(current.over, size);
			if (isSameColumn) {
				size = columnLength - 1;
				target = current.over + rowStep;
			}
			const over = Math.max(0, Math.min(size, target));
			if (isSameColumn && over === current.over) return;
			focusIdRef.current = item.id;
			setDrag({
				...current,
				col: column,
				over
			});
			setMessage(t("kanban.position", {
				column: columns[column].title,
				n: size + 1,
				name: getName(item),
				pos: over + 1
			}));
		}
		function renderContent(item) {
			if (renderCard) return h("div", { className: "gds-kanban-content" }, renderCard(item));
			return h("div", { className: "gds-kanban-content" }, getName(item));
		}
		function renderCardItem(column, columnIndex, item) {
			const id = String(item.id);
			const index = column.items.findIndex((candidate) => candidate.id === item.id);
			let activeDrag = null;
			if (drag && drag.id === item.id) activeDrag = drag;
			const fromIndex = activeDrag ? activeDrag.fromIdx : index;
			const fromColumn = activeDrag ? activeDrag.fromCol : columnIndex;
			let stateClass = "";
			if (activeDrag) stateClass = activeDrag.isKeyboard ? "is-lifted" : "is-placeholder";
			function setRef(element) {
				if (element) itemRefs.current[id] = element;
				else delete itemRefs.current[id];
			}
			function onPointerDown(event) {
				onCardPointerDown(event, item, fromColumn, fromIndex);
			}
			function onKeyDown(event) {
				onCardKeyDown(event, item, fromColumn, fromIndex);
			}
			function onFocus() {
				setActiveId(item.id);
			}
			const handlers = {
				"aria-describedby": baseId + "help",
				"aria-pressed": (activeDrag === null || activeDrag === void 0 ? void 0 : activeDrag.isKeyboard) ? true : void 0,
				"aria-roledescription": t("kanban.card"),
				tabIndex: !isDisabled && item.id === stopId ? 0 : -1,
				onKeyDown,
				onPointerDown
			};
			return h("li", {
				...hasHandle ? {} : handlers,
				key: id,
				onFocus,
				ref: setRef,
				className: cx("gds-kanban-card", stateClass, !hasHandle && !isDisabled && "gds-kanban-grab"),
				"data-id": id
			}, hasHandle && h("button", {
				...handlers,
				"aria-label": t("kanban.move", { name: getName(item) }),
				className: "gds-sort-handle",
				type: "button"
			}, h(Icon, { name: "grip" })), renderContent(item));
		}
		function renderColumn(column, columnIndex) {
			var _column$limit;
			const items = view[columnIndex];
			const count = items.length;
			const limit = (_column$limit = column.limit) !== null && _column$limit !== void 0 ? _column$limit : null;
			const isOverLimit = limit !== null && count > limit;
			function setColumnRef(element) {
				if (element) columnRefs.current[columnIndex] = element;
			}
			function setListRef(element) {
				if (element) listRefs.current[columnIndex] = element;
			}
			function renderCardOf(item) {
				return renderCardItem(column, columnIndex, item);
			}
			let counter = h("span", { className: "gds-kanban-count" }, count, limit !== null && " / " + limit);
			if (isOverLimit) counter = h(Badge, {
				dot: true,
				tone: "warning"
			}, count + " / " + limit, h("span", { className: "gds-sr" }, t("kanban.overLimit")));
			return h("section", {
				key: column.id,
				ref: setColumnRef,
				"aria-label": column.title,
				className: "gds-kanban-col"
			}, h("header", { className: "gds-kanban-head" }, h("h3", { className: "gds-kanban-title" }, column.title), counter), h("ul", {
				ref: setListRef,
				"aria-label": t("kanban.cards", { title: column.title }),
				className: "gds-kanban-list"
			}, items.map(renderCardOf)), count === 0 && h("div", { className: "gds-kanban-empty" }, t("kanban.empty")), footer && h("div", { className: "gds-kanban-foot" }, footer(column)));
		}
		let pointerDrag = null;
		if (drag && !drag.isKeyboard) pointerDrag = drag;
		const ghostItem = pointerDrag ? columns[pointerDrag.fromCol].items[pointerDrag.fromIdx] : null;
		return h("div", { className: cx("gds-kanban", className) }, h("p", {
			className: "gds-sr",
			id: baseId + "help"
		}, t("kanban.help")), h("div", {
			ref: boardRef,
			className: "gds-kanban-board"
		}, columns.map(renderColumn)), ghostItem && pointerDrag && h("div", {
			"aria-hidden": true,
			className: "gds-sort-ghost",
			style: {
				height: pointerDrag.height,
				left: pointerDrag.x - pointerDrag.offsetX,
				top: pointerDrag.y - pointerDrag.offsetY,
				width: pointerDrag.width
			}
		}, h("div", { className: "gds-kanban-card" }, hasHandle && h("span", { className: "gds-sort-handle" }, h(Icon, { name: "grip" })), renderContent(ghostItem))), h("div", {
			"aria-live": "assertive",
			className: "gds-sr"
		}, message));
	}
	// packages/react/src/components/KeyboardShortcuts/KeyboardShortcuts.ts
	function KeyboardShortcutsField(props, ref) {
		const { children, defaultOpen, groups, hotkey: hotkeyProp, open, title: titleProp, width, onClose, onOpen } = props;
		const { parts: triggers } = splitParts(children, DialogTrigger);
		warnLooseParts("KeyboardShortcuts", children, [DialogTrigger], [DialogTrigger]);
		const t = useT();
		const baseId = useId();
		const hotkey = hotkeyProp === void 0 ? "?" : hotkeyProp;
		const title = titleProp || t("shortcuts.title");
		const [isOpen, setOpen] = useOpen({
			defaultOpen,
			open,
			onClose,
			onOpen
		});
		useOpenHandle(ref, setOpen);
		const active = useActiveShortcuts(isOpen && !groups);
		useHotkey({
			keys: hotkey || "",
			label: title,
			run: () => {
				setOpen(true);
			}
		});
		function onDialogOpen() {
			setOpen(true);
		}
		function onDialogClose() {
			setOpen(false);
		}
		function spokenKeys(keys) {
			return shortcutChords(keys).map((chord) => {
				return chord.map((key) => {
					const name = keyName(key);
					return name ? t(`shortcuts.key.${name}`) : key;
				}).join(" ");
			}).join(` ${t("shortcuts.then")} `);
		}
		function activeGroups(list) {
			const result = [];
			for (const info of list) {
				const label = info.group || t("shortcuts.general");
				let group = result.find((entry) => entry.label === label);
				if (!group) {
					group = {
						items: [],
						label
					};
					result.push(group);
				}
				group.items.push({
					keys: formatShortcut(info.keys),
					label: info.label
				});
			}
			return result;
		}
		function renderKeys(item) {
			const alternatives = Array.isArray(item.keys) ? item.keys : [item.keys];
			const or = t("shortcuts.or");
			return h(react.Fragment, null, h("span", {
				"aria-hidden": true,
				className: "gds-shortcuts-keys"
			}, alternatives.map((keys, index) => {
				return h(react.Fragment, { key: index }, index > 0 && h("span", { className: "gds-shortcuts-or" }, or), renderShortcut(keys));
			})), h("span", { className: "gds-sr" }, ": " + alternatives.map(spokenKeys).join(` ${or} `)));
		}
		function renderGroup(group, index) {
			const headId = `${baseId}g${index}`;
			return h("section", {
				key: index,
				"aria-labelledby": headId,
				className: "gds-shortcuts-group"
			}, h("h3", {
				className: "gds-shortcuts-head",
				id: headId
			}, group.label), h("ul", { className: "gds-shortcuts-list" }, group.items.map((item, itemIndex) => {
				return h("li", {
					key: itemIndex,
					className: "gds-shortcuts-row"
				}, h("span", { className: "gds-shortcuts-label" }, item.label), renderKeys(item));
			})));
		}
		return h(Dialog, {
			open: isOpen,
			width: width || "min(720px, 100%)",
			onClose: onDialogClose,
			onOpen: onDialogOpen
		}, ...triggers, h(Dialog.Header, null, h(Dialog.Title, null, title)), h(Dialog.Content, { className: "gds-shortcuts" }, (groups || activeGroups(active)).map(renderGroup)));
	}
	const KeyboardShortcutsBase = react.forwardRef(KeyboardShortcutsField);
	const KeyboardShortcuts = Object.assign(KeyboardShortcutsBase, { Trigger: DialogTrigger });
	// packages/react/src/components/LineChart/LineChart.ts
	const LINE_MARGIN_BOTTOM = 26;
	const LINE_MARGIN_RIGHT = 16;
	const LINE_MARGIN_TOP = 10;
	function getLineActive(isClosed, hover, focus) {
		if (isClosed) return null;
		if (hover !== null) return hover;
		return focus;
	}
	function getLineAnchor(index, position, label, plotLeft, width) {
		const half = label.length * 3.6;
		const isFirst = index === 0;
		const isBeforeLeft = position - half < plotLeft - 8;
		if (isFirst && isBeforeLeft) return "start";
		if (position + half > width + 8) return "end";
		return "middle";
	}
	function LineChart(props) {
		const { axisFormat, className, format, height, label, locale: localeProp, series: seriesProp, thresholds: thresholdsProp, xFormat, yMax, yMin } = props;
		const thresholds = thresholdsProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const plotRef = useRef(null);
		const pointRefs = useRef([]);
		const width = chartsWidth(plotRef);
		const [hover, setHover] = useState(null);
		const [focus, setFocus] = useState(null);
		const [isClosed, setIsClosed] = useState(false);
		const chartHeight = height || 240;
		const series = (seriesProp || []).map((item) => ({
			data: item.data.filter((point) => isFinite(chartsPoint(point.x)) && isFinite(point.y)),
			name: item.name
		}));
		const formatValue = format || chartsFormat(locale);
		const formatAxis = axisFormat || formatValue;
		const isDate = series.length > 0 && series[0].data.length > 0 && typeof series[0].data[0].x === "string";
		const xValues = [];
		const seen = {};
		for (const item of series) for (const point of item.data) {
			const value = chartsPoint(point.x);
			if (!seen[value]) {
				seen[value] = true;
				xValues.push(value);
			}
		}
		xValues.sort((first, second) => first - second);
		const count = xValues.length;
		const lookup = series.map((item) => {
			const values = {};
			for (const point of item.data) values[chartsPoint(point.x)] = point.y;
			return values;
		});
		const yValues = [];
		for (const item of series) for (const point of item.data) yValues.push(point.y);
		for (const threshold of thresholds) yValues.push(threshold.value);
		const hasYMin = yMin !== void 0 && yMin !== null;
		const hasYMax = yMax !== void 0 && yMax !== null;
		if (hasYMin) yValues.push(yMin);
		if (hasYMax) yValues.push(yMax);
		const plotHeight = chartHeight - LINE_MARGIN_TOP - LINE_MARGIN_BOTTOM;
		const tickCount = Math.max(3, Math.min(6, Math.floor(plotHeight / 44) + 1));
		const axis = chartsTicks(Math.min(...yValues), Math.max(...yValues), tickCount);
		let tickWidth = 0;
		for (const tick of axis.ticks) tickWidth = Math.max(tickWidth, formatAxis(tick).length);
		const plotLeft = tickWidth * 7.2 + 14;
		const plotRight = width - LINE_MARGIN_RIGHT;
		const plotTop = LINE_MARGIN_TOP;
		const plotBottom = chartHeight - LINE_MARGIN_BOTTOM;
		const xLow = xValues[0];
		const xHigh = xValues[count - 1];
		const xSpan = xHigh - xLow || 1;
		const active = getLineActive(isClosed, hover, focus);
		const title = label || t("charts.line");
		const focusIndex = focus !== null && focus !== void 0 ? focus : 0;
		const seriesNames = series.map((item) => item.name);
		function getPlotX(value) {
			if (count < 2) return (plotLeft + plotRight) / 2;
			return plotLeft + (value - xLow) / xSpan * (plotRight - plotLeft);
		}
		function getPlotY(value) {
			return plotBottom - (value - axis.lo) / (axis.hi - axis.lo) * (plotBottom - plotTop);
		}
		function formatDefaultX(value, isFull) {
			if (!isDate) return Number(value).toLocaleString(locale);
			let options = {
				day: "numeric",
				month: "short"
			};
			if (isFull) options = {
				day: "numeric",
				month: "short",
				year: "numeric"
			};
			return new Date(value).toLocaleDateString(locale, options);
		}
		const formatX = xFormat || formatDefaultX;
		let summaryKey = "charts.lineSummaryMulti";
		let fromText = "";
		let toText = "";
		if (series.length === 1) summaryKey = "charts.lineSummary";
		if (count) {
			fromText = formatX(xLow, true);
			toText = formatX(xHigh, true);
		}
		const summary = t(summaryKey, {
			count: series.length,
			from: fromText,
			label: title,
			n: count,
			names: seriesNames.join(", "),
			to: toText
		});
		function formatPoint(seriesIndex, x) {
			const value = lookup[seriesIndex][x];
			if (!(value !== void 0 && value !== null)) return "-";
			return formatValue(value);
		}
		function onKey(event, index) {
			if (event.key === "Escape") {
				setIsClosed(true);
				setHover(null);
				return;
			}
			const next = chartsKey(event, index, count);
			if (next !== null && next !== index) {
				var _pointRefs$current$ne;
				setIsClosed(false);
				(_pointRefs$current$ne = pointRefs.current[next]) === null || _pointRefs$current$ne === void 0 || _pointRefs$current$ne.focus();
			}
		}
		function onHitPointerLeave(event) {
			if (event.pointerType === "mouse") setHover(null);
		}
		function getXTicks() {
			if (isDate) return chartsDateTicks(xLow, xHigh, Math.max(2, Math.floor((plotRight - plotLeft) / 88)), locale).map((tick) => ({
				label: tick.label,
				value: tick.t
			}));
			return chartsTicks(xLow, xHigh, Math.max(2, Math.min(8, Math.floor((plotRight - plotLeft) / 72)))).ticks.filter((tick) => tick >= xLow && tick <= xHigh).map((tick) => ({
				label: formatX(tick),
				value: tick
			}));
		}
		function renderGridLine(tick) {
			const position = getPlotY(tick);
			return h("g", { key: "g" + tick }, h("line", {
				className: "gds-chart-grid",
				x1: plotLeft,
				x2: plotRight,
				y1: position,
				y2: position
			}), h("text", {
				className: "gds-chart-tick",
				textAnchor: "end",
				x: plotLeft - 8,
				y: position + 4
			}, formatAxis(tick)));
		}
		function renderXLabel(tick, index) {
			const position = getPlotX(tick.value);
			return h("text", {
				key: "x" + index,
				className: "gds-chart-tick",
				textAnchor: getLineAnchor(index, position, tick.label, plotLeft, width),
				x: position,
				y: plotBottom + 16
			}, tick.label);
		}
		function renderLine(item, seriesIndex) {
			const style = chartsStyle(seriesIndex);
			const points = item.data.slice().sort((first, second) => chartsPoint(first.x) - chartsPoint(second.x));
			const pathData = points.map((point, index) => {
				return (index === 0 ? "M" : "L") + getPlotX(chartsPoint(point.x)).toFixed(1) + " " + getPlotY(point.y).toFixed(1);
			}).join("");
			function renderMarker(point, index) {
				return h("rect", {
					key: index,
					fill: style.c,
					height: 4,
					width: 4,
					x: getPlotX(chartsPoint(point.x)) - 2,
					y: getPlotY(point.y) - 2
				});
			}
			return h("g", { key: "s" + seriesIndex }, h("path", {
				className: "gds-chart-line",
				d: pathData,
				stroke: style.c,
				strokeDasharray: style.d || void 0
			}), count <= 16 && points.map(renderMarker));
		}
		function renderCrossMarker(index, seriesIndex) {
			const value = lookup[seriesIndex][xValues[index]];
			if (!(value !== void 0 && value !== null)) return null;
			return h("rect", {
				key: seriesIndex,
				fill: "var(--gds-bg)",
				height: 8,
				stroke: chartsStyle(seriesIndex).c,
				strokeWidth: 2,
				width: 8,
				x: getPlotX(xValues[index]) - 4,
				y: getPlotY(value) - 4
			});
		}
		function renderCross(index) {
			const crossX = getPlotX(xValues[index]);
			return h("g", { key: "cross" }, h("line", {
				className: "gds-chart-cross",
				x1: crossX,
				x2: crossX,
				y1: plotTop,
				y2: plotBottom
			}), series.map((_, seriesIndex) => renderCrossMarker(index, seriesIndex)));
		}
		function renderTip(index) {
			const rows = series.map((item, seriesIndex) => ({
				i: seriesIndex,
				name: item.name,
				value: formatPoint(seriesIndex, xValues[index])
			}));
			return chartsTip(formatX(xValues[index], true), rows, getPlotX(xValues[index]), plotTop, width, "line");
		}
		function renderHit(value, index) {
			const bandWidth = count < 2 ? plotRight - plotLeft : (plotRight - plotLeft) / (count - 1);
			const left = Math.max(plotLeft - 4, getPlotX(value) - bandWidth / 2);
			const right = Math.min(plotRight + 4, getPlotX(value) + bandWidth / 2);
			const values = series.map((item, seriesIndex) => item.name + " " + formatPoint(seriesIndex, value));
			function setRef(element) {
				pointRefs.current[index] = element;
			}
			function onPointer() {
				setIsClosed(false);
				setHover(index);
			}
			function onFocus() {
				setIsClosed(false);
				setFocus(index);
			}
			function onBlur() {
				setFocus(null);
			}
			function onKeyDown(event) {
				onKey(event, index);
			}
			return h("div", {
				key: index,
				ref: setRef,
				"aria-label": formatX(value, true) + ": " + values.join(", "),
				className: "gds-chart-focus gds-chart-focus--col",
				role: "img",
				style: {
					height: plotBottom - plotTop,
					left,
					top: plotTop,
					width: right - left
				},
				tabIndex: index === focusIndex ? 0 : -1,
				onBlur,
				onFocus,
				onKeyDown,
				onPointerDown: onPointer,
				onPointerMove: onPointer
			});
		}
		function renderBody() {
			if (!(width > 0) || !(count > 0)) return null;
			const xTicks = getXTicks();
			const svg = h("svg", {
				"aria-label": summary,
				className: "gds-chart-svg",
				height: chartHeight,
				role: "img",
				width
			}, axis.ticks.map(renderGridLine), xTicks.map(renderXLabel), h("line", {
				className: "gds-chart-axis",
				x1: plotLeft,
				x2: plotRight,
				y1: plotBottom,
				y2: plotBottom
			}), chartsThresholds(thresholds, getPlotY, false, plotLeft, plotRight, plotTop, plotBottom, formatValue), series.map(renderLine), active !== null && renderCross(active));
			const hit = h("div", {
				"aria-label": t("charts.linePoints", { label: title }),
				className: "gds-chart-hit",
				role: "group",
				onPointerLeave: onHitPointerLeave
			}, xValues.map(renderHit));
			return h(react.Fragment, null, svg, hit, active === null ? null : renderTip(active));
		}
		const body = renderBody();
		const tableHead = [t("charts.point")].concat(seriesNames);
		const tableRows = xValues.map((value) => {
			const cells = series.map((_, seriesIndex) => formatPoint(seriesIndex, value));
			return [formatX(value, true)].concat(cells);
		});
		return h("div", { className: cx("gds-chart", className) }, series.length > 1 && chartsLegend(series, "line"), h("div", {
			ref: plotRef,
			className: "gds-chart-plot",
			style: { height: chartHeight }
		}, body), chartsTable(title, tableHead, tableRows));
	}
	// packages/react/src/components/List/List.ts
	const ListActions = createPart("ListActions");
	const ListLeading = createPart("ListLeading");
	const ListTrailing = createPart("ListTrailing");
	function renderRow(row, link, key) {
		const { actions, chevron, className, description, href, icon, leading, muted, title, tone, trailing, onClick } = row;
		const lead = leading || renderIcon(icon);
		const inner = [
			lead && h("span", {
				key: "l",
				className: cx("gds-li-lead", !leading && "gds-li-lead--icon")
			}, lead),
			h("span", {
				key: "t",
				className: "gds-li-text"
			}, h("span", { className: "gds-li-title" }, title), description && h("span", { className: "gds-li-desc" }, description)),
			trailing && h("span", {
				key: "r",
				className: "gds-li-trail"
			}, trailing),
			chevron && h("span", {
				key: "c",
				className: "gds-li-trail gds-li-chevron"
			}, h(Icon, { name: "chevron_right" }))
		];
		const isAction = Boolean(onClick || href);
		const liClass = cx(tone === "danger" && "gds-li--danger", muted && "gds-li--muted", actions && "gds-li--actions", className);
		const rowClass = cx("gds-li", isAction && "gds-li--action");
		function renderBody() {
			if (!isAction) return h("div", { className: rowClass }, inner);
			if (href) return renderLink(link, {
				className: rowClass,
				href,
				onClick
			}, inner);
			return h("button", {
				className: rowClass,
				type: "button",
				onClick
			}, inner);
		}
		return h("li", {
			key,
			className: liClass || void 0
		}, renderBody(), actions && h("div", { className: "gds-li-actions" }, actions));
	}
	function ListRow(props) {
		const { children, ...rest } = props;
		const link = react.useContext(LinkCtx);
		warnLooseParts("List.Row", children, [
			ListActions,
			ListLeading,
			ListTrailing
		], [
			ListActions,
			ListLeading,
			ListTrailing
		]);
		const leading = splitParts(children, ListLeading).parts[0];
		const trailing = splitParts(children, ListTrailing).parts[0];
		const actions = splitParts(children, ListActions).parts[0];
		return renderRow({
			...rest,
			actions: actions === null || actions === void 0 ? void 0 : actions.props.children,
			leading: leading === null || leading === void 0 ? void 0 : leading.props.children,
			trailing: trailing === null || trailing === void 0 ? void 0 : trailing.props.children
		}, link);
	}
	function List(props) {
		const { children, className, items: itemsProp, label, wrap } = props;
		const items = itemsProp || [];
		const link = react.useContext(LinkCtx);
		const { parts } = splitParts(children, ListRow);
		warnLooseParts("List", children, [ListRow]);
		return h("ul", {
			"aria-label": label,
			className: cx("gds-listview", wrap && "gds-listview--wrap", className)
		}, items.map((item, index) => {
			var _item$id;
			return renderRow(item, link, (_item$id = item.id) !== null && _item$id !== void 0 ? _item$id : index);
		}), parts);
	}
	const ListExport = Object.assign(List, {
		Actions: ListActions,
		Leading: ListLeading,
		Row: ListRow,
		Trailing: ListTrailing
	});
	// packages/web/src/logs.ts
	const LOG_FILTERS = [
		"all",
		"warning",
		"danger"
	];
	const LOG_RANK = {
		neutral: 0,
		info: 0,
		success: 0,
		warning: 1,
		danger: 2
	};
	const LOG_MIN_RANK = {
		all: 0,
		warning: 1,
		danger: 2
	};
	function toLogFilter(value) {
		const found = LOG_FILTERS.find((filter) => filter === value);
		return found !== null && found !== void 0 ? found : "all";
	}
	function filterLogEntries(entries, filter) {
		const minimum = LOG_MIN_RANK[filter];
		if (minimum === 0) return entries;
		return entries.filter((entry) => {
			var _entry$tone;
			return LOG_RANK[(_entry$tone = entry.tone) !== null && _entry$tone !== void 0 ? _entry$tone : "neutral"] >= minimum;
		});
	}
	function formatLogTime(time, locale) {
		if (typeof time === "string") return time;
		const date = new Date(time);
		if (Number.isNaN(date.getTime())) return "";
		return date.toLocaleTimeString(locale, {
			hour: "2-digit",
			hourCycle: "h23",
			minute: "2-digit",
			second: "2-digit"
		});
	}
	// packages/react/src/components/SegmentedControl/SegmentedControl.ts
	function SegmentedControl(props) {
		var _items$;
		const { className, defaultValue, items: itemsProp, label, value: valueProp, onValueChange } = props;
		const items = itemsProp || [];
		const [value, setValue] = useControlled(valueProp, defaultValue || ((_items$ = items[0]) === null || _items$ === void 0 ? void 0 : _items$.value));
		function pick(nextValue) {
			setValue(nextValue);
			onValueChange === null || onValueChange === void 0 || onValueChange(nextValue);
		}
		const onKeyDown = useRoving(items, value, pick);
		function renderItem(item) {
			const isOn = item.value === value;
			function onClick() {
				pick(item.value);
			}
			return h("button", {
				key: item.value,
				"aria-checked": isOn,
				className: "gds-seg-item",
				"data-v": item.value,
				disabled: item.disabled,
				role: "radio",
				tabIndex: isOn ? 0 : -1,
				type: "button",
				onClick
			}, item.label);
		}
		return h("div", {
			"aria-label": label,
			className: cx("gds-seg", className),
			role: "radiogroup",
			onKeyDown
		}, items.map(renderItem));
	}
	// packages/react/src/components/LogView/LogView.ts
	const LOG_VIEW_NEAR_PX = 4;
	function getLogViewLevel(entry, t) {
		if (entry.level !== void 0) return entry.level;
		switch (entry.tone) {
			case "info": return t("logView.level.info");
			case "success": return t("logView.level.success");
			case "warning": return t("logView.level.warning");
			case "danger": return t("logView.level.danger");
			default: return "";
		}
	}
	function LogView(props) {
		const { className, defaultFilter, entries: entriesProp, filter: filterProp, follow = true, height, label, locale: localeProp, showFilter, showTime: showTimeProp, onFilterChange } = props;
		const entries = entriesProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const [filter, setFilter] = useControlled(filterProp, defaultFilter || "all");
		const [seen, setSeen] = useState(null);
		const boxRef = useRef(null);
		const pinnedRef = useRef(true);
		const visibleRef = useRef([]);
		const visible = filterLogEntries(entries, filter);
		const lastId = visible.length ? visible[visible.length - 1].id : null;
		const unseen = seen ? visible.filter((entry) => !seen.has(entry.id)).length : 0;
		const hasButton = follow && unseen > 0;
		const showTime = showTimeProp !== null && showTimeProp !== void 0 ? showTimeProp : entries.some((entry) => entry.time !== void 0);
		const levels = visible.map((entry) => getLogViewLevel(entry, t));
		const showLevel = levels.some(Boolean);
		visibleRef.current = visible;
		function scrollToEnd() {
			const element = boxRef.current;
			if (element && element.clientHeight > 0) element.scrollTop = element.scrollHeight;
		}
		useIsoLayoutEffect(() => {
			if (follow && pinnedRef.current) scrollToEnd();
		}, [
			visible.length,
			lastId,
			follow
		]);
		useIsoLayoutEffect(() => {
			pinnedRef.current = true;
			setSeen(null);
			if (follow) scrollToEnd();
		}, [filter]);
		useEffect(() => {
			const element = boxRef.current;
			if (!element || typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(() => {
				if (follow && pinnedRef.current) scrollToEnd();
			});
			observer.observe(element);
			return () => observer.disconnect();
		}, [follow]);
		function onScroll(event) {
			const element = event.currentTarget;
			if (element.clientHeight === 0) return;
			const isAtEnd = element.scrollHeight - element.scrollTop - element.clientHeight < LOG_VIEW_NEAR_PX;
			pinnedRef.current = isAtEnd;
			setSeen((previous) => {
				if (isAtEnd) return null;
				return previous !== null && previous !== void 0 ? previous : new Set(visibleRef.current.map((entry) => entry.id));
			});
		}
		function onGoToEnd() {
			var _boxRef$current;
			pinnedRef.current = true;
			setSeen(null);
			scrollToEnd();
			(_boxRef$current = boxRef.current) === null || _boxRef$current === void 0 || _boxRef$current.focus();
		}
		function pickFilter(value) {
			const next = toLogFilter(value);
			setFilter(next);
			onFilterChange === null || onFilterChange === void 0 || onFilterChange(next);
		}
		function renderEntry(entry, index) {
			const tone = entry.tone || "neutral";
			const cells = [];
			if (showTime) cells.push(h("span", {
				key: "time",
				className: "gds-logview-time"
			}, entry.time === void 0 ? "" : formatLogTime(entry.time, locale)));
			if (showLevel) cells.push(h("span", {
				key: "level",
				className: "gds-logview-level"
			}, levels[index]));
			cells.push(h("span", {
				key: "text",
				className: "gds-logview-text"
			}, entry.text));
			return h("div", {
				key: entry.id,
				className: cx("gds-logview-row", "gds-logview-row--" + tone)
			}, cells);
		}
		const columns = [];
		if (showTime) columns.push("max-content");
		if (showLevel) columns.push("max-content");
		columns.push("minmax(0,1fr)");
		const headerCells = [];
		if (showTime) headerCells.push(h("span", { key: "time" }, t("logView.time")));
		if (showLevel) headerCells.push(h("span", { key: "level" }, t("logView.level")));
		headerCells.push(h("span", { key: "text" }, t("logView.message")));
		const filterItems = [
			{
				value: "all",
				label: t("logView.filter.all")
			},
			{
				value: "warning",
				label: t("logView.filter.warning")
			},
			{
				value: "danger",
				label: t("logView.filter.danger")
			}
		];
		const style = { gridTemplateColumns: columns.join(" ") };
		const boxStyle = height === void 0 ? void 0 : { height };
		return h("div", {
			className: cx("gds-logview", className),
			style: boxStyle
		}, showFilter && h("div", { className: "gds-logview-bar" }, h(SegmentedControl, {
			items: filterItems,
			label: t("logView.filter"),
			value: filter,
			onValueChange: pickFilter
		})), h("div", { className: "gds-logview-body" }, h("div", {
			ref: boxRef,
			"aria-label": label || t("logView.label"),
			"aria-live": "off",
			className: "gds-logview-list gds-scroll",
			role: "log",
			style,
			tabIndex: 0,
			onScroll
		}, h("div", {
			"aria-hidden": true,
			className: "gds-logview-head"
		}, headerCells), visible.map(renderEntry), !visible.length && h("div", { className: "gds-logview-empty" }, t("logView.empty"))), hasButton && h("button", {
			className: "gds-logview-jump",
			type: "button",
			onClick: onGoToEnd
		}, h(Icon, { name: "arrow_downward" }), t("logView.newEntries", { n: unseen }))));
	}
	// packages/web/src/menu.ts
	const NON_TEXT_INPUT = [
		"button",
		"checkbox",
		"color",
		"file",
		"image",
		"radio",
		"range",
		"reset",
		"submit"
	];
	/** Whether the element takes text, where the browser keeps its own context menu (copy, paste, spelling). */
	function isEditableText(target) {
		if (!(target instanceof Element)) return false;
		const field = target.closest("input, textarea");
		if (field instanceof HTMLInputElement) return !NON_TEXT_INPUT.includes(field.type);
		if (field) return true;
		return target instanceof HTMLElement && target.isContentEditable;
	}
	/** Whether the keys ask for a context menu: Shift+F10, the ContextMenu key, or Ctrl+Return on macOS. */
	function isContextMenuKey(input) {
		if (input.altKey || input.metaKey) return false;
		if (input.key === "ContextMenu") return true;
		if (input.key === "F10") return input.shiftKey && !input.ctrlKey;
		return input.key === "Enter" && input.ctrlKey && !input.shiftKey && isMac();
	}
	function getFocusedCorner(area) {
		const active = area.ownerDocument.activeElement;
		const isInside = active instanceof HTMLElement && area.contains(active);
		const rect = (isInside ? active : area).getBoundingClientRect();
		return {
			returnTo: isInside ? active : null,
			x: rect.left,
			y: rect.bottom
		};
	}
	function getReturnTo(doc) {
		const active = doc.activeElement;
		return active instanceof HTMLElement && active !== doc.body ? active : null;
	}
	/**
	* Where a key press opens the menu of `area`, or null when the key is not one, the press comes from
	* the open menu, or it is in editable text.
	*/
	function getMenuKeyTarget(input, target, area) {
		const isMenu = target instanceof Element && target.closest(".gds-menu");
		if (!isContextMenuKey(input) || isMenu || isEditableText(target)) return null;
		return getFocusedCorner(area);
	}
	/**
	* Where a `contextmenu` event opens the menu of `area`, or null for events from the open menu and from
	* editable text. An event that follows a key (Ctrl+Return on macOS, the Menu key on Windows) opens at the
	* focused element like the keys do; a pointer opens at the pointer.
	*/
	function getMenuPointerTarget(input, target, area) {
		if (target instanceof Element && target.closest(".gds-menu") || isEditableText(target)) return null;
		const doc = area.ownerDocument;
		if (!lastInputWasPointer(doc)) return getFocusedCorner(area);
		return {
			returnTo: getReturnTo(doc),
			x: input.clientX,
			y: input.clientY
		};
	}
	// packages/react/src/components/Menu/Menu.ts
	const MENU_OPEN_KEYS = [
		"ArrowDown",
		"Enter",
		" "
	];
	const MenuTrigger = createOverlayTrigger("MenuTrigger");
	function MenuContent() {
		return null;
	}
	function MenuField(props, ref) {
		var _contentPart$props$la, _contentPart$props$la2, _source$props$id;
		const { align, children, className, defaultOpen, open, onClose, onOpen } = props;
		const autoId = useId();
		const triggerId = useId();
		const [point, setPoint] = useState(null);
		const returnToRef = useRef(null);
		const triggerPart = findPart(children, MenuTrigger);
		const contentPart = findPart(children, MenuContent);
		const anchor = useAnchor({
			defaultOpen,
			getTrigger,
			open,
			point,
			onClose,
			onOpen
		});
		const isOpen = anchor.open;
		const child = triggerPart === null || triggerPart === void 0 ? void 0 : triggerPart.props.children;
		const source = react.isValidElement(child) ? child : void 0;
		const hasName = Boolean((_contentPart$props$la = contentPart === null || contentPart === void 0 ? void 0 : contentPart.props.label) !== null && _contentPart$props$la !== void 0 ? _contentPart$props$la : source === null || source === void 0 ? void 0 : source.props["aria-label"]);
		const latestRef = useRef({
			close: anchor.hide,
			open: openAt
		});
		useMenuInput();
		warnLooseParts("Menu", children, [MenuTrigger, MenuContent], [MenuTrigger, MenuContent]);
		if (!contentPart) warnOnce("Menu:content", "Menu has no content. Put the items in Menu.Content.");
		useIsoLayoutEffect(() => {
			latestRef.current = {
				close: anchor.hide,
				open: openAt
			};
		});
		react.useImperativeHandle(ref, () => ({
			close: () => latestRef.current.close(),
			open: (at) => latestRef.current.open(at)
		}), []);
		useEffect(() => {
			if (!isOpen) returnToRef.current = null;
		}, [isOpen]);
		function getTrigger() {
			var _anchor$wrap$current;
			const returnTo = returnToRef.current;
			if (returnTo === null || returnTo === void 0 ? void 0 : returnTo.isConnected) return returnTo;
			const first = triggerPart ? (_anchor$wrap$current = anchor.wrap.current) === null || _anchor$wrap$current === void 0 ? void 0 : _anchor$wrap$current.firstElementChild : null;
			return first instanceof HTMLElement ? first : null;
		}
		function openAt(at) {
			var _at$returnTo;
			returnToRef.current = (_at$returnTo = at === null || at === void 0 ? void 0 : at.returnTo) !== null && _at$returnTo !== void 0 ? _at$returnTo : null;
			setPoint(at ? {
				x: at.x,
				y: at.y
			} : null);
			anchor.show();
		}
		function onTriggerClick() {
			returnToRef.current = null;
			setPoint(null);
			anchor.toggle();
		}
		function getTriggerAttributes(element) {
			var _element$props$id;
			function onKeyDown(event) {
				var _element$props$onKeyD, _element$props;
				(_element$props$onKeyD = (_element$props = element.props).onKeyDown) === null || _element$props$onKeyD === void 0 || _element$props$onKeyD.call(_element$props, event);
				if (event.defaultPrevented || isOpen || !MENU_OPEN_KEYS.includes(event.key)) return;
				event.preventDefault();
				openAt();
			}
			return {
				"aria-controls": autoId,
				"aria-expanded": isOpen,
				"aria-haspopup": "menu",
				id: (_element$props$id = element.props.id) !== null && _element$props$id !== void 0 ? _element$props$id : triggerId,
				onClick: overlayChain(element, onTriggerClick),
				onKeyDown
			};
		}
		return h("div", {
			...anchor.props,
			ref: anchor.wrap,
			className: cx(source ? "gds-pop-wrap gds-inline" : "gds-menu-root", className)
		}, source && react.cloneElement(source, getTriggerAttributes(source)), isOpen && contentPart && h(MenuPanel, {
			key: point ? point.x + "," + point.y : "trigger",
			autoFocus: anchor.user.current,
			className: cx(point && "gds-menu--point", !point && align === "end" && "is-end"),
			id: autoId,
			items: contentPart.props.items,
			label: (_contentPart$props$la2 = contentPart.props.label) !== null && _contentPart$props$la2 !== void 0 ? _contentPart$props$la2 : source === null || source === void 0 ? void 0 : source.props["aria-label"],
			labelledBy: source && !hasName ? (_source$props$id = source.props.id) !== null && _source$props$id !== void 0 ? _source$props$id : triggerId : void 0,
			style: point ? {
				left: point.x,
				top: point.y
			} : void 0,
			onClose: anchor.close
		}));
	}
	const MenuBase = react.forwardRef(MenuField);
	const Menu = Object.assign(MenuBase, {
		Content: MenuContent,
		Trigger: MenuTrigger
	});
	/**
	* Props for any element that has a context menu: a right-click opens the `Menu` of `ref` at the pointer;
	* Shift+F10, the Menu key and Ctrl+Return on macOS open it at the bottom left corner of the focused element.
	* Editable text keeps the native menu, and the focus goes back to where it was when the menu closes.
	*/
	function menuContextProps(ref) {
		function onContextMenu(event) {
			const at = event.defaultPrevented ? null : getMenuPointerTarget(event, event.target, event.currentTarget);
			if (!at || !ref.current) return;
			event.preventDefault();
			ref.current.open(at);
		}
		function onKeyDown(event) {
			const at = event.defaultPrevented ? null : getMenuKeyTarget(event, event.target, event.currentTarget);
			if (!at || !ref.current) return;
			event.preventDefault();
			ref.current.open(at);
		}
		return {
			onContextMenu,
			onKeyDown
		};
	}
	// packages/react/src/components/Menubar/Menubar.ts
	const MENUBAR_ITEMS = "[role=\"menu\"] [role=\"menuitem\"]:not([aria-disabled=\"true\"])";
	const MENUBAR_NAV_KEYS = [
		"ArrowLeft",
		"ArrowRight",
		"Home",
		"End"
	];
	const MENUBAR_TRIGGER_KEYS = [
		"ArrowDown",
		"ArrowUp",
		"Enter",
		" "
	];
	function getMenubarTarget(key, index, count) {
		if (key === "ArrowRight") return (index + 1) % count;
		if (key === "ArrowLeft") return (index - 1 + count) % count;
		if (key === "Home") return 0;
		return count - 1;
	}
	function menuValue(menu, index) {
		var _menu$value;
		return (_menu$value = menu.value) !== null && _menu$value !== void 0 ? _menu$value : String(index);
	}
	function Menubar(props) {
		const { className, defaultValue, label, menus: menusProp, value: valueProp, onValueChange } = props;
		const menus = menusProp || [];
		const [openValue, setValue] = useControlled(valueProp, defaultValue !== null && defaultValue !== void 0 ? defaultValue : null);
		const openIndex = openValue === null ? -1 : menus.findIndex((menu, index) => menuValue(menu, index) === openValue);
		const [currentIndex, setCurrentIndex] = useState(0);
		const rootRef = useRef(null);
		const buttonsRef = useRef([]);
		const isKeyboardRef = useRef(false);
		function setOpenIndex(index) {
			const next = index < 0 ? null : menuValue(menus[index], index);
			if (next === openValue) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function onDismiss() {
			setOpenIndex(-1);
		}
		useDismissal(rootRef, openIndex >= 0, onDismiss);
		usePlacement(() => {
			var _rootRef$current$quer, _rootRef$current;
			return (_rootRef$current$quer = (_rootRef$current = rootRef.current) === null || _rootRef$current === void 0 ? void 0 : _rootRef$current.querySelector(".gds-menubar-pop")) !== null && _rootRef$current$quer !== void 0 ? _rootRef$current$quer : null;
		}, openIndex >= 0);
		function show(index, isKeyboard) {
			isKeyboardRef.current = isKeyboard;
			setCurrentIndex(index);
			setOpenIndex(index);
		}
		function onKeyDown(event) {
			const { key } = event;
			if (!MENUBAR_NAV_KEYS.includes(key)) return;
			const isInMenu = event.target instanceof Element && event.target.closest("[role=\"menu\"]") !== null;
			if (isInMenu && (key === "Home" || key === "End")) return;
			const buttons = buttonsRef.current;
			const index = event.target instanceof HTMLButtonElement ? buttons.indexOf(event.target) : -1;
			const current = isInMenu ? openIndex : index;
			if (current < 0) return;
			const target = getMenubarTarget(key, current, menus.length);
			event.preventDefault();
			if (openIndex >= 0) show(target, true);
			else {
				var _buttons$target;
				setCurrentIndex(target);
				(_buttons$target = buttons[target]) === null || _buttons$target === void 0 || _buttons$target.focus();
			}
		}
		function renderMenu(menu, index) {
			const isOpen = openIndex === index;
			function setButton(element) {
				buttonsRef.current[index] = element;
			}
			function onFocus() {
				setCurrentIndex(index);
			}
			function onClick() {
				if (isOpen) setOpenIndex(-1);
				else show(index, false);
			}
			function onPointerEnter(event) {
				if (openIndex >= 0 && openIndex !== index && event.pointerType === "mouse") show(index, false);
			}
			function onTriggerKeyDown(event) {
				var _wrapper$querySelecto;
				if (!MENUBAR_TRIGGER_KEYS.includes(event.key)) return;
				event.preventDefault();
				if (!isOpen) {
					show(index, true);
					return;
				}
				const wrapper = event.currentTarget.parentElement;
				const list = (_wrapper$querySelecto = wrapper === null || wrapper === void 0 ? void 0 : wrapper.querySelectorAll(MENUBAR_ITEMS)) !== null && _wrapper$querySelecto !== void 0 ? _wrapper$querySelecto : [];
				let targetIndex = 0;
				if (event.key === "ArrowUp") targetIndex = list.length - 1;
				const target = list[targetIndex];
				target === null || target === void 0 || target.focus();
			}
			function onClose(shouldRefocus) {
				const button = buttonsRef.current[index];
				setOpenIndex(-1);
				if (shouldRefocus && button) button.focus();
			}
			return h("div", {
				key: index,
				className: "gds-pop-wrap gds-menubar-menu"
			}, h("button", {
				ref: setButton,
				"aria-expanded": isOpen,
				"aria-haspopup": "menu",
				className: "gds-menubar-trigger",
				role: "menuitem",
				tabIndex: currentIndex === index ? 0 : -1,
				type: "button",
				onClick,
				onFocus,
				onKeyDown: onTriggerKeyDown,
				onPointerEnter
			}, menu.label), isOpen && h(MenuPanel, {
				autoFocus: isKeyboardRef.current,
				className: "gds-menubar-pop",
				items: menu.items,
				label: menu.label,
				onClose
			}));
		}
		return h("div", {
			ref: rootRef,
			"aria-label": label,
			className: cx("gds-menubar", className),
			role: "menubar",
			onKeyDown
		}, menus.map(renderMenu));
	}
	// packages/react/src/components/Popover/Popover.ts
	function PopoverContent(props) {
		return h(react.Fragment, null, props.children);
	}
	function PopoverField(props, ref) {
		const { align, children, defaultOpen, label, open, openOn, width, onClose, onOpen } = props;
		const isHover = openOn === "hover";
		const trigger = findPart(children, AnchorTrigger);
		const content = findPart(children, PopoverContent);
		warnLooseParts("Popover", children, [AnchorTrigger, PopoverContent], [AnchorTrigger, PopoverContent]);
		if (!react.isValidElement(trigger === null || trigger === void 0 ? void 0 : trigger.props.children)) warnOnce("Popover:trigger", "Popover has no trigger. Put one element in Popover.Trigger.");
		return h(Anchor, {
			ref,
			align,
			defaultOpen,
			mode: openOn,
			open,
			onClose,
			onOpen
		}, trigger && h(Anchor.Trigger, null, trigger.props.children), h(Anchor.Content, {
			className: cx("gds-pop gds-popover", align === "end" && "is-end"),
			label: isHover ? void 0 : label,
			role: isHover ? void 0 : "dialog",
			style: width ? { width } : void 0
		}, content === null || content === void 0 ? void 0 : content.props.children));
	}
	const PopoverBase = react.forwardRef(PopoverField);
	const Popover = Object.assign(PopoverBase, {
		Content: PopoverContent,
		Trigger: AnchorTrigger
	});
	// packages/react/src/components/MonthView/MonthView.ts
	const MONTH_VIEW_DAY_MS = 864e5;
	const MONTH_VIEW_KEY_STEPS = {
		ArrowDown: 7,
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -7
	};
	function MonthView(props) {
		const { className, date: dateProp, events, label, locale: localeProp, maxEvents, now: nowProp, weekStart: weekStartProp, onDayClick, onSelect } = props;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const locale = useLocale(localeProp);
		const now = useSchedNow(nowProp);
		const [focusIso, setFocusIso] = useState(null);
		const rootRef = useRef(null);
		const max = maxEvents || 3;
		const base = schedDay(schedDate(dateProp) || /* @__PURE__ */ new Date());
		const month = base.getMonth();
		const first = new Date(base.getFullYear(), month, 1);
		const last = new Date(base.getFullYear(), month + 1, 0);
		const start = addDays(first, -((first.getDay() - weekStart + 7) % 7));
		const end = addDays(last, 6 - (last.getDay() - weekStart + 7) % 7);
		const dayCount = Math.round((end.getTime() - start.getTime()) / MONTH_VIEW_DAY_MS) + 1;
		const weeks = [];
		for (let index = 0; index < dayCount; index += 7) weeks.push(Array.from({ length: 7 }, (_, offset) => addDays(start, index + offset)));
		const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const fullFormat = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "long",
			weekday: "long"
		});
		const timeFormat = new Intl.DateTimeFormat(locale, {
			hour: "2-digit",
			minute: "2-digit"
		});
		const items = schedNorm(events).sort(schedCmp);
		const startIso = toISO(start);
		const endIso = toISO(end);
		const isAfterStart = focusIso !== null && focusIso >= startIso;
		const isBeforeEnd = focusIso !== null && focusIso <= endIso;
		let rovingIso = toISO(base);
		if (focusIso && isAfterStart && isBeforeEnd) rovingIso = focusIso;
		function onDayKeyDown(event, day) {
			var _rootRef$current;
			const step = MONTH_VIEW_KEY_STEPS[event.key];
			if (!step) return;
			const next = addDays(day, step);
			if (next < start || next > end) return;
			event.preventDefault();
			const button = (_rootRef$current = rootRef.current) === null || _rootRef$current === void 0 ? void 0 : _rootRef$current.querySelector("[data-iso=\"" + toISO(next) + "\"]");
			button === null || button === void 0 || button.focus();
		}
		function renderChip(item, isTabbable, isWide) {
			const event = item.ev;
			const tone = event.tone || "neutral";
			const status = schedStatus(t, event);
			const icon = SCHED_ICON[tone];
			const when = item.allDay ? t("schedule.allDay", "All day") : schedRange(timeFormat, item);
			const time = isWide ? schedRange(timeFormat, item) : timeFormat.format(item.s);
			const ariaLabel = [
				event.title,
				when,
				status
			].filter(Boolean).join(", ");
			function onClick() {
				onSelect === null || onSelect === void 0 || onSelect(event);
			}
			return h("button", {
				key: item.id,
				"aria-label": ariaLabel,
				className: cx("gds-sched-chip", "gds-sched-chip--" + tone, isWide && "is-wide"),
				tabIndex: isTabbable ? 0 : -1,
				type: "button",
				onClick
			}, icon && h(Icon, {
				name: icon,
				size: 12
			}), !item.allDay && h("span", { className: "gds-sched-chip-time" }, time), h("span", { className: "gds-sched-chip-title" }, event.title));
		}
		function renderWeekday(day) {
			return h("div", {
				key: day.getDay(),
				className: "gds-month-wd",
				role: "columnheader"
			}, weekdayFormat.format(day));
		}
		function renderDay(day, column) {
			const iso = toISO(day);
			const dayEvents = items.filter((item) => schedOn(item, day));
			const isTabbable = iso === rovingIso;
			const isToday = sameDay(day, now);
			const fullDate = fullFormat.format(day);
			const hasOverflow = dayEvents.length > max;
			const countLabel = dayEvents.length ? ", " + schedCount(t, dayEvents.length) : "";
			const moreText = gridFmt(t("schedule.more", "+{n} more"), { n: dayEvents.length - max });
			function onFocus() {
				setFocusIso(iso);
			}
			function onClick() {
				onDayClick === null || onDayClick === void 0 || onDayClick(iso);
			}
			function onKeyDown(event) {
				onDayKeyDown(event, day);
			}
			function renderVisibleChip(item) {
				return renderChip(item, isTabbable);
			}
			function renderPopoverItem(item) {
				return h("li", { key: item.id }, renderChip(item, true, true));
			}
			return h("div", {
				key: iso,
				className: cx("gds-month-cell", day.getMonth() !== month && "is-out"),
				role: "gridcell"
			}, h("button", {
				"aria-current": isToday ? "date" : void 0,
				"aria-label": fullDate + countLabel,
				className: cx("gds-month-day gds-tnum", isToday && "is-today"),
				"data-iso": iso,
				tabIndex: isTabbable ? 0 : -1,
				type: "button",
				onClick,
				onFocus,
				onKeyDown
			}, day.getDate()), dayEvents.slice(0, max).map(renderVisibleChip), hasOverflow && h(Popover, {
				align: column > 3 ? "end" : void 0,
				label: fullDate,
				width: 280
			}, h(Popover.Trigger, null, h("button", {
				className: "gds-sched-more",
				tabIndex: isTabbable ? 0 : -1,
				type: "button"
			}, moreText)), h(Popover.Content, null, h("div", { className: "gds-month-pop" }, h("strong", { className: "gds-month-pop-title" }, fullDate), h("ul", { className: "gds-month-pop-list" }, dayEvents.map(renderPopoverItem))))));
		}
		function renderWeek(week) {
			return h("div", {
				key: toISO(week[0]),
				className: "gds-month-row",
				role: "row"
			}, week.map(renderDay));
		}
		return h("div", {
			ref: rootRef,
			"aria-label": label || t("schedule.monthLabel", "Month calendar"),
			className: cx("gds-month", className),
			role: "grid"
		}, h("div", {
			className: "gds-month-row gds-month-head",
			role: "row"
		}, weeks[0].map(renderWeekday)), weeks.map(renderWeek));
	}
	// packages/react/src/components/NavigationMenu/NavigationMenu.ts
	function getNavigationValue(item, index) {
		var _item$value;
		return (_item$value = item.value) !== null && _item$value !== void 0 ? _item$value : String(index);
	}
	function getNavigationColumns(item) {
		if (!item.links) return;
		if (item.columns) return item.columns;
		return item.links.length > 3 ? 2 : 1;
	}
	function getNavigationLinkTarget(links, key, index) {
		const isForwardKey = key === "ArrowDown" || key === "ArrowRight";
		const isBackwardKey = key === "ArrowUp" || key === "ArrowLeft";
		if (isForwardKey) {
			var _links;
			return (_links = links[(index + 1) % links.length]) !== null && _links !== void 0 ? _links : null;
		}
		if (isBackwardKey) {
			var _links2;
			return (_links2 = links[(index - 1 + links.length) % links.length]) !== null && _links2 !== void 0 ? _links2 : null;
		}
		if (key === "Home") {
			var _links$;
			return (_links$ = links[0]) !== null && _links$ !== void 0 ? _links$ : null;
		}
		if (key === "End") {
			var _links3;
			return (_links3 = links[links.length - 1]) !== null && _links3 !== void 0 ? _links3 : null;
		}
		return null;
	}
	function getNavigationTopTarget(key, index, count) {
		if (key === "ArrowRight") return (index + 1) % count;
		if (key === "ArrowLeft") return (index - 1 + count) % count;
		if (key === "Home") return 0;
		if (key === "End") return count - 1;
		return -1;
	}
	function renderNavigationLink(link, index) {
		return h("li", { key: index }, h("a", {
			"aria-current": link.active ? "page" : void 0,
			className: "gds-navmenu-link",
			href: link.href,
			onClick: link.onClick
		}, link.icon && h(Icon, { name: link.icon }), h("span", { className: "gds-navmenu-link-text" }, h("span", { className: "gds-navmenu-link-title" }, link.label), link.description && h("span", { className: "gds-navmenu-link-desc" }, link.description))));
	}
	function NavigationMenu(props) {
		const { className, defaultValue, items: itemsProp, label, value: valueProp, onValueChange } = props;
		const items = itemsProp || [];
		const t = useT();
		const baseId = useId();
		const [openValue, setValue] = useControlled(valueProp, defaultValue !== null && defaultValue !== void 0 ? defaultValue : null);
		const openIndex = openValue === null ? -1 : items.findIndex((item, index) => getNavigationValue(item, index) === openValue);
		const rootRef = useRef(null);
		const timerRef = useRef(0);
		const isPinnedRef = useRef(false);
		const wantsFocusRef = useRef(false);
		function setOpenIndex(index) {
			const next = index < 0 ? null : getNavigationValue(items[index], index);
			if (next === openValue) return;
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function stopTimer() {
			clearTimeout(timerRef.current);
		}
		function closeMenu() {
			stopTimer();
			isPinnedRef.current = false;
			setOpenIndex(-1);
		}
		function scheduleOpen(index, delay) {
			stopTimer();
			timerRef.current = setTimeout(() => {
				if (index < 0) isPinnedRef.current = false;
				wantsFocusRef.current = false;
				setOpenIndex(index);
			}, delay);
		}
		useDismissal(rootRef, openIndex >= 0, closeMenu);
		usePlacement(() => {
			var _rootRef$current$quer, _rootRef$current;
			return (_rootRef$current$quer = (_rootRef$current = rootRef.current) === null || _rootRef$current === void 0 ? void 0 : _rootRef$current.querySelector(".gds-navmenu-panel")) !== null && _rootRef$current$quer !== void 0 ? _rootRef$current$quer : null;
		}, openIndex >= 0);
		useEffect(() => {
			return stopTimer;
		}, []);
		function focusPanel() {
			var _rootRef$current2;
			const link = (_rootRef$current2 = rootRef.current) === null || _rootRef$current2 === void 0 ? void 0 : _rootRef$current2.querySelector(".gds-navmenu-panel a");
			link === null || link === void 0 || link.focus();
		}
		useEffect(() => {
			if (!wantsFocusRef.current) return;
			wantsFocusRef.current = false;
			focusPanel();
		}, [openIndex]);
		function getTopLevelItems() {
			if (!rootRef.current) return [];
			return Array.from(rootRef.current.querySelectorAll("[data-top]"));
		}
		function onKeyDown(event) {
			const { key } = event;
			if (key === "Escape" && openIndex >= 0) {
				var _rootRef$current3;
				event.preventDefault();
				const back = (_rootRef$current3 = rootRef.current) === null || _rootRef$current3 === void 0 ? void 0 : _rootRef$current3.querySelector(`[data-top="${openIndex}"]`);
				closeMenu();
				back === null || back === void 0 || back.focus();
				return;
			}
			const { target } = event;
			if (!(target instanceof HTMLElement)) return;
			const panel = target.closest(".gds-navmenu-panel");
			if (panel) {
				const links = Array.from(panel.querySelectorAll("a"));
				const linkTarget = getNavigationLinkTarget(links, key, links.indexOf(target));
				if (linkTarget) {
					event.preventDefault();
					linkTarget.focus();
				}
				return;
			}
			const topItems = getTopLevelItems();
			const currentIndex = topItems.indexOf(target);
			if (currentIndex < 0) return;
			const next = getNavigationTopTarget(key, currentIndex, topItems.length);
			if (next >= 0) {
				event.preventDefault();
				topItems[next].focus();
				if (openIndex >= 0) {
					const nextItem = Number(topItems[next].getAttribute("data-top"));
					if (items[nextItem].links) setOpenIndex(nextItem);
					else closeMenu();
				}
				return;
			}
			if (key !== "ArrowDown") return;
			const topIndex = Number(target.getAttribute("data-top"));
			if (!items[topIndex].links) return;
			event.preventDefault();
			isPinnedRef.current = true;
			if (openIndex === topIndex) focusPanel();
			else {
				wantsFocusRef.current = true;
				setOpenIndex(topIndex);
			}
		}
		function renderItem(item, index) {
			const { links } = item;
			const isOn = openIndex === index;
			const panelId = `${baseId}p${index}`;
			const columns = getNavigationColumns(item);
			const panelStyle = { "--gds-cols": columns };
			function onPointerEnter(event) {
				if (event.pointerType !== "mouse") return;
				if (links) {
					if (openIndex >= 0 && !isOn) {
						stopTimer();
						wantsFocusRef.current = false;
						setOpenIndex(index);
					} else if (!isOn) scheduleOpen(index, 100);
					else stopTimer();
					return;
				}
				if (openIndex >= 0 && !isPinnedRef.current) scheduleOpen(-1, 150);
			}
			function onPointerLeave(event) {
				if (event.pointerType === "mouse" && links && !isPinnedRef.current) scheduleOpen(-1, 150);
			}
			function onTopClick(event) {
				const isKeyboard = event.detail === 0;
				stopTimer();
				if (isOn && isPinnedRef.current) {
					closeMenu();
					return;
				}
				isPinnedRef.current = true;
				if (isKeyboard && isOn) {
					focusPanel();
					return;
				}
				wantsFocusRef.current = isKeyboard;
				setOpenIndex(index);
			}
			function renderTop() {
				if (links) return h("button", {
					"aria-controls": isOn ? panelId : void 0,
					"aria-expanded": isOn,
					className: "gds-navmenu-top",
					"data-top": index,
					type: "button",
					onClick: onTopClick
				}, item.label, h(Icon, { name: "caret" }));
				return h("a", {
					"aria-current": item.active ? "page" : void 0,
					className: "gds-navmenu-top",
					"data-top": index,
					href: item.href,
					onClick: item.onClick
				}, item.label);
			}
			return h("li", {
				key: index,
				className: "gds-navmenu-item",
				onPointerEnter,
				onPointerLeave
			}, renderTop(), isOn && links && h("div", {
				className: cx("gds-pop gds-navmenu-panel", item.align === "end" && "is-end"),
				"data-gds-cols": columns,
				id: panelId,
				style: panelStyle
			}, h("ul", { className: "gds-navmenu-links" }, links.map(renderNavigationLink))));
		}
		return h("nav", {
			ref: rootRef,
			"aria-label": label || t("navigationMenu.label"),
			className: cx("gds-navmenu", className),
			onKeyDown
		}, h("ul", { className: "gds-navmenu-list" }, items.map(renderItem)));
	}
	// packages/react/src/components/NotificationBell/NotificationBell.ts
	function getNotificationBellCount(count) {
		return count > 99 ? "99+" : String(count);
	}
	function NotificationBell(props) {
		const { className, count: countProp, label, ...rest } = props;
		const count = countProp || 0;
		const t = useT();
		const hasUnread = count > 0;
		function getLabel() {
			if (label) return label;
			if (hasUnread) return notifyPlural(t, "notify.bell.unread", count, "Notifications, {n} unread", "Notifications, {n} unread");
			return t("notify.title", "Notifications");
		}
		return h(Button, {
			variant: "ghost",
			...rest,
			"aria-label": getLabel(),
			className: cx("gds-btn--icon gds-nc-bell", className)
		}, h(Icon, { name: "notifications" }), hasUnread && h("span", {
			"aria-hidden": true,
			className: "gds-nc-badge"
		}, getNotificationBellCount(count)));
	}
	// packages/react/src/components/NotificationCenter/NotificationCenter.ts
	function isNotificationFilter(value) {
		return value === "all" || value === "unread";
	}
	function getNotificationSheet(isNarrow) {
		var _notificationWindow$G;
		if (!isNarrow || !(typeof window !== "undefined")) return;
		return (_notificationWindow$G = window.Grid) === null || _notificationWindow$G === void 0 ? void 0 : _notificationWindow$G.BottomSheet;
	}
	function getNotificationTabId(shown, activeId) {
		var _shown$;
		if (shown.some((item) => item.id === activeId)) return activeId;
		return (_shown$ = shown[0]) === null || _shown$ === void 0 ? void 0 : _shown$.id;
	}
	function getNotificationNavTarget(key, mains, index, item, source) {
		if (key === "ArrowDown") return mains[Math.min(index + 1, mains.length - 1)];
		if (key === "ArrowUp") return mains[Math.max(index - 1, 0)];
		if (key === "Home") return mains[0];
		if (key === "End") return mains[mains.length - 1];
		const isMain = source.classList.contains("gds-nc-main");
		const isToggle = source.classList.contains("gds-nc-toggle");
		if (key === "ArrowRight" && isMain) return item.querySelector(".gds-nc-toggle");
		if (key === "ArrowLeft" && isToggle) return item.querySelector(".gds-nc-main");
		return null;
	}
	function renderNotificationEmpty(isUnreadFilter, t) {
		const title = isUnreadFilter ? t("notify.emptyUnread.title", "No unread notifications") : t("notify.empty.title", "You are all caught up");
		const description = isUnreadFilter ? t("notify.emptyUnread.desc", "Switch to All to see earlier ones.") : t("notify.empty.desc", "New notifications will show up here.");
		return h(EmptyStateExport, {
			className: "gds-nc-empty",
			icon: "notifications"
		}, h(EmptyStateExport.Title, null, title), h(EmptyStateExport.Description, null, description));
	}
	function useNotificationNarrow() {
		var _queryRef$current$mat, _queryRef$current;
		const queryRef = useRef(null);
		const [, rerender] = useState(0);
		const hasWindow = typeof window !== "undefined";
		if (!queryRef.current && hasWindow && window.matchMedia) queryRef.current = window.matchMedia("(max-width: 639px)");
		useEffect(() => {
			const query = queryRef.current;
			if (!query) return;
			function onChange() {
				rerender((count) => count + 1);
			}
			query.addEventListener("change", onChange);
			return () => query.removeEventListener("change", onChange);
		}, []);
		return (_queryRef$current$mat = (_queryRef$current = queryRef.current) === null || _queryRef$current === void 0 ? void 0 : _queryRef$current.matches) !== null && _queryRef$current$mat !== void 0 ? _queryRef$current$mat : false;
	}
	function NotificationCenterField(props, ref) {
		const { align, className, closeOnSelect, defaultFilter: defaultFilterProp, defaultOpen, filter: filterProp, infinite: isInfinite = false, items: itemsProp, label, loading: isLoading = false, locale: localeProp, now: nowProp, open, unreadCount, width, onClose, onFilterChange, onLoadMore, onOpen, onRead, onReadAll, onSelect, onUnread } = props;
		const defaultFilter = defaultFilterProp || "all";
		const t = useT();
		const locale = useLocale(localeProp);
		const autoId = useId();
		const isNarrow = useNotificationNarrow();
		const anchor = useAnchor({
			active: !isNarrow,
			defaultOpen,
			getTrigger: getBell,
			handle: ref,
			open,
			onClose,
			onOpen
		});
		const { setOpen } = anchor;
		const isOpen = anchor.open;
		const [filter, setFilterRaw] = useControlled(filterProp, defaultFilter);
		const [activeId, setActiveId] = useState(null);
		const [live, setLive] = useState("");
		const boxRef = useRef(null);
		const sentinelRef = useRef(null);
		const knownRef = useRef(null);
		const refocusRef = useRef(null);
		const keepTimerRef = useRef(0);
		const wasOpenRef = useRef(isOpen);
		const items = itemsProp || [];
		const now = new Date(nowProp !== null && nowProp !== void 0 ? nowProp : Date.now());
		const unreadItems = items.filter((item) => !item.read);
		const unread = unreadCount !== null && unreadCount !== void 0 ? unreadCount : unreadItems.length;
		const shown = filter === "unread" ? unreadItems : items;
		const tabId = getNotificationTabId(shown, activeId);
		const title = label || t("notify.title", "Notifications");
		const MobileSheet = getNotificationSheet(isNarrow);
		function getBell() {
			var _anchor$wrap$current$, _anchor$wrap$current;
			return (_anchor$wrap$current$ = (_anchor$wrap$current = anchor.wrap.current) === null || _anchor$wrap$current === void 0 ? void 0 : _anchor$wrap$current.querySelector(".gds-nc-bell")) !== null && _anchor$wrap$current$ !== void 0 ? _anchor$wrap$current$ : null;
		}
		function onFilter(value) {
			if (!isNotificationFilter(value)) return;
			setFilterRaw(value);
			onFilterChange === null || onFilterChange === void 0 || onFilterChange(value);
		}
		function keepFocus(id, index) {
			refocusRef.current = {
				id,
				index
			};
			clearTimeout(keepTimerRef.current);
			keepTimerRef.current = setTimeout(() => {
				refocusRef.current = null;
			}, 300);
		}
		useEffect(() => () => clearTimeout(keepTimerRef.current), []);
		useEffect(() => {
			if (wasOpenRef.current && !isOpen) setLive("");
			wasOpenRef.current = isOpen;
		}, [isOpen]);
		useEffect(() => {
			const box = boxRef.current;
			if (!isOpen || isNarrow || !box) return;
			(box.querySelector(".gds-nc-main") || box).focus({ preventScroll: true });
		}, [isOpen, isNarrow]);
		useEffect(() => {
			const ids = items.map((item) => item.id);
			const previous = knownRef.current;
			if (previous && isOpen) {
				const fresh = ids.filter((id) => previous.indexOf(id) < 0).length;
				if (fresh) setLive(notifyPlural(t, "notify.new", fresh, "1 new notification", "{n} new notifications"));
			}
			knownRef.current = ids;
			const refocus = refocusRef.current;
			const box = boxRef.current;
			if (refocus && isOpen && box) {
				refocusRef.current = null;
				let target = null;
				if (refocus.id !== null) {
					for (const toggle of box.querySelectorAll(".gds-nc-toggle")) if (toggle.dataset.id === String(refocus.id)) target = toggle;
				}
				if (!target) {
					const mains = box.querySelectorAll(".gds-nc-main");
					target = mains[Math.min(refocus.index, mains.length - 1)] || box.querySelector(".gds-seg-item[aria-checked=true]");
				}
				target === null || target === void 0 || target.focus({ preventScroll: true });
			}
		}, [itemsProp]);
		useEffect(() => {
			const more = onLoadMore;
			const sentinel = sentinelRef.current;
			if (!isOpen || !isInfinite || !more || isLoading || !sentinel || typeof IntersectionObserver === "undefined") return;
			const observer = new IntersectionObserver((entries) => {
				if (entries[0].isIntersecting) more();
			});
			observer.observe(sentinel);
			return () => observer.disconnect();
		}, [
			isOpen,
			isInfinite,
			onLoadMore,
			isLoading,
			shown.length
		]);
		function onOpenItem(item) {
			const shouldClose = closeOnSelect !== false;
			onSelect === null || onSelect === void 0 || onSelect(item);
			if (shouldClose) setOpen(false);
		}
		function onToggle(item, index) {
			keepFocus(item.id, index);
			if (item.read) {
				onUnread === null || onUnread === void 0 || onUnread(item.id);
				return;
			}
			onRead === null || onRead === void 0 || onRead(item.id);
		}
		function onMarkAll() {
			keepFocus(null, 0);
			onReadAll === null || onReadAll === void 0 || onReadAll();
		}
		function onKey(event) {
			const box = boxRef.current;
			if (!(NOTIFY_KEYS.indexOf(event.key) >= 0) || !box) return;
			const source = event.target;
			const item = source.closest(".gds-nc-item");
			if (!item) return;
			const mains = Array.from(box.querySelectorAll(".gds-nc-main"));
			const main = item.querySelector(".gds-nc-main");
			const index = mains.findIndex((entry) => entry === main);
			const target = getNotificationNavTarget(event.key, mains, index, item, source);
			if (!target) return;
			event.preventDefault();
			target.focus();
		}
		function renderTime(date) {
			if (!date) return null;
			const iso = date.toISOString();
			const full = date.toLocaleString(locale);
			const ago = notifyAgo(date, now, locale);
			return h("time", {
				className: "gds-nc-time",
				dateTime: iso,
				title: full
			}, ago);
		}
		function renderItem(item, index, isFirst) {
			const date = notifyDate(item.time);
			const tabIndex = item.id === tabId ? 0 : -1;
			const toggleLabel = item.read ? t("notify.markUnread", "Mark as unread") : t("notify.markRead", "Mark as read");
			function onOpenItemClick() {
				onOpenItem(item);
			}
			function onItemFocus() {
				setActiveId(item.id);
			}
			function onToggleClick() {
				onToggle(item, index);
			}
			return h("li", {
				key: item.id,
				className: cx("gds-nc-item", !item.read && "is-unread", item.tone && "is-" + item.tone)
			}, h("button", {
				"data-autofocus": isFirst ? true : void 0,
				className: "gds-nc-main",
				tabIndex,
				type: "button",
				onClick: onOpenItemClick,
				onFocus: onItemFocus
			}, h("span", {
				"aria-hidden": true,
				className: "gds-nc-icon"
			}, h(Icon, {
				name: item.icon || "notifications",
				size: 18
			})), h("span", { className: "gds-nc-text" }, h("span", { className: "gds-nc-name" }, !item.read && h("span", { className: "gds-sr" }, t("notify.unreadItem", "Unread") + ": "), item.title), item.body && h("span", { className: "gds-nc-desc" }, item.body), renderTime(date)), !item.read && h("span", {
				"aria-hidden": true,
				className: "gds-nc-dot"
			})), h("button", {
				"aria-label": toggleLabel,
				"data-id": item.id,
				className: "gds-btn gds-btn--ghost gds-btn--sm gds-btn--icon gds-nc-toggle",
				tabIndex,
				title: toggleLabel,
				type: "button",
				onClick: onToggleClick
			}, h(Icon, { name: item.read ? "mail" : "done" })));
		}
		function renderMore() {
			if (!onLoadMore || isLoading) return null;
			if (isInfinite) return h("div", {
				ref: sentinelRef,
				"aria-hidden": true,
				className: "gds-nc-sentinel"
			});
			return h("div", { className: "gds-nc-more" }, h(Button, {
				size: "sm",
				variant: "ghost",
				onClick: onLoadMore
			}, t("notify.loadMore", "Load more")));
		}
		function renderContent(kind) {
			const groups = notifyGroups(shown, now, locale, t);
			const unreadLabel = notifyPlural(t, "notify.unread", unread, "1 unread", "{n} unread");
			let itemIndex = 0;
			function renderGroupItem(item) {
				const position = itemIndex;
				itemIndex += 1;
				return renderItem(item, position, position === 0);
			}
			function renderGroup(group, groupIndex) {
				const headingId = autoId + "g" + groupIndex;
				return h("section", {
					key: group.key || "none",
					"aria-label": group.label ? void 0 : title,
					"aria-labelledby": group.label ? headingId : void 0,
					className: "gds-nc-group"
				}, group.label && h("h3", {
					className: "gds-nc-day",
					id: headingId
				}, group.label), h("ul", { className: "gds-nc-list" }, group.items.map(renderGroupItem)));
			}
			return h("div", {
				ref: boxRef,
				className: cx("gds-nc", "is-" + kind),
				tabIndex: -1,
				onKeyDown: onKey
			}, h("div", { className: "gds-nc-top" }, h("div", { className: "gds-nc-head" }, kind === "pop" && h("h2", { className: "gds-nc-h" }, title), h("span", { className: "gds-nc-count" }, unreadLabel), h(Button, {
				className: "gds-nc-all",
				disabled: unread === 0,
				icon: "done_all",
				size: "sm",
				variant: "ghost",
				onClick: onMarkAll
			}, t("notify.markAll", "Mark all as read"))), h("div", { className: "gds-nc-filter" }, h(SegmentedControl, {
				items: [{
					label: t("notify.filter.all", "All"),
					value: "all"
				}, {
					label: t("notify.filter.unread", "Unread"),
					value: "unread"
				}],
				label: t("notify.filter.label", "Filter notifications"),
				value: filter,
				onValueChange: onFilter
			}))), h("div", {
				"aria-busy": isLoading || void 0,
				className: "gds-nc-scroll gds-scroll"
			}, shown.length === 0 && !isLoading && renderNotificationEmpty(filter === "unread", t), groups.map(renderGroup), isLoading && h("div", { className: "gds-nc-loading" }, h(Spinner, {
				label: null,
				size: "sm"
			}), h("span", null, t("notify.loading", "Loading notifications"))), renderMore()));
		}
		function onBellClick() {
			anchor.toggle();
		}
		function onLayerClose() {
			setOpen(false);
		}
		function renderLayer() {
			if (!isOpen) return null;
			if (!isNarrow) return h("div", {
				"aria-label": title,
				className: cx("gds-pop gds-popover gds-nc-pop", align !== "start" && "is-end"),
				id: autoId,
				role: "dialog",
				style: width ? { width } : void 0
			}, renderContent("pop"));
			if (MobileSheet) return h(MobileSheet, {
				label: title,
				open: true,
				snapPoints: ["85%"],
				onClose: onLayerClose
			}, h(MobileSheet.Header, null, h(MobileSheet.Title, null, title)), h(MobileSheet.Content, null, renderContent("mob")));
			return h(Dialog, {
				open: true,
				side: "right",
				onClose: onLayerClose
			}, h(Dialog.Header, null, h(Dialog.Title, null, title)), h(Dialog.Content, null, renderContent("sheet")));
		}
		const bell = h(NotificationBell, {
			"aria-controls": isOpen && !isNarrow ? autoId : void 0,
			"aria-expanded": isOpen,
			"aria-haspopup": "dialog",
			count: unread,
			onClick: onBellClick
		});
		return h("div", {
			...anchor.props,
			ref: anchor.wrap,
			className: cx("gds-pop-wrap gds-inline gds-nc-wrap", className)
		}, bell, h("div", {
			"aria-live": "polite",
			className: "gds-sr",
			role: "status"
		}, live), renderLayer());
	}
	const NotificationCenter = react.forwardRef(NotificationCenterField);
	// packages/react/src/components/NotificationPrompt/NotificationPrompt.ts
	const NOTIFICATION_PROMPT_ICONS = {
		"default": "notifications",
		denied: "notifications_off",
		granted: "notifications_active",
		"needs-install": "add_to_home_screen",
		unsupported: "block"
	};
	function NotificationPrompt(props) {
		const { className, description, dismissDays, platform, serviceWorkerUrl, state: stateProp, storageKey, title, vapidPublicKey, onError, onPermission, onSubscribe } = props;
		const t = useT();
		const [isMounted, setMounted] = useState(false);
		const [permission, setPermission] = useState(null);
		const [isBusy, setBusy] = useState(false);
		const [hasFailed, setFailed] = useState(false);
		const [isHidden, setHidden] = useState(false);
		const key = storageKey || "grid-pwa-notify-dismissed";
		const days = dismissDays !== null && dismissDays !== void 0 ? dismissDays : 14;
		useEffect(() => {
			setPermission(pwa.notificationPermission());
			setMounted(true);
		}, []);
		if (!isMounted || isHidden) return null;
		const currentPlatform = platform || pwa.platform();
		function getState() {
			if (stateProp) return stateProp;
			if (currentPlatform === "ios" && !pwa.isStandalone()) return "needs-install";
			if (permission === "unsupported") return "unsupported";
			return permission;
		}
		const state = getState();
		if (state === "default" && !stateProp && pwaRecall(key, days)) return null;
		function onEnable() {
			setBusy(true);
			setFailed(false);
			pwa.requestNotifications().then((result) => {
				setPermission(result);
				onPermission === null || onPermission === void 0 || onPermission(result);
				if (result === "granted" && vapidPublicKey) return pwa.subscribePush({
					serviceWorkerUrl,
					vapidPublicKey
				}).then((subscription) => {
					onSubscribe === null || onSubscribe === void 0 || onSubscribe(subscription);
				});
			}).catch((error) => {
				setFailed(true);
				onError === null || onError === void 0 || onError(error);
			}).then(() => {
				setBusy(false);
			});
		}
		function onLater() {
			if (!stateProp) pwaRemember(key);
			setHidden(true);
		}
		function getDeniedHint() {
			if (currentPlatform === "ios") return t("pwa.notify.denied.ios", "Open Settings, find this app, tap Notifications and allow them.");
			if (currentPlatform === "android") return t("pwa.notify.denied.android", "Open Android Settings, Apps, this app, Notifications, and allow them. In the browser, use the lock icon next to the address.");
			return t("pwa.notify.denied.desktop", "Click the lock icon next to the address and set Notifications to Allow.");
		}
		function getContent() {
			if (state === "granted") return {
				body: t("pwa.notify.granted.body", "You will get notices on this device."),
				title: t("pwa.notify.granted.title", "Notifications are on")
			};
			if (state === "denied") {
				const hint = getDeniedHint();
				return {
					body: `${t("pwa.notify.denied.body", "To turn them back on, change the permission in your settings.")} ${hint}`,
					title: t("pwa.notify.denied.title", "Notifications are blocked")
				};
			}
			if (state === "unsupported") return {
				body: t("pwa.notify.unsupported.body", "This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari."),
				title: t("pwa.notify.unsupported.title", "Notifications are not available")
			};
			if (state === "needs-install") return {
				body: t("pwa.notify.install.body", "On iPhone and iPad, notifications only work after you add the app to your home screen. Tap Share, then Add to Home Screen, and open it from there."),
				title: t("pwa.notify.install.title", "Install the app first")
			};
			return {
				action: h(Button, {
					loading: isBusy,
					size: "sm",
					variant: "primary",
					onClick: onEnable
				}, t("pwa.notify.enable", "Turn on")),
				body: description || t("pwa.notify.body", "Get a notice when something needs your attention. You can turn it off at any time."),
				onClose: onLater,
				title: title || t("pwa.notify.title", "Stay up to date")
			};
		}
		const content = getContent();
		const icon = state && NOTIFICATION_PROMPT_ICONS[state] || NOTIFICATION_PROMPT_ICONS.default;
		return h(PwaCard, {
			action: content.action,
			className,
			dismissLabel: t("pwa.notify.later", "Not now"),
			icon,
			title: content.title,
			onClose: content.onClose
		}, content.body, hasFailed && h("div", {
			className: "gds-pwa-error",
			role: "alert"
		}, t("pwa.notify.error", "Could not turn on notifications. Try again.")));
	}
	// packages/react/src/components/Pad/Pad.ts
	function Pad(props) {
		const { active, className, disabled: isDisabled, icon, label, meta, progress, selected: isSelected, shortcut, onSelect, onTrigger, ...rest } = props;
		const t = useT();
		const helpId = useId();
		const hasState = active !== void 0;
		const progressValue = Math.max(0, Math.min(100, progress !== null && progress !== void 0 ? progress : 0));
		function onClick(event) {
			if (isDisabled) return;
			if (event.shiftKey && onSelect) onSelect();
			else if (onTrigger) onTrigger();
		}
		function onKeyDown(event) {
			if (event.key === "Enter" && event.shiftKey && onSelect) {
				event.preventDefault();
				onSelect();
			}
		}
		function onContextMenu(event) {
			if (!onSelect) return;
			event.preventDefault();
			if (!isDisabled) onSelect();
		}
		return h("div", { className: cx("gds-pad-cell", className) }, h("button", {
			type: "button",
			...rest,
			"aria-current": isSelected ? "true" : void 0,
			"aria-describedby": onSelect ? helpId : void 0,
			"aria-keyshortcuts": shortcut || void 0,
			"aria-pressed": hasState ? Boolean(active) : void 0,
			className: cx("gds-pad", isSelected && "is-selected", active && "is-active"),
			disabled: isDisabled,
			onClick,
			onContextMenu,
			onKeyDown
		}, h("span", { className: "gds-pad-top" }, icon ? h(Icon, { name: icon }) : h("span"), shortcut && h("kbd", { className: "gds-kbd" }, shortcut)), h("span", { className: "gds-pad-text" }, h("span", { className: "gds-pad-label" }, label), meta && h("span", { className: "gds-pad-meta" }, meta))), onSelect && h("span", {
			className: "gds-sr",
			id: helpId
		}, t("pad.help")), active && h(Progress, {
			className: "gds-pad-bar",
			label: t("pad.progress", { name: String(label) }),
			value: progressValue
		}));
	}
	// packages/react/src/components/Tabs/Tabs.ts
	function Tabs(props) {
		var _items$;
		const { className, defaultValue, items: itemsProp, label, value: valueProp, onValueChange } = props;
		const items = itemsProp || [];
		const baseId = useId();
		const [value, setValue] = useControlled(valueProp, defaultValue || ((_items$ = items[0]) === null || _items$ === void 0 ? void 0 : _items$.value));
		const current = items.find((item) => item.value === value);
		const hasPanel = (current === null || current === void 0 ? void 0 : current.content) !== void 0;
		const panelId = `${baseId}p`;
		function pick(nextValue) {
			setValue(nextValue);
			onValueChange === null || onValueChange === void 0 || onValueChange(nextValue);
		}
		const onKeyDown = useRoving(items, value, pick);
		function renderTab(item) {
			const isSelected = item.value === value;
			const hasCount = item.count !== void 0 && item.count !== null;
			const isControlling = isSelected && hasPanel;
			function onClick() {
				pick(item.value);
			}
			return h("button", {
				key: item.value,
				"aria-controls": isControlling ? panelId : void 0,
				"aria-selected": isSelected,
				className: "gds-tab",
				"data-v": item.value,
				disabled: item.disabled,
				id: `${baseId}t${item.value}`,
				role: "tab",
				tabIndex: isSelected ? 0 : -1,
				type: "button",
				onClick
			}, item.label, hasCount && h("span", { className: "gds-tab-count" }, item.count));
		}
		return h("div", { className: cx("gds-tabs", className) }, h("div", {
			"aria-label": label,
			className: "gds-tablist",
			role: "tablist",
			onKeyDown
		}, items.map(renderTab)), hasPanel && h("div", {
			"aria-labelledby": `${baseId}t${value}`,
			className: "gds-tabpanel",
			id: panelId,
			role: "tabpanel",
			tabIndex: 0
		}, current.content));
	}
	// packages/react/src/components/PageHeader/PageHeader.ts
	function PageHeaderTitle(props) {
		const { children } = props;
		return h("h1", { className: "gds-h1" }, children);
	}
	function PageHeaderDescription(props) {
		const { children } = props;
		return h("p", { className: "gds-text gds-muted" }, children);
	}
	function PageHeaderActions(props) {
		const { children } = props;
		return h("div", { className: "gds-pageheader-actions" }, children);
	}
	function PageHeader(props) {
		const { breadcrumb, children, className, tabs } = props;
		const { parts: actions, rest } = splitParts(children, PageHeaderActions);
		return h("header", { className: cx("gds-pageheader", className) }, breadcrumb && h(Breadcrumb, {
			className: "gds-pageheader-crumbs",
			items: breadcrumb
		}), h("div", { className: "gds-pageheader-row" }, h("div", { className: "gds-pageheader-text" }, rest), actions), tabs && h(Tabs, {
			...tabs,
			className: "gds-pageheader-tabs"
		}));
	}
	const PageHeaderExport = Object.assign(PageHeader, {
		Actions: PageHeaderActions,
		Description: PageHeaderDescription,
		Title: PageHeaderTitle
	});
	// packages/react/src/components/Pagination/Pagination.ts
	function Pagination(props) {
		const { className, defaultPage, label, nextLabel, page: pageProp, pageCount, previousLabel, onPageChange } = props;
		const t = useT();
		const [page, setPage] = useControlled(pageProp, defaultPage || 1);
		const count = pageCount || 1;
		const pages = pageList(page, count);
		function goToPage(next) {
			if (next < 1 || next > count || next === page) return;
			setPage(next);
			onPageChange === null || onPageChange === void 0 || onPageChange(next);
		}
		function onPrevious() {
			goToPage(page - 1);
		}
		function onNext() {
			goToPage(page + 1);
		}
		function renderPage(item) {
			if (typeof item === "string") return h("span", {
				key: item,
				"aria-hidden": true,
				className: "gds-btn gds-btn--md gds-page gds-page-gap"
			}, "…");
			const pageNumber = item;
			function onPage() {
				goToPage(pageNumber);
			}
			return h("button", {
				key: item,
				"aria-current": item === page ? "page" : void 0,
				className: cx("gds-btn gds-btn--md gds-page gds-tnum", item === page && "gds-btn--primary"),
				type: "button",
				onClick: onPage
			}, item);
		}
		return h("nav", {
			"aria-label": label || t("pagination.label"),
			className: cx("gds-pagination", className)
		}, h("div", { className: "gds-group" }, h("button", {
			"aria-label": previousLabel || t("pagination.previous"),
			className: "gds-btn gds-btn--md gds-btn--icon",
			disabled: page <= 1,
			type: "button",
			onClick: onPrevious
		}, h(Icon, { name: "left" })), pages.map(renderPage), h("button", {
			"aria-label": nextLabel || t("pagination.next"),
			className: "gds-btn gds-btn--md gds-btn--icon",
			disabled: page >= count,
			type: "button",
			onClick: onNext
		}, h(Icon, { name: "right" }))));
	}
	// packages/web/src/pix.ts
	const PIX_BRL = new Intl.NumberFormat("pt-BR", {
		currency: "BRL",
		style: "currency"
	});
	function buildPixTLV(id, value) {
		const length = String(value.length);
		return id + (length.length < 2 ? "0" : "") + length + value;
	}
	function getPixMillis(value) {
		if (value instanceof Date) return value.getTime();
		if (typeof value === "number") return value;
		return new Date(value).getTime();
	}
	function pixCrc16(text) {
		let crc = 65535;
		for (let i = 0; i < text.length; i++) {
			crc ^= text.charCodeAt(i) << 8;
			for (let bit = 0; bit < 8; bit++) if (crc & 32768) crc = (crc << 1 ^ 4129) & 65535;
			else crc = crc << 1 & 65535;
		}
		return ("000" + crc.toString(16).toUpperCase()).slice(-4);
	}
	function pixRound(value) {
		return Math.round(Number(value) * 100) / 100;
	}
	function pixAscii(value, field, max, isUpper) {
		let text = String(value !== null && value !== void 0 ? value : "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim();
		if (isUpper) text = text.toUpperCase();
		if (!text) throw new Error("pixPayload: \"" + field + "\" is required");
		if (isUpper) return text.slice(0, max).replace(/\s+$/, "");
		if (text.length > max) throw new Error("pixPayload: \"" + field + "\" has " + text.length + " characters, the maximum is " + max);
		return text;
	}
	function pixPayload(args) {
		var _options$key;
		const options = args || {};
		const key = String((_options$key = options.key) !== null && _options$key !== void 0 ? _options$key : "").trim();
		if (!key) throw new Error("pixPayload: \"key\" is required");
		if (!/^[\x21-\x7e]+$/.test(key)) throw new Error("pixPayload: \"key\" must be plain ASCII without spaces");
		const description = options.description ? pixAscii(options.description, "description", 72) : "";
		const descriptionField = description ? buildPixTLV("02", description) : "";
		const account = buildPixTLV("00", "br.gov.bcb.pix") + buildPixTLV("01", key) + descriptionField;
		if (account.length > 99) throw new Error("pixPayload: \"key\" and \"description\" are too long together (the merchant account field holds 99 characters)");
		let amount = "";
		const isAmountMissing = options.amount === null || options.amount === void 0;
		const isAmountBlank = options.amount === "";
		if (!isAmountMissing && !isAmountBlank) {
			const value = pixRound(options.amount);
			if (!isFinite(value) || value <= 0) throw new Error("pixPayload: \"amount\" must be a number greater than zero");
			amount = value.toFixed(2);
			if (amount.length > 13) throw new Error("pixPayload: \"amount\" is too large");
		}
		const isTxidMissing = options.txid === null || options.txid === void 0;
		const isTxidBlank = options.txid === "";
		const txid = isTxidMissing || isTxidBlank ? "***" : String(options.txid);
		const isCustomTxid = txid !== "***";
		const isTxidInvalid = !/^[A-Za-z0-9]{1,25}$/.test(txid);
		if (isCustomTxid && isTxidInvalid) throw new Error("pixPayload: \"txid\" must be 1 to 25 letters or digits");
		const name = pixAscii(options.name, "name", 25, true);
		const city = pixAscii(options.city, "city", 15, true);
		const amountField = amount ? buildPixTLV("54", amount) : "";
		const additionalData = buildPixTLV("62", buildPixTLV("05", txid));
		const body = [
			buildPixTLV("00", "01"),
			buildPixTLV("26", account),
			buildPixTLV("52", "0000"),
			buildPixTLV("53", "986"),
			amountField,
			buildPixTLV("58", "BR"),
			buildPixTLV("59", name),
			buildPixTLV("60", city),
			additionalData,
			"6304"
		].join("");
		return body + pixCrc16(body);
	}
	function pixTime(value) {
		if (value === null || value === void 0 || value === "") return null;
		const time = getPixMillis(value);
		return isNaN(time) ? null : time;
	}
	function pixClock(seconds) {
		const minutes = Math.floor(seconds / 60);
		const rest = seconds % 60;
		return pad(minutes) + ":" + pad(rest);
	}
	// packages/web/src/qr.ts
	const QR_MAX_VERSION = 15;
	const QR_ERROR_CORRECTION_M = [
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
	const QR_MASKS = [
		(x, y) => (x + y) % 2 === 0,
		(x, y) => y % 2 === 0,
		(x) => x % 3 === 0,
		(x, y) => (x + y) % 3 === 0,
		(x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
		(x, y) => x * y % 2 + x * y % 3 === 0,
		(x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
		(x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
	];
	function getQrUTF8Bytes(text) {
		const encoded = encodeURIComponent(text);
		const bytes = [];
		for (let i = 0; i < encoded.length; i++) if (encoded.charAt(i) === "%") {
			bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
			i += 2;
		} else bytes.push(encoded.charCodeAt(i));
		return bytes;
	}
	function multiplyQrGF(first, second) {
		let product = 0;
		for (let i = 7; i >= 0; i--) {
			product = product << 1 ^ (product >>> 7) * 285;
			product ^= (second >>> i & 1) * first;
		}
		return product;
	}
	function getQrRSDivisor(degree) {
		const divisor = [];
		let root = 1;
		for (let i = 0; i < degree; i++) divisor.push(0);
		divisor[degree - 1] = 1;
		for (let i = 0; i < degree; i++) {
			for (let j = 0; j < degree; j++) {
				divisor[j] = multiplyQrGF(divisor[j], root);
				if (j + 1 < degree) divisor[j] ^= divisor[j + 1];
			}
			root = multiplyQrGF(root, 2);
		}
		return divisor;
	}
	function getQrRSRemainder(data, divisor) {
		const remainder = divisor.map(() => 0);
		for (const byte of data) {
			var _remainder$shift;
			const factor = byte ^ ((_remainder$shift = remainder.shift()) !== null && _remainder$shift !== void 0 ? _remainder$shift : 0);
			remainder.push(0);
			for (const [index, coefficient] of divisor.entries()) remainder[index] ^= multiplyQrGF(coefficient, factor);
		}
		return remainder;
	}
	function getQrBit(value, index) {
		return value >>> index & 1;
	}
	function getQrDataCount(info) {
		const [, firstBlocks, firstSize, secondBlocks, secondSize] = info;
		return firstBlocks * firstSize + secondBlocks * secondSize;
	}
	function getQrCodewords(bytes) {
		let version = 1;
		let dataCount = 0;
		let countBits = 8;
		for (version = 1; version <= QR_MAX_VERSION; version++) {
			dataCount = getQrDataCount(QR_ERROR_CORRECTION_M[version]);
			countBits = version < 10 ? 8 : 16;
			if (4 + countBits + 8 * bytes.length <= dataCount * 8) break;
		}
		if (version > QR_MAX_VERSION) throw new Error("QrCode: the value is too long (" + bytes.length + " bytes, the maximum is 412)");
		const [ecCount, firstBlocks, firstSize, secondBlocks, secondSize] = QR_ERROR_CORRECTION_M[version];
		const bits = [];
		function put(value, length) {
			for (let i = length - 1; i >= 0; i--) bits.push(value >>> i & 1);
		}
		put(4, 4);
		put(bytes.length, countBits);
		for (const byte of bytes) put(byte, 8);
		put(0, Math.min(4, dataCount * 8 - bits.length));
		while (bits.length % 8) bits.push(0);
		for (let padding = 236; bits.length < dataCount * 8; padding ^= 253) put(padding, 8);
		const data = [];
		for (let i = 0; i < bits.length; i += 8) {
			let value = 0;
			for (let j = 0; j < 8; j++) value = value << 1 | bits[i + j];
			data.push(value);
		}
		const blocks = [];
		let offset = 0;
		for (let i = 0; i < firstBlocks + secondBlocks; i++) {
			const length = i < firstBlocks ? firstSize : secondSize;
			blocks.push(data.slice(offset, offset + length));
			offset += length;
		}
		const divisor = getQrRSDivisor(ecCount);
		const errorCorrections = blocks.map((block) => getQrRSRemainder(block, divisor));
		const longest = secondBlocks ? secondSize : firstSize;
		const codewords = [];
		for (let i = 0; i < longest; i++) for (const block of blocks) if (i < block.length) codewords.push(block[i]);
		for (let i = 0; i < ecCount; i++) for (const block of errorCorrections) codewords.push(block[i]);
		return {
			codewords,
			version
		};
	}
	function applyQrMask(modules, functionModules, size, mask) {
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (QR_MASKS[mask](x, y) && !functionModules[y][x]) modules[y][x] ^= 1;
	}
	function getQrLinePenalty(size, getModule) {
		let penalty = 0;
		for (let primary = 0; primary < size; primary++) {
			const line = [];
			let run = 1;
			for (let secondary = 0; secondary < size; secondary++) {
				line.push(getModule(primary, secondary));
				const hasPrevious = secondary > 0;
				const isSameAsPrevious = line[secondary] === line[secondary - 1];
				if (hasPrevious && isSameAsPrevious) {
					run++;
					if (run === 5) penalty += 3;
					else if (run > 5) penalty++;
				} else run = 1;
			}
			const text = line.join("");
			for (let start = 0; start + 11 <= size; start++) {
				const segment = text.slice(start, start + 11);
				if (segment === "10111010000" || segment === "00001011101") penalty += 40;
			}
		}
		return penalty;
	}
	function getQrPenalty(modules, size) {
		let penalty = getQrLinePenalty(size, (primary, secondary) => modules[primary][secondary]);
		let dark = 0;
		penalty += getQrLinePenalty(size, (primary, secondary) => modules[secondary][primary]);
		for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
			dark += modules[y][x];
			const hasNextColumn = x < size - 1;
			const hasNextRow = y < size - 1;
			if (hasNextColumn && hasNextRow) {
				const isRight = modules[y][x] === modules[y][x + 1];
				const isBelow = modules[y][x] === modules[y + 1][x];
				const isDiagonal = modules[y][x] === modules[y + 1][x + 1];
				if (isRight && isBelow && isDiagonal) penalty += 3;
			}
		}
		const total = size * size;
		return penalty + (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
	}
	function qrMatrix(text) {
		const encoded = getQrCodewords(getQrUTF8Bytes(text));
		const { version } = encoded;
		const size = version * 4 + 17;
		const modules = [];
		const functionModules = [];
		for (let y = 0; y < size; y++) {
			modules.push([]);
			functionModules.push([]);
			for (let x = 0; x < size; x++) {
				modules[y].push(0);
				functionModules[y].push(false);
			}
		}
		function setFunction(x, y, isDark) {
			modules[y][x] = isDark ? 1 : 0;
			functionModules[y][x] = true;
		}
		function setFormat(mask) {
			let remainder = mask;
			for (let i = 0; i < 10; i++) remainder = remainder << 1 ^ (remainder >>> 9) * 1335;
			const bits = (mask << 10 | remainder) ^ 21522;
			for (let i = 0; i <= 5; i++) setFunction(8, i, getQrBit(bits, i));
			setFunction(8, 7, getQrBit(bits, 6));
			setFunction(8, 8, getQrBit(bits, 7));
			setFunction(7, 8, getQrBit(bits, 8));
			for (let i = 9; i < 15; i++) setFunction(14 - i, 8, getQrBit(bits, i));
			for (let i = 0; i < 8; i++) setFunction(size - 1 - i, 8, getQrBit(bits, i));
			for (let i = 8; i < 15; i++) setFunction(8, size - 15 + i, getQrBit(bits, i));
			setFunction(8, size - 8, true);
		}
		for (let i = 0; i < size; i++) {
			setFunction(6, i, i % 2 === 0);
			setFunction(i, 6, i % 2 === 0);
		}
		const finders = [
			[3, 3],
			[size - 4, 3],
			[3, size - 4]
		];
		for (const center of finders) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
			const distance = Math.max(Math.abs(dx), Math.abs(dy));
			const x = center[0] + dx;
			const y = center[1] + dy;
			const isInside = x >= 0 && x < size && y >= 0 && y < size;
			const isRing = distance === 2 || distance === 4;
			if (isInside) setFunction(x, y, !isRing);
		}
		const positions = QR_ALIGN[version];
		const last = positions.length - 1;
		for (let i = 0; i <= last; i++) for (let j = 0; j <= last; j++) if (!(i === 0 && j === 0) && !(i === 0 && j === last) && !(i === last && j === 0)) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setFunction(positions[i] + dx, positions[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
		setFormat(0);
		if (version >= 7) {
			let remainder = version;
			for (let i = 0; i < 12; i++) remainder = remainder << 1 ^ (remainder >>> 11) * 7973;
			const versionBits = version << 12 | remainder;
			for (let i = 0; i < 18; i++) {
				const far = size - 11 + i % 3;
				const near = Math.floor(i / 3);
				setFunction(far, near, getQrBit(versionBits, i));
				setFunction(near, far, getQrBit(versionBits, i));
			}
		}
		let bitIndex = 0;
		for (let right = size - 1; right >= 1; right -= 2) {
			if (right === 6) right = 5;
			for (let vertical = 0; vertical < size; vertical++) for (let j = 0; j < 2; j++) {
				const x = right - j;
				const isUpward = (right + 1 & 2) === 0;
				let y = vertical;
				if (isUpward) y = size - 1 - vertical;
				const isFree = !functionModules[y][x];
				const hasBits = bitIndex < encoded.codewords.length * 8;
				if (isFree && hasBits) {
					modules[y][x] = getQrBit(encoded.codewords[bitIndex >>> 3], 7 - (bitIndex & 7));
					bitIndex++;
				}
			}
		}
		let best = 0;
		let bestScore = 1e400;
		for (let mask = 0; mask < 8; mask++) {
			applyQrMask(modules, functionModules, size, mask);
			setFormat(mask);
			const score = getQrPenalty(modules, size);
			if (score < bestScore) {
				best = mask;
				bestScore = score;
			}
			applyQrMask(modules, functionModules, size, mask);
		}
		applyQrMask(modules, functionModules, size, best);
		setFormat(best);
		return modules;
	}
	function qrPath(modules, quiet) {
		let path = "";
		for (let y = 0; y < modules.length; y++) for (let x = 0; x < modules.length; x++) if (modules[y][x]) {
			const start = x;
			while (x + 1 < modules.length && modules[y][x + 1]) x++;
			const length = x - start + 1;
			path += "M" + (start + quiet) + " " + (y + quiet) + "h" + length + "v1h-" + length + "z";
		}
		return path;
	}
	// packages/react/src/components/QrCode/QrCode.ts
	function QrCode(props) {
		const { className, label, size: sizeProp, value } = props;
		const t = useT();
		const matrix = react.useMemo(() => {
			try {
				return value ? qrMatrix(String(value)) : null;
			} catch (_unused) {
				return null;
			}
		}, [value]);
		const size = sizeProp || 192;
		if (!matrix) return h("div", {
			className: cx("gds-qr gds-qr--error", className),
			role: "alert",
			style: {
				height: size,
				width: size
			}
		}, t("pix.qr.error", "Could not draw the QR code"));
		const side = matrix.length + 8;
		const path = qrPath(matrix, 4);
		return h("svg", {
			"aria-label": label || t("pix.qr.label", "QR code"),
			className: cx("gds-qr", className),
			height: size,
			role: "img",
			shapeRendering: "crispEdges",
			viewBox: `0 0 ${side} ${side}`,
			width: size
		}, h("rect", {
			fill: "#fff",
			height: side,
			width: side
		}), h("path", {
			d: path,
			fill: "#111"
		}));
	}
	// packages/react/src/components/PixPayment/PixPayment.ts
	function getPixStatus(status, left) {
		if (status === "paid") return "paid";
		if (status === "expired" || left === 0) return "expired";
		return "waiting";
	}
	function PixCode(props) {
		const { code } = props;
		const t = useT();
		const ref = useRef(null);
		useFitHeight(ref, code);
		function onFocus(event) {
			event.target.select();
		}
		return h(InputTextArea, {
			ref,
			className: "gds-pix-code",
			label: t("pix.code.label", "Pix copy and paste code"),
			locked: true,
			value: code,
			onFocus
		});
	}
	function PixPayment(props) {
		var _built$code2;
		const { amount, city, className, description, expiresAt, name, now: nowProp, payload, pixKey, size: sizeProp, status: statusProp, txid, onCopy, onExpire, onRegenerate } = props;
		const t = useT();
		const [tickNow, setTickNow] = useState(Date.now);
		const [isCopied, setCopied] = useState(false);
		const firedRef = useRef(null);
		const timerRef = useRef(0);
		const built = react.useMemo(() => {
			if (payload) return { code: payload };
			try {
				return { code: pixPayload({
					amount,
					city: city !== null && city !== void 0 ? city : "",
					description,
					key: pixKey !== null && pixKey !== void 0 ? pixKey : "",
					name: name !== null && name !== void 0 ? name : "",
					txid
				}) };
			} catch (error) {
				if (error instanceof Error) return { error: error.message };
				return { error: String(error) };
			}
		}, [
			payload,
			pixKey,
			name,
			city,
			amount,
			txid,
			description
		]);
		const expiry = pixTime(expiresAt);
		const fixedNow = pixTime(nowProp);
		const left = expiry === null ? null : Math.max(0, Math.ceil((expiry - (fixedNow !== null && fixedNow !== void 0 ? fixedNow : tickNow)) / 1e3));
		const status = getPixStatus(statusProp, left);
		const isFixedClock = fixedNow !== null;
		const hasExpiry = expiry !== null;
		const isWaiting = status === "waiting";
		const isLive = !isFixedClock && hasExpiry && isWaiting;
		const isTimedOut = left === 0 && statusProp !== "paid";
		useEffect(() => {
			if (!isLive) return;
			setTickNow(Date.now());
			const id = setInterval(() => {
				setTickNow(Date.now());
			}, 1e3);
			return () => {
				clearInterval(id);
			};
		}, [isLive, expiry]);
		useEffect(() => {
			if (!isTimedOut) {
				firedRef.current = null;
				return;
			}
			if (firedRef.current === expiry) return;
			firedRef.current = expiry;
			onExpire === null || onExpire === void 0 || onExpire();
		}, [isTimedOut, expiry]);
		useEffect(() => () => {
			clearTimeout(timerRef.current);
		}, []);
		function onCopyClick() {
			const code = built.code;
			if (code === void 0) return;
			copyText(code).then((wasCopied) => {
				if (!wasCopied) return;
				setCopied(true);
				clearTimeout(timerRef.current);
				timerRef.current = setTimeout(() => {
					setCopied(false);
				}, 1500);
				onCopy === null || onCopy === void 0 || onCopy(code);
			});
		}
		const size = sizeProp || 192;
		const amountText = amount !== void 0 && amount !== null && amount !== "" ? PIX_BRL.format(pixRound(amount)) : null;
		const copyLabel = isCopied ? t("pix.copied", "Copied") : t("pix.copy", "Copy");
		function renderState(stateClass, icon) {
			return h("div", {
				className: `gds-pix-state ${stateClass}`,
				style: {
					height: size,
					width: size
				}
			}, h(Icon, {
				name: icon,
				size: 48
			}));
		}
		function renderMedia() {
			var _built$code;
			if (built.error) return null;
			if (status === "paid") return renderState("is-paid", "check_circle");
			if (status === "expired") return renderState("is-expired", "warning");
			return h(QrCode, {
				label: t("pix.qr.label", "QR code"),
				size,
				value: (_built$code = built.code) !== null && _built$code !== void 0 ? _built$code : ""
			});
		}
		const media = renderMedia();
		const isReady = !built.error;
		const regenerate = h(Button, {
			size: "sm",
			onClick: onRegenerate
		}, t("pix.regenerate", "Generate new code"));
		return h("div", { className: cx("gds-pix", className) }, h("div", {
			"aria-label": t("pix.title", "Pay with Pix"),
			className: `gds-pix-box is-${status}`,
			role: "group"
		}, media && h("div", { className: "gds-pix-media" }, media), h("div", { className: "gds-pix-main" }, built.error && h(AlertExport, { tone: "danger" }, h(AlertExport.Title, null, t("pix.error", "Could not build the Pix code")), h(AlertExport.Content, null, built.error)), isReady && h("div", { className: "gds-pix-head" }, amountText && h("div", { className: "gds-pix-amountbox" }, h("span", { className: "gds-pix-label" }, t("pix.amount", "Amount to pay")), h("span", { className: "gds-pix-amount" }, amountText)), isWaiting && left !== null && h("div", { className: "gds-pix-countdown" }, h("span", { className: "gds-pix-label" }, t("pix.expiresIn", "Expires in")), h("span", {
			className: "gds-pix-time",
			role: "timer"
		}, pixClock(left)))), isReady && isWaiting && h("div", {
			className: "gds-pix-status",
			role: "status"
		}, h(Spinner, {
			label: "",
			size: "sm"
		}), t("pix.waiting", "Waiting for payment")), isReady && status === "paid" && h(AlertExport, { tone: "success" }, h(AlertExport.Title, null, t("pix.paid", "Payment received")), h(AlertExport.Content, null, t("pix.paidHint", "Your Pix payment was confirmed."))), isReady && status === "expired" && h(AlertExport, { tone: "warning" }, h(AlertExport.Title, null, t("pix.expired", "This code expired")), h(AlertExport.Content, null, t("pix.expiredHint", "Generate a new code to pay with Pix.")), h(AlertExport.Actions, null, regenerate)), isReady && isWaiting && h("div", { className: "gds-pix-copy" }, h(PixCode, { code: (_built$code2 = built.code) !== null && _built$code2 !== void 0 ? _built$code2 : "" }), h(Button, {
			icon: isCopied ? "check" : "content_copy",
			onClick: onCopyClick
		}, copyLabel), h("span", {
			className: "gds-sr",
			role: "status"
		}, isCopied ? copyLabel : "")), isReady && isWaiting && h("div", { className: "gds-pix-steps" }, h("strong", { className: "gds-pix-label" }, t("pix.steps.title", "How to pay")), h("ol", null, h("li", null, t("pix.step1", "Open your bank app and choose Pix.")), h("li", null, t("pix.step2", "Scan the QR code, or choose Pix copy and paste and paste the code.")), h("li", null, t("pix.step3", "Check the amount and confirm the payment.")))))));
	}
	// packages/react/src/components/Prose/Prose.ts
	function Prose(props) {
		const { className, size: sizeProp, ...rest } = props;
		const size = sizeProp || "md";
		return h("div", {
			...rest,
			className: cx("gds-prose", size !== "md" && `gds-prose--${size}`, className)
		});
	}
	// packages/react/src/components/Resizable/Resizable.ts
	function getResizableTarget(key, decrementKey, incrementKey, current, step, range) {
		if (key === decrementKey) return current - step;
		if (key === incrementKey) return current + step;
		if (key === "Home") return range.lo;
		if (key === "End") return range.hi;
		return null;
	}
	function ResizablePanel(props) {
		const { children } = props;
		return h(react.Fragment, null, children);
	}
	function Resizable(props) {
		const { children, className, defaultSizes, direction, sizes: sizesProp, step, style, onLayout } = props;
		const t = useT();
		const panels = react.Children.toArray(children).filter(react.isValidElement);
		const isVertical = direction === "vertical";
		const autoId = useId();
		const [storedSizes, setSizes] = useControlled(sizesProp, null);
		const sizes = (storedSizes === null || storedSizes === void 0 ? void 0 : storedSizes.length) === panels.length ? storedSizes : resizableInit(panels, defaultSizes);
		const [dragging, setDragging] = useState(-1);
		const rootRef = useRef(null);
		const dragRef = useRef(null);
		const stepSize = step || 5;
		const limits = panels.map((panel) => {
			var _panel$props$maxSize, _panel$props$minSize;
			return {
				max: (_panel$props$maxSize = panel.props.maxSize) !== null && _panel$props$maxSize !== void 0 ? _panel$props$maxSize : 100,
				min: (_panel$props$minSize = panel.props.minSize) !== null && _panel$props$minSize !== void 0 ? _panel$props$minSize : 10
			};
		});
		function commit(next) {
			setSizes(next);
			onLayout === null || onLayout === void 0 || onLayout(next.map((value) => Math.round(value * 100) / 100));
		}
		function onDown(index, event) {
			const isPrimaryButton = event.button === 0;
			const root = rootRef.current;
			if (!isPrimaryButton || !root) return;
			const rect = root.getBoundingClientRect();
			try {
				event.currentTarget.setPointerCapture(event.pointerId);
			} catch (_unused) {}
			const size = isVertical ? rect.height : rect.width;
			const available = Math.max(1, size - 2 - (panels.length - 1));
			focusFromPointer(event.currentTarget);
			dragRef.current = {
				available,
				base: sizes.slice(),
				from: isVertical ? event.clientY : event.clientX,
				index
			};
			setDragging(index);
		}
		function onMove(event) {
			const drag = dragRef.current;
			if (!drag) return;
			const delta = ((isVertical ? event.clientY : event.clientX) - drag.from) / drag.available * 100;
			commit(resizableSplit(drag.base, limits, drag.index, drag.base[drag.index] + delta));
		}
		function onUp(event) {
			if (!dragRef.current) return;
			dragRef.current = null;
			setDragging(-1);
			try {
				event.currentTarget.releasePointerCapture(event.pointerId);
			} catch (_unused2) {}
		}
		function onKey(index, event) {
			const decrementKey = isVertical ? "ArrowUp" : "ArrowLeft";
			const incrementKey = isVertical ? "ArrowDown" : "ArrowRight";
			const range = resizableRange(sizes, limits, index);
			const target = getResizableTarget(event.key, decrementKey, incrementKey, sizes[index], stepSize, range);
			if (target === null) return;
			const next = resizableSplit(sizes, limits, index, target);
			event.preventDefault();
			commit(next);
		}
		function getHandleLabel(label) {
			if (label) return t("resizable.resize", { name: label });
			return t("resizable.resizePanels");
		}
		function renderHandle(handle) {
			const range = resizableRange(sizes, limits, handle);
			function onHandleKeyDown(event) {
				onKey(handle, event);
			}
			function onHandlePointerDown(event) {
				onDown(handle, event);
			}
			return h("div", {
				key: "h" + handle,
				"aria-controls": autoId + "p" + handle,
				"aria-label": getHandleLabel(panels[handle].props.label),
				"aria-orientation": isVertical ? "horizontal" : "vertical",
				"aria-valuemax": Math.round(range.hi),
				"aria-valuemin": Math.round(range.lo),
				"aria-valuenow": Math.round(sizes[handle]),
				className: cx("gds-resize-handle", dragging === handle && "is-drag"),
				role: "separator",
				tabIndex: 0,
				onKeyDown: onHandleKeyDown,
				onLostPointerCapture: onUp,
				onPointerCancel: onUp,
				onPointerDown: onHandlePointerDown,
				onPointerMove: onMove,
				onPointerUp: onUp
			});
		}
		const nodes = [];
		for (const [index, panel] of panels.entries()) {
			if (index > 0) nodes.push(renderHandle(index - 1));
			nodes.push(h("div", {
				key: "p" + index,
				className: cx("gds-resize-panel", panel.props.className),
				id: autoId + "p" + index,
				style: { flex: sizes[index] + " 1 0px" }
			}, panel.props.children));
		}
		return h("div", {
			ref: rootRef,
			className: cx("gds-resize", isVertical ? "gds-resize--v" : "gds-resize--h", dragging >= 0 && "is-drag", className),
			style
		}, nodes);
	}
	// packages/react/src/components/ScheduleToolbar/ScheduleToolbar.ts
	const SCHEDULE_TOOLBAR_VIEWS = [
		"day",
		"week",
		"month",
		"agenda"
	];
	function ScheduleToolbar(props) {
		const { agendaDays, className, date: dateProp, locale: localeProp, now, view: viewProp, views: viewsProp, weekStart: weekStartProp, onDateChange, onViewChange } = props;
		const view = viewProp || "week";
		const views = viewsProp || SCHEDULE_TOOLBAR_VIEWS;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const locale = useLocale(localeProp);
		const span = agendaDays || 14;
		const day = schedDay(schedDate(dateProp) || /* @__PURE__ */ new Date());
		const labels = {
			agenda: t("schedule.agenda", "Agenda"),
			day: t("schedule.day", "Day"),
			month: t("schedule.month", "Month"),
			week: t("schedule.week", "Week")
		};
		const range = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "short",
			year: "numeric"
		});
		function getTitle() {
			if (view === "day") return new Intl.DateTimeFormat(locale, {
				day: "numeric",
				month: "long",
				weekday: "long",
				year: "numeric"
			}).format(day);
			if (view === "month") return new Intl.DateTimeFormat(locale, {
				month: "long",
				year: "numeric"
			}).format(day);
			if (view === "week") {
				const weekFirst = addDays(day, -((day.getDay() - weekStart + 7) % 7));
				return range.formatRange(weekFirst, addDays(weekFirst, 6));
			}
			return range.formatRange(day, addDays(day, span - 1));
		}
		function getMoved(step) {
			if (view === "day") return addDays(day, step);
			if (view === "week") return addDays(day, 7 * step);
			if (view === "month") return addMonths(day, step);
			return addDays(day, span * step);
		}
		function go(next) {
			onDateChange === null || onDateChange === void 0 || onDateChange(toISO(next));
		}
		function onToday() {
			go(schedDay(schedDate(now) || /* @__PURE__ */ new Date()));
		}
		function onPrevious() {
			go(getMoved(-1));
		}
		function onNext() {
			go(getMoved(1));
		}
		function onValueChange(value) {
			const next = views.find((item) => item === value);
			if (next) onViewChange === null || onViewChange === void 0 || onViewChange(next);
		}
		const title = getTitle();
		const items = views.map((item) => ({
			label: labels[item],
			value: item
		}));
		return h("div", { className: cx("gds-sched-bar", className) }, h(Group, { label: t("schedule.toolbar", "Calendar navigation") }, h(Button, { onClick: onToday }, t("schedule.today", "Today")), h(IconButton, {
			"aria-label": t("schedule.previous", "Previous"),
			icon: "left",
			onClick: onPrevious
		}), h(IconButton, {
			"aria-label": t("schedule.next", "Next"),
			icon: "right",
			onClick: onNext
		})), h("h2", {
			"aria-live": "polite",
			className: "gds-sched-title gds-tnum"
		}, title), h(SegmentedControl, {
			items,
			label: t("schedule.view", "View"),
			value: view,
			onValueChange
		}));
	}
	// packages/react/src/components/SendMatrix/SendMatrix.ts
	const SEND_MATRIX_HIDDEN_WIDTH = 80;
	const SEND_MATRIX_KNOB_WIDTH = 168;
	const SEND_MATRIX_FADER_WIDTH = 216;
	const SEND_MATRIX_ROW_HEAD_WIDTH = 208;
	function hasSendMatrixLevel(level) {
		return level !== void 0 && level !== null;
	}
	function SendMatrix(props) {
		const { className, columns, control: controlType, defaultValue: defaultValueProp, label, master, masterLabel: masterLabelProp, rowActions, rows, unit: unitProp, value: valueProp, onHiddenChange, onMasterChange, onValueChange } = props;
		const defaultValue = defaultValueProp || {};
		const unit = unitProp || "percent";
		const t = useT();
		const isPercent = unit === "percent";
		const faderUnit = isPercent ? "percent" : "db";
		const isKnob = controlType === "knob";
		const low = isPercent ? 0 : -60;
		const high = isPercent ? 100 : 6;
		const step = isPercent ? 1 : .5;
		const [value, setValue] = useControlled(valueProp, defaultValue);
		const columnWidth = isKnob ? SEND_MATRIX_KNOB_WIDTH : SEND_MATRIX_FADER_WIDTH;
		const template = `minmax(208px,240px) ${columns.map((column) => {
			if (column.hidden) return `${SEND_MATRIX_HIDDEN_WIDTH}px`;
			return `minmax(${columnWidth}px,1fr)`;
		}).join(" ")}`;
		const minWidth = SEND_MATRIX_ROW_HEAD_WIDTH + columns.reduce((total, column) => {
			return total + (column.hidden ? SEND_MATRIX_HIDDEN_WIDTH : columnWidth);
		}, 0);
		const masterLabel = masterLabelProp || t("smx.master");
		const tableStyle = {
			"--gds-cols": template,
			gridTemplateColumns: template,
			minWidth: `${minWidth}px`
		};
		function formatLevel(level) {
			if (isPercent) return `${level}%`;
			return audioDb(level, low);
		}
		function getCell(row, column) {
			var _value$row$id$column$, _value$row$id;
			return (_value$row$id$column$ = (_value$row$id = value[row.id]) === null || _value$row$id === void 0 ? void 0 : _value$row$id[column.id]) !== null && _value$row$id$column$ !== void 0 ? _value$row$id$column$ : {
				level: 0,
				on: false
			};
		}
		function patch(row, column, change) {
			const next = {
				...value,
				[row.id]: {
					...value[row.id],
					[column.id]: {
						...getCell(row, column),
						...change
					}
				}
			};
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function getMeter(row, cell, isOff) {
			if (isKnob || !hasSendMatrixLevel(row.level)) return;
			if (isOff) return low;
			const meter = audioSendMeter(row.level, cell.level, faderUnit, -60);
			if (Array.isArray(meter)) return [meter[0], meter[1]];
			return meter;
		}
		function renderControl(controlLabel, level, isOff, onLevelChange, meter) {
			if (isKnob) return h(Knob, {
				"aria-label": controlLabel,
				disabled: isOff,
				format: formatLevel,
				layout: "inline",
				max: high,
				min: low,
				size: "sm",
				step,
				value: level,
				onValueChange: onLevelChange
			});
			return h(Fader, {
				disabled: isOff,
				label: controlLabel,
				meter,
				meterProps: {
					peak: false,
					segments: 24,
					thickness: 6
				},
				orientation: "horizontal",
				unit: faderUnit,
				value: level,
				onValueChange: onLevelChange
			});
		}
		function renderHead(column) {
			const isHidden = Boolean(column.hidden);
			const action = t(isHidden ? "smx.show" : "smx.hide", { column: column.label });
			function onToggleHidden() {
				onHiddenChange === null || onHiddenChange === void 0 || onHiddenChange(column.id, !isHidden);
			}
			return h("div", {
				key: column.id,
				className: cx("gds-smx-c gds-smx-head", isHidden && "is-hidden"),
				role: "columnheader"
			}, column.icon && h(Icon, { name: column.icon }), !isHidden && h("div", { className: "gds-smx-txt" }, h("span", { className: "gds-smx-lab" }, column.label), column.description && h("span", { className: "gds-smx-desc" }, column.description)), isHidden && h("span", { className: "gds-smx-sr" }, column.label), h(IconButton, {
				"aria-label": action,
				icon: isHidden ? "visibility" : "visibility_off",
				size: "sm",
				title: action,
				variant: "ghost",
				onClick: onToggleHidden
			}));
		}
		function renderCell(row, column) {
			if (column.hidden) return h("div", {
				key: column.id,
				className: "gds-smx-c gds-smx-off-col",
				role: "cell"
			});
			const cell = getCell(row, column);
			const controlLabel = t("smx.send", {
				column: column.label,
				row: row.label
			});
			const isOff = !cell.on || Boolean(row.muted);
			const meter = getMeter(row, cell, isOff);
			function onLevelChange(level) {
				patch(row, column, { level });
			}
			function onToggle(isOn) {
				patch(row, column, { on: isOn });
			}
			return h("div", {
				key: column.id,
				className: "gds-smx-c gds-smx-cell",
				role: "cell"
			}, h("div", { className: cx("gds-smx-ctl", isOff && "is-off") }, renderControl(controlLabel, cell.level, isOff, onLevelChange, meter)), h(Toggle, {
				"aria-label": controlLabel,
				icon: cell.on ? "volume_up" : "volume_off",
				pressed: cell.on,
				size: "sm",
				onPressedChange: onToggle
			}));
		}
		function renderRow(row) {
			return h("div", {
				key: row.id,
				className: cx("gds-smx-r", row.muted && "is-muted"),
				role: "row"
			}, h("div", {
				className: "gds-smx-c gds-smx-rowhead",
				role: "rowheader"
			}, row.icon && h("span", {
				"aria-hidden": true,
				className: "gds-smx-tile"
			}, h(Icon, { name: row.icon })), h("div", { className: "gds-smx-txt" }, h("span", { className: "gds-smx-lab" }, row.label), row.description && h("span", { className: "gds-smx-desc" }, row.description), hasSendMatrixLevel(row.level) && h(Meter, {
				className: "gds-smx-lvl",
				label: t("strip.level", { name: row.label }),
				orientation: "horizontal",
				peak: false,
				segments: 24,
				thickness: 4,
				value: row.level
			})), rowActions && h("div", { className: "gds-smx-act" }, rowActions(row))), columns.map((column) => renderCell(row, column)));
		}
		function renderMasterCell(masterValues, column) {
			var _masterValues$column$;
			if (column.hidden) return h("div", {
				key: column.id,
				className: "gds-smx-c gds-smx-off-col",
				role: "cell"
			});
			const controlLabel = t("smx.masterOf", {
				column: column.label,
				master: masterLabel
			});
			function onLevelChange(level) {
				onMasterChange === null || onMasterChange === void 0 || onMasterChange({
					...masterValues,
					[column.id]: level
				});
			}
			return h("div", {
				key: column.id,
				className: "gds-smx-c gds-smx-cell",
				role: "cell"
			}, h("div", { className: "gds-smx-ctl" }, renderControl(controlLabel, (_masterValues$column$ = masterValues[column.id]) !== null && _masterValues$column$ !== void 0 ? _masterValues$column$ : 0, false, onLevelChange)));
		}
		function renderMasterRow(masterValues) {
			return h("div", {
				className: "gds-smx-r gds-smx-master",
				role: "row"
			}, h("div", {
				className: "gds-smx-c gds-smx-rowhead",
				role: "rowheader"
			}, h("span", { className: "gds-smx-lab" }, masterLabel)), columns.map((column) => renderMasterCell(masterValues, column)));
		}
		const hasMaster = master !== void 0 && master !== null;
		return h("div", { className: cx("gds-smx", className) }, h("div", {
			"aria-label": label,
			className: "gds-smx-t",
			role: "table",
			style: tableStyle
		}, h("div", {
			className: "gds-smx-r",
			role: "row"
		}, h("div", {
			className: "gds-smx-c gds-smx-corner",
			role: "columnheader"
		}, t("smx.source")), columns.map(renderHead)), rows.map(renderRow), hasMaster && renderMasterRow(master)));
	}
	// packages/react/src/components/Separator/Separator.ts
	function Separator(props) {
		const { className, orientation } = props;
		const isVertical = orientation === "vertical";
		return h(isVertical ? "span" : "hr", {
			"aria-orientation": isVertical ? "vertical" : void 0,
			className: cx("gds-sep", isVertical && "gds-sep--v", className),
			role: isVertical ? "separator" : void 0
		});
	}
	// packages/react/src/components/Skeleton/Skeleton.ts
	function Skeleton(props) {
		const { className, height, width } = props;
		return h("span", {
			"aria-hidden": true,
			className: cx("gds-skeleton", className),
			style: {
				height,
				width
			}
		});
	}
	// packages/react/src/components/Sortable/Sortable.ts
	const SORTABLE_EDGE = 48;
	function isSortableNeverLocked() {
		return false;
	}
	function getSortableLabel(item) {
		const source = item;
		return String(source.label || source.title || source.id);
	}
	function getSortableDistance(layout, slot, pointerX, pointerY) {
		const centerX = slot.x + slot.width / 2;
		const centerY = slot.y + slot.height / 2;
		if (layout === "vertical") return Math.abs(centerY - pointerY);
		if (layout === "horizontal") return Math.abs(centerX - pointerX);
		return (centerX - pointerX) * (centerX - pointerX) + (centerY - pointerY) * (centerY - pointerY);
	}
	function getSortableStep(key, layout, columns) {
		if (key === "ArrowUp" && layout !== "horizontal") return -columns;
		if (key === "ArrowDown" && layout !== "horizontal") return columns;
		if (key === "ArrowLeft" && layout !== "vertical") return -1;
		if (key === "ArrowRight" && layout !== "vertical") return 1;
		return 0;
	}
	function Sortable(props) {
		const { className, defaultItems: defaultItemsProp, disabled: isDisabled = false, handle: handleProp, itemLabel, items, label, layout: layoutProp, locked, minWidth, renderItem, onItemsChange } = props;
		const defaultItems = defaultItemsProp || [];
		const hasHandle = Boolean(handleProp);
		const layout = layoutProp || "vertical";
		const t = useT();
		const [list, setList] = useControlled(items, defaultItems);
		const baseId = useId();
		const [drag, setDrag] = useState(null);
		const [message, setMessage] = useState("");
		const itemRefs = useRef({});
		const previousRef = useRef({});
		const slotsRef = useRef([]);
		const dragRef = useRef(null);
		const rootRef = useRef(null);
		dragRef.current = drag;
		useHoldGuard(rootRef);
		const getName = itemLabel || getSortableLabel;
		const isLocked = locked || isSortableNeverLocked;
		const firstLocked = list.findIndex(isLocked);
		const maxOver = firstLocked < 0 ? list.length - 1 : firstLocked - 1;
		const order = drag ? moveItem(list, drag.from, drag.over) : list;
		useIsoLayoutEffect(() => {
			const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const next = {};
			const scrollX = window.scrollX;
			const scrollY = window.scrollY;
			for (const [id, element] of Object.entries(itemRefs.current)) {
				const box = element.getBoundingClientRect();
				const isDragged = Boolean(drag && !drag.isKeyboard && String(drag.id) === id);
				const point = getFlipPoint(element, box);
				next[id] = {
					x: point.x + scrollX,
					y: point.y + scrollY
				};
				const previousPoint = previousRef.current[id];
				if (!previousPoint || isReduced || isDragged) continue;
				playFlip(element, previousPoint, next[id]);
			}
			previousRef.current = next;
			if (drag === null || drag === void 0 ? void 0 : drag.isKeyboard) {
				const card = itemRefs.current[String(drag.id)];
				let target = null;
				if (card) target = card.querySelector(".gds-sort-handle") || card;
				if (target && document.activeElement !== target) target.focus({ preventScroll: true });
			}
		});
		function measure() {
			const scrollX = window.scrollX;
			const scrollY = window.scrollY;
			slotsRef.current = list.map((item) => {
				const box = itemRefs.current[String(item.id)].getBoundingClientRect();
				return {
					height: box.height,
					width: box.width,
					x: box.left + scrollX,
					y: box.top + scrollY
				};
			});
		}
		function getTarget(pointerX, pointerY) {
			const slots = slotsRef.current;
			let best = 0;
			let bestDistance = 1e400;
			for (let index = 0; index < slots.length; index++) {
				const distance = getSortableDistance(layout, slots[index], pointerX, pointerY);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = index;
				}
			}
			return Math.min(best, maxOver);
		}
		function commit(from, to, item) {
			if (from === to) {
				setMessage(t("sortable.dropped", { name: getName(item) }));
				return;
			}
			const next = moveItem(list, from, to);
			setList(next);
			onItemsChange === null || onItemsChange === void 0 || onItemsChange(next);
			setMessage(t("sortable.moved", {
				n: list.length,
				name: getName(item),
				pos: to + 1
			}));
		}
		function onItemPointerDown(event, item, index) {
			if (event.button !== 0 || isDisabled) return;
			const isInteractive = event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [data-no-drag]");
			if (!hasHandle && isInteractive) return;
			const startX = event.clientX;
			const startY = event.clientY;
			const pointerId = event.pointerId;
			const card = itemRefs.current[String(item.id)];
			const cardBox = card.getBoundingClientRect();
			const hold = dragHold(event, card, hasHandle);
			let isStarted = false;
			function onMove(moveEvent) {
				if (moveEvent.pointerId !== pointerId) return;
				if (!hold.armed) {
					if (hold.slipped(moveEvent)) stopDrag();
					return;
				}
				if (!isStarted) {
					if (Math.abs(moveEvent.clientX - startX) + Math.abs(moveEvent.clientY - startY) < 5) return;
					isStarted = true;
					measure();
					document.body.classList.add("gds-dragging");
					setMessage(t("sortable.picked", { name: getName(item) }));
				}
				moveEvent.preventDefault();
				if (moveEvent.clientY < SORTABLE_EDGE) window.scrollBy(0, -12);
				else if (moveEvent.clientY > window.innerHeight - SORTABLE_EDGE) window.scrollBy(0, 12);
				const over = getTarget(moveEvent.clientX + window.scrollX, moveEvent.clientY + window.scrollY);
				setDrag({
					from: index,
					height: cardBox.height,
					id: item.id,
					offsetX: startX - cardBox.left,
					offsetY: startY - cardBox.top,
					over,
					width: cardBox.width,
					x: moveEvent.clientX,
					y: moveEvent.clientY
				});
			}
			function stopDrag() {
				window.removeEventListener("pointermove", onMove);
				window.removeEventListener("pointerup", onUp);
				window.removeEventListener("pointercancel", onUp);
				hold.end();
			}
			function onUp(upEvent) {
				if (upEvent.pointerId !== pointerId) return;
				stopDrag();
				document.body.classList.remove("gds-dragging");
				if (!isStarted) return;
				const current = dragRef.current;
				if (current) {
					const to = upEvent.type === "pointercancel" ? current.from : current.over;
					commit(current.from, to, item);
				}
				setDrag(null);
			}
			window.addEventListener("pointermove", onMove, { passive: false });
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);
		}
		function onItemKeyDown(event, item, index) {
			const current = drag;
			const isActivateKey = event.key === " " || event.key === "Enter";
			const isCancelKey = event.key === "Escape" || event.key === "Tab";
			if (isActivateKey) {
				if (event.target !== event.currentTarget) return;
				event.preventDefault();
				if (current === null || current === void 0 ? void 0 : current.isKeyboard) {
					commit(current.from, current.over, item);
					setDrag(null);
				} else {
					measure();
					setDrag({
						from: index,
						id: item.id,
						isKeyboard: true,
						over: index
					});
					setMessage(t("sortable.pickedKeyboard", {
						n: list.length,
						name: getName(item),
						pos: index + 1
					}));
				}
				return;
			}
			if (!(current === null || current === void 0 ? void 0 : current.isKeyboard)) return;
			if (isCancelKey) {
				if (event.key === "Escape") event.preventDefault();
				setDrag(null);
				setMessage(t("sortable.cancelled"));
				return;
			}
			let columns = 1;
			if (layout === "grid") {
				const slots = slotsRef.current;
				columns = slots.filter((slot) => Math.abs(slot.y - slots[0].y) < 1).length || 1;
			}
			const step = getSortableStep(event.key, layout, columns);
			if (!step) return;
			event.preventDefault();
			const over = Math.max(0, Math.min(maxOver, current.over + step));
			setDrag({
				...current,
				over
			});
			setMessage(t("sortable.position", {
				n: list.length,
				name: getName(item),
				pos: over + 1
			}));
		}
		function renderContent(item) {
			if (renderItem) return h("div", { className: "gds-sortable-content" }, renderItem(item));
			return h("div", { className: "gds-sortable-content" }, getName(item));
		}
		function renderItemNode(item) {
			const id = String(item.id);
			const index = list.findIndex((candidate) => candidate.id === item.id);
			let activeDrag = null;
			if (drag && drag.id === item.id) activeDrag = drag;
			function setRef(element) {
				if (element) itemRefs.current[id] = element;
				else delete itemRefs.current[id];
			}
			function onPointerDown(event) {
				onItemPointerDown(event, item, index);
			}
			function onKeyDown(event) {
				onItemKeyDown(event, item, index);
			}
			if (isLocked(item)) return h("li", {
				key: id,
				ref: setRef,
				className: "gds-sortable-item is-locked"
			}, hasHandle && h("span", {
				"aria-label": t("sortable.locked"),
				className: "gds-sort-handle",
				role: "img"
			}, h(Icon, { name: "lock" })), renderContent(item));
			let stateClass = "";
			if (activeDrag) stateClass = activeDrag.isKeyboard ? "is-lifted" : "is-placeholder";
			const handlers = {
				"aria-describedby": baseId + "help",
				"aria-pressed": (activeDrag === null || activeDrag === void 0 ? void 0 : activeDrag.isKeyboard) ? true : void 0,
				"aria-roledescription": t("sortable.item"),
				tabIndex: isDisabled ? -1 : 0,
				onKeyDown,
				onPointerDown
			};
			return h("li", {
				...hasHandle ? {} : handlers,
				key: id,
				ref: setRef,
				className: cx("gds-sortable-item", stateClass, !hasHandle && "gds-sortable-grab")
			}, hasHandle && h("button", {
				...handlers,
				"aria-label": t("sortable.reorder", { name: getName(item) }),
				className: "gds-sort-handle",
				type: "button"
			}, h(Icon, { name: "grip" })), renderContent(item));
		}
		let pointerDrag = null;
		let style;
		if (drag && !drag.isKeyboard) pointerDrag = drag;
		if (layout === "grid") style = { "--gds-min": (minWidth || 160) + "px" };
		const ghostItem = pointerDrag ? list[pointerDrag.from] : null;
		return h("div", {
			ref: rootRef,
			className: cx("gds-sortable", "gds-sortable--" + layout, className),
			style
		}, h("p", {
			className: "gds-sr",
			id: baseId + "help"
		}, t("sortable.help")), h("ul", {
			"aria-label": label,
			className: "gds-sortable-list"
		}, order.map(renderItemNode)), ghostItem && pointerDrag && h("div", {
			"aria-hidden": true,
			className: "gds-sort-ghost",
			style: {
				height: pointerDrag.height,
				left: pointerDrag.x - pointerDrag.offsetX,
				top: pointerDrag.y - pointerDrag.offsetY,
				width: pointerDrag.width
			}
		}, h("div", { className: "gds-sortable-item" }, hasHandle && h("span", { className: "gds-sort-handle" }, h(Icon, { name: "grip" })), renderContent(ghostItem))), h("div", {
			"aria-live": "assertive",
			className: "gds-sr"
		}, message));
	}
	// packages/react/src/components/Sparkline/Sparkline.ts
	const SPARKLINE_PADDING = 3;
	function Sparkline(props) {
		const { className, data: dataProp, format, height, label, locale: localeProp, showLast } = props;
		const data = dataProp || [];
		const t = useT();
		const locale = useLocale(localeProp);
		const svgRef = useRef(null);
		const width = chartsWidth(svgRef);
		const chartHeight = height || 32;
		const formatValue = format || chartsFormat(locale);
		const low = Math.min(...data);
		const high = Math.max(...data);
		const span = high - low || 1;
		const count = data.length;
		const last = data[count - 1];
		const prefix = label ? label + ": " : "";
		let text = t("charts.noData");
		function getPointX(index) {
			if (count < 2) return SPARKLINE_PADDING;
			return SPARKLINE_PADDING + index * (width - 6) / (count - 1);
		}
		function getPointY(value) {
			if (high === low) return chartHeight / 2;
			return chartHeight - SPARKLINE_PADDING - (value - low) / span * (chartHeight - 6);
		}
		const path = data.map((value, index) => {
			return (index === 0 ? "M" : "L") + getPointX(index).toFixed(1) + " " + getPointY(value).toFixed(1);
		}).join("");
		if (count) text = t("charts.sparkline", {
			highest: formatValue(high),
			last: formatValue(last),
			lowest: formatValue(low),
			n: count
		});
		const hasWidth = width > 0;
		const hasPoints = count > 0;
		const lastText = hasPoints ? formatValue(last) : "";
		return h("span", {
			"aria-label": prefix + text,
			className: cx("gds-spark", className),
			role: "img"
		}, h("svg", {
			ref: svgRef,
			"aria-hidden": true,
			className: "gds-spark-svg",
			height: chartHeight
		}, hasWidth && hasPoints && h(react.Fragment, null, h("path", {
			className: "gds-spark-line",
			d: path
		}), showLast && h("rect", {
			fill: "var(--gds-ink)",
			height: 5,
			width: 5,
			x: getPointX(count - 1) - 2.5,
			y: getPointY(last) - 2.5
		}))), showLast && hasPoints && h("span", {
			"aria-hidden": true,
			className: "gds-spark-val"
		}, lastText));
	}
	// packages/react/src/components/Spectrum/Spectrum.ts
	function getSpectrumFrequency(frequency) {
		if (frequency >= 1e3) return `${(frequency / 1e3).toFixed(1)} kHz`;
		return `${Math.round(frequency)} Hz`;
	}
	function Spectrum(props) {
		var _ref, _live$bins, _live$rate;
		const { analyser, bands, bins: binsProp, className, fMax, fMin, height, label, max: maxProp, min: minProp, mode, sampleRate } = props;
		const t = useT();
		const min = minProp !== null && minProp !== void 0 ? minProp : -80;
		const max = maxProp !== null && maxProp !== void 0 ? maxProp : 0;
		const isLine = mode === "line";
		const [live, setLive] = useState(null);
		const rootRef = useRef(null);
		useEffect(() => {
			if (!analyser) {
				setLive(null);
				return;
			}
			const element = rootRef.current;
			if (!element) return;
			const source = analyser;
			const buffer = new Float32Array(source.frequencyBinCount);
			let frameId = 0;
			function frame() {
				source.getFloatFrequencyData(buffer);
				setLive({
					bins: Array.from(buffer),
					rate: source.context.sampleRate
				});
				frameId = requestAnimationFrame(frame);
			}
			const unobserve = audioVisible(element, (isVisible) => {
				if (isVisible && !frameId) frameId = requestAnimationFrame(frame);
				if (!isVisible && frameId) {
					cancelAnimationFrame(frameId);
					frameId = 0;
				}
			});
			return () => {
				unobserve();
				cancelAnimationFrame(frameId);
			};
		}, [analyser]);
		const fallbackRate = sampleRate || 48e3;
		const bins = (_ref = (_live$bins = live === null || live === void 0 ? void 0 : live.bins) !== null && _live$bins !== void 0 ? _live$bins : binsProp) !== null && _ref !== void 0 ? _ref : [];
		const rate = (_live$rate = live === null || live === void 0 ? void 0 : live.rate) !== null && _live$rate !== void 0 ? _live$rate : fallbackRate;
		const minFrequency = fMin || 20;
		const maxFrequency = Math.min(fMax || 2e4, rate / 2);
		const count = bands || (isLine ? 120 : 48);
		const values = bins.length > 1 ? audioBands(bins, rate, count, minFrequency, maxFrequency, min) : [];
		const span = Math.log(maxFrequency / minFrequency);
		const hasValues = values.length > 0;
		let highest = 0;
		for (let index = 0; index < values.length; index++) if (values[index] > values[highest]) highest = index;
		function getX(frequency) {
			return Math.log(frequency / minFrequency) / span;
		}
		function getFraction(level) {
			return audioClamp((level - min) / (max - min), 0, 1);
		}
		const peakFrequency = hasValues ? minFrequency * Math.pow(maxFrequency / minFrequency, (highest + .5) / count) : 0;
		let summary = t("spectrum.none");
		if (hasValues && values[highest] > min) summary = t("spectrum.peak", {
			freq: getSpectrumFrequency(peakFrequency),
			level: audioDb(values[highest], min - 1)
		});
		const frequencies = [
			100,
			1e3,
			1e4
		].filter((frequency) => frequency > minFrequency && frequency < maxFrequency);
		const rows = [];
		for (let level = max; level >= min; level -= 20) rows.push(level);
		function formatPoint(level, index) {
			return `${((index + .5) / count * 1e3).toFixed(1)},${((1 - getFraction(level)) * 100).toFixed(2)}`;
		}
		function renderBar(level, index) {
			const fraction = getFraction(level) * 100;
			return h("rect", {
				key: index,
				className: "gds-spec-bar",
				height: fraction.toFixed(2),
				width: (1e3 / count - 1.5).toFixed(2),
				x: (index * 1e3 / count + .75).toFixed(2),
				y: (100 - fraction).toFixed(2)
			});
		}
		function renderShape() {
			if (!isLine) return values.map(renderBar);
			if (!hasValues) return null;
			return h("polyline", {
				className: "gds-spec-line",
				fill: "none",
				points: values.map(formatPoint).join(" ")
			});
		}
		function renderRowLabel(level) {
			return h("span", {
				key: level,
				style: { top: `${(1 - getFraction(level)) * 100}%` }
			}, level);
		}
		function renderRowLine(level) {
			const y = (1 - getFraction(level)) * 100;
			return h("line", {
				key: `y${level}`,
				className: "gds-spec-grid",
				x1: 0,
				x2: 1e3,
				y1: y,
				y2: y
			});
		}
		function renderFreqLine(frequency) {
			const x = getX(frequency) * 1e3;
			return h("line", {
				key: `x${frequency}`,
				className: "gds-spec-grid",
				x1: x,
				x2: x,
				y1: 0,
				y2: 100
			});
		}
		function renderFreqLabel(frequency) {
			return h("span", {
				key: frequency,
				style: { left: `${getX(frequency) * 100}%` }
			}, frequency >= 1e3 ? `${frequency / 1e3}k` : frequency);
		}
		const style = { "--gds-height": `${height || 160}px` };
		const shape = renderShape();
		return h("div", {
			ref: rootRef,
			"aria-label": t("spectrum.summary", {
				label: label || t("spectrum.label"),
				summary
			}),
			className: cx("gds-spec", className),
			role: "img",
			style
		}, h("div", {
			"aria-hidden": true,
			className: "gds-spec-y"
		}, rows.map(renderRowLabel)), h("div", {
			"aria-hidden": true,
			className: "gds-spec-plot"
		}, h("svg", {
			focusable: "false",
			preserveAspectRatio: "none",
			viewBox: "0 0 1000 100"
		}, rows.map(renderRowLine), frequencies.map(renderFreqLine), shape)), h("div", {
			"aria-hidden": true,
			className: "gds-spec-x"
		}, frequencies.map(renderFreqLabel)));
	}
	// packages/react/src/components/Stat/Stat.ts
	const STAT_ICON = {
		down: "arrow_downward",
		flat: "remove",
		up: "arrow_upward"
	};
	function getStatTone(trend, good) {
		if (trend === "flat") return "neutral";
		if (trend === good) return "success";
		return "danger";
	}
	function Stat(props) {
		const { caption, className, delta, good: goodProp, label, sparkline, tone, trend: trendProp, value } = props;
		const good = goodProp || "up";
		const trend = trendProp || "flat";
		const t = useT();
		const statTone = tone || getStatTone(trend, good);
		const direction = {
			down: t("extras.stat.down", "Down"),
			flat: t("extras.stat.flat", "No change"),
			up: t("extras.stat.up", "Up")
		}[trend];
		return h("div", { className: cx("gds-card gds-stat", className) }, h("p", { className: "gds-stat-label" }, label), h("div", { className: "gds-stat-value" }, value), (delta || caption) && h("div", { className: "gds-stat-meta" }, delta && h(Badge, { tone: statTone }, h(Icon, {
			name: STAT_ICON[trend],
			size: 12
		}), h("span", { className: "gds-sr" }, direction + " "), delta), caption && h("span", { className: "gds-stat-caption" }, caption)), sparkline && h("div", { className: "gds-stat-spark" }, sparkline));
	}
	// packages/react/src/components/Stepper/Stepper.ts
	function getStepperState(step, index, current) {
		if (step.error) return "error";
		if (index < current) return "complete";
		if (index === current) return "current";
		return "upcoming";
	}
	function renderStepperMark(state, index) {
		if (state === "complete") return h(Icon, { name: "check" });
		if (state === "error") return h(Icon, { name: "danger" });
		return index + 1;
	}
	function Stepper(props) {
		const { className, current: currentProp, label, orientation, steps: stepsProp, onStepClick } = props;
		const steps = stepsProp || [];
		const t = useT();
		const current = currentProp || 0;
		function renderStep(step, index) {
			const state = getStepperState(step, index, current);
			const isCurrent = index === current;
			const isComplete = state === "complete";
			const isError = state === "error";
			const statusKey = isError ? "stepper.error" : "stepper.complete";
			const body = [h("span", {
				key: "i",
				className: "gds-step-mark gds-tnum"
			}, renderStepperMark(state, index)), h("span", {
				key: "t",
				className: "gds-step-text"
			}, h("span", { className: "gds-step-label" }, step.label), step.description && h("span", { className: "gds-step-desc" }, step.description), (isComplete || isError) && h("span", { className: "gds-sr" }, t(statusKey)))];
			function onClick() {
				onStepClick === null || onStepClick === void 0 || onStepClick(index);
			}
			function renderContent() {
				if (onStepClick && index < current) return h("button", {
					className: "gds-step-in",
					type: "button",
					onClick
				}, body);
				return h("div", { className: "gds-step-in" }, body);
			}
			return h("li", {
				key: index,
				"aria-current": isCurrent ? "step" : void 0,
				className: cx("gds-step", `is-${state}`, isError && isCurrent && "is-current")
			}, renderContent());
		}
		return h("ol", {
			"aria-label": label,
			className: cx("gds-stepper", orientation === "vertical" && "gds-stepper--v", className)
		}, steps.map(renderStep));
	}
	// packages/react/src/components/TabBar/TabBar.ts
	function getTabBarCount(count) {
		if (count > 99) return "99+";
		return String(count);
	}
	function getTabBarTarget(key, elements, index) {
		if (key === "ArrowRight") return elements[(index + 1) % elements.length];
		if (key === "ArrowLeft") return elements[(index - 1 + elements.length) % elements.length];
		if (key === "Home") return elements[0];
		if (key === "End") return elements[elements.length - 1];
		return null;
	}
	function TabBar(props) {
		var _items$, _enabledItems$find;
		const { className, defaultValue, fixed, items: itemsProp, label, value: valueProp, onValueChange } = props;
		const items = itemsProp || [];
		const shownItems = items.slice(0, 5);
		const t = useT();
		const link = react.useContext(LinkCtx);
		const [value, setValue] = useControlled(valueProp, defaultValue !== null && defaultValue !== void 0 ? defaultValue : (_items$ = items[0]) === null || _items$ === void 0 ? void 0 : _items$.value);
		const enabledItems = shownItems.filter((item) => !item.disabled);
		const tabStop = (_enabledItems$find = enabledItems.find((item) => item.value === value)) !== null && _enabledItems$find !== void 0 ? _enabledItems$find : enabledItems[0];
		function onSelect(next) {
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function onKeyDown(event) {
			const elements = Array.from(event.currentTarget.querySelectorAll(".gds-mob-tab:not(:disabled)"));
			const index = elements.findIndex((element) => {
				return element === document.activeElement;
			});
			const target = getTabBarTarget(event.key, elements, index);
			if (!target) return;
			event.preventDefault();
			target.focus();
		}
		function renderItem(item) {
			var _item$badge;
			const isOn = item.value === value;
			const badge = (_item$badge = item.badge) !== null && _item$badge !== void 0 ? _item$badge : 0;
			const count = badge > 0 ? badge : 0;
			function onClick(event) {
				var _item$onClick;
				if (!item.href || !isModifiedClick(event)) onSelect(item.value);
				(_item$onClick = item.onClick) === null || _item$onClick === void 0 || _item$onClick.call(item, event);
			}
			const itemProps = {
				"aria-current": isOn ? "page" : void 0,
				"aria-label": count ? `${item.label}, ${item.badgeLabel || count}` : void 0,
				className: cx("gds-mob-tab", isOn && "is-on"),
				disabled: item.disabled,
				tabIndex: item === tabStop ? 0 : -1,
				onClick
			};
			const inner = [h("span", {
				key: "i",
				className: "gds-mob-tab-icon"
			}, renderIcon(item.icon, 24), count > 0 && h("span", {
				"aria-hidden": true,
				className: "gds-mob-tab-badge"
			}, getTabBarCount(count))), h("span", {
				key: "l",
				className: "gds-mob-tab-label"
			}, item.label)];
			let control;
			if (item.href && !(link && item.disabled)) control = renderLink(link, {
				href: item.href,
				...itemProps
			}, inner);
			else control = h("button", {
				type: "button",
				...itemProps
			}, inner);
			return h("li", {
				key: item.value,
				className: "gds-mob-tabs-item"
			}, control);
		}
		return h("nav", {
			"aria-label": label || t("mobile.tabbar.label", "Main navigation"),
			className: cx("gds-mob-tabbar", fixed === false && "is-static", className),
			onKeyDown
		}, h("ul", { className: "gds-mob-tabs" }, shownItems.map(renderItem)));
	}
	// packages/react/src/components/ToggleGroup/ToggleGroup.ts
	function getToggleGroupValues(value) {
		if (Array.isArray(value)) return value;
		return [];
	}
	function ToggleGroup(props) {
		var _props$defaultValue;
		const { className, items: itemsProp, label, size: sizeProp } = props;
		const items = itemsProp || [];
		const size = sizeProp || "md";
		const isMultiple = props.type !== "single";
		const fallback = isMultiple ? [] : null;
		const [value, setValue] = useControlled(props.value, (_props$defaultValue = props.defaultValue) !== null && _props$defaultValue !== void 0 ? _props$defaultValue : fallback);
		function isOn(itemValue) {
			if (isMultiple) return getToggleGroupValues(value).includes(itemValue);
			return value === itemValue;
		}
		function toggle(itemValue) {
			var _props$onValueChange2;
			if (props.type === "single") {
				var _props$onValueChange;
				const nextValue = isOn(itemValue) ? null : itemValue;
				setValue(nextValue);
				(_props$onValueChange = props.onValueChange) === null || _props$onValueChange === void 0 || _props$onValueChange.call(props, nextValue);
				return;
			}
			const current = getToggleGroupValues(value);
			let nextValue = current.concat(itemValue);
			if (isOn(itemValue)) nextValue = current.filter((currentValue) => currentValue !== itemValue);
			setValue(nextValue);
			(_props$onValueChange2 = props.onValueChange) === null || _props$onValueChange2 === void 0 || _props$onValueChange2.call(props, nextValue);
		}
		function renderItem(item) {
			function onClick() {
				toggle(item.value);
			}
			return h("button", {
				key: item.value,
				"aria-label": item.label ? void 0 : item["aria-label"],
				"aria-pressed": isOn(item.value),
				className: cx("gds-btn gds-toggle", `gds-btn--${size}`, !item.label && "gds-btn--icon"),
				disabled: item.disabled,
				type: "button",
				onClick
			}, item.icon && h(Icon, { name: item.icon }), item.label);
		}
		return h("div", {
			"aria-label": label,
			className: cx("gds-group", className),
			role: "group"
		}, items.map(renderItem));
	}
	// packages/react/src/components/Table/Table.ts
	const TableEmpty = createPart("TableEmpty");
	const TABLE_BARS_OFF = {
		top: 0,
		yTrack: 0,
		yThumb: 0,
		yPos: 0,
		xTrack: 0,
		xThumb: 0,
		xPos: 0
	};
	const TABLE_BAR_SIZE = 8;
	const TABLE_BAR_MIN_THUMB = 24;
	function getTableBars(element) {
		var _element$querySelecto, _element$querySelecto2;
		const top = (_element$querySelecto = (_element$querySelecto2 = element.querySelector("thead")) === null || _element$querySelecto2 === void 0 ? void 0 : _element$querySelecto2.getBoundingClientRect().height) !== null && _element$querySelecto !== void 0 ? _element$querySelecto : 0;
		const yRange = element.scrollHeight - element.clientHeight;
		const xRange = element.scrollWidth - element.clientWidth;
		const hasY = yRange > 1;
		const hasX = xRange > 1;
		const yTrack = Math.max(0, element.clientHeight - top - (hasX ? TABLE_BAR_SIZE : 0));
		const xTrack = Math.max(0, element.clientWidth - (hasY ? TABLE_BAR_SIZE : 0));
		const yThumb = hasY ? Math.min(yTrack, Math.max(TABLE_BAR_MIN_THUMB, yTrack * (element.clientHeight - top) / (element.scrollHeight - top))) : 0;
		const xThumb = hasX ? Math.min(xTrack, Math.max(TABLE_BAR_MIN_THUMB, xTrack * element.clientWidth / element.scrollWidth)) : 0;
		return {
			top: Math.round(top),
			yTrack: Math.round(yTrack),
			yThumb: Math.round(yThumb),
			yPos: hasY ? Math.round((yTrack - yThumb) * element.scrollTop / yRange) : 0,
			xTrack: Math.round(xTrack),
			xThumb: Math.round(xThumb),
			xPos: hasX ? Math.round((xTrack - xThumb) * element.scrollLeft / xRange) : 0
		};
	}
	function isSameTableBars(first, second) {
		return first.top === second.top && first.yTrack === second.yTrack && first.yThumb === second.yThumb && first.yPos === second.yPos && first.xTrack === second.xTrack && first.xThumb === second.xThumb && first.xPos === second.xPos;
	}
	const TABLE_CONTEXT = react.createContext(null);
	const TABLE_ARIA_SORT = {
		asc: "ascending",
		desc: "descending"
	};
	const TABLE_MIN_WIDTH = 48;
	const TABLE_OVERSCAN = 6;
	const TABLE_SELECT_WIDTH = 40;
	const TABLE_VIEWPORT_HEIGHT = 400;
	function isTableRowId(value) {
		return typeof value === "string" || typeof value === "number";
	}
	function getTableRowId(row, index) {
		const { id } = row;
		if (isTableRowId(id)) return id;
		return index;
	}
	function getTableMinWidth(column) {
		var _column$minWidth;
		return (_column$minWidth = column.minWidth) !== null && _column$minWidth !== void 0 ? _column$minWidth : TABLE_MIN_WIDTH;
	}
	function getTableMaxWidth(column) {
		var _column$maxWidth;
		return (_column$maxWidth = column.maxWidth) !== null && _column$maxWidth !== void 0 ? _column$maxWidth : 1e400;
	}
	function getTableSortValue(row, column, key) {
		if (column === null || column === void 0 ? void 0 : column.sortValue) return column.sortValue(row);
		return row[key];
	}
	function compareTableValues(first, second) {
		if (typeof first === "number" && typeof second === "number") return first - second;
		return String(first).localeCompare(String(second), void 0, { numeric: true });
	}
	function getTableCellContent(column, row) {
		if (column.render) return column.render(row);
		return row[column.key];
	}
	function getTableHeaderWidths(root, shouldRound) {
		const widths = {};
		const headers = root.querySelectorAll("thead th[data-col]");
		for (const header of headers) {
			var _header$getAttribute;
			const key = (_header$getAttribute = header.getAttribute("data-col")) !== null && _header$getAttribute !== void 0 ? _header$getAttribute : "";
			const { width } = header.getBoundingClientRect();
			widths[key] = shouldRound ? Math.round(width) : width;
		}
		return widths;
	}
	function getTableResizeWidth(key, current, step, column) {
		const max = getTableMaxWidth(column);
		if (key === "ArrowRight") return current + step;
		if (key === "ArrowLeft") return current - step;
		if (key === "Home") return getTableMinWidth(column);
		if (key === "End" && max !== 1e400) return max;
		return null;
	}
	function getTableSingleValue(value) {
		return Array.isArray(value) ? void 0 : value;
	}
	function getTableMultiValue(value) {
		return Array.isArray(value) ? value : void 0;
	}
	function renderTableCheckBox() {
		return h("span", {
			"aria-hidden": true,
			className: "gds-check-box"
		}, h(Icon, {
			className: "gds-check-mark",
			name: "check",
			size: 12
		}), h("span", { className: "gds-check-dash" }));
	}
	function Table(props) {
		const { caption, children, className, columns: columnsProp, defaultSelected: defaultSelectedProp, defaultSort, maxHeight, resizable: resizableProp, rows: rowsProp, selectable, selected: selectedProp, stickyHeader: stickyHeaderProp, toolbar, virtual: virtualProp, onColumnResize, onSelectionChange } = props;
		const columns = columnsProp || [];
		const rows = rowsProp || [];
		const defaultSelected = defaultSelectedProp || [];
		const isResizable = Boolean(resizableProp);
		const hasStickyHeader = Boolean(stickyHeaderProp);
		const isVirtual = Boolean(virtualProp);
		const t = useT();
		const empty = findPart(children, TableEmpty);
		const isSticky = hasStickyHeader || isVirtual;
		const [sort, setSort] = useState(defaultSort || null);
		const [selected, setControlledSelected] = useControlled(selectedProp, defaultSelected);
		const [widths, setWidths] = useState({});
		const [autoWidths, setAutoWidths] = useState({});
		const [firstRow, setFirstRow] = useState(0);
		const [activeRow, setActiveRow] = useState(0);
		const [metrics, setMetrics] = useState({
			headerHeight: 36,
			rowHeight: 36,
			viewportHeight: TABLE_VIEWPORT_HEIGHT
		});
		const [bars, setBars] = useState(TABLE_BARS_OFF);
		const selectAllRef = useRef(null);
		const barDragRef = useRef(null);
		const wrapperRef = useRef(null);
		const dragRef = useRef(null);
		const pendingFocusRef = useRef(null);
		const focusTriesRef = useRef(0);
		const ids = react.useMemo(() => rows.map(getTableRowId), [rows]);
		const selectedSet = react.useMemo(() => new Set(selected), [selected]);
		const selectedCount = ids.filter((id) => selectedSet.has(id)).length;
		const hasRows = ids.length > 0;
		const isEveryRowSelected = selectedCount === ids.length;
		const isAllSelected = hasRows && isEveryRowSelected;
		const isSomeSelected = selectedCount > 0 && !isAllSelected;
		useEffect(() => {
			if (selectAllRef.current) selectAllRef.current.indeterminate = isSomeSelected;
		}, [isSomeSelected]);
		function setSelected(nextSelected) {
			setControlledSelected(nextSelected);
			onSelectionChange === null || onSelectionChange === void 0 || onSelectionChange(nextSelected);
		}
		function clearSelection() {
			setSelected([]);
		}
		function toggleRow(id) {
			if (selectedSet.has(id)) {
				setSelected(selected.filter((selectedId) => selectedId !== id));
				return;
			}
			setSelected(selected.concat(id));
		}
		function sortBy(key) {
			if (sort === null || sort.key !== key) {
				setSort({
					dir: "asc",
					key
				});
				return;
			}
			if (sort.dir === "asc") {
				setSort({
					dir: "desc",
					key
				});
				return;
			}
			setSort(null);
		}
		const shown = react.useMemo(() => {
			const entries = rows.map((row, index) => ({
				id: ids[index],
				row
			}));
			if (sort) {
				const column = columns.find((item) => item.key === sort.key);
				entries.sort((first, second) => {
					const diff = compareTableValues(getTableSortValue(first.row, column, sort.key), getTableSortValue(second.row, column, sort.key));
					return sort.dir === "asc" ? diff : -diff;
				});
			}
			return entries;
		}, [
			rows,
			ids,
			columns,
			sort
		]);
		const rowCount = shown.length;
		const columnSpan = columns.length + (selectable ? 1 : 0);
		const { headerHeight, rowHeight, viewportHeight } = metrics;
		function measure() {
			const element = wrapperRef.current;
			if (!element) return { ...widths };
			return {
				...widths,
				...getTableHeaderWidths(element, false)
			};
		}
		useIsoLayoutEffect(() => {
			if (!isResizable || !wrapperRef.current) return;
			const element = wrapperRef.current;
			function readWidths() {
				setAutoWidths(getTableHeaderWidths(element, true));
			}
			readWidths();
			if (typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(readWidths);
			observer.observe(element);
			return () => {
				observer.disconnect();
			};
		}, [isResizable, columns.length]);
		function setWidth(key, width, baseWidths) {
			setWidths({
				...baseWidths,
				[key]: width
			});
		}
		function onDragStart(event, column) {
			if (event.button !== 0) return;
			event.preventDefault();
			const baseWidths = measure();
			event.currentTarget.setPointerCapture(event.pointerId);
			dragRef.current = {
				baseWidths,
				key: column.key,
				lastWidth: baseWidths[column.key],
				pointerId: event.pointerId,
				startWidth: baseWidths[column.key],
				startX: event.clientX
			};
			setWidths(baseWidths);
			event.currentTarget.classList.add("is-active");
		}
		function onDragMove(event, column) {
			const drag = dragRef.current;
			if (!drag) return;
			if (drag.pointerId !== event.pointerId) return;
			const nextWidth = drag.startWidth + event.clientX - drag.startX;
			const lower = Math.min(getTableMinWidth(column), drag.startWidth);
			const upper = Math.min(getTableMaxWidth(column), nextWidth);
			drag.lastWidth = Math.round(Math.max(lower, upper));
			setWidth(drag.key, drag.lastWidth, drag.baseWidths);
		}
		function onDragEnd(event) {
			const drag = dragRef.current;
			if (!drag) return;
			if (drag.pointerId !== event.pointerId) return;
			dragRef.current = null;
			event.currentTarget.classList.remove("is-active");
			if (drag.lastWidth !== Math.round(drag.startWidth)) onColumnResize === null || onColumnResize === void 0 || onColumnResize(drag.key, drag.lastWidth);
		}
		function onResizeKeyDown(event, column) {
			const baseWidths = measure();
			const current = Math.round(baseWidths[column.key]);
			const step = event.shiftKey ? 50 : 10;
			const resizeWidth = getTableResizeWidth(event.key, current, step, column);
			if (resizeWidth === null) return;
			event.preventDefault();
			const min = getTableMinWidth(column);
			const max = getTableMaxWidth(column);
			const width = Math.max(min, Math.min(max, resizeWidth));
			setWidth(column.key, width, baseWidths);
			if (width !== current) onColumnResize === null || onColumnResize === void 0 || onColumnResize(column.key, width);
		}
		let start = 0;
		let end = rowCount;
		let tabbableRow = -1;
		if (isVirtual) {
			const lastVisible = Math.ceil(viewportHeight / rowHeight);
			const first = Math.min(firstRow, Math.max(0, rowCount - 1));
			start = Math.max(0, first - TABLE_OVERSCAN);
			end = Math.min(rowCount, first + lastVisible + TABLE_OVERSCAN + 1);
			tabbableRow = Math.max(start, Math.min(end - 1, activeRow));
		}
		useIsoLayoutEffect(() => {
			var _header$getBoundingCl;
			const element = wrapperRef.current;
			if (!isVirtual || !element) return;
			const row = element.querySelector("tbody tr[data-index]");
			const header = element.querySelector("thead");
			const next = {
				headerHeight: (_header$getBoundingCl = header === null || header === void 0 ? void 0 : header.getBoundingClientRect().height) !== null && _header$getBoundingCl !== void 0 ? _header$getBoundingCl : headerHeight,
				rowHeight: (row === null || row === void 0 ? void 0 : row.getBoundingClientRect().height) || rowHeight,
				viewportHeight: element.clientHeight || viewportHeight
			};
			const hasRowChanged = Math.abs(next.rowHeight - rowHeight) > .5;
			const hasHeaderChanged = Math.abs(next.headerHeight - headerHeight) > .5;
			const hasViewportChanged = next.viewportHeight !== viewportHeight;
			if (hasRowChanged || hasHeaderChanged || hasViewportChanged) setMetrics(next);
		});
		useEffect(() => {
			const element = wrapperRef.current;
			if (!isVirtual || !element || typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(() => {
				setMetrics((current) => {
					const height = element.clientHeight;
					if (height !== 0 && height !== current.viewportHeight) return {
						...current,
						viewportHeight: height
					};
					return current;
				});
			});
			observer.observe(element);
			return () => {
				observer.disconnect();
			};
		}, [isVirtual]);
		function readBars() {
			const element = wrapperRef.current;
			if (!isSticky || !element) return;
			const next = getTableBars(element);
			setBars((current) => isSameTableBars(current, next) ? current : next);
		}
		useIsoLayoutEffect(readBars);
		useEffect(() => {
			const element = wrapperRef.current;
			const table = element === null || element === void 0 ? void 0 : element.querySelector("table");
			if (!isSticky || !element || !table || typeof ResizeObserver === "undefined") return;
			const observer = new ResizeObserver(readBars);
			observer.observe(element);
			observer.observe(table);
			return () => {
				observer.disconnect();
			};
		}, [isSticky]);
		function onBarTrackDown(event, axis) {
			const element = wrapperRef.current;
			if (event.button !== 0 || event.target !== event.currentTarget || !element) return;
			const box = event.currentTarget.getBoundingClientRect();
			const isY = axis === "y";
			const direction = (isY ? event.clientY - box.top : event.clientX - box.left) < (isY ? bars.yPos : bars.xPos) ? -1 : 1;
			if (isY) element.scrollTop += direction * (element.clientHeight - bars.top);
			else element.scrollLeft += direction * element.clientWidth;
		}
		function onBarThumbDown(event, axis) {
			const element = wrapperRef.current;
			if (event.button !== 0 || !element) return;
			event.preventDefault();
			event.currentTarget.setPointerCapture(event.pointerId);
			barDragRef.current = {
				axis,
				pointer: axis === "y" ? event.clientY : event.clientX,
				scroll: axis === "y" ? element.scrollTop : element.scrollLeft
			};
		}
		function onBarThumbMove(event) {
			const element = wrapperRef.current;
			const drag = barDragRef.current;
			if (!drag || !element) return;
			const isY = drag.axis === "y";
			const free = isY ? bars.yTrack - bars.yThumb : bars.xTrack - bars.xThumb;
			const range = isY ? element.scrollHeight - element.clientHeight : element.scrollWidth - element.clientWidth;
			const delta = (isY ? event.clientY : event.clientX) - drag.pointer;
			if (free <= 0) return;
			if (isY) element.scrollTop = drag.scroll + delta * range / free;
			else element.scrollLeft = drag.scroll + delta * range / free;
		}
		function onBarThumbUp() {
			barDragRef.current = null;
		}
		function renderBar(axis) {
			const isY = axis === "y";
			const thumb = isY ? bars.yThumb : bars.xThumb;
			if (thumb === 0) return null;
			const pos = isY ? bars.yPos : bars.xPos;
			const track = isY ? bars.yTrack : bars.xTrack;
			return h("div", {
				"aria-hidden": true,
				className: cx("gds-table-bar", isY ? "is-y" : "is-x"),
				style: isY ? {
					top: bars.top,
					height: track
				} : { width: track },
				onPointerDown: (event) => onBarTrackDown(event, axis)
			}, h("div", {
				className: "gds-table-thumb",
				style: isY ? {
					height: thumb,
					transform: `translateY(${pos}px)`
				} : {
					width: thumb,
					transform: `translateX(${pos}px)`
				},
				onPointerDown: (event) => onBarThumbDown(event, axis),
				onPointerMove: onBarThumbMove,
				onPointerUp: onBarThumbUp,
				onPointerCancel: onBarThumbUp
			}));
		}
		useEffect(() => {
			const target = pendingFocusRef.current;
			if (target === null || !wrapperRef.current) return;
			const element = wrapperRef.current.querySelector(`tr[data-index="${target}"]`);
			if (element) {
				pendingFocusRef.current = null;
				element.focus({ preventScroll: true });
				return;
			}
			focusTriesRef.current += 1;
			if (focusTriesRef.current > 3) pendingFocusRef.current = null;
		});
		function onScroll(event) {
			readBars();
			if (!isVirtual) return;
			const row = Math.floor(event.currentTarget.scrollTop / rowHeight);
			if (row !== firstRow) setFirstRow(row);
		}
		function scrollToRow(index) {
			const element = wrapperRef.current;
			if (!element) return;
			let nextScrollTop = element.scrollTop;
			const rowTop = index * rowHeight;
			const rowBottom = headerHeight + (index + 1) * rowHeight;
			const isAbove = rowTop < nextScrollTop;
			const isBelow = rowBottom > nextScrollTop + element.clientHeight;
			if (isAbove) nextScrollTop = rowTop;
			else if (isBelow) nextScrollTop = rowBottom - element.clientHeight;
			element.scrollTop = nextScrollTop;
			pendingFocusRef.current = index;
			focusTriesRef.current = 0;
			setActiveRow(index);
			setFirstRow(Math.floor(element.scrollTop / rowHeight));
		}
		function onRowKeyDown(event) {
			var _event$currentTarget$;
			if (event.target !== event.currentTarget) return;
			const index = Number((_event$currentTarget$ = event.currentTarget.getAttribute("data-index")) !== null && _event$currentTarget$ !== void 0 ? _event$currentTarget$ : 0);
			if (event.key === " " && selectable) {
				event.preventDefault();
				toggleRow(shown[index].id);
				return;
			}
			const bodyHeight = viewportHeight - headerHeight;
			const page = Math.max(1, Math.floor(bodyHeight / rowHeight) - 1);
			const target = {
				ArrowDown: index + 1,
				ArrowUp: index - 1,
				End: rowCount - 1,
				Home: 0,
				PageDown: index + page,
				PageUp: index - page
			}[event.key];
			if (target === void 0) return;
			event.preventDefault();
			scrollToRow(Math.max(0, Math.min(rowCount - 1, target)));
		}
		function renderRow(entry, index) {
			const isSelected = selectedSet.has(entry.id);
			const rowTabIndex = index === tabbableRow ? 0 : -1;
			function onFocus() {
				if (activeRow !== index) setActiveRow(index);
			}
			function onToggle() {
				toggleRow(entry.id);
			}
			function renderCell(column) {
				const content = getTableCellContent(column, entry.row);
				return h("td", {
					key: column.key,
					className: column.numeric ? "gds-tnum" : void 0,
					style: { textAlign: column.align }
				}, content);
			}
			return h("tr", {
				key: entry.id,
				"aria-rowindex": isVirtual ? index + 2 : void 0,
				className: isSelected ? "is-selected" : void 0,
				"data-index": isVirtual ? index : void 0,
				tabIndex: isVirtual ? rowTabIndex : void 0,
				onFocus: isVirtual ? onFocus : void 0,
				onKeyDown: isVirtual ? onRowKeyDown : void 0
			}, selectable && h("td", { className: "gds-table-check" }, h("label", { className: "gds-check" }, h("input", {
				"aria-label": t("table.selectRow"),
				checked: isSelected,
				className: "gds-check-input",
				tabIndex: isVirtual ? -1 : void 0,
				type: "checkbox",
				onChange: onToggle
			}), renderTableCheckBox())), columns.map(renderCell));
		}
		function renderSpacer(key, height) {
			return h("tr", {
				key,
				"aria-hidden": true,
				className: "gds-table-spacer",
				style: { height }
			}, h("td", {
				colSpan: columnSpan,
				style: { height }
			}));
		}
		function renderBody() {
			if (rowCount === 0) return h("tr", null, h("td", {
				className: "gds-table-empty",
				colSpan: columnSpan
			}, empty ? empty.props.children : t("table.empty")));
			const items = [];
			if (start > 0) items.push(renderSpacer("sp-top", start * rowHeight));
			for (let index = start; index < end; index++) items.push(renderRow(shown[index], index));
			if (end < rowCount) items.push(renderSpacer("sp-bottom", (rowCount - end) * rowHeight));
			return items;
		}
		function renderResizeHandle(column) {
			const columnLabel = typeof column.label === "string" ? column.label : column.key;
			const hasWidth = widths[column.key] !== void 0;
			const valueNow = hasWidth ? Math.round(widths[column.key]) : autoWidths[column.key];
			const max = getTableMaxWidth(column);
			const valueMax = max === 1e400 ? void 0 : max;
			function onFocus() {
				if (!hasWidth) setWidths(measure());
			}
			function onKeyDown(event) {
				onResizeKeyDown(event, column);
			}
			function onPointerDown(event) {
				onDragStart(event, column);
			}
			function onPointerMove(event) {
				onDragMove(event, column);
			}
			return h("span", {
				"aria-label": t("table.resize", { name: columnLabel }),
				"aria-orientation": "vertical",
				"aria-valuemax": valueMax,
				"aria-valuemin": getTableMinWidth(column),
				"aria-valuenow": valueNow,
				className: "gds-col-resize",
				role: "separator",
				tabIndex: 0,
				onFocus,
				onKeyDown,
				onLostPointerCapture: onDragEnd,
				onPointerCancel: onDragEnd,
				onPointerDown,
				onPointerMove,
				onPointerUp: onDragEnd
			});
		}
		function renderHeaderCell(column) {
			var _widths$column$key;
			const currentSort = (sort === null || sort === void 0 ? void 0 : sort.key) === column.key ? sort : null;
			const canResize = isResizable && column.resizable !== false;
			let content = column.label;
			function onSort() {
				sortBy(column.key);
			}
			if (column.sortable) content = h("button", {
				className: "gds-sort",
				type: "button",
				onClick: onSort
			}, column.label, h(Icon, {
				className: cx("gds-sort-icon", currentSort && `is-${currentSort.dir}`),
				name: "caret"
			}));
			return h("th", {
				key: column.key,
				"aria-sort": currentSort ? TABLE_ARIA_SORT[currentSort.dir] : void 0,
				"data-col": column.key,
				scope: "col",
				style: {
					textAlign: column.align,
					width: (_widths$column$key = widths[column.key]) !== null && _widths$column$key !== void 0 ? _widths$column$key : column.width
				}
			}, content, canResize && renderResizeHandle(column));
		}
		function onSelectAllChange() {
			setSelected(isAllSelected ? [] : ids);
		}
		let totalWidth = null;
		const hasAllWidths = columns.length > 0 && columns.every((column) => widths[column.key] !== void 0);
		if (isResizable && hasAllWidths) totalWidth = columns.reduce((sum, column) => sum + widths[column.key], selectable ? TABLE_SELECT_WIDTH : 0);
		const scrollMaxHeight = maxHeight !== null && maxHeight !== void 0 ? maxHeight : isVirtual ? TABLE_VIEWPORT_HEIGHT : void 0;
		const context = {
			clear: clearSelection,
			selected
		};
		let toolbarNode;
		if (typeof toolbar === "function") toolbarNode = toolbar(context);
		else toolbarNode = toolbar;
		const isFocusable = isSticky && !isVirtual;
		const isRegion = isFocusable && Boolean(caption);
		const hasVirtualRows = isVirtual && rowCount > 0;
		const body = renderBody();
		const grid = h("div", {
			ref: wrapperRef,
			"aria-label": isRegion ? caption : void 0,
			className: cx("gds-table-wrap", isSticky && "gds-scroll", !toolbarNode && className),
			role: isRegion ? "region" : void 0,
			style: scrollMaxHeight !== void 0 ? { maxHeight: scrollMaxHeight } : void 0,
			tabIndex: isFocusable ? 0 : void 0,
			onScroll: isSticky ? onScroll : void 0
		}, h("table", {
			"aria-rowcount": hasVirtualRows ? rowCount + 1 : void 0,
			className: cx("gds-table", isSticky && "gds-table--sticky", isVirtual && "gds-table--virtual", isResizable && "gds-table--fixed"),
			style: totalWidth !== null ? { width: totalWidth } : void 0
		}, caption && h("caption", { className: "gds-sr" }, caption), h("thead", null, h("tr", { "aria-rowindex": isVirtual ? 1 : void 0 }, selectable && h("th", {
			className: "gds-table-check",
			scope: "col"
		}, h("label", { className: "gds-check" }, h("input", {
			ref: selectAllRef,
			"aria-label": t("table.selectAll"),
			checked: isAllSelected,
			className: "gds-check-input",
			type: "checkbox",
			onChange: onSelectAllChange
		}), renderTableCheckBox())), columns.map(renderHeaderCell))), h("tbody", null, body)));
		const frame = isSticky ? h("div", { className: "gds-table-frame" }, grid, renderBar("y"), renderBar("x")) : grid;
		if (toolbarNode) return h(TABLE_CONTEXT.Provider, { value: context }, h("div", { className: cx("gds-table-box", className) }, toolbarNode, frame));
		return frame;
	}
	function TableToolbar(props) {
		var _ref;
		const { bulkActions, children, className, defaultFilterValue, defaultSearch: defaultSearchProp, filterLabel, filters, filterType, filterValue, search, searchLabel, searchPlaceholder, selectedCount, onClearSelection, onFilterChange, onSearchChange } = props;
		const defaultSearch = defaultSearchProp || "";
		const t = useT();
		const context = react.useContext(TABLE_CONTEXT);
		const [query, setQuery] = useControlled(search, defaultSearch);
		const count = (_ref = selectedCount !== null && selectedCount !== void 0 ? selectedCount : context === null || context === void 0 ? void 0 : context.selected.length) !== null && _ref !== void 0 ? _ref : 0;
		const isSelecting = count > 0;
		const clear = onClearSelection || (context === null || context === void 0 ? void 0 : context.clear);
		const searchText = t("table.search");
		const filtersLabel = filterLabel || t("table.filters");
		const selectedText = isSelecting ? t("table.selected", { n: count }) : null;
		function onValueChange(value) {
			setQuery(value);
			onSearchChange === null || onSearchChange === void 0 || onSearchChange(value);
		}
		function renderFilters(items) {
			if (filterType === "single") return h(ToggleGroup, {
				defaultValue: getTableSingleValue(defaultFilterValue),
				items,
				label: filtersLabel,
				type: "single",
				value: getTableSingleValue(filterValue),
				onValueChange: onFilterChange
			});
			return h(ToggleGroup, {
				defaultValue: getTableMultiValue(defaultFilterValue),
				items,
				label: filtersLabel,
				type: filterType,
				value: getTableMultiValue(filterValue),
				onValueChange: onFilterChange
			});
		}
		return h("div", { className: cx("gds-table-toolbar", isSelecting && "is-selecting", className) }, h("div", { className: "gds-table-tools" }, onSearchChange && h("div", { className: "gds-table-search" }, h(InputSearch, {
			"aria-label": searchLabel || searchText,
			placeholder: searchPlaceholder || searchText,
			value: query,
			onValueChange
		})), filters && renderFilters(filters)), h("div", { className: "gds-table-tools" }, h("span", {
			className: "gds-table-count",
			role: "status"
		}, selectedText), isSelecting ? bulkActions : children, isSelecting && clear && h(Button, {
			variant: "ghost",
			onClick: clear
		}, t("table.clear"))));
	}
	const TableExport = Object.assign(Table, { Empty: TableEmpty });
	// packages/react/src/components/TilePicker/TilePicker.ts
	const TILE_PICKER_SELECTOR = ".gds-tile";
	const TILE_ICON_SIZE = {
		sm: 20,
		md: 32,
		lg: 32
	};
	const TILE_MIN_WIDTH = {
		sm: 52,
		md: 160,
		lg: 80
	};
	function isTileElement(target) {
		return target instanceof Element && target.matches(TILE_PICKER_SELECTOR);
	}
	function getTileValues(value) {
		if (Array.isArray(value)) return value;
		return [];
	}
	function getTileSingle(value) {
		if (typeof value === "string" && value) return [value];
		return [];
	}
	function renderTilePreview(item, size) {
		if (item.preview) return item.preview;
		if (item.image) return h("img", {
			alt: "",
			draggable: false,
			src: item.image
		});
		if (item.icon) return h(Icon, {
			name: item.icon,
			size: TILE_ICON_SIZE[size !== null && size !== void 0 ? size : "md"]
		});
		return null;
	}
	function TileBody(body) {
		const { picker: props, state } = body;
		const { aspect, className, columns, items: itemsProp, label, locked, minWidth, required, size } = props;
		const { disabled, error, id, name, setValue, value } = state;
		const items = itemsProp || [];
		const isMultiple = props.multiple === true;
		const isIconOnly = size === "sm" || size === "lg";
		const rootRef = useRef(null);
		const style = {};
		useEffect(() => {
			if (rootRef.current) controlsRove(rootRef.current, TILE_PICKER_SELECTOR, document.activeElement);
		});
		function isOn(itemValue) {
			if (isMultiple) return getTileValues(value).includes(itemValue);
			return value === itemValue;
		}
		function pick(itemValue) {
			var _props$onValueChange2;
			if (locked) return;
			if (props.multiple) {
				var _props$onValueChange;
				const current = getTileValues(value);
				let nextValue = current.concat(itemValue);
				if (isOn(itemValue)) nextValue = current.filter((currentValue) => currentValue !== itemValue);
				setValue(nextValue);
				(_props$onValueChange = props.onValueChange) === null || _props$onValueChange === void 0 || _props$onValueChange.call(props, nextValue);
				return;
			}
			if (itemValue === value) return;
			setValue(itemValue);
			(_props$onValueChange2 = props.onValueChange) === null || _props$onValueChange2 === void 0 || _props$onValueChange2.call(props, itemValue);
		}
		function onFocus(event) {
			if (rootRef.current && isTileElement(event.target)) controlsRove(rootRef.current, TILE_PICKER_SELECTOR, event.target);
		}
		function onKeyDown(event) {
			if (!rootRef.current || !isTileElement(event.target)) return;
			const next = controlsMove(rootRef.current, TILE_PICKER_SELECTOR, event, true);
			const itemValue = next === null || next === void 0 ? void 0 : next.getAttribute("data-v");
			if (!isMultiple && typeof itemValue === "string") pick(itemValue);
		}
		function renderTile(item) {
			const isChecked = isOn(item.value);
			function onClick() {
				pick(item.value);
			}
			return h("button", {
				key: item.value,
				"aria-checked": isChecked,
				"aria-label": isIconOnly ? item.label : void 0,
				className: cx("gds-tile", isChecked && "is-on"),
				"data-v": item.value,
				disabled: item.disabled || disabled,
				role: isMultiple ? "checkbox" : "radio",
				tabIndex: -1,
				title: isIconOnly ? item.label : void 0,
				type: "button",
				onClick
			}, h("span", { className: "gds-tile-pic" }, renderTilePreview(item, size), !isIconOnly && isChecked && h("span", {
				"aria-hidden": true,
				className: "gds-tile-mark"
			}, h(Icon, {
				name: "check",
				size: 14
			}))), !isIconOnly && h("span", { className: "gds-tile-text" }, h("span", { className: "gds-tile-title" }, item.label), item.description && h("span", { className: "gds-tile-desc" }, item.description)));
		}
		if (columns) style["--gds-cols"] = columns;
		else {
			const fallbackWidth = TILE_MIN_WIDTH[size !== null && size !== void 0 ? size : "md"];
			style["--gds-min"] = `${minWidth || fallbackWidth}px`;
		}
		if (!isIconOnly) style["--gds-aspect"] = aspect || "16/10";
		const hidden = inputHidden(name, getTileValues(value).concat(getTileSingle(value)));
		const root = h("div", {
			ref: rootRef,
			"aria-describedby": error && id ? id + "-d" : void 0,
			"aria-label": label,
			"aria-readonly": locked && !isMultiple || void 0,
			"aria-required": required && !isMultiple || void 0,
			className: cx("gds-tiles", isIconOnly && "gds-tiles--icon", columns && "has-cols", locked && "is-locked", className),
			role: isMultiple ? "group" : "radiogroup",
			style,
			onFocus,
			onKeyDown
		}, items.map(renderTile), hidden);
		if (id === void 0) return root;
		return inputWrap({ error }, id, root);
	}
	function TilePickerPlain(props) {
		const [value, setValue] = useControlled(props.value, props.defaultValue);
		return h(TileBody, {
			picker: props,
			state: {
				name: props.name,
				setValue,
				value
			}
		});
	}
	function TilePickerBound(props) {
		const field = useFormField({
			defaultValue: props.defaultValue,
			empty: props.multiple ? [] : "",
			label: props.label,
			name: props.name || "",
			pick: true,
			rules: props.required ? { required: true } : {},
			value: props.value
		});
		return h(TileBody, {
			picker: props,
			state: {
				disabled: field.disabled,
				error: field.error,
				id: field.id,
				name: field.name,
				setValue: field.setValue,
				value: field.value
			}
		});
	}
	function TilePicker(props) {
		const isBound = Boolean(react.useContext(FormCtx)) && Boolean(props.name);
		return h(isBound ? TilePickerBound : TilePickerPlain, props);
	}
	// packages/react/src/components/Timeline/Timeline.ts
	function Timeline(props) {
		const { className, compact, items: itemsProp, label, maxItems } = props;
		const items = itemsProp || [];
		const t = useT();
		const [isExpanded, setIsExpanded] = useState(false);
		const isOverMax = maxItems && items.length > maxItems;
		const isCut = isOverMax && !isExpanded;
		const statusLabel = {
			current: t("extras.timeline.status.current", "Current"),
			danger: t("extras.timeline.status.danger", "Failed"),
			success: t("extras.timeline.status.success", "Completed"),
			warning: t("extras.timeline.status.warning", "Needs attention")
		};
		let shown = items;
		if (isCut) shown = items.slice(0, maxItems);
		function onToggle() {
			setIsExpanded(!isExpanded);
		}
		function renderItem(item, index) {
			var _item$id;
			const { status } = item;
			return h("li", {
				key: (_item$id = item.id) !== null && _item$id !== void 0 ? _item$id : index,
				className: cx("gds-tl-item", status && "is-" + status)
			}, h("span", {
				"aria-hidden": true,
				className: "gds-tl-mark"
			}, item.icon && h(Icon, {
				name: item.icon,
				size: 12
			})), h("div", { className: "gds-tl-body" }, h("div", { className: "gds-tl-head" }, h("strong", { className: "gds-tl-title" }, item.title), status && statusLabel[status] && h("span", { className: "gds-sr" }, " (" + statusLabel[status] + ")"), item.time && h("time", {
				className: "gds-tl-time",
				dateTime: item.dateTime
			}, item.time)), item.description && h("div", { className: "gds-tl-desc" }, item.description)));
		}
		return h("div", { className: cx("gds-tl", compact && "is-compact", className) }, h("ol", {
			"aria-label": label,
			className: "gds-tl-list"
		}, shown.map(renderItem)), isOverMax && h(Button, {
			"aria-expanded": isExpanded,
			className: "gds-tl-more",
			size: "sm",
			variant: "ghost",
			onClick: onToggle
		}, isExpanded ? t("extras.timeline.showLess", "Show less") : t("extras.timeline.showMore", "Show more")));
	}
	// packages/react/src/components/Toolbar/Toolbar.ts
	const TOOLBAR_CONTROLS = [
		"button:not(:disabled):not([role=\"menuitem\"])",
		"a[href]",
		"[role=\"button\"]:not([aria-disabled=\"true\"])"
	].join(", ");
	const TOOLBAR_SKIPPED = "[role=\"menu\"], input, textarea, select, [contenteditable]";
	function Toolbar(props) {
		const { children, className, label, orientation } = props;
		const rootRef = useRef(null);
		const currentRef = useRef(0);
		const isVertical = orientation === "vertical";
		function getControls() {
			if (!rootRef.current) return [];
			return Array.from(rootRef.current.querySelectorAll(TOOLBAR_CONTROLS));
		}
		function apply() {
			const controls = getControls();
			if (currentRef.current > controls.length - 1) currentRef.current = Math.max(0, controls.length - 1);
			for (let index = 0; index < controls.length; index++) {
				controls[index].setAttribute("data-v", String(index));
				controls[index].tabIndex = index === currentRef.current ? 0 : -1;
			}
		}
		useEffect(() => {
			apply();
		});
		function onKeyDown(event) {
			const isInSkipped = event.target instanceof Element && event.target.closest(TOOLBAR_SKIPPED) !== null;
			if (event.defaultPrevented || isInSkipped) return;
			if (![
				isVertical ? "ArrowUp" : "ArrowLeft",
				isVertical ? "ArrowDown" : "ArrowRight",
				"Home",
				"End"
			].includes(event.key)) return;
			useRoving(getControls().map((_, index) => ({ value: index })), currentRef.current, (value) => {
				currentRef.current = value;
				apply();
			})(event);
		}
		function onFocus(event) {
			const index = event.target instanceof HTMLElement ? getControls().indexOf(event.target) : -1;
			if (index >= 0 && index !== currentRef.current) {
				currentRef.current = index;
				apply();
			}
		}
		const decoratedChildren = react.Children.map(children, (child) => {
			if (react.isValidElement(child) && child.type === Separator && !child.props.orientation) return react.cloneElement(child, { orientation: isVertical ? "horizontal" : "vertical" });
			return child;
		});
		return h("div", {
			ref: rootRef,
			"aria-label": label,
			"aria-orientation": isVertical ? "vertical" : "horizontal",
			className: cx("gds-toolbar", isVertical && "gds-toolbar--v", className),
			role: "toolbar",
			onFocus,
			onKeyDown
		}, decoratedChildren);
	}
	// packages/react/src/components/Transport/Transport.ts
	const TRANSPORT_ICONS = {
		loop: "repeat",
		next: "skip_next",
		pause: "pause",
		play: "play_arrow",
		prev: "skip_previous",
		rec: "fiber_manual_record",
		stop: "stop"
	};
	const TRANSPORT_CONTROLS = [
		"back",
		"record",
		"forward",
		"loop"
	];
	function renderTransportGlyph(name) {
		return h(Icon, {
			name: TRANSPORT_ICONS[name],
			size: 16
		});
	}
	function Transport(props) {
		const { className, controls: controlsProp, defaultLoop: defaultLoopProp, defaultPlaying: defaultPlayingProp, defaultRecording: defaultRecordingProp, disabled: isDisabled, duration, label, loop: loopProp, playing: playingProp, recording: recordingProp, size: sizeProp, time, onBack, onForward, onLoopChange, onPlayingChange, onRecordingChange, onStop } = props;
		const controls = controlsProp || TRANSPORT_CONTROLS;
		const defaultLoop = Boolean(defaultLoopProp);
		const defaultPlaying = Boolean(defaultPlayingProp);
		const defaultRecording = Boolean(defaultRecordingProp);
		const size = sizeProp || "md";
		const t = useT();
		const [isPlaying, setPlaying] = useControlled(playingProp, defaultPlaying);
		const [isRecording, setRecording] = useControlled(recordingProp, defaultRecording);
		const [isLooping, setLooping] = useControlled(loopProp, defaultLoop);
		function hasControl(control) {
			return controls.indexOf(control) >= 0;
		}
		function togglePlay() {
			const next = !isPlaying;
			setPlaying(next);
			onPlayingChange === null || onPlayingChange === void 0 || onPlayingChange(next);
		}
		function onStopClick() {
			setPlaying(false);
			if (isRecording) {
				setRecording(false);
				onRecordingChange === null || onRecordingChange === void 0 || onRecordingChange(false);
			}
			if (isPlaying) onPlayingChange === null || onPlayingChange === void 0 || onPlayingChange(false);
			onStop === null || onStop === void 0 || onStop();
		}
		function onRecordChange(next) {
			setRecording(next);
			onRecordingChange === null || onRecordingChange === void 0 || onRecordingChange(next);
		}
		function onLoopToggle(next) {
			setLooping(next);
			onLoopChange === null || onLoopChange === void 0 || onLoopChange(next);
		}
		function onSpace(event) {
			if (event.key !== " " || isDisabled) return;
			const target = event.target;
			if (!(target instanceof Element)) return;
			const isField = /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
			const isControl = Boolean(target.closest("button, a, [role=\"button\"]"));
			if (isField || isControl) return;
			event.preventDefault();
			if (event.type === "keydown" && !event.repeat) togglePlay();
		}
		const playKey = isPlaying ? "transport.pause" : "transport.play";
		const playGlyph = isPlaying ? "pause" : "play";
		const hasTime = time !== void 0 && time !== null;
		return h("div", {
			className: cx("gds-transport", className),
			onKeyDown: onSpace,
			onKeyUp: onSpace
		}, h(Group, { label: label || t("transport.label") }, hasControl("back") && h(Button, {
			"aria-label": t("transport.back"),
			className: "gds-btn--icon",
			disabled: isDisabled,
			size,
			onClick: onBack
		}, renderTransportGlyph("prev")), h(Button, {
			"aria-label": t(playKey),
			className: "gds-btn--icon gds-tr-play",
			disabled: isDisabled,
			size,
			onClick: togglePlay
		}, renderTransportGlyph(playGlyph)), h(Button, {
			"aria-label": t("transport.stop"),
			className: "gds-btn--icon",
			disabled: isDisabled,
			size,
			onClick: onStopClick
		}, renderTransportGlyph("stop")), hasControl("record") && h(Toggle, {
			"aria-label": t("transport.record"),
			className: "gds-btn--icon gds-tr-rec",
			disabled: isDisabled,
			pressed: isRecording,
			size,
			onPressedChange: onRecordChange
		}, renderTransportGlyph("rec")), hasControl("forward") && h(Button, {
			"aria-label": t("transport.forward"),
			className: "gds-btn--icon",
			disabled: isDisabled,
			size,
			onClick: onForward
		}, renderTransportGlyph("next")), hasControl("loop") && h(Toggle, {
			"aria-label": t("transport.loop"),
			className: "gds-btn--icon",
			disabled: isDisabled,
			pressed: isLooping,
			size,
			onPressedChange: onLoopToggle
		}, renderTransportGlyph("loop")), hasTime && h("output", {
			"aria-disabled": isDisabled || void 0,
			"aria-label": t("transport.position"),
			className: cx("gds-transport-time", `gds-btn--${size}`, isDisabled && "is-disabled")
		}, audioTime(time, true, duration))));
	}
	// packages/react/src/components/Tree/Tree.ts
	const TREE_AHEAD_MS = 600;
	function getTreeOpenIcon(openIcon, folderIcon) {
		if (openIcon) return openIcon;
		if (folderIcon) return folderIcon;
		return "folder_open";
	}
	function Tree(props) {
		const { className, defaultExpanded: defaultExpandedProp, defaultSelected, expanded: expandedProp, fileIcon: fileIconProp, folderIcon, items: itemsProp, label, openIcon, renderLabel, selected: selectedProp, onExpandedChange, onSelect } = props;
		const defaultExpanded = defaultExpandedProp || [];
		const fileIcon = fileIconProp || "description";
		const items = itemsProp || [];
		const [expanded, setExpanded] = useControlled(expandedProp, defaultExpanded);
		const [selected, setSelected] = useControlled(selectedProp, defaultSelected !== null && defaultSelected !== void 0 ? defaultSelected : null);
		const [focusId, setFocusId] = useState(null);
		const itemRefs = useRef({});
		const aheadRef = useRef({
			at: 0,
			text: ""
		});
		const rows = treeFlat(items, expanded, 0, null, []);
		const closedIcon = folderIcon || "folder";
		const openedIcon = getTreeOpenIcon(openIcon, folderIcon);
		function hasRow(id) {
			return id !== null && rows.some((row) => row.node.id === id);
		}
		function getTabbable() {
			var _rows$;
			if (hasRow(focusId)) return focusId;
			if (hasRow(selected)) return selected;
			return (_rows$ = rows[0]) === null || _rows$ === void 0 ? void 0 : _rows$.node.id;
		}
		const tabbable = getTabbable();
		function getRowIcon(row) {
			if (row.node.icon) return row.node.icon;
			if (!row.folder) return fileIcon;
			return row.open ? openedIcon : closedIcon;
		}
		function setOpen(id, shouldOpen) {
			if (expanded.indexOf(id) >= 0 === shouldOpen) return;
			let next = expanded.filter((item) => item !== id);
			if (shouldOpen) next = expanded.concat(id);
			setExpanded(next);
			onExpandedChange === null || onExpandedChange === void 0 || onExpandedChange(next);
		}
		function pick(row) {
			if (row.node.disabled) return;
			setSelected(row.node.id);
			onSelect === null || onSelect === void 0 || onSelect(row.node.id, row.node);
		}
		function activate(row) {
			pick(row);
			if (row.folder && !row.node.disabled) setOpen(row.node.id, !row.open);
		}
		function focusRow(row) {
			var _itemRefs$current$row;
			if (!row) return;
			setFocusId(row.node.id);
			(_itemRefs$current$row = itemRefs.current[row.node.id]) === null || _itemRefs$current$row === void 0 || _itemRefs$current$row.focus();
		}
		function expandSiblings(row) {
			const next = expanded.slice();
			for (const item of rows) if (item.folder && item.level === row.level && item.parentId === row.parentId && next.indexOf(item.node.id) < 0) next.push(item.node.id);
			setExpanded(next);
			onExpandedChange === null || onExpandedChange === void 0 || onExpandedChange(next);
		}
		function focusTypeAhead(key, index) {
			const now = Date.now();
			const ahead = aheadRef.current;
			ahead.text = now - ahead.at > TREE_AHEAD_MS ? key : ahead.text + key;
			ahead.at = now;
			const query = norm(ahead.text);
			const start = ahead.text.length === 1 ? index + 1 : index;
			let hit;
			for (let offset = 0; offset < rows.length && !hit; offset++) {
				const candidate = rows[(start + offset) % rows.length];
				if (norm(candidate.node.label).indexOf(query) === 0) hit = candidate;
			}
			focusRow(hit);
		}
		function onKeyDown(event) {
			let target = null;
			if (event.target instanceof Element) target = event.target.closest("[role=\"treeitem\"]");
			if (!target) return;
			const index = Number(target.getAttribute("data-i") || 0);
			const row = rows[index];
			const key = event.key;
			if (!row) return;
			switch (key) {
				case "ArrowDown":
					focusRow(rows[Math.min(rows.length - 1, index + 1)]);
					break;
				case "ArrowUp":
					focusRow(rows[Math.max(0, index - 1)]);
					break;
				case "Home":
					focusRow(rows[0]);
					break;
				case "End":
					focusRow(rows[rows.length - 1]);
					break;
				case "ArrowRight":
					var _rows;
					if (!row.folder) return;
					if (!row.open) setOpen(row.node.id, true);
					else if (((_rows = rows[index + 1]) === null || _rows === void 0 ? void 0 : _rows.parentId) === row.node.id) focusRow(rows[index + 1]);
					break;
				case "ArrowLeft":
					if (row.folder && row.open) setOpen(row.node.id, false);
					else if (row.level > 0) focusRow(rows.find((item) => item.node.id === row.parentId));
					break;
				case "Enter":
				case " ":
					activate(row);
					break;
				case "*":
					expandSiblings(row);
					break;
				default: {
					const hasModifier = event.ctrlKey || event.metaKey || event.altKey;
					if (key.length !== 1 || hasModifier) return;
					focusTypeAhead(key, index);
					break;
				}
			}
			event.preventDefault();
		}
		function renderRow(row, index) {
			const { node } = row;
			const isSelected = node.id === selected;
			function setRef(element) {
				if (element) itemRefs.current[node.id] = element;
				else delete itemRefs.current[node.id];
			}
			function onFocus(event) {
				if (event.target === event.currentTarget) setFocusId(node.id);
			}
			function onClick() {
				activate(row);
			}
			function onCaretClick(event) {
				var _itemRefs$current$nod;
				event.stopPropagation();
				setFocusId(node.id);
				(_itemRefs$current$nod = itemRefs.current[node.id]) === null || _itemRefs$current$nod === void 0 || _itemRefs$current$nod.focus();
				setOpen(node.id, !row.open);
			}
			const style = { "--gds-lvl": row.level };
			let caret = h("span", { className: "gds-tree-caret" });
			if (row.folder) caret = h("span", {
				className: "gds-tree-caret",
				onClick: onCaretClick
			}, h(Icon, {
				name: row.open ? "arrow_drop_down" : "arrow_right",
				size: 20
			}));
			return h("div", {
				key: node.id,
				ref: setRef,
				"aria-disabled": node.disabled || void 0,
				"aria-expanded": row.folder ? row.open : void 0,
				"aria-level": row.level + 1,
				"aria-posinset": row.pos,
				"aria-selected": isSelected,
				"aria-setsize": row.size,
				className: cx("gds-tree-item", isSelected && "is-selected"),
				"data-i": index,
				role: "treeitem",
				style,
				tabIndex: node.id === tabbable ? 0 : -1,
				onClick,
				onFocus
			}, caret, h(Icon, {
				className: "gds-tree-icon",
				name: getRowIcon(row)
			}), h("span", { className: "gds-tree-label" }, renderLabel ? renderLabel(node) : node.label));
		}
		return h("div", {
			"aria-label": label,
			className: cx("gds-tree", className),
			role: "tree",
			onKeyDown
		}, rows.map(renderRow));
	}
	// packages/react/src/components/Waveform/Waveform.ts
	const WAVEFORM_RULER = [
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
	function getWaveformPath(peaks, isPairs, columns, middle) {
		const count = isPairs ? Math.floor(peaks.length / 2) : peaks.length;
		let path = "";
		for (let column = 0; column < columns && count; column++) {
			const first = Math.floor(column * count / columns);
			const last = Math.max(first + 1, Math.floor((column + 1) * count / columns));
			let low = 0;
			let high = 0;
			for (let index = first; index < last && index < count; index++) {
				const minimum = isPairs ? peaks[index * 2] : -Math.abs(peaks[index]);
				const maximum = isPairs ? peaks[index * 2 + 1] : Math.abs(peaks[index]);
				if (minimum < low) low = minimum;
				if (maximum > high) high = maximum;
			}
			let topY = middle - audioClamp(high, 0, 1) * (middle - 1);
			let bottomY = middle - audioClamp(low, -1, 0) * (middle - 1);
			if (bottomY - topY < 1) {
				topY = middle - .5;
				bottomY = middle + .5;
			}
			path += `M${column * 3 + 1.5} ${topY.toFixed(1)}V${bottomY.toFixed(1)}`;
		}
		return path;
	}
	function getWaveformKeyTime(key, time, step, duration) {
		if (key === "ArrowRight") return time + step;
		if (key === "ArrowLeft") return time - step;
		if (key === "PageUp") return time + 10 * step;
		if (key === "PageDown") return time - 10 * step;
		if (key === "Home") return 0;
		if (key === "End") return duration;
		return null;
	}
	function getWaveformAnchor(selection, time) {
		if (!selection) return time;
		if (Math.abs(selection.start - time) < 1e-6) return selection.end;
		if (Math.abs(selection.end - time) < 1e-6) return selection.start;
		return time;
	}
	function Waveform(props) {
		var _WAVEFORM_RULER$find;
		const { className, defaultSelection: defaultSelectionProp, defaultValue: defaultValueProp, disabled, duration: durationProp, format, height: heightProp, id, label, peaks, selectable, selection: selectionProp, showTime: showTimeProp, step: stepProp, value, onSelectionChange, onValueChange } = props;
		const defaultSelection = defaultSelectionProp || null;
		const defaultValue = defaultValueProp || 0;
		const shouldShowTime = showTimeProp !== false;
		const t = useT();
		const duration = Math.max(.001, durationProp);
		const isPairs = format === "pairs";
		const step = stepProp || 1;
		const height = heightProp || 96;
		const [rawTime, setTime] = useControlled(value, defaultValue);
		const [selection, setSelection] = useControlled(selectionProp, defaultSelection);
		const [width, setWidth] = useState(600);
		const trackRef = useRef(null);
		const dragRef = useRef(null);
		const anchorRef = useRef(null);
		const time = audioClamp(rawTime, 0, duration);
		useEffect(() => {
			const element = trackRef.current;
			if (!element) return;
			setWidth(element.clientWidth || 600);
			const observer = new ResizeObserver(() => {
				setWidth(element.clientWidth || 600);
			});
			observer.observe(element);
			return () => {
				observer.disconnect();
			};
		}, []);
		function seek(next) {
			const clamped = audioClamp(next, 0, duration);
			if (clamped === time) return;
			setTime(clamped);
			onValueChange === null || onValueChange === void 0 || onValueChange(clamped);
		}
		function updateSelection(next) {
			setSelection(next);
			onSelectionChange === null || onSelectionChange === void 0 || onSelectionChange(next);
		}
		function selectRange(first, second) {
			updateSelection({
				end: Math.max(first, second),
				start: Math.min(first, second)
			});
		}
		function getPosition(event) {
			const rect = event.currentTarget.getBoundingClientRect();
			return audioClamp((event.clientX - rect.left) / rect.width, 0, 1) * duration;
		}
		function formatPercent(seconds) {
			return `${seconds / duration * 100}%`;
		}
		function onPointerDown(event) {
			const isNotPrimary = event.button !== 0;
			if (disabled || isNotPrimary) return;
			event.currentTarget.setPointerCapture(event.pointerId);
			const rect = event.currentTarget.getBoundingClientRect();
			const isInRuler = event.clientY - rect.top < 22;
			const position = getPosition(event);
			dragRef.current = {
				hasMoved: false,
				isSelecting: Boolean(selectable) && !isInRuler,
				startTime: position,
				x: event.clientX
			};
			anchorRef.current = null;
			seek(position);
		}
		function onPointerMove(event) {
			const drag = dragRef.current;
			if (!drag) return;
			const position = getPosition(event);
			if (!drag.isSelecting) {
				seek(position);
				return;
			}
			const isSmallMove = Math.abs(event.clientX - drag.x) < 4;
			if (!drag.hasMoved && isSmallMove) return;
			drag.hasMoved = true;
			selectRange(drag.startTime, position);
		}
		function onPointerUp() {
			const drag = dragRef.current;
			dragRef.current = null;
			if ((drag === null || drag === void 0 ? void 0 : drag.isSelecting) && !drag.hasMoved && selection) updateSelection(null);
		}
		function onPointerCancel() {
			dragRef.current = null;
		}
		function onKeyDown(event) {
			if (disabled) return;
			if (event.key === "Escape") {
				if (selection) {
					event.preventDefault();
					updateSelection(null);
				}
				return;
			}
			const next = getWaveformKeyTime(event.key, time, step, duration);
			if (next === null) return;
			event.preventDefault();
			const target = audioClamp(next, 0, duration);
			if (selectable && event.shiftKey) {
				if (anchorRef.current === null) anchorRef.current = getWaveformAnchor(selection, time);
				selectRange(anchorRef.current, target);
			} else {
				anchorRef.current = null;
				if (selection) updateSelection(null);
			}
			seek(target);
		}
		function onBlur() {
			anchorRef.current = null;
		}
		function renderMark(mark) {
			const text = audioTime(mark, false, duration);
			return h("span", {
				key: mark,
				className: "gds-wave-mark",
				style: { left: formatPercent(mark) }
			}, h("i"), h("em", null, text));
		}
		function renderSelection(selectionClass) {
			if (!selection) return null;
			return h("div", {
				className: selectionClass,
				style: {
					left: formatPercent(selection.start),
					width: `${(selection.end - selection.start) / duration * 100}%`
				}
			});
		}
		const columns = Math.max(1, Math.floor(width / 3));
		const middle = height / 2;
		const path = getWaveformPath(peaks, isPairs, columns, middle);
		const span = (_WAVEFORM_RULER$find = WAVEFORM_RULER.find((seconds) => seconds / duration * width >= 72)) !== null && _WAVEFORM_RULER$find !== void 0 ? _WAVEFORM_RULER$find : WAVEFORM_RULER[WAVEFORM_RULER.length - 1];
		const marks = [];
		for (let mark = 0; mark <= duration + 1e-6; mark += span) marks.push(mark);
		const timeText = audioTime(time, false, duration);
		const totalText = audioTime(duration, false, duration);
		let text = t("waveform.value", {
			time: timeText,
			total: totalText
		});
		if (selection) text = t("waveform.valueSelection", {
			end: audioTime(selection.end, false, duration),
			start: audioTime(selection.start, false, duration),
			time: timeText,
			total: totalText
		});
		const style = { "--gds-height": `${height}px` };
		const viewBox = `0 0 ${width} ${height}`;
		const playedClip = `inset(0 ${100 - time / duration * 100}% 0 0)`;
		const timeFull = audioTime(time, true, duration);
		function renderFooter() {
			let range = null;
			if (selection) {
				const rangeText = t("waveform.range", {
					end: audioTime(selection.end, true, duration),
					start: audioTime(selection.start, true, duration)
				});
				range = h("output", null, rangeText);
			}
			return h("div", {
				"aria-hidden": true,
				className: "gds-wave-foot"
			}, h("output", null, timeFull), range);
		}
		return h("div", {
			className: cx("gds-wave", disabled && "is-disabled", className),
			style
		}, h("div", {
			ref: trackRef,
			"aria-disabled": disabled || void 0,
			"aria-label": label || t("waveform.label"),
			"aria-valuemax": duration,
			"aria-valuemin": 0,
			"aria-valuenow": Math.round(time * 100) / 100,
			"aria-valuetext": text,
			className: "gds-wave-track",
			id,
			role: "slider",
			tabIndex: disabled ? -1 : 0,
			onBlur,
			onKeyDown,
			onPointerCancel,
			onPointerDown,
			onPointerMove,
			onPointerUp
		}, h("div", {
			"aria-hidden": true,
			className: "gds-wave-ruler"
		}, marks.map(renderMark), renderSelection("gds-wave-sel is-ruler")), h("div", {
			"aria-hidden": true,
			className: "gds-wave-plot"
		}, renderSelection("gds-wave-sel"), h("svg", {
			className: "gds-wave-base",
			focusable: "false",
			height,
			viewBox,
			width
		}, h("line", {
			className: "gds-wave-zero",
			x1: 0,
			x2: width,
			y1: middle,
			y2: middle
		}), h("path", { d: path })), h("svg", {
			className: "gds-wave-played",
			focusable: "false",
			height,
			style: { clipPath: playedClip },
			viewBox,
			width
		}, h("path", { d: path })), h("span", {
			className: "gds-wave-head",
			style: { left: formatPercent(time) }
		}, h("i")))), shouldShowTime && renderFooter());
	}
	// packages/react/src/components/WeekView/WeekView.ts
	function WeekView(props) {
		const { date: dateProp, events, label, locale: localeProp, now: nowProp, weekStart: weekStartProp } = props;
		const weekStart = weekStartProp || 0;
		const t = useT();
		const locale = useLocale(localeProp);
		const now = useSchedNow(nowProp);
		const base = schedDay(schedDate(dateProp) || /* @__PURE__ */ new Date());
		const first = addDays(base, -((base.getDay() - weekStart + 7) % 7));
		const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: "short" });
		const dayNumberFormat = new Intl.DateTimeFormat(locale, { day: "numeric" });
		const fullFormat = new Intl.DateTimeFormat(locale, {
			day: "numeric",
			month: "long",
			weekday: "long"
		});
		const columns = [];
		for (let index = 0; index < 7; index++) {
			const day = addDays(first, index);
			columns.push({
				aria: fullFormat.format(day),
				date: day,
				head: h(react.Fragment, null, h("span", { className: "gds-sched-wd" }, weekdayFormat.format(day)), h("span", { className: "gds-sched-dn gds-tnum" }, dayNumberFormat.format(day))),
				key: toISO(day),
				today: sameDay(day, now)
			});
		}
		return h(SchedGrid, {
			...props,
			cols: columns,
			items: schedNorm(events),
			label: label || t("schedule.weekLabel", "Week schedule"),
			now
		});
	}
	// packages/react/src/components/XYPad/XYPad.ts
	function XYPad(props) {
		const { bigStep, className, defaultValue, disabled: isDisabled, formatX: formatXProp, formatY: formatYProp, id, label, showValue: showValueProp, size: sizeProp, step: stepProp, value: valueProp, xLabel, xMax, xMin, yLabel, yMax, yMin, onValueChange } = props;
		const shouldShowValue = showValueProp !== false;
		const t = useT();
		const minX = xMin !== null && xMin !== void 0 ? xMin : -100;
		const maxX = xMax !== null && xMax !== void 0 ? xMax : 100;
		const minY = yMin !== null && yMin !== void 0 ? yMin : 0;
		const maxY = yMax !== null && yMax !== void 0 ? yMax : 100;
		const step = stepProp || 1;
		const bigStepSize = bigStep || step * 10;
		const size = sizeProp || 200;
		const initial = defaultValue || {
			x: audioClamp(0, minX, maxX),
			y: minY
		};
		const [value, setValue] = useControlled(valueProp, initial);
		const dragRef = useRef(false);
		const nameX = xLabel || t("xy.pan");
		const nameY = yLabel || t("xy.send");
		const isPanRange = minX === -100 && maxX === 100;
		function formatX(x) {
			if (formatXProp) return formatXProp(x);
			if (isPanRange) return audioPan(x, t);
			return String(x);
		}
		function formatY(y) {
			if (formatYProp) return formatYProp(y);
			return `${y}%`;
		}
		function commit(nextX, nextY) {
			const snappedX = audioSnap(nextX, minX, maxX, step);
			const snappedY = audioSnap(nextY, minY, maxY, step);
			const isSameX = snappedX === value.x;
			const isSameY = snappedY === value.y;
			if (isSameX && isSameY) return;
			const next = {
				x: snappedX,
				y: snappedY
			};
			setValue(next);
			onValueChange === null || onValueChange === void 0 || onValueChange(next);
		}
		function moveTo(event) {
			const rect = event.currentTarget.getBoundingClientRect();
			const fractionX = audioClamp((event.clientX - rect.left) / rect.width, 0, 1);
			const fractionY = audioClamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
			commit(minX + fractionX * (maxX - minX), minY + fractionY * (maxY - minY));
		}
		function onPointerDown(event) {
			const isNotPrimary = event.button !== 0;
			if (isDisabled || isNotPrimary) return;
			event.currentTarget.setPointerCapture(event.pointerId);
			dragRef.current = true;
			moveTo(event);
		}
		function onPointerMove(event) {
			if (dragRef.current) moveTo(event);
		}
		function onPointerEnd() {
			dragRef.current = false;
		}
		function onKeyDown(event) {
			if (isDisabled) return;
			if (event.key === "Home") {
				event.preventDefault();
				commit(initial.x, initial.y);
				return;
			}
			const amount = event.shiftKey ? bigStepSize : step;
			const delta = {
				ArrowDown: [0, -amount],
				ArrowLeft: [-amount, 0],
				ArrowRight: [amount, 0],
				ArrowUp: [0, amount]
			}[event.key];
			if (!delta) return;
			event.preventDefault();
			commit(audioClamp(value.x + delta[0], minX, maxX), audioClamp(value.y + delta[1], minY, maxY));
		}
		function onDoubleClick() {
			if (!isDisabled) commit(initial.x, initial.y);
		}
		const left = `${(value.x - minX) / (maxX - minX) * 100}%`;
		const top = `${(1 - (value.y - minY) / (maxY - minY)) * 100}%`;
		const textX = formatX(value.x);
		const textY = formatY(value.y);
		const text = `${nameX} ${textX}, ${nameY} ${textY}`;
		const style = { "--gds-s": `${size}px` };
		return h("div", {
			className: cx("gds-xy", isDisabled && "is-disabled", className),
			style
		}, h("div", {
			"aria-disabled": isDisabled || void 0,
			"aria-label": label || t("xy.label", {
				x: nameX,
				y: nameY.toLowerCase()
			}),
			"aria-valuemax": maxX,
			"aria-valuemin": minX,
			"aria-valuenow": value.x,
			"aria-valuetext": text,
			className: "gds-xy-pad",
			id,
			role: "slider",
			tabIndex: isDisabled ? -1 : 0,
			onDoubleClick,
			onKeyDown,
			onPointerCancel: onPointerEnd,
			onPointerDown,
			onPointerMove,
			onPointerUp: onPointerEnd
		}, h("span", {
			"aria-hidden": true,
			className: "gds-xy-q"
		}), h("span", {
			"aria-hidden": true,
			className: "gds-xy-h",
			style: { top }
		}), h("span", {
			"aria-hidden": true,
			className: "gds-xy-v",
			style: { left }
		}), h("span", {
			"aria-hidden": true,
			className: "gds-xy-dot",
			style: {
				left,
				top
			}
		})), shouldShowValue && h("div", { className: "gds-xy-vals" }, h("output", null, h("span", null, nameX), textX), h("output", null, h("span", null, nameY), textY)));
	}
	// packages/react/src/index.ts
	var src_exports = /* @__PURE__ */ __exportAll({
		Accordion: () => Accordion,
		ActionSheet: () => ActionSheet,
		ActionSheetTrigger: () => BottomSheetTrigger,
		Agenda: () => Agenda,
		Alert: () => AlertExport,
		AlertActions: () => AlertActions,
		AlertContent: () => AlertContent,
		AlertTitle: () => AlertTitle,
		Anchor: () => Anchor,
		AnchorContent: () => AnchorContent,
		AnchorTrigger: () => AnchorTrigger,
		AppBar: () => AppBar,
		AppShell: () => AppShellExport,
		AppShellActions: () => AppShellActions,
		AppShellAside: () => AppShellAside,
		AppShellContent: () => AppShellContent,
		AppShellFooter: () => AppShellFooter,
		AppShellHeader: () => AppShellHeader,
		AppShellSearch: () => AppShellSearch,
		AppShellTabBar: () => AppShellTabBar,
		Avatar: () => Avatar,
		Badge: () => Badge,
		Banner: () => BannerExport,
		BannerActions: () => BannerActions,
		BannerContent: () => BannerContent,
		BannerTitle: () => BannerTitle,
		BarChart: () => BarChart,
		BottomSheet: () => BottomSheet,
		BottomSheetContent: () => BottomSheetContent,
		BottomSheetFooter: () => BottomSheetFooter,
		BottomSheetHeader: () => BottomSheetHeader,
		BottomSheetTitle: () => BottomSheetTitle,
		BottomSheetTrigger: () => BottomSheetTrigger,
		Breadcrumb: () => Breadcrumb,
		Button: () => Button,
		Calendar: () => CalendarBox,
		Card: () => CardExport,
		CardActions: () => CardActions,
		CardContent: () => CardContent,
		CardDescription: () => CardDescription,
		CardFooter: () => CardFooter,
		CardHeader: () => CardHeader,
		CardTitle: () => CardTitle,
		Carousel: () => Carousel,
		ChannelStrip: () => ChannelStrip,
		ChatComposer: () => ChatComposerExport,
		ChatMessage: () => ChatMessageExport,
		ChatThread: () => ChatThreadExport,
		ChatThreadEmpty: () => ChatThreadEmpty,
		ChatThreadFooter: () => ChatThreadFooter,
		CodeBlock: () => CodeBlock,
		CodeEditor: () => CodeEditor,
		Command: () => Command,
		CommandEmpty: () => CommandEmpty,
		CommandTrigger: () => CommandTrigger,
		Confirm: () => Confirm,
		ConfirmTrigger: () => DialogTrigger,
		DataList: () => DataList,
		DayView: () => DayView,
		Dialog: () => Dialog,
		DialogContent: () => DialogContent,
		DialogDescription: () => DialogDescription,
		DialogFooter: () => DialogFooter,
		DialogHeader: () => DialogHeader,
		DialogTitle: () => DialogTitle,
		DialogTrigger: () => DialogTrigger,
		DownloadButton: () => DownloadButton,
		EmptyState: () => EmptyStateExport,
		EmptyStateActions: () => EmptyStateActions,
		EmptyStateDescription: () => EmptyStateDescription,
		EmptyStateTitle: () => EmptyStateTitle,
		Fader: () => Fader,
		FlowGraph: () => FlowGraph,
		Form: () => FormExport,
		GridProvider: () => GridProvider,
		Group: () => Group,
		HoldButton: () => HoldButton,
		HoverCard: () => HoverCard,
		HoverCardContent: () => HoverCardContent,
		HoverCardTrigger: () => HoverCardTrigger,
		Icon: () => Icon,
		IconButton: () => IconButton,
		Input: () => Input,
		InputCheckbox: () => InputCheckbox,
		InputColor: () => InputColor,
		InputCombobox: () => InputCombobox,
		InputComboboxEmpty: () => InputComboboxEmpty,
		InputDate: () => InputDate,
		InputDateRange: () => InputDateRange,
		InputEmail: () => InputEmail,
		InputFile: () => InputFile,
		InputMask: () => InputMask,
		InputMultiSelect: () => InputMultiSelect,
		InputMultiSelectEmpty: () => InputMultiSelectEmpty,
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
		KeyboardShortcuts: () => KeyboardShortcuts,
		KeyboardShortcutsTrigger: () => DialogTrigger,
		Knob: () => Knob,
		LineChart: () => LineChart,
		List: () => ListExport,
		ListActions: () => ListActions,
		ListLeading: () => ListLeading,
		ListRow: () => ListRow,
		ListTrailing: () => ListTrailing,
		LogView: () => LogView,
		Menu: () => Menu,
		MenuContent: () => MenuContent,
		MenuTrigger: () => MenuTrigger,
		Menubar: () => Menubar,
		Meter: () => Meter,
		MonthView: () => MonthView,
		NavigationMenu: () => NavigationMenu,
		NotificationBell: () => NotificationBell,
		NotificationCenter: () => NotificationCenter,
		NotificationPrompt: () => NotificationPrompt,
		Pad: () => Pad,
		PageHeader: () => PageHeaderExport,
		PageHeaderActions: () => PageHeaderActions,
		PageHeaderDescription: () => PageHeaderDescription,
		PageHeaderTitle: () => PageHeaderTitle,
		Pagination: () => Pagination,
		PixPayment: () => PixPayment,
		Popover: () => Popover,
		PopoverContent: () => PopoverContent,
		PopoverTrigger: () => AnchorTrigger,
		Progress: () => Progress,
		Prose: () => Prose,
		QrCode: () => QrCode,
		Resizable: () => Resizable,
		ResizablePanel: () => ResizablePanel,
		ScheduleToolbar: () => ScheduleToolbar,
		SegmentedControl: () => SegmentedControl,
		SendMatrix: () => SendMatrix,
		Separator: () => Separator,
		Sidebar: () => SidebarExport,
		SidebarFooter: () => SidebarFooter,
		SidebarHeader: () => SidebarHeader,
		Skeleton: () => Skeleton,
		Sortable: () => Sortable,
		Sparkline: () => Sparkline,
		Spectrum: () => Spectrum,
		Spinner: () => Spinner,
		Stat: () => Stat,
		Stepper: () => Stepper,
		TabBar: () => TabBar,
		Table: () => TableExport,
		TableEmpty: () => TableEmpty,
		TableToolbar: () => TableToolbar,
		Tabs: () => Tabs,
		TilePicker: () => TilePicker,
		Timeline: () => Timeline,
		Toast: () => Toast,
		Toggle: () => Toggle,
		ToggleGroup: () => ToggleGroup,
		Toolbar: () => Toolbar,
		Tooltip: () => Tooltip,
		Transport: () => Transport,
		Tree: () => Tree,
		Waveform: () => Waveform,
		WeekView: () => WeekView,
		XYPad: () => XYPad,
		codeDiff: () => codeDiff,
		codeIndent: () => codeIndent,
		codeNewline: () => codeNewline,
		codeOutdent: () => codeOutdent,
		createForm: () => createForm,
		defineMasks: () => defineMasks,
		defineShortcuts: () => defineShortcuts,
		fmt: () => gridFmt,
		formatCep: () => formatCep,
		formatCnpj: () => formatCnpj,
		formatCpf: () => formatCpf,
		formatPhone: () => formatPhone,
		formatShortcut: () => formatShortcut,
		iconNames: () => iconNames,
		isCnpj: () => isCnpj,
		isCpf: () => isCpf,
		menuContextProps: () => menuContextProps,
		pixCrc16: () => pixCrc16,
		pixPayload: () => pixPayload,
		pwa: () => pwa,
		strings: () => gridStrings,
		useField: () => useField,
		useForm: () => useForm,
		useShortcuts: () => useShortcuts
	});
	// packages/react/src/global.ts
	window.Grid = Object.assign(window.Grid || {}, src_exports);
})(React, ReactDOM);
