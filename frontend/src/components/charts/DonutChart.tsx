import React from 'react'
import {
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getTooltipStyle } from '../../utils/chartConfig'
import { PALETTE_SERIES } from '../../utils/colors'
import { formatCurrency, formatNumber, formatPct } from '../../utils/format'

export interface DonutChartItem {
  name: string
  value: number
  color?: string
}

export interface DonutChartProps {
  data: DonutChartItem[]
  height?: number | string
  colors?: string[]
  isCurrency?: boolean
  centerLabel?: string
  centerValue?: string
}

export const DonutChart: React.FC<DonutChartProps> = ({
  data,
  height = '100%',
  colors = PALETTE_SERIES,
  isCurrency = true,
  centerLabel,
  centerValue,
}) => {
  const { theme } = useThemeStore()

  if (!data || data.length === 0) {
    return null
  }

  const tooltipStyle = getTooltipStyle(theme)
  const total = data.reduce((acc, item) => acc + (item.value || 0), 0)

  return (
    <div className="relative w-full h-full">
      <ResponsiveContainer width="100%" height={height}>
        <RechartsPieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <Tooltip
            {...tooltipStyle}
            formatter={(val: any, name: any) => {
              const num = Number(val)
              const pct = total > 0 ? (num / total) * 100 : 0
              const formattedVal = isCurrency ? formatCurrency(num) : formatNumber(num)
              return [`${formattedVal} (${formatPct(pct)})`, name]
            }}
          />
          <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
          />
          <Pie
            data={data}
            cx="50%"
            cy="45%"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={3}
            dataKey="value"
            nameKey="name"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color || colors[index % colors.length]}
              />
            ))}
          </Pie>
        </RechartsPieChart>
      </ResponsiveContainer>

      {/* Optional Center Label */}
      {(centerLabel || centerValue) && (
        <div className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          {centerValue && (
            <span className="font-display font-extrabold text-lg text-tx-primary block">
              {centerValue}
            </span>
          )}
          {centerLabel && (
            <span className="text-[10px] uppercase font-bold tracking-wider text-tx-muted block">
              {centerLabel}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
