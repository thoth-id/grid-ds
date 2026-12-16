import {
  chartsDateTicks,
  chartsFormat,
  chartsKey,
  chartsPoint,
  chartsStyle,
  chartsTicks
} from '../../../../core/src/charts'
import type { GridStringKey } from '../../../../core/src/i18n'
import { cx } from '../../../../core/src/utils'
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
  value: number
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
  plotLeft: number,
  width: number
): 'end' | 'middle' | 'start' {
  const half = label.length * 3.6

  const isFirst = index === 0
  const isBeforeLeft = position - half < plotLeft - 8

  if (isFirst && isBeforeLeft) {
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
  const xValues: number[] = []
  const seen: Record<number, boolean> = {}

  for (const item of series) {
    for (const point of item.data) {
      const value = chartsPoint(point.x)

      if (!seen[value]) {
        seen[value] = true
        xValues.push(value)
      }
    }
  }

  xValues.sort((first, second) => first - second)

  const count = xValues.length
  const lookup = series.map((item) => {
    const values: Record<number, number> = {}

    for (const point of item.data) {
      values[chartsPoint(point.x)] = point.y
    }

    return values
  })
  const yValues: number[] = []

  for (const item of series) {
    for (const point of item.data) {
      yValues.push(point.y)
    }
  }

  for (const threshold of thresholds) {
    yValues.push(threshold.value)
  }

  const hasYMin = yMin !== undefined && yMin !== null
  const hasYMax = yMax !== undefined && yMax !== null

  if (hasYMin) {
    yValues.push(yMin)
  }

  if (hasYMax) {
    yValues.push(yMax)
  }

  const plotHeight = chartHeight - LINE_MARGIN_TOP - LINE_MARGIN_BOTTOM
  const tickCount = Math.max(3, Math.min(6, Math.floor(plotHeight / 44) + 1))
  const axis = chartsTicks(Math.min(...yValues), Math.max(...yValues), tickCount)
  let tickWidth = 0

  for (const tick of axis.ticks) {
    tickWidth = Math.max(tickWidth, formatAxis(tick).length)
  }

  const plotLeft = tickWidth * 7.2 + 14
  const plotRight = width - LINE_MARGIN_RIGHT
  const plotTop = LINE_MARGIN_TOP
  const plotBottom = chartHeight - LINE_MARGIN_BOTTOM
  const xLow = xValues[0]
  const xHigh = xValues[count - 1]
  const xSpan = xHigh - xLow || 1
  const active = getLineActive(isClosed, hover, focus)
  const title = label || t('charts.line')
  const focusIndex = focus ?? 0
  const seriesNames = series.map((item) => item.name)

  function getPlotX(value: number): number {
    if (count < 2) {
      return (plotLeft + plotRight) / 2
    }

    return plotLeft + (value - xLow) / xSpan * (plotRight - plotLeft)
  }

  function getPlotY(value: number): number {
    return plotBottom - (value - axis.lo) / (axis.hi - axis.lo) * (plotBottom - plotTop)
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
  let summaryKey: GridStringKey = 'charts.lineSummaryMulti'
  let fromText = ''
  let toText = ''

  if (series.length === 1) {
    summaryKey = 'charts.lineSummary'
  }

  if (count) {
    fromText = formatX(xLow, true)
    toText = formatX(xHigh, true)
  }

  const summary = t(summaryKey, {
    count: series.length,
    from: fromText,
    label: title,
    n: count,
    names: seriesNames.join(', '),
    to: toText
  })

  function formatPoint(seriesIndex: number, x: number): string {
    const value: number | undefined = lookup[seriesIndex][x]
    const hasValue = value !== undefined && value !== null

    if (!hasValue) {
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

    const hasNext = next !== null
    const isOtherPoint = next !== index

    if (hasNext && isOtherPoint) {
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
      const dateTicks = chartsDateTicks(xLow, xHigh, Math.max(2, Math.floor((plotRight - plotLeft) / 88)), locale)

      return dateTicks.map((tick) => ({
        label: tick.label,
        value: tick.t
      }))
    }

    const xAxis = chartsTicks(xLow, xHigh, Math.max(2, Math.min(8, Math.floor((plotRight - plotLeft) / 72))))

    return xAxis.ticks
      .filter((tick) => tick >= xLow && tick <= xHigh)
      .map((tick) => ({
        label: formatX(tick),
        value: tick
      }))
  }

  function renderGridLine(tick: number): ReactElement {
    const position = getPlotY(tick)

    return h('g', { key: 'g' + tick },
      h('line', {
        className: 'gds-chart-grid',
        x1: plotLeft,
        x2: plotRight,
        y1: position,
        y2: position
      }),
      h('text', {
        className: 'gds-chart-tick',
        textAnchor: 'end',
        x: plotLeft - 8,
        y: position + 4
      },
        formatAxis(tick)
      )
    )
  }

  function renderXLabel(tick: LineTick, index: number): ReactElement {
    const position = getPlotX(tick.value)

    return h('text', {
      key: 'x' + index,
      className: 'gds-chart-tick',
      textAnchor: getLineAnchor(index, position, tick.label, plotLeft, width),
      x: position,
      y: plotBottom + 16
    },
      tick.label
    )
  }

  function renderLine(item: LineSeries, seriesIndex: number): ReactElement {
    const style = chartsStyle(seriesIndex)
    const points = item.data.slice().sort((first, second) => chartsPoint(first.x) - chartsPoint(second.x))
    const pathData = points
      .map((point, index) => {
        const command = index === 0 ? 'M' : 'L'

        return command + getPlotX(chartsPoint(point.x)).toFixed(1) + ' ' + getPlotY(point.y).toFixed(1)
      })
      .join('')

    function renderMarker(point: LinePoint, index: number): ReactElement {
      return h('rect', {
        key: index,
        fill: style.c,
        height: 4,
        width: 4,
        x: getPlotX(chartsPoint(point.x)) - 2,
        y: getPlotY(point.y) - 2
      })
    }

    return h('g', { key: 's' + seriesIndex },
      h('path', {
        className: 'gds-chart-line',
        d: pathData,
        stroke: style.c,
        strokeDasharray: style.d || undefined
      }),
      count <= 16 && points.map(renderMarker)
    )
  }

  function renderCrossMarker(index: number, seriesIndex: number): ReactElement | null {
    const value: number | undefined = lookup[seriesIndex][xValues[index]]
    const hasValue = value !== undefined && value !== null

    if (!hasValue) {
      return null
    }

    return h('rect', {
      key: seriesIndex,
      fill: 'var(--gds-bg)',
      height: 8,
      stroke: chartsStyle(seriesIndex).c,
      strokeWidth: 2,
      width: 8,
      x: getPlotX(xValues[index]) - 4,
      y: getPlotY(value) - 4
    })
  }

  function renderCross(index: number): ReactElement {
    const crossX = getPlotX(xValues[index])

    return h('g', { key: 'cross' },
      h('line', {
        className: 'gds-chart-cross',
        x1: crossX,
        x2: crossX,
        y1: plotTop,
        y2: plotBottom
      }),
      series.map((_, seriesIndex) => renderCrossMarker(index, seriesIndex))
    )
  }

  function renderTip(index: number): ReactElement {
    const rows = series.map((item, seriesIndex) => ({
      i: seriesIndex,
      name: item.name,
      value: formatPoint(seriesIndex, xValues[index])
    }))
    const tipTitle = formatX(xValues[index], true)

    return chartsTip(tipTitle, rows, getPlotX(xValues[index]), plotTop, width, 'line')
  }

  function renderHit(value: number, index: number): ReactElement {
    const bandWidth = count < 2 ? plotRight - plotLeft : (plotRight - plotLeft) / (count - 1)
    const left = Math.max(plotLeft - 4, getPlotX(value) - bandWidth / 2)
    const right = Math.min(plotRight + 4, getPlotX(value) + bandWidth / 2)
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
        x1: plotLeft,
        x2: plotRight,
        y1: plotBottom,
        y2: plotBottom
      }),
      chartsThresholds(thresholds, getPlotY, false, plotLeft, plotRight, plotTop, plotBottom, formatValue),
      series.map(renderLine),
      active !== null && renderCross(active)
    )
    const hit = h('div', {
      'aria-label': t('charts.linePoints', { label: title }),
      className: 'gds-chart-hit',
      role: 'group',
      onPointerLeave: onHitPointerLeave
    },
      xValues.map(renderHit)
    )

    return h(React.Fragment, null,
      svg,
      hit,
      active === null ? null : renderTip(active)
    )
  }

  const body = renderBody()
  const tableHead = [t('charts.point')].concat(seriesNames)
  const tableRows = xValues.map((value) => {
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
