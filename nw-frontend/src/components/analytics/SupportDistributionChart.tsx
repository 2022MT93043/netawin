import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useSupportDistribution } from '@/hooks/useAnalytics';
import { Card, CardBody, Skeleton } from '@/components/ui';

/**
 * SupportDistributionChart visualizes the voter base divided into
 * Confirmed Supporters, Neutral/Swing voters, and Opposition.
 */
export function SupportDistributionChart() {
  const { data, isLoading, error } = useSupportDistribution();

  if (isLoading) {
    return (
      <Card className="h-[400px] flex flex-col justify-center items-center">
        <Skeleton className="w-64 h-64 rounded-full" />
      </Card>
    );
  }

  if (error || !data) return null;

  const total = data.confirmed + data.neutral + data.opposition;
  const chartData = [
    { name: 'Confirmed', value: data.confirmed, color: '#10B981' }, // success
    { name: 'Neutral', value: data.neutral, color: '#F5A623' }, // accent.500
    { name: 'Opposition', value: data.opposition, color: '#EF4444' }, // error
  ].filter((item) => item.value > 0);

  return (
    <Card className="bg-[#1E2A3A] border-white/5 h-full">
      <div className="p-6 pb-0">
        <h3 className="text-lg font-semibold text-white">Voter Support Distribution</h3>
        <p className="text-sm text-surface-400">Aggregated sentiment across your voter base</p>
      </div>
      <CardBody className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#0F1923',
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#fff',
              }}
              itemStyle={{ color: '#fff' }}
            />
            <Legend
              verticalAlign="bottom"
              formatter={(value: string) => (
                <span className="text-surface-400 text-sm ml-2">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardBody>
      <div className="px-6 pb-6 flex justify-between text-xs text-surface-400 border-t border-white/5 pt-4">
        <div className="flex flex-col">
          <span className="text-white font-medium">
            {total > 0 ? ((data.confirmed / total) * 100).toFixed(1) : 0}%
          </span>
          <span>Supporter Base</span>
        </div>
        <div className="text-right flex flex-col">
          <span className="text-white font-medium">{total.toLocaleString()}</span>
          <span>Total Analyzed</span>
        </div>
      </div>
    </Card>
  );
}
