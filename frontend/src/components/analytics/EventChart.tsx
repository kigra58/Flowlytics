'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { EventBreakdown, TopPage } from '@/types';
import { EVENT_COLORS, truncateUrl } from '@/utils/format';

interface EventBreakdownChartProps {
  data: EventBreakdown[];
}

export function EventBreakdownChart({ data }: EventBreakdownChartProps) {
  const chartData = data.map((d) => ({
    name: d.event_type.replace('_', ' '),
    value: d.count,
    percentage: d.percentage,
  }));

  const colors = data.map((d) => EVENT_COLORS[d.event_type] ?? '#6b7280');

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={4}
          dataKey="value"
          label={({ name, percentage }) => `${name} ${percentage}%`}
          labelLine={false}
        >
          {chartData.map((_, i) => (
            <Cell key={i} fill={colors[i]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(val: number, name: string) => [val.toLocaleString(), name]}
        />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

interface TopPagesChartProps {
  data: TopPage[];
}

export function TopPagesChart({ data }: TopPagesChartProps) {
  const chartData = data.map((p) => ({
    url: truncateUrl(p.url, 30),
    views: p.views,
    clicks: p.clicks,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 12 }} />
        <YAxis type="category" dataKey="url" tick={{ fontSize: 11 }} width={130} />
        <Tooltip />
        <Legend />
        <Bar dataKey="views" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Page Views" />
        <Bar dataKey="clicks" fill="#10b981" radius={[0, 4, 4, 0]} name="Clicks" />
      </BarChart>
    </ResponsiveContainer>
  );
}
