import { cx } from '../../../../web/src/utils'
import { Button } from '../Button/Button'
import { InputSearch } from '../InputSearch/InputSearch'
import { ToggleGroup } from '../ToggleGroup/ToggleGroup'
import { useControlled, useIsoLayoutEffect } from '../../shared/hooks'
import { useT } from '../../shared/i18n'
import { Icon } from '../../shared/icon'
import { createPart, findPart } from '../../shared/parts'
import { React, h, useEffect, useRef, useState } from '../../shared/react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  UIEvent
} from 'react'

export type TableAlign =
  | 'center'
  | 'left'
  | 'right'

export type RowId = string | number

export type TableFilterValue = string | string[] | null

export interface TableColumn<Row> {
  align?: TableAlign
  key: string
  label: ReactNode
  maxWidth?: number
  minWidth?: number
  numeric?: boolean
  render?: (row: Row) => ReactNode
  resizable?: boolean
  sortable?: boolean
  sortValue?: (row: Row) => string | number
  width?: number | string
}

export interface TableContext {
  clear: () => void
  selected: RowId[]
}

export interface TableSort {
  dir: 'asc' | 'desc'
  key: string
}

export interface TableProps<Row extends Record<string, unknown>> {
  caption?: string
  /** `Table.Empty` replaces the text shown when there are no rows. */
  children?: ReactNode
  className?: string
  columns: TableColumn<Row>[]
  defaultSelected?: RowId[]
  defaultSort?: TableSort
  maxHeight?: number | string
  resizable?: boolean
  rows: Row[]
  selectable?: boolean
  selected?: RowId[]
  stickyHeader?: boolean
  toolbar?: ReactNode | ((context: TableContext) => ReactNode)
  virtual?: boolean
  onColumnResize?: (key: string, width: number) => void
  onSelectionChange?: (ids: RowId[]) => void
}

export interface TableEmptyProps {
  children?: ReactNode
}

export interface TableComponent {
  <Row extends Record<string, unknown>>(props: TableProps<Row>): ReactElement
  Empty: (props: TableEmptyProps) => ReactElement
}

const TableEmpty = createPart('TableEmpty')

export interface TableFilter {
  disabled?: boolean
  label: string
  value: string
}

export interface TableToolbarProps {
  bulkActions?: ReactNode
  children?: ReactNode
  className?: string
  defaultFilterValue?: TableFilterValue
  defaultSearch?: string
  filterLabel?: string
  filters?: TableFilter[]
  filterType?: 'single' | 'multiple'
  filterValue?: TableFilterValue
  search?: string
  searchLabel?: string
  searchPlaceholder?: string
  selectedCount?: number
  onClearSelection?: () => void
  onFilterChange?: (value: TableFilterValue) => void
  onSearchChange?: (value: string) => void
}

type TableWidths = Record<string, number>

interface TableDrag {
  baseWidths: TableWidths
  key: string
  lastWidth: number
  pointerId: number
  startWidth: number
  startX: number
}

interface TableEntry<Row> {
  id: RowId
  row: Row
}

interface TableMetrics {
  headerHeight: number
  rowHeight: number
  viewportHeight: number
}

/** Custom scrollbars of a sticky table: the vertical track starts below the header row. A thumb of 0 is hidden. */
interface TableBars {
  top: number
  yTrack: number
  yThumb: number
  yPos: number
  xTrack: number
  xThumb: number
  xPos: number
}

interface TableBarDrag {
  axis: 'x' | 'y'
  pointer: number
  scroll: number
}

const TABLE_BARS_OFF: TableBars = { top: 0, yTrack: 0, yThumb: 0, yPos: 0, xTrack: 0, xThumb: 0, xPos: 0 }
const TABLE_BAR_SIZE = 8
const TABLE_BAR_MIN_THUMB = 24

