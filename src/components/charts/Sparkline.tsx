import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../state/theme';
import { chartColors } from './chart-theme';

export const Sparkline = ({ values, tone = 'accent' }: { values: number[]; tone?: 'accent' | 'muted' }) => {
  const { theme } = useTheme();
  const colors = chartColors(theme);
  const data = values.map((value, index) => ({ index, value }));
  const id = `spark-${tone}-${values.join('-').slice(0, 24)}`;
  const stroke = tone === 'accent' ? colors.accent : colors.axis;

  return (
    <div className="sparkline" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
              <stop offset="100%" stopColor={stroke} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="value"
            stroke={stroke}
            strokeWidth={1.5}
            fill={`url(#${id})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
