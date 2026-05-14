export interface Coordinates {
  x: number;
  y: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface EventMetadata {
  viewport: Viewport;
  browser: string;
  device_type: string;
  user_agent: string;
  referrer?: string;
}

export type EventType = 'page_view' | 'click' | 'scroll' | 'custom';

export interface AnalyticsEvent {
  _id: string;
  session_id: string;
  event_type: EventType;
  page_url: string;
  timestamp: string;
  coordinates?: Coordinates;
  metadata: EventMetadata;
  createdAt: string;
}

export interface SessionSummary {
  session_id: string;
  total_events: number;
  first_seen: string;
  last_seen: string;
  pages_visited: number;
  device_type?: string;
}

export interface SessionDetail {
  session: SessionSummary;
  events: AnalyticsEvent[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface HeatmapPoint {
  x: number;
  y: number;
  count: number;
}

export interface HeatmapData {
  url: string;
  clicks: HeatmapPoint[];
}

export interface AnalyticsSummary {
  totalEvents: number;
  totalSessions: number;
  avgEventsPerSession: number;
  topEventType: string;
  uniquePages: number;
}

export interface TopPage {
  url: string;
  views: number;
  clicks: number;
  total: number;
}

export interface EventBreakdown {
  event_type: string;
  count: number;
  percentage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
