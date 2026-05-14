'use client';

import { useAnalyticsSummary, useEventBreakdown, useTopPages } from '@/hooks/useAnalytics';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { EventBreakdownChart, TopPagesChart } from '@/components/analytics/EventChart';
import { formatNumber } from '@/utils/format';

export function OverviewDashboard() {
  const { data: summary, isLoading: summaryLoading } = useAnalyticsSummary();
  const { data: breakdown } = useEventBreakdown();
  const { data: topPages } = useTopPages(8);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryLoading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        ) : (
          <>
            <StatCard
              title="Total Events"
              value={formatNumber(summary?.totalEvents ?? 0)}
              icon="⚡"
              color="blue"
            />
            <StatCard
              title="Total Sessions"
              value={formatNumber(summary?.totalSessions ?? 0)}
              icon="👥"
              color="green"
            />
            <StatCard
              title="Avg Events / Session"
              value={summary?.avgEventsPerSession ?? 0}
              icon="📊"
              color="yellow"
            />
            <StatCard
              title="Unique Pages"
              value={formatNumber(summary?.uniquePages ?? 0)}
              subtitle={`Top: ${summary?.topEventType ?? 'N/A'}`}
              icon="🌐"
              color="purple"
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Event Breakdown</CardTitle>
          </CardHeader>
          {breakdown?.length ? (
            <EventBreakdownChart data={breakdown} />
          ) : (
            <p className="text-gray-400 text-center py-12">No data yet</p>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Pages</CardTitle>
          </CardHeader>
          {topPages?.length ? (
            <TopPagesChart data={topPages} />
          ) : (
            <p className="text-gray-400 text-center py-12">No data yet</p>
          )}
        </Card>
      </div>
    </div>
  );
}
