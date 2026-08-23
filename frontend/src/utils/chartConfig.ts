export const baseChartProps = {
  margin: { top: 12, right: 12, left: -10, bottom: 0 },
}

export function getAxisStyle(theme: 'dark' | 'light' = 'dark') {
  return {
    tick: {
      fill: theme === 'dark' ? '#94A3B8' : '#64748B',
      fontSize: 11,
      fontFamily: 'Inter, sans-serif',
    },
    axisLine: { stroke: 'transparent' },
    tickLine: { stroke: 'transparent' },
  }
}

export function getGridStyle(theme: 'dark' | 'light' = 'dark') {
  return {
    stroke: theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)',
    strokeDasharray: '3 3',
    vertical: false,
  }
}

export function getTooltipStyle(theme: 'dark' | 'light' = 'dark') {
  return {
    contentStyle: {
      backgroundColor: theme === 'dark' ? '#1A2235' : '#FFFFFF',
      border: `1px solid ${theme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.10)'}`,
      borderRadius: '10px',
      boxShadow:
        theme === 'dark'
          ? '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 12px rgba(99, 102, 241, 0.15)'
          : '0 8px 24px rgba(15, 23, 42, 0.12)',
      padding: '10px 14px',
      fontSize: '12px',
      fontFamily: 'Inter, sans-serif',
      color: theme === 'dark' ? '#F1F5F9' : '#0F172A',
    },
    itemStyle: {
      color: theme === 'dark' ? '#E2E8F0' : '#1E293B',
      fontSize: '12px',
      padding: '2px 0',
    },
    labelStyle: {
      color: theme === 'dark' ? '#94A3B8' : '#64748B',
      fontWeight: 600,
      marginBottom: '6px',
      fontSize: '12px',
    },
  }
}
