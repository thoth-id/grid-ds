import {
  chartsDateTicks,
  chartsFormat,
  chartsKey,
  chartsPoint,
  chartsStyle,
  chartsTicks
} from '../../../core/lib/charts'
import { cx } from '../../../core/lib/utils'
import { chartsLegend, chartsTable, chartsThresholds, chartsTip, chartsWidth } from '../../shared/charts'
import { useLocale, useT } from '../../shared/i18n'
import { React, h, useRef, useState } from '../../shared/react'
import type { ChartThreshold } from '../../shared/charts'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode
} from 'react'

export interface LinePoint {
  x: number | string
  y: number
}

export interface LineSeries {
  data: LinePoint[]
  name: string
}

export interface LineChartProps {
  axisFormat?: (value: number) => string
  className?: string
  format?: (value: number) => string
  height?: number
  label?: string
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string
  series: LineSeries[]
  thresholds?: ChartThreshold[]
  xFormat?: (x: number, full?: boolean) => string
  yMax?: number
  yMin?: number
}

interface LineTick {
  label: string
  t: number
}

const LINE_MARGIN_BOTTOM = 26

const LINE_MARGIN_RIGHT = 16

const LINE_MARGIN_TOP = 10

function getLineActive(
  isClosed: boolean,
  hover: number | null,
  focus: number | null
): number | null {
  if (isClosed) {
    return null
  }

  if (hover !== null) {
    return hover
  }

  return focus
}

function getLineAnchor(
  index: number,
  position: number,
  label: string,
  x0: number,
  width: number
): 'end' | 'middle' | 'start' {
  const half = label.length * 3.6

  if (index === 0 && position - half < x0 - 8) {
    return 'start'
  }

  if (position + half > width + 8) {
    return 'end'
  }

  return 'middle'
}

