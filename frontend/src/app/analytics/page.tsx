'use client';

import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { useAnalyticsSummary, useEventBreakdown, useTopPages } from '@/hooks/useAnalytics';
import { EventBreakdownChart, TopPagesChart } from '@/components/analytics/EventChart';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { StatCard } from '@/components/ui/StatCard';
import { formatNumber } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { truncateUrl } from '@/utils/format';

export default function AnalyticsPage() {
  const { data: summary, isLoading } = useAnalyticsSummary();
  const { data: breakdown } = useEventBreakdown();
  const { data: topPages } = useTopPages(10);

  return (
    <div>
      <Header title="Analytics" subtitle="Deep-dive into your event data" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          ) : (
            <>
              <StatCard title="Total Events" value={formatNumber(summary?.totalEvents ?? 0)} icon="⚡" color="blue" />
              <StatCard title="Sessions" value={formatNumber(summary?.totalSessions ?? 0)} icon="👥" color="green" />
              <StatCard title="Avg Events / Session" value={summary?.avgEventsPerSession ?? 0} icon="📈" color="yellow" />
              <StatCard title="Unique Pages" value={formatNumber(summary?.uniquePages ?? 0)} icon="🌐" color="purple" />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Event Distribution</CardTitle></CardHeader>
            {breakdown?.length ? <EventBreakdownChart data={breakdown} /> : <p className="text-gray-400 text-sm text-center py-12">No data</p>}
          </Card>

          <Card>
            <CardHeader><CardTitle>Event Breakdown Table</CardTitle></CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase border-b dark:border-gray-700">
                    <th className="pb-2">Type</th>
                    <th className="pb-2">Count</th>
                    <th className="pb-2">Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {breakdown?.map((row) => (
                    <tr key={row.event_type}>
                      <td className="py-2"><Badge variant={row.event_type === 'page_view' ? 'blue' : row.event_type === 'click' ? 'green' : 'gray'}>{row.event_type.replace('_', ' ')}</Badge></td>
                      <td className="py-2 font-mono">{formatNumber(row.count)}</td>
                      <td className="py-2">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 bg-blue-500 rounded" style={{ width: `${row.percentage}%`, maxWidth: '100px' }} />
                          <span className="text-gray-500">{row.percentage}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle>Top Pages by Traffic</CardTitle></CardHeader>
          {topPages?.length ? <TopPagesChart data={topPages} /> : <p className="text-gray-400 text-sm text-center py-12">No data</p>}
        </Card>

        {topPages?.length ? (
          <Card>
            <CardHeader><CardTitle>Pages Detail</CardTitle></CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase border-b dark:border-gray-700">
                    <th className="pb-2">URL</th>
                    <th className="pb-2">Views</th>
                    <th className="pb-2">Clicks</th>
                    <th className="pb-2">Total Events</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {topPages.map((page) => (
                    <tr key={page.url} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                      <td className="py-2.5 font-mono text-xs text-blue-600 dark:text-blue-400">{truncateUrl(page.url, 60)}</td>
                      <td className="py-2.5">{formatNumber(page.views)}</td>
                      <td className="py-2.5">{formatNumber(page.clicks)}</td>
                      <td className="py-2.5 font-semibold">{formatNumber(page.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
