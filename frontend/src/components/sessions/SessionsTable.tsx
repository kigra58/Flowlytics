'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { useSessions } from '@/hooks/useSessions';
import { SearchInput } from '@/components/ui/SearchInput';
import { Pagination } from '@/components/ui/Pagination';
import { Badge } from '@/components/ui/Badge';
import { SkeletonTable } from '@/components/ui/Skeleton';
import { formatDate, formatRelative, getDeviceIcon } from '@/utils/format';

export function SessionsTable() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useSessions({ page, limit: 20, search: search || undefined });

  const handleSearch = (val: string) => {
    setSearch(val);
    setPage(1);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="Search by session ID..."
        />
      </div>

      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="p-6">
            <SkeletonTable rows={8} />
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-500">{error.message}</div>
        ) : !data?.data?.length ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-4xl mb-2">📭</p>
            <p className="font-medium">No sessions found</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                <th className="px-6 py-3">Session ID</th>
                <th className="px-6 py-3">Device</th>
                <th className="px-6 py-3">Events</th>
                <th className="px-6 py-3">Pages</th>
                <th className="px-6 py-3">First Seen</th>
                <th className="px-6 py-3">Last Active</th>
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {data.data.map((session) => (
                <tr
                  key={session.session_id}
                  onClick={() => router.push(`/sessions/${session.session_id}`)}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                >
                  <td className="px-6 py-4">
                    <span className="font-mono text-sm text-blue-600 dark:text-blue-400">
                      {session.session_id.slice(0, 16)}...
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    {getDeviceIcon(session.device_type)} {session.device_type ?? 'Unknown'}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant="blue">{session.total_events}</Badge>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {session.pages_visited}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(session.first_seen)}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                    {formatRelative(session.last_seen)}
                  </td>
                  <td className="px-6 py-4">
                    <ChevronRight size={16} className="text-gray-400" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && (
        <div className="border-t border-gray-200 dark:border-gray-700">
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
