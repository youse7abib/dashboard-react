import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { money } from '../../lib/format';
import { useTheme } from '../../state/theme';
import { chartColors } from './chart-theme';

export const CategoryChart = ({ data }: { data: Array<{ category: string; revenue: number }> }) => {
  const { theme } = useTheme();
  const colors = chartColors(theme);

  return (
    <div className="chart chart-category">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="category"
            width={92}
            stroke={colors.axis}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: colors.accentSoft }}
            contentStyle={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
              fontSize: 12,
              color: colors.text,
            }}
            formatter={(value: unknown) => [money(Number(value ?? 0)), 'Revenue']}
          />
          <Bar dataKey="revenue" radius={[6, 6, 6, 6]} barSize={18} isAnimationActive={false}>
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={colors.bars[index % colors.bars.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