function getTableBars(element: HTMLElement): TableBars {
  const top = element.querySelector('thead')?.getBoundingClientRect().height ?? 0
  const yRange = element.scrollHeight - element.clientHeight
  const xRange = element.scrollWidth - element.clientWidth
  const hasY = yRange > 1
  const hasX = xRange > 1
  const yTrack = Math.max(0, element.clientHeight - top - (hasX ? TABLE_BAR_SIZE : 0))
  const xTrack = Math.max(0, element.clientWidth - (hasY ? TABLE_BAR_SIZE : 0))
  const yThumb = hasY
    ? Math.min(
      yTrack,
      Math.max(TABLE_BAR_MIN_THUMB, yTrack * (element.clientHeight - top) / (element.scrollHeight - top))
    )
    : 0
  const xThumb = hasX
    ? Math.min(xTrack, Math.max(TABLE_BAR_MIN_THUMB, xTrack * element.clientWidth / element.scrollWidth))
    : 0

  return {
    top: Math.round(top),
    yTrack: Math.round(yTrack),
    yThumb: Math.round(yThumb),
    yPos: hasY ? Math.round((yTrack - yThumb) * element.scrollTop / yRange) : 0,
    xTrack: Math.round(xTrack),
    xThumb: Math.round(xThumb),
    xPos: hasX ? Math.round((xTrack - xThumb) * element.scrollLeft / xRange) : 0
  }
}

function isSameTableBars(first: TableBars, second: TableBars): boolean {
  return first.top === second.top && first.yTrack === second.yTrack && first.yThumb === second.yThumb
    && first.yPos === second.yPos && first.xTrack === second.xTrack && first.xThumb === second.xThumb
    && first.xPos === second.xPos
}

const TABLE_CONTEXT = React.createContext<TableContext | null>(null)

const TABLE_ARIA_SORT: Record<TableSort['dir'], 'ascending' | 'descending'> = {
  asc: 'ascending',
  desc: 'descending'
}

const TABLE_MIN_WIDTH = 48

const TABLE_OVERSCAN = 6

const TABLE_SELECT_WIDTH = 40

const TABLE_VIEWPORT_HEIGHT = 400

function isTableRowId(value: unknown): value is RowId {
  return typeof value === 'string' || typeof value === 'number'
}

function getTableRowId(row: Record<string, unknown>, index: number): RowId {
  const {
    id
  } = row

  if (isTableRowId(id)) {
    return id
  }

  return index
}

function getTableMinWidth<Row>(column: TableColumn<Row>): number {
  return column.minWidth ?? TABLE_MIN_WIDTH
}

function getTableMaxWidth<Row>(column: TableColumn<Row>): number {
  return column.maxWidth ?? Infinity
}

function getTableSortValue<Row extends Record<string, unknown>>(
  row: Row,
  column: TableColumn<Row> | undefined,
  key: string
): unknown {
  if (column?.sortValue) {
    return column.sortValue(row)
  }

  return row[key]
}

function compareTableValues(first: unknown, second: unknown): number {
  if (typeof first === 'number' && typeof second === 'number') {
    return first - second
  }

  return String(first).localeCompare(String(second), undefined, { numeric: true })
}

function getTableCellContent<Row extends Record<string, unknown>>(
  column: TableColumn<Row>,
  row: Row
): ReactNode {
  if (column.render) {
    return column.render(row)
  }

  return row[column.key] as ReactNode
}

function getTableHeaderWidths(
  root: HTMLElement,
  shouldRound: boolean
): TableWidths {
  const widths: TableWidths = {}
  const headers = root.querySelectorAll('thead th[data-col]')

  for (const header of headers) {
    const key = header.getAttribute('data-col') ?? ''
    const {
      width
    } = header.getBoundingClientRect()

    widths[key] = shouldRound ? Math.round(width) : width
  }

  return widths
}

function getTableResizeWidth<Row>(
  key: string,
  current: number,
  step: number,
  column: TableColumn<Row>
): number | null {
  const max = getTableMaxWidth(column)

  if (key === 'ArrowRight') {
    return current + step
  }

  if (key === 'ArrowLeft') {
    return current - step
  }

  if (key === 'Home') {
    return getTableMinWidth(column)
  }

  const isEndKey = key === 'End'
  const hasMax = max !== Infinity

  if (isEndKey && hasMax) {
    return max
  }

  return null
}

function getTableSingleValue(
  value: TableFilterValue | undefined
): string | null | undefined {
  return Array.isArray(value) ? undefined : value
}

function getTableMultiValue(
  value: TableFilterValue | undefined
): string[] | undefined {
  return Array.isArray(value) ? value : undefined
}

