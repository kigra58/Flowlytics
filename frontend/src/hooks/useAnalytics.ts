import { useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/services/api';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: analyticsApi.getSummary,
  });
}

export function useTopPages(limit = 10) {
  return useQuery({
    queryKey: ['analytics', 'top-pages', limit],
    queryFn: () => analyticsApi.getTopPages(limit),
  });
}

export function useEventBreakdown() {
  return useQuery({
    queryKey: ['analytics', 'event-breakdown'],
    queryFn: analyticsApi.getEventBreakdown,
  });
}
