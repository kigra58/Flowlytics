import { useQuery } from '@tanstack/react-query';
import { heatmapApi } from '@/services/api';

export function useHeatmap(pageUrl: string) {
  return useQuery({
    queryKey: ['heatmap', pageUrl],
    queryFn: () => heatmapApi.getData(pageUrl),
    enabled: !!pageUrl,
  });
}
