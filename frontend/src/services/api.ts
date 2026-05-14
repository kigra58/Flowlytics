import api from '@/lib/axios';
import {
  ApiResponse,
  SessionSummary,
  PaginatedResponse,
  SessionDetail,
  HeatmapData,
  AnalyticsSummary,
  TopPage,
  EventBreakdown,
} from '@/types';

export const sessionsApi = {
  getAll: async (params: { page?: number; limit?: number; search?: string }) => {
    const { data } = await api.get<ApiResponse<PaginatedResponse<SessionSummary>>>('/sessions', {
      params,
    });
    return data.data;
  },

  getById: async (sessionId: string) => {
    const { data } = await api.get<ApiResponse<SessionDetail>>(`/sessions/${sessionId}`);
    return data.data;
  },
};

export const heatmapApi = {
  getData: async (pageUrl: string) => {
    const { data } = await api.get<ApiResponse<HeatmapData>>('/heatmap', {
      params: { page_url: pageUrl },
    });
    return data.data;
  },
};

export const analyticsApi = {
  getSummary: async () => {
    const { data } = await api.get<ApiResponse<AnalyticsSummary>>('/analytics/summary');
    return data.data;
  },

  getTopPages: async (limit = 10) => {
    const { data } = await api.get<ApiResponse<{ pages: TopPage[] }>>('/analytics/top-pages', {
      params: { limit },
    });
    return data.data.pages;
  },

  getEventBreakdown: async () => {
    const { data } = await api.get<ApiResponse<{ breakdown: EventBreakdown[] }>>(
      '/analytics/event-breakdown'
    );
    return data.data.breakdown;
  },
};
