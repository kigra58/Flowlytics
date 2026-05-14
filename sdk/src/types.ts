export type EventType = 'page_view' | 'click' | 'scroll' | 'custom';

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

export interface TrackerEvent {
  session_id: string;
  event_type: EventType;
  page_url: string;
  timestamp: string;
  coordinates?: Coordinates;
  metadata: EventMetadata;
}

export interface TrackerConfig {
  apiUrl: string;
  sessionTtlMs?: number;
  batchSize?: number;
  batchIntervalMs?: number;
  debug?: boolean;
}

export interface QueuedEvent {
  event: TrackerEvent;
  retries: number;
  enqueuedAt: number;
}
