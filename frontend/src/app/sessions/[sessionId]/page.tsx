'use client';

import { use } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useSession } from '@/hooks/useSessions';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { SessionTimeline } from '@/components/sessions/SessionTimeline';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate, formatRelative } from '@/utils/format';

interface Props {
  params: Promise<{ sessionId: string }>;
}

export default function SessionDetailPage({ params }: Props) {
  const { sessionId } = use(params);
  const { data, isLoading, error } = useSession(sessionId);

  return (
    <div>
      <Header title="Session Detail" subtitle={sessionId} />
      <div className="p-6 space-y-6">
        <Link
          href="/sessions"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          Back to sessions
        </Link>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500">{error.message}</div>
        ) : !data ? (
          <div className="text-center py-12 text-gray-400">Session not found</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Events', value: data.session.total_events },
                { label: 'Pages Visited', value: data.session.pages_visited },
                { label: 'First Seen', value: formatDate(data.session.first_seen) },
                { label: 'Last Active', value: formatRelative(data.session.last_seen) },
              ].map(({ label, value }) => (
                <Card key={label}>
                  <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
                  <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">{value}</p>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Event Timeline ({data.events.length} events)</CardTitle>
              </CardHeader>
              <SessionTimeline events={data.events} />
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