function LineChart(props: LineChartProps): ReactElement {
  const {
    axisFormat,
    className,
    format,
    height,
    label,
    locale: localeProp,
    series: seriesProp,
    thresholds: thresholdsProp,
    xFormat,
    yMax,
    yMin
  } = props
  const thresholds = thresholdsProp || []
  const t = useT()
  const locale = useLocale(localeProp)
  const plotRef = useRef<HTMLDivElement>(null)
  const pointRefs = useRef<(HTMLDivElement | null)[]>([])
  const width = chartsWidth(plotRef)
  const [hover, setHover] = useState<number | null>(null)
  const [focus, setFocus] = useState<number | null>(null)
  const [isClosed, setIsClosed] = useState(false)
  const chartHeight = height || 240
  const series = (seriesProp || []).map((item) => ({
    data: item.data.filter((point) => isFinite(chartsPoint(point.x)) && isFinite(point.y)),
    name: item.name
  }))
  const formatValue = format || chartsFormat(locale)
  const formatAxis = axisFormat || formatValue
  const hasData = series.length > 0 && series[0].data.length > 0
  const isDate = hasData && typeof series[0].data[0].x === 'string'
  const xs: number[] = []
  const seen: Record<number, boolean> = {}

  for (const item of series) {
    for (const point of item.data) {
      const value = chartsPoint(point.x)

      if (!seen[value]) {
        seen[value] = true
        xs.push(value)
      }
    }
  }

  xs.sort((first, second) => first - second)

  const count = xs.length
  const lookup = series.map((item) => {
    const values: Record<number, number> = {}

    for (const point of item.data) {
      values[chartsPoint(point.x)] = point.y
    }

    return values
  })
  const ys: number[] = []

  for (const item of series) {
    for (const point of item.data) {
      ys.push(point.y)
    }
  }

  for (const threshold of thresholds) {
    ys.push(threshold.value)
  }

  if (yMin !== undefined && yMin !== null) {
    ys.push(yMin)
  }

  if (yMax !== undefined && yMax !== null) {
    ys.push(yMax)
  }

  const plotHeight = chartHeight - LINE_MARGIN_TOP - LINE_MARGIN_BOTTOM
  const tickCount = Math.max(3, Math.min(6, Math.floor(plotHeight / 44) + 1))
  const axis = chartsTicks(Math.min(...ys), Math.max(...ys), tickCount)
  let tickWidth = 0

  for (const tick of axis.ticks) {
    tickWidth = Math.max(tickWidth, formatAxis(tick).length)
  }

  const x0 = tickWidth * 7.2 + 14
  const x1 = width - LINE_MARGIN_RIGHT
  const y0 = LINE_MARGIN_TOP
  const y1 = chartHeight - LINE_MARGIN_BOTTOM
  const xLow = xs[0]
  const xHigh = xs[count - 1]
  const xSpan = xHigh - xLow || 1
  const active = getLineActive(isClosed, hover, focus)
  const title = label || t('charts.line')
  const focusIndex = focus ?? 0
  const seriesNames = series.map((item) => item.name)

  function px(value: number): number {
    if (count < 2) {
      return (x0 + x1) / 2
    }

    return x0 + (value - xLow) / xSpan * (x1 - x0)
  }

  function py(value: number): number {
    return y1 - (value - axis.lo) / (axis.hi - axis.lo) * (y1 - y0)
  }

  function formatDefaultX(value: number, isFull?: boolean): string {
    if (!isDate) {
      return Number(value).toLocaleString(locale)
    }

    let options: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'short'
    }

    if (isFull) {
      options = {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      }
    }

    return new Date(value).toLocaleDateString(locale, options)
  }

  const formatX = xFormat || formatDefaultX
  const summary = t(series.length === 1 ? 'charts.lineSummary' : 'charts.lineSummaryMulti', {
    count: series.length,
    from: count ? formatX(xLow, true) : '',
    label: title,
    n: count,
    names: seriesNames.join(', '),
    to: count ? formatX(xHigh, true) : ''
  })

  function formatPoint(seriesIndex: number, x: number): string {
    const value: number | undefined = lookup[seriesIndex][x]

    if (value === undefined || value === null) {
      return '-'
    }

    return formatValue(value)
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>, index: number): void {
    if (event.key === 'Escape') {
      setIsClosed(true)
      setHover(null)

      return
    }

    const next = chartsKey(event, index, count)

    if (next !== null && next !== index) {
      setIsClosed(false)
      pointRefs.current[next]?.focus()
    }
  }

  function onHitPointerLeave(event: ReactPointerEvent<HTMLDivElement>): void {
    if (event.pointerType === 'mouse') {
      setHover(null)
    }
  }

  function getXTicks(): LineTick[] {
    if (isDate) {
      return chartsDateTicks(xLow, xHigh, Math.max(2, Math.floor((x1 - x0) / 88)), locale)
    }

    const xAxis = chartsTicks(xLow, xHigh, Math.max(2, Math.min(8, Math.floor((x1 - x0) / 72))))

    return xAxis.ticks
      .filter((tick) => tick >= xLow && tick <= xHigh)
      .map((tick) => ({
        label: formatX(tick),
        t: tick
      }))
  }

  function renderGridLine(tick: number): ReactElement {
    const position = py(tick)

    return h('g', { key: 'g' + tick },
      h('line', {
        className: 'gds-chart-grid',
        x1: x0,
        x2: x1,
        y1: position,
        y2: position
      }),
      h('text', {
        className: 'gds-chart-tick',
        textAnchor: 'end',
        x: x0 - 8,
        y: position + 4
      },
        formatAxis(tick)
      )
    )
  }

  function renderXLabel(tick: LineTick, index: number): ReactElement {
    const position = px(tick.t)

    return h('text', {
      key: 'x' + index,
      className: 'gds-chart-tick',
      textAnchor: getLineAnchor(index, position, tick.label, x0, width),
      x: position,
      y: y1 + 16
    },
      tick.label
    )
  }

  function renderLine(item: LineSeries, seriesIndex: number): ReactElement {
    const style = chartsStyle(seriesIndex)
    const points = item.data.slice().sort((first, second) => chartsPoint(first.x) - chartsPoint(second.x))
    const d = points
      .map((point, index) => {
        const command = index === 0 ? 'M' : 'L'

        return command + px(chartsPoint(point.x)).toFixed(1) + ' ' + py(point.y).toFixed(1)
      })
      .join('')

    function renderMarker(point: LinePoint, index: number): ReactElement {
      return h('rect', {
        key: index,
        fill: style.c,
        height: 4,
        width: 4,
        x: px(chartsPoint(point.x)) - 2,
        y: py(point.y) - 2
      })
    }

    return h('g', { key: 's' + seriesIndex },
      h('path', {
        className: 'gds-chart-line',
        d,
        stroke: style.c,
        strokeDasharray: style.d || undefined
      }),
      count <= 16 && points.map(renderMarker)
    )
  }

  function renderCrossMarker(index: number, seriesIndex: number): ReactElement | null {
    const value: number | undefined = lookup[seriesIndex][xs[index]]

    if (value === undefined || value === null) {
      return null
    }

    return h('rect', {
      key: seriesIndex,
      fill: 'var(--gds-bg)',
      height: 8,
      stroke: chartsStyle(seriesIndex).c,
      strokeWidth: 2,
      width: 8,
      x: px(xs[index]) - 4,
      y: py(value) - 4
    })
  }

  function renderCross(index: number): ReactElement {
    const x = px(xs[index])

    return h('g', { key: 'cross' },
      h('line', {
        className: 'gds-chart-cross',
        x1: x,
        x2: x,
        y1: y0,
        y2: y1
      }),
      series.map((_, seriesIndex) => renderCrossMarker(index, seriesIndex))
    )
  }

  function renderTip(index: number): ReactElement {
    const rows = series.map((item, seriesIndex) => ({
      i: seriesIndex,
      name: item.name,
      value: formatPoint(seriesIndex, xs[index])
    }))
    const tipTitle = formatX(xs[index], true)

    return chartsTip(tipTitle, rows, px(xs[index]), y0, width, 'line')
  }

  function renderHit(value: number, index: number): ReactElement {
    const bandWidth = count < 2 ? x1 - x0 : (x1 - x0) / (count - 1)
    const left = Math.max(x0 - 4, px(value) - bandWidth / 2)
    const right = Math.min(x1 + 4, px(value) + bandWidth / 2)
    const values = series.map((item, seriesIndex) => item.name + ' ' + formatPoint(seriesIndex, value))

    function setRef(element: HTMLDivElement | null): void {
      pointRefs.current[index] = element
    }

    function onPointer(): void {
      setIsClosed(false)
      setHover(index)
    }

    function onFocus(): void {
      setIsClosed(false)
      setFocus(index)
    }

    function onBlur(): void {
      setFocus(null)
    }

    function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>): void {
      onKey(event, index)
    }

    return h('div', {
      key: index,
      ref: setRef,
      'aria-label': formatX(value, true) + ': ' + values.join(', '),
      className: 'gds-chart-focus gds-chart-focus--col',
      role: 'img',
      style: {
        height: y1 - y0,
        left,
        top: y0,
        width: right - left
      },
      tabIndex: index === focusIndex ? 0 : -1,
      onBlur,
      onFocus,
      onKeyDown,
      onPointerDown: onPointer,
      onPointerMove: onPointer
    })
  }

  function renderBody(): ReactNode {
    const hasWidth = width > 0
    const hasPoints = count > 0

    if (!hasWidth || !hasPoints) {
      return null
    }

    const xTicks = getXTicks()
    const svg = h('svg', {
      'aria-label': summary,
      className: 'gds-chart-svg',
      height: chartHeight,
      role: 'img',
      width
    },
      axis.ticks.map(renderGridLine),
      xTicks.map(renderXLabel),
      h('line', {
        className: 'gds-chart-axis',
        x1: x0,
        x2: x1,
        y1,
        y2: y1
      }),
      chartsThresholds(thresholds, py, false, x0, x1, y0, y1, formatValue),
      series.map(renderLine),
      active === null ? false : renderCross(active)
    )
    const hit = h('div', {
      'aria-label': t('charts.linePoints', { label: title }),
      className: 'gds-chart-hit',
      role: 'group',
      onPointerLeave: onHitPointerLeave
    },
      xs.map(renderHit)
    )

    return h(React.Fragment, null,
      svg,
      hit,
      active === null ? null : renderTip(active)
    )
  }

  const body = renderBody()
  const tableHead = [t('charts.point')].concat(seriesNames)
  const tableRows = xs.map((value) => {
    const cells = series.map((_, seriesIndex) => formatPoint(seriesIndex, value))

    return [formatX(value, true)].concat(cells)
  })

  return h('div', { className: cx('gds-chart', className) },
    series.length > 1 && chartsLegend(series, 'line'),
    h('div', {
      ref: plotRef,
      className: 'gds-chart-plot',
      style: { height: chartHeight }
    },
      body
    ),
    chartsTable(title, tableHead, tableRows)
  )
}

export { LineChart }
