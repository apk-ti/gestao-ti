import { useRootScale } from '../../utils/useRootScale'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

function EvolutionTick({ x, y, payload, data, scale = 1 }) {
  const point = data[payload.index]
  const line1 = point?.dayRange ?? payload.value
  const line2 = point?.monthRange

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        dy={12 * scale}
        textAnchor="middle"
        fontSize={12 * scale}
        className="fill-gray-600 dark:fill-gray-300"
      >
        {line1}
      </text>
      {line2 && (
        <text
          dy={22 * scale}
          textAnchor="middle"
          fontSize={11 * scale}
          className="fill-gray-400 dark:fill-gray-500"
        >
          {line2}
        </text>
      )}
    </g>
  )
}

export function TicketsEvolutionChart({ data }) {
  const hasTwoLineLabels = data.some((d) => d.monthRange)
  const scale = useRootScale()

  return (
    <div className="panel flex h-[18.75rem] shrink-0 flex-col p-4 lg:h-full lg:min-h-0 lg:flex-1 lg:shrink">
      <h3 className="font-display text-base font-semibold">Evolução de tickets</h3>
      <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
        Contagem de status criados x finalizados
      </p>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 0, right: 16, left: 16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-gray-200 dark:stroke-gray-700" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            height={(hasTwoLineLabels ? 36 : 24) * scale}
            padding={{ left: 12, right: 12 }}
            tick={hasTwoLineLabels ? <EvolutionTick data={data} scale={scale} /> : { fontSize: 11 * scale }}
          />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11 * scale }} width={32 * scale} />
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid var(--tooltip-border)',
              fontSize: 12 * scale,
              backgroundColor: 'var(--tooltip-bg)',
              color: 'var(--tooltip-text)',
            }}
            labelStyle={{ color: 'var(--tooltip-text)', fontWeight: 600 }}
            itemStyle={{ color: 'var(--tooltip-text)' }}
          />
          <Legend
            verticalAlign="top"
            align="right"
            height={24 * scale}
            iconType="plainline"
            iconSize={10 * scale}
            wrapperStyle={{ fontSize: 11 * scale }}
          />
          <Line
            type="monotone"
            dataKey="criados"
            name="Criados"
            stroke="#2E7DF7"
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
          <Line
            type="monotone"
            dataKey="finalizados"
            name="Finalizados"
            stroke="#1FA37C"
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}