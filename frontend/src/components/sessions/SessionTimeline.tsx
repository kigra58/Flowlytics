import { AnalyticsEvent } from '@/types';
import { EventBadge } from '@/components/ui/Badge';
import { formatDate } from '@/utils/format';
import { truncateUrl } from '@/utils/format';
import { MousePointerClick, Eye, ArrowUpDown, Star } from 'lucide-react';

interface SessionTimelineProps {
  events: AnalyticsEvent[];
}

const eventIcons: Record<string, React.ReactNode> = {
  page_view: <Eye size={14} />,
  click: <MousePointerClick size={14} />,
  scroll: <ArrowUpDown size={14} />,
  custom: <Star size={14} />,
};

export function SessionTimeline({ events }: SessionTimelineProps) {
  if (!events.length) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p>No events in this session</p>
      </div>
    );
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {events.map((event, idx) => (
          <li key={event._id ?? idx}>
            <div className="relative pb-8">
              {idx < events.length - 1 && (
                <span
                  className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-gray-700"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 ring-4 ring-white dark:ring-gray-800 shrink-0">
                  {eventIcons[event.event_type] ?? <Star size={14} />}
                </div>
                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <EventBadge type={event.event_type} />
                      {event.coordinates && (
                        <span className="text-xs text-gray-400 font-mono">
                          ({Math.round(event.coordinates.x)}, {Math.round(event.coordinates.y)})
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 truncate max-w-xs">
                      {truncateUrl(event.page_url)}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {event.metadata.browser} · {event.metadata.device_type}
                    </p>
                  </div>
                  <div className="whitespace-nowrap text-right text-xs text-gray-400">
                    {formatDate(event.timestamp)}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
