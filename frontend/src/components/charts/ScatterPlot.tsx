import React from 'react'
import {
  ResponsiveContainer,
  ScatterChart as RechartsScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getAxisStyle, getGridStyle, getTooltipStyle } from '../../utils/chartConfig'
import { getCategoryColor, getSegmentColor } from '../../utils/colors'
import { formatCurrency, formatNumber, formatPct } from '../../utils/format'

export interface ScatterPoint {
  x: number
  y: number
  z?: number
  name: string
  category?: string
  segment?: string
  profitMargin?: number
  [key: string]: any
}

export interface ScatterPlotProps {
  data: ScatterPoint[]
  xLabel?: string
  yLabel?: string
  height?: number | string
  isCurrencyX?: boolean
  isCurrencyY?: boolean
  colorBy?: 'category' | 'segment'
  showQuadrants?: boolean
}

export const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  xLabel = 'Sales',
  yLabel = 'Profit',
  height = '100%',
  isCurrencyX = true,
  isCurrencyY = true,
  colorBy = 'category',
  showQuadrants = true,
}) => {
  const { theme } = useThemeStore()

  if (!data || data.length === 0) {
    return null
  }

  const axisStyle = getAxisStyle(theme)
  const gridStyle = getGridStyle(theme)
  const tooltipStyle = getTooltipStyle(theme)

  // Calculate medians for quadrant lines
  const sortedX = [...data].map((d) => d.x).sort((a, b) => a - b)
  const medianX = sortedX[Math.floor(sortedX.length / 2)] || 0

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsScatterChart margin={{ top: 15, right: 15, left: 0, bottom: 15 }}>
        <CartesianGrid {...gridStyle} />

        <XAxis
          type="number"
          dataKey="x"
          name={xLabel}
          tickFormatter={(val) =>
            isCurrencyX ? formatCurrency(val, true) : formatNumber(val)
          }
          {...axisStyle}
        />

        <YAxis
          type="number"
          dataKey="y"
          name={yLabel}
          tickFormatter={(val) =>
            isCurrencyY ? formatCurrency(val, true) : formatNumber(val)
          }
          {...axisStyle}
        />

        <ZAxis type="number" dataKey="z" range={[40, 260]} name="Volume" />

        <Tooltip
          {...tooltipStyle}
          content={({ active, payload }) => {
            if (!active || !payload || !payload.length) return null
            const point = payload[0].payload as ScatterPoint

            return (
              <div
                style={tooltipStyle.contentStyle}
                className="space-y-1 min-w-[180px]"
              >
                <div className="font-bold text-tx-primary pb-1 border-b border-border-default/60">
                  {point.name}
                </div>
                {point.category && (
                  <div className="text-xs text-tx-secondary flex justify-between">
                    <span>Category:</span>
                    <span className="font-medium text-tx-primary">{point.category}</span>
                  </div>
                )}
                {point.segment && (
                  <div className="text-xs text-tx-secondary flex justify-between">
                    <span>Segment:</span>
                    <span className="font-medium text-tx-primary">{point.segment}</span>
                  </div>
                )}
                <div className="text-xs text-tx-secondary flex justify-between">
                  <span>{xLabel}:</span>
                  <span className="font-medium font-mono text-tx-primary">
                    {isCurrencyX ? formatCurrency(point.x) : formatNumber(point.x)}
                  </span>
                </div>
                <div className="text-xs text-tx-secondary flex justify-between">
                  <span>{yLabel}:</span>
                  <span
                    className={`font-medium font-mono ${
                      point.y < 0 ? 'text-accent-danger' : 'text-accent-tertiary'
                    }`}
                  >
                    {isCurrencyY ? formatCurrency(point.y) : formatNumber(point.y)}
                  </span>
                </div>
                {point.profitMargin !== undefined && (
                  <div className="text-xs text-tx-secondary flex justify-between pt-0.5 border-t border-border-subtle">
                    <span>Margin:</span>
                    <span
                      className={`font-bold font-mono ${
                        point.profitMargin < 0
                          ? 'text-accent-danger'
                          : 'text-accent-tertiary'
                      }`}
                    >
                      {formatPct(point.profitMargin)}
                    </span>
                  </div>
                )}
              </div>
            )
          }}
        />

        {showQuadrants && (
          <>
            {/* Zero profit reference line */}
            <ReferenceLine
              y={0}
              stroke="rgba(244, 63, 94, 0.4)"
              strokeDasharray="4 4"
            />
            {/* Median sales reference line */}
            <ReferenceLine
              x={medianX}
              stroke="rgba(255, 255, 255, 0.15)"
              strokeDasharray="4 4"
            />
          </>
        )}

        <Scatter data={data} fill="#6366F1">
          {data.map((entry, index) => {
            const fillColor =
              colorBy === 'segment'
                ? getSegmentColor(entry.segment)
                : getCategoryColor(entry.category)
            return (
              <Cell
                key={`scatter-cell-${index}`}
                fill={fillColor}
                fillOpacity={0.75}
                stroke={fillColor}
                strokeWidth={1}
              />
            )
          })}
        </Scatter>
      </RechartsScatterChart>
    </ResponsiveContainer>
  )
}
