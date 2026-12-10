import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthPoint } from '../../lib/metrics';
import { compact, money } from '../../lib/format';
import { useTheme } from '../../state/theme';
import { chartColors } from './chart-theme';

export const RevenueChart = ({ points }: { points: MonthPoint[] }) => {
  const { theme } = useTheme();
  const colors = chartColors(theme);

  return (
    <div className="chart chart-revenue">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.accent} stopOpacity={0.32} />
              <stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={colors.grid} strokeDasharray="3 6" vertical={false} />
          <XAxis
            dataKey="label"
            stroke={colors.axis}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            dy={6}
            interval="preserveStartEnd"
            minTickGap={18}
          />
          <YAxis
            stroke={colors.axis}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12 }}
            tickFormatter={(value: number) => compact(value)}
            width={56}
          />
          <Tooltip
            cursor={{ stroke: colors.border, strokeWidth: 1 }}
            contentStyle={{
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              boxShadow: '0 12px 30px rgba(0,0,0,0.18)',
              fontSize: 12,
              color: colors.text,
            }}
            labelStyle={{ color: colors.muted, marginBottom: 4 }}
            formatter={(value: unknown) => [money(Number(value ?? 0)), 'Revenue']}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke={colors.accent}
            strokeWidth={2}
            fill="url(#revenueFill)"
            activeDot={{ r: 4, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