function renderTableCheckBox(): ReactElement {
  return h('span', {
    'aria-hidden': true,
    className: 'gds-check-box'
  },
    h(Icon, {
      className: 'gds-check-mark',
      name: 'check',
      size: 12
    }),
    h('span', { className: 'gds-check-dash' })
  )
}

function Table<Row extends Record<string, unknown>>(
  props: TableProps<Row>
): ReactElement {
  const {
    caption,
    children,
    className,
    columns: columnsProp,
    defaultSelected: defaultSelectedProp,
    defaultSort,
    maxHeight,
    resizable: resizableProp,
    rows: rowsProp,
    selectable,
    selected: selectedProp,
    stickyHeader: stickyHeaderProp,
    toolbar,
    virtual: virtualProp,
    onColumnResize,
    onSelectionChange
  } = props
  const columns = columnsProp || []
  const rows = rowsProp || []
  const defaultSelected = defaultSelectedProp || []
  const isResizable = Boolean(resizableProp)
  const hasStickyHeader = Boolean(stickyHeaderProp)
  const isVirtual = Boolean(virtualProp)
  const t = useT()
  const empty = findPart(children, TableEmpty)
  const isSticky = hasStickyHeader || isVirtual
  const [sort, setSort] = useState<TableSort | null>(defaultSort || null)
  const [selected, setControlledSelected] = useControlled<RowId[]>(
    selectedProp,
    defaultSelected
  )
  const [widths, setWidths] = useState<TableWidths>({})
  const [autoWidths, setAutoWidths] = useState<TableWidths>({})
  const [firstRow, setFirstRow] = useState(0)
  const [activeRow, setActiveRow] = useState(0)
  const [metrics, setMetrics] = useState<TableMetrics>({
    headerHeight: 36,
    rowHeight: 36,
    viewportHeight: TABLE_VIEWPORT_HEIGHT
  })
  const [bars, setBars] = useState<TableBars>(TABLE_BARS_OFF)
  const selectAllRef = useRef<HTMLInputElement>(null)
  const barDragRef = useRef<TableBarDrag | null>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<TableDrag | null>(null)
  const pendingFocusRef = useRef<number | null>(null)
  const focusTriesRef = useRef(0)
  const ids = React.useMemo(() => rows.map(getTableRowId), [rows])
  const selectedSet = React.useMemo(() => new Set(selected), [selected])
  const selectedCount = ids.filter((id) => selectedSet.has(id)).length
  const hasRows = ids.length > 0
  const isEveryRowSelected = selectedCount === ids.length
  const isAllSelected = hasRows && isEveryRowSelected
  const isSomeSelected = selectedCount > 0 && !isAllSelected

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isSomeSelected
    }
  }, [isSomeSelected])

  function setSelected(nextSelected: RowId[]): void {
    setControlledSelected(nextSelected)
    onSelectionChange?.(nextSelected)
  }

  function clearSelection(): void {
    setSelected([])
  }

  function toggleRow(id: RowId): void {
    if (selectedSet.has(id)) {
      setSelected(selected.filter((selectedId) => selectedId !== id))

      return
    }

    setSelected(selected.concat(id))
  }

  function sortBy(key: string): void {
    const isNewKey = sort === null || sort.key !== key

    if (isNewKey) {
      setSort({
        dir: 'asc',
        key
      })

      return
    }

    if (sort.dir === 'asc') {
      setSort({
        dir: 'desc',
        key
      })

      return
    }

    setSort(null)
  }

  const shown = React.useMemo(() => {
    const entries: TableEntry<Row>[] = rows.map((row, index) => ({
      id: ids[index],
      row
    }))

    if (sort) {
      const column = columns.find((item) => item.key === sort.key)

      entries.sort((first, second) => {
        const firstValue = getTableSortValue(first.row, column, sort.key)
        const secondValue = getTableSortValue(second.row, column, sort.key)
        const diff = compareTableValues(firstValue, secondValue)

        return sort.dir === 'asc' ? diff : -diff
      })
    }

    return entries
  }, [rows, ids, columns, sort])
  const rowCount = shown.length
  const columnSpan = columns.length + (selectable ? 1 : 0)
  const {
    headerHeight,
    rowHeight,
    viewportHeight
  } = metrics

  function measure(): TableWidths {
    const element = wrapperRef.current

    if (!element) {
      return { ...widths }
    }

    return {
      ...widths,
      ...getTableHeaderWidths(element, false)
    }
  }

  useIsoLayoutEffect(() => {
    if (!isResizable || !wrapperRef.current) {
      return
    }

    const element = wrapperRef.current

    function readWidths(): void {
      setAutoWidths(getTableHeaderWidths(element, true))
    }

    readWidths()

    if (typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(readWidths)

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [isResizable, columns.length])

  function setWidth(
    key: string,
    width: number,
    baseWidths: TableWidths
  ): void {
    setWidths({
      ...baseWidths,
      [key]: width
    })
  }

  function onDragStart(
    event: ReactPointerEvent<HTMLElement>,
    column: TableColumn<Row>
  ): void {
    if (event.button !== 0) {
      return
    }

    event.preventDefault()

    const baseWidths = measure()

    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = {
      baseWidths,
      key: column.key,
      lastWidth: baseWidths[column.key],
      pointerId: event.pointerId,
      startWidth: baseWidths[column.key],
      startX: event.clientX
    }
    setWidths(baseWidths)
    event.currentTarget.classList.add('is-active')
  }

  function onDragMove(
    event: ReactPointerEvent<HTMLElement>,
    column: TableColumn<Row>
  ): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const isOtherPointer = drag.pointerId !== event.pointerId

    if (isOtherPointer) {
      return
    }

    const nextWidth = drag.startWidth + event.clientX - drag.startX
    const lower = Math.min(getTableMinWidth(column), drag.startWidth)
    const upper = Math.min(getTableMaxWidth(column), nextWidth)

    drag.lastWidth = Math.round(Math.max(lower, upper))
    setWidth(drag.key, drag.lastWidth, drag.baseWidths)
  }

  function onDragEnd(event: ReactPointerEvent<HTMLElement>): void {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const isOtherPointer = drag.pointerId !== event.pointerId

    if (isOtherPointer) {
      return
    }

    dragRef.current = null
    event.currentTarget.classList.remove('is-active')

    const hasChanged = drag.lastWidth !== Math.round(drag.startWidth)

    if (hasChanged) {
      onColumnResize?.(drag.key, drag.lastWidth)
    }
  }

  function onResizeKeyDown(
    event: ReactKeyboardEvent<HTMLElement>,
    column: TableColumn<Row>
  ): void {
    const baseWidths = measure()
    const current = Math.round(baseWidths[column.key])
    const step = event.shiftKey ? 50 : 10
    const resizeWidth = getTableResizeWidth(event.key, current, step, column)

    if (resizeWidth === null) {
      return
    }

    event.preventDefault()

    const min = getTableMinWidth(column)
    const max = getTableMaxWidth(column)
    const width = Math.max(min, Math.min(max, resizeWidth))

    setWidth(column.key, width, baseWidths)

    if (width !== current) {
      onColumnResize?.(column.key, width)
    }
  }

  let start = 0
  let end = rowCount
  let tabbableRow = -1

  if (isVirtual) {
    const lastVisible = Math.ceil(viewportHeight / rowHeight)
    const first = Math.min(firstRow, Math.max(0, rowCount - 1))

    start = Math.max(0, first - TABLE_OVERSCAN)
    end = Math.min(rowCount, first + lastVisible + TABLE_OVERSCAN + 1)
    tabbableRow = Math.max(start, Math.min(end - 1, activeRow))
  }

  useIsoLayoutEffect(() => {
    const element = wrapperRef.current

    if (!isVirtual || !element) {
      return
    }

    const row = element.querySelector('tbody tr[data-index]')
    const header = element.querySelector('thead')
    const next = {
      headerHeight: header?.getBoundingClientRect().height ?? headerHeight,
      rowHeight: row?.getBoundingClientRect().height || rowHeight,
      viewportHeight: element.clientHeight || viewportHeight
    }
    const hasRowChanged = Math.abs(next.rowHeight - rowHeight) > 0.5
    const hasHeaderChanged = Math.abs(next.headerHeight - headerHeight) > 0.5
    const hasViewportChanged = next.viewportHeight !== viewportHeight

    if (hasRowChanged || hasHeaderChanged || hasViewportChanged) {
      setMetrics(next)
    }
  })

  useEffect(() => {
    const element = wrapperRef.current
    const isObserverMissing = typeof ResizeObserver === 'undefined'

    if (!isVirtual || !element || isObserverMissing) {
      return
    }

    const observer = new ResizeObserver(() => {
      setMetrics((current) => {
        const height = element.clientHeight
        const hasChanged = height !== 0 && height !== current.viewportHeight

        if (hasChanged) {
          return {
            ...current,
            viewportHeight: height
          }
        }

        return current
      })
    })

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [isVirtual])

  function readBars(): void {
    const element = wrapperRef.current

    if (!isSticky || !element) {
      return
    }

    const next = getTableBars(element)

    setBars((current) => isSameTableBars(current, next) ? current : next)
  }

  useIsoLayoutEffect(readBars)

  useEffect(() => {
    const element = wrapperRef.current
    const table = element?.querySelector('table')

    if (!isSticky || !element || !table || typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(readBars)

    observer.observe(element)
    observer.observe(table)

    return () => {
      observer.disconnect()
    }
  }, [isSticky])

  function onBarTrackDown(event: ReactPointerEvent<HTMLElement>, axis: 'x' | 'y'): void {
    const element = wrapperRef.current

    if (event.button !== 0 || event.target !== event.currentTarget || !element) {
      return
    }

    const box = event.currentTarget.getBoundingClientRect()
    const isY = axis === 'y'
    const offset = isY ? event.clientY - box.top : event.clientX - box.left
    const thumb = isY ? bars.yPos : bars.xPos
    const direction = offset < thumb ? -1 : 1

    if (isY) {
      element.scrollTop += direction * (element.clientHeight - bars.top)
    } else {
      element.scrollLeft += direction * element.clientWidth
    }
  }

  function onBarThumbDown(event: ReactPointerEvent<HTMLElement>, axis: 'x' | 'y'): void {
    const element = wrapperRef.current

    if (event.button !== 0 || !element) {
      return
    }

    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    barDragRef.current = {
      axis,
      pointer: axis === 'y' ? event.clientY : event.clientX,
      scroll: axis === 'y' ? element.scrollTop : element.scrollLeft
    }
  }

  function onBarThumbMove(event: ReactPointerEvent<HTMLElement>): void {
    const element = wrapperRef.current
    const drag = barDragRef.current

    if (!drag || !element) {
      return
    }

    const isY = drag.axis === 'y'
    const free = isY ? bars.yTrack - bars.yThumb : bars.xTrack - bars.xThumb
    const range = isY
      ? element.scrollHeight - element.clientHeight
      : element.scrollWidth - element.clientWidth
    const delta = (isY ? event.clientY : event.clientX) - drag.pointer

    if (free <= 0) {
      return
    }

    if (isY) {
      element.scrollTop = drag.scroll + delta * range / free
    } else {
      element.scrollLeft = drag.scroll + delta * range / free
    }
  }

  function onBarThumbUp(): void {
    barDragRef.current = null
  }

  function renderBar(axis: 'x' | 'y'): ReactElement | null {
    const isY = axis === 'y'
    const thumb = isY ? bars.yThumb : bars.xThumb

    if (thumb === 0) {
      return null
    }

    const pos = isY ? bars.yPos : bars.xPos
    const track = isY ? bars.yTrack : bars.xTrack

    return h('div', {
      'aria-hidden': true,
      className: cx('gds-table-bar', isY ? 'is-y' : 'is-x'),
      style: isY ? { top: bars.top, height: track } : { width: track },
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => onBarTrackDown(event, axis)
    },
      h('div', {
        className: 'gds-table-thumb',
        style: isY
          ? { height: thumb, transform: `translateY(${pos}px)` }
          : { width: thumb, transform: `translateX(${pos}px)` },
        onPointerDown: (event: ReactPointerEvent<HTMLElement>) => onBarThumbDown(event, axis),
        onPointerMove: onBarThumbMove,
        onPointerUp: onBarThumbUp,
        onPointerCancel: onBarThumbUp
      })
    )
  }

  useEffect(() => {
    const target = pendingFocusRef.current

    if (target === null || !wrapperRef.current) {
      return
    }

    const element = wrapperRef.current.querySelector<HTMLElement>(
      `tr[data-index="${target}"]`
    )

    if (element) {
      pendingFocusRef.current = null
      element.focus({ preventScroll: true })

      return
    }

    focusTriesRef.current += 1

    if (focusTriesRef.current > 3) {
      pendingFocusRef.current = null
    }
  })

  function onScroll(event: UIEvent<HTMLDivElement>): void {
    readBars()

    if (!isVirtual) {
      return
    }

    const row = Math.floor(event.currentTarget.scrollTop / rowHeight)

    if (row !== firstRow) {
      setFirstRow(row)
    }
  }

  function scrollToRow(index: number): void {
    const element = wrapperRef.current

    if (!element) {
      return
    }

    let nextScrollTop = element.scrollTop

    const rowTop = index * rowHeight
    const rowBottom = headerHeight + (index + 1) * rowHeight
    const isAbove = rowTop < nextScrollTop
    const isBelow = rowBottom > nextScrollTop + element.clientHeight

    if (isAbove) {
      nextScrollTop = rowTop
    } else if (isBelow) {
      nextScrollTop = rowBottom - element.clientHeight
    }

    element.scrollTop = nextScrollTop
    pendingFocusRef.current = index
    focusTriesRef.current = 0
    setActiveRow(index)
    setFirstRow(Math.floor(element.scrollTop / rowHeight))
  }

  function onRowKeyDown(event: ReactKeyboardEvent<HTMLTableRowElement>): void {
    if (event.target !== event.currentTarget) {
      return
    }

    const index = Number(event.currentTarget.getAttribute('data-index') ?? 0)

    if (event.key === ' ' && selectable) {
      event.preventDefault()
      toggleRow(shown[index].id)

      return
    }

    const bodyHeight = viewportHeight - headerHeight
    const page = Math.max(1, Math.floor(bodyHeight / rowHeight) - 1)
    const targets: Record<string, number | undefined> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      End: rowCount - 1,
      Home: 0,
      PageDown: index + page,
      PageUp: index - page
    }
    const target = targets[event.key]

    if (target === undefined) {
      return
    }

    event.preventDefault()
    scrollToRow(Math.max(0, Math.min(rowCount - 1, target)))
  }

  function renderRow(entry: TableEntry<Row>, index: number): ReactElement {
    const isSelected = selectedSet.has(entry.id)
    const rowTabIndex = index === tabbableRow ? 0 : -1

    function onFocus(): void {
      if (activeRow !== index) {
        setActiveRow(index)
      }
    }

    function onToggle(): void {
      toggleRow(entry.id)
    }

    function renderCell(column: TableColumn<Row>): ReactElement {
      const content = getTableCellContent(column, entry.row)

      return h('td', {
        key: column.key,
        className: column.numeric ? 'gds-tnum' : undefined,
        style: { textAlign: column.align }
      },
        content
      )
    }

    return h('tr', {
      key: entry.id,
      'aria-rowindex': isVirtual ? index + 2 : undefined,
      className: isSelected ? 'is-selected' : undefined,
      'data-index': isVirtual ? index : undefined,
      tabIndex: isVirtual ? rowTabIndex : undefined,
      onFocus: isVirtual ? onFocus : undefined,
      onKeyDown: isVirtual ? onRowKeyDown : undefined
    },
      selectable && h('td', { className: 'gds-table-check' },
        h('label', { className: 'gds-check' },
          h('input', {
            'aria-label': t('table.selectRow'),
            checked: isSelected,
            className: 'gds-check-input',
            tabIndex: isVirtual ? -1 : undefined,
            type: 'checkbox',
            onChange: onToggle
          }),
          renderTableCheckBox()
        )
      ),
      columns.map(renderCell)
    )
  }

  function renderSpacer(key: string, height: number): ReactElement {
    return h('tr', {
      key,
      'aria-hidden': true,
      className: 'gds-table-spacer',
      style: { height }
    },
      h('td', {
        colSpan: columnSpan,
        style: { height }
      })
    )
  }

  function renderBody(): ReactNode {
    if (rowCount === 0) {
      return h('tr', null,
        h('td', {
          className: 'gds-table-empty',
          colSpan: columnSpan
        },
          empty ? empty.props.children : t('table.empty')
        )
      )
    }

    const items: ReactElement[] = []

    if (start > 0) {
      items.push(renderSpacer('sp-top', start * rowHeight))
    }

    for (let index = start; index < end; index++) {
      items.push(renderRow(shown[index], index))
    }

    if (end < rowCount) {
      items.push(renderSpacer('sp-bottom', (rowCount - end) * rowHeight))
    }

    return items
  }

  function renderResizeHandle(column: TableColumn<Row>): ReactElement {
    const columnLabel = typeof column.label === 'string' ? column.label : column.key
    const hasWidth = widths[column.key] !== undefined
    const valueNow = hasWidth ? Math.round(widths[column.key]) : autoWidths[column.key]
    const max = getTableMaxWidth(column)
    const valueMax = max === Infinity ? undefined : max

    function onFocus(): void {
      if (!hasWidth) {
        setWidths(measure())
      }
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLElement>): void {
      onResizeKeyDown(event, column)
    }

    function onPointerDown(event: ReactPointerEvent<HTMLElement>): void {
      onDragStart(event, column)
    }

    function onPointerMove(event: ReactPointerEvent<HTMLElement>): void {
      onDragMove(event, column)
    }

    return h('span', {
      'aria-label': t('table.resize', { name: columnLabel }),
      'aria-orientation': 'vertical',
      'aria-valuemax': valueMax,
      'aria-valuemin': getTableMinWidth(column),
      'aria-valuenow': valueNow,
      className: 'gds-col-resize',
      role: 'separator',
      tabIndex: 0,
      onFocus,
      onKeyDown,
      onLostPointerCapture: onDragEnd,
      onPointerCancel: onDragEnd,
      onPointerDown,
      onPointerMove,
      onPointerUp: onDragEnd
    })
  }

  function renderHeaderCell(column: TableColumn<Row>): ReactElement {
    const currentSort = sort?.key === column.key ? sort : null
    const canResize = isResizable && column.resizable !== false
    let content: ReactNode = column.label

    function onSort(): void {
      sortBy(column.key)
    }

    if (column.sortable) {
      content = h('button', {
        className: 'gds-sort',
        type: 'button',
        onClick: onSort
      },
        column.label,
        h(Icon, {
          className: cx('gds-sort-icon', currentSort && `is-${currentSort.dir}`),
          name: 'caret'
        })
      )
    }

    return h('th', {
      key: column.key,
      'aria-sort': currentSort ? TABLE_ARIA_SORT[currentSort.dir] : undefined,
      'data-col': column.key,
      scope: 'col',
      style: {
        textAlign: column.align,
        width: widths[column.key] ?? column.width
      }
    },
      content,
      canResize && renderResizeHandle(column)
    )
  }

  function onSelectAllChange(): void {
    setSelected(isAllSelected ? [] : ids)
  }

  let totalWidth: number | null = null
  const hasAllWidths = columns.length > 0
    && columns.every((column) => widths[column.key] !== undefined)

  if (isResizable && hasAllWidths) {
    totalWidth = columns.reduce(
      (sum, column) => sum + widths[column.key],
      selectable ? TABLE_SELECT_WIDTH : 0
    )
  }

  const defaultMaxHeight = isVirtual ? TABLE_VIEWPORT_HEIGHT : undefined
  const scrollMaxHeight = maxHeight ?? defaultMaxHeight
  const context: TableContext = {
    clear: clearSelection,
    selected
  }
  let toolbarNode: ReactNode

  if (typeof toolbar === 'function') {
    toolbarNode = toolbar(context)
  } else {
    toolbarNode = toolbar
  }

  const isFocusable = isSticky && !isVirtual
  const isRegion = isFocusable && Boolean(caption)
  const hasVirtualRows = isVirtual && rowCount > 0
  const body = renderBody()
  const grid = h('div', {
    ref: wrapperRef,
    'aria-label': isRegion ? caption : undefined,
    className: cx('gds-table-wrap', isSticky && 'gds-scroll', !toolbarNode && className),
    role: isRegion ? 'region' : undefined,
    style: scrollMaxHeight !== undefined ? { maxHeight: scrollMaxHeight } : undefined,
    tabIndex: isFocusable ? 0 : undefined,
    onScroll: isSticky ? onScroll : undefined
  },
    h('table', {
      'aria-rowcount': hasVirtualRows ? rowCount + 1 : undefined,
      className: cx(
        'gds-table',
        isSticky && 'gds-table--sticky',
        isVirtual && 'gds-table--virtual',
        isResizable && 'gds-table--fixed'
      ),
      style: totalWidth !== null ? { width: totalWidth } : undefined
    },
      caption && h('caption', { className: 'gds-sr' }, caption),
      h('thead', null,
        h('tr', { 'aria-rowindex': isVirtual ? 1 : undefined },
          selectable && h('th', {
            className: 'gds-table-check',
            scope: 'col'
          },
            h('label', { className: 'gds-check' },
              h('input', {
                ref: selectAllRef,
                'aria-label': t('table.selectAll'),
                checked: isAllSelected,
                className: 'gds-check-input',
                type: 'checkbox',
                onChange: onSelectAllChange
              }),
              renderTableCheckBox()
            )
          ),
          columns.map(renderHeaderCell)
        )
      ),
      h('tbody', null, body)
    )
  )

  const frame = isSticky
    ? h('div', { className: 'gds-table-frame' }, grid, renderBar('y'), renderBar('x'))
    : grid

  if (toolbarNode) {
    return h(TABLE_CONTEXT.Provider, { value: context },
      h('div', { className: cx('gds-table-box', className) },
        toolbarNode,
        frame
      )
    )
  }

  return frame
}

function TableToolbar(props: TableToolbarProps): ReactElement {
  const {
    bulkActions,
    children,
    className,
    defaultFilterValue,
    defaultSearch: defaultSearchProp,
    filterLabel,
    filters,
    filterType,
    filterValue,
    search,
    searchLabel,
    searchPlaceholder,
    selectedCount,
    onClearSelection,
    onFilterChange,
    onSearchChange
  } = props
  const defaultSearch = defaultSearchProp || ''
  const t = useT()
  const context = React.useContext(TABLE_CONTEXT)
  const [query, setQuery] = useControlled(search, defaultSearch)
  const count = selectedCount ?? context?.selected.length ?? 0
  const isSelecting = count > 0
  const clear = onClearSelection || context?.clear
  const searchText = t('table.search')
  const filtersLabel = filterLabel || t('table.filters')
  const selectedText = isSelecting ? t('table.selected', { n: count }) : null

  function onValueChange(value: string): void {
    setQuery(value)
    onSearchChange?.(value)
  }

  function renderFilters(items: TableFilter[]): ReactElement {
    if (filterType === 'single') {
      return h(ToggleGroup, {
        defaultValue: getTableSingleValue(defaultFilterValue),
        items,
        label: filtersLabel,
        type: 'single',
        value: getTableSingleValue(filterValue),
        onValueChange: onFilterChange
      })
    }

    return h(ToggleGroup, {
      defaultValue: getTableMultiValue(defaultFilterValue),
      items,
      label: filtersLabel,
      type: filterType,
      value: getTableMultiValue(filterValue),
      onValueChange: onFilterChange
    })
  }

  return h('div', {
    className: cx('gds-table-toolbar', isSelecting && 'is-selecting', className)
  },
    h('div', { className: 'gds-table-tools' },
      onSearchChange && h('div', { className: 'gds-table-search' },
        h(InputSearch, {
          'aria-label': searchLabel || searchText,
          placeholder: searchPlaceholder || searchText,
          value: query,
          onValueChange
        })
      ),
      filters && renderFilters(filters)
    ),
    h('div', { className: 'gds-table-tools' },
      h('span', {
        className: 'gds-table-count',
        role: 'status'
      },
        selectedText
      ),
      isSelecting ? bulkActions : children,
      isSelecting && clear && h(Button, {
        variant: 'ghost',
        onClick: clear
      },
        t('table.clear')
      )
    )
  )
}

const TableExport: TableComponent = Object.assign(Table, { Empty: TableEmpty })

export { TableExport as Table, TableEmpty, TableToolbar }
