import { useQuery } from '@tanstack/react-query';
import { sessionsApi } from '@/services/api';

export function useSessions(params: { page?: number; limit?: number; search?: string } = {}) {
  return useQuery({
    queryKey: ['sessions', params],
    queryFn: () => sessionsApi.getAll(params),
  });
}

export function useSession(sessionId: string) {
  return useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => sessionsApi.getById(sessionId),
    enabled: !!sessionId,
  });
}
