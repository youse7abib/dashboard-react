import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { num } from '../../lib/format';
import { useTheme } from '../../state/theme';
import { chartColors } from './chart-theme';

import type { StatusSlice as Slice } from '../../lib/metrics';

export const StatusChart = ({ data }: { data: Slice[] }) => {
  const { theme } = useTheme();
  const colors = chartColors(theme);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const colorFor = (status: Slice['status']) =>
    status === 'paid' ? colors.paid : status === 'pending' ? colors.pending : colors.refunded;

  return (
    <div className="status-chart">
      <div className="chart chart-donut">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={colorFor(entry.status)} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: colors.surface,
                border: `1px solid ${colors.border}`,
                borderRadius: 10,
                fontSize: 12,
                color: colors.text,
              }}
              formatter={(value: unknown) => [num(Number(value ?? 0)), 'Orders']}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <span className="donut-value">{num(total)}</span>
          <span className="donut-label">orders</span>
        </div>
      </div>
      <ul className="legend">
        {data.map((item) => (
          <li key={item.name}>
            <span className="legend-dot" style={{ background: colorFor(item.status) }} />
            <span className="legend-name">{item.name}</span>
            <span className="legend-value">
              {num(item.value)}
              <span className="legend-share">
                {total ? ` - ${Math.round((item.value / total) * 100)}%` : ''}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};
