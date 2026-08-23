import React from 'react'
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { useThemeStore } from '../../store/themeStore'
import { getAxisStyle, getGridStyle, getTooltipStyle } from '../../utils/chartConfig'
import { formatCurrency, formatNumber } from '../../utils/format'

export interface BarChartItem {
  name: string
  value?: number
  value2?: number
  revenue?: number
  profit?: number
  quantity?: number
  sales?: number
  [key: string]: any
}

export interface BarChartProps {
  data: BarChartItem[]
  dataKey?: string
  dataKey2?: string
  name?: string
  name2?: string
  orientation?: 'vertical' | 'horizontal'
  color?: string
  color2?: string
  height?: number | string
  isCurrency?: boolean
  isCurrency2?: boolean
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  dataKey = 'value',
  dataKey2,
  name = 'Value',
  name2 = 'Secondary',
  orientation = 'vertical',
  color = '#6366F1',
  color2 = '#06B6D4',
  height = '100%',
  isCurrency = true,
  isCurrency2 = true,
}) => {
  const { theme } = useThemeStore()

  if (!data || data.length === 0) {
    return null
  }

  const axisStyle = getAxisStyle(theme)
  const gridStyle = getGridStyle(theme)
  const tooltipStyle = getTooltipStyle(theme)

  const isHorizontal = orientation === 'horizontal'

  return (
    <ResponsiveContainer width="100%" height={height}>
      <RechartsBarChart
        data={data}
        layout={isHorizontal ? 'vertical' : 'horizontal'}
        margin={{ top: 10, right: 10, left: isHorizontal ? 10 : 0, bottom: 0 }}
      >
        <CartesianGrid {...gridStyle} horizontal={!isHorizontal} vertical={isHorizontal} />

        {isHorizontal ? (
          <>
            <XAxis
              type="number"
              tickFormatter={(val) =>
                isCurrency ? formatCurrency(val, true) : formatNumber(val)
              }
              {...axisStyle}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={100}
              tickFormatter={(val) =>
                val.length > 15 ? `${val.slice(0, 15)}…` : val
              }
              {...axisStyle}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey="name"
              tickFormatter={(val) =>
                val.length > 12 ? `${val.slice(0, 12)}…` : val
              }
              {...axisStyle}
            />
            <YAxis
              tickFormatter={(val) =>
                isCurrency ? formatCurrency(val, true) : formatNumber(val)
              }
              {...axisStyle}
            />
          </>
        )}

        <Tooltip
          {...tooltipStyle}
          formatter={(val: any, dataName: any) => {
            const num = Number(val)
            const isSecond = dataName === name2
            const formatted = (isSecond ? isCurrency2 : isCurrency)
              ? formatCurrency(num)
              : formatNumber(num)
            return [formatted, dataName]
          }}
        />

        {dataKey2 && <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />}

        <Bar
          dataKey={dataKey}
          name={name}
          fill={color}
          radius={isHorizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
        />

        {dataKey2 && (
          <Bar
            dataKey={dataKey2}
            name={name2}
            fill={color2}
            radius={isHorizontal ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          />
        )}
      </RechartsBarChart>
    </ResponsiveContainer>
  )
}
