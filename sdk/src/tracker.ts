import { TrackerConfig, TrackerEvent, EventType, QueuedEvent } from './types';
import { getOrCreateSessionId, refreshSession } from './session';
import { EventQueue } from './queue';

const DEFAULT_CONFIG: Required<TrackerConfig> = {
  apiUrl: '',
  sessionTtlMs: 30 * 60 * 1000,
  batchSize: 10,
  batchIntervalMs: 3000,
  debug: false,
};

function getBrowser(): string {
  const ua = navigator.userAgent;
  if (ua.includes('Firefox')) return 'Firefox';
  if (ua.includes('Edg')) return 'Edge';
  if (ua.includes('Chrome')) return 'Chrome';
  if (ua.includes('Safari')) return 'Safari';
  return 'Unknown';
}

function getDeviceType(): string {
  const ua = navigator.userAgent;
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  return 'desktop';
}

export class Tracker {
  private config: Required<TrackerConfig>;
  private queue: EventQueue;
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private initialized = false;
  private clickHandler: ((e: MouseEvent) => void) | null = null;

  constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.queue = new EventQueue();
  }

  init(config: TrackerConfig): void {
    if (this.initialized) {
      this.log('warn', 'Already initialized');
      return;
    }

    this.config = { ...DEFAULT_CONFIG, ...config };

    if (!this.config.apiUrl) {
      console.error('[Analytics] apiUrl is required');
      return;
    }

    this.initialized = true;
    this.trackPageView();
    this.attachClickListener();
    this.startFlushInterval();

    window.addEventListener('beforeunload', () => this.flushNow());

    this.log('info', `Initialized. Session: ${getOrCreateSessionId(this.config.sessionTtlMs)}`);
  }

  track(eventType: EventType, extra: Partial<TrackerEvent> = {}): void {
    if (!this.initialized) {
      this.log('warn', 'Tracker not initialized. Call analytics.init() first.');
      return;
    }

    const event: TrackerEvent = {
      session_id: getOrCreateSessionId(this.config.sessionTtlMs),
      event_type: eventType,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      metadata: {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        browser: getBrowser(),
        device_type: getDeviceType(),
        user_agent: navigator.userAgent,
        referrer: document.referrer || undefined,
      },
      ...extra,
    };

    refreshSession();
    this.queue.enqueue(event);
    this.log('debug', `Queued: ${eventType} on ${event.page_url}`);

    if (this.queue.size() >= this.config.batchSize) {
      this.flushNow();
    }
  }

  trackPageView(): void {
    this.track('page_view');
  }

  private attachClickListener(): void {
    this.clickHandler = (e: MouseEvent) => {
      this.track('click', {
        coordinates: { x: e.clientX, y: e.clientY },
      });
    };
    document.addEventListener('click', this.clickHandler);
  }

  private startFlushInterval(): void {
    this.flushTimer = setInterval(() => {
      if (this.queue.size() > 0) this.flushNow();
    }, this.config.batchIntervalMs);
  }

  private async flushNow(): Promise<void> {
    const batch = this.queue.flush();
    if (!batch.length) return;

    const events = batch.map((b) => b.event);
    this.log('debug', `Flushing ${events.length} event(s)`);

    try {
      await this.sendBatch(events);
    } catch (err) {
      this.log('warn', `Flush failed — requeueing ${batch.length} event(s)`);
      this.queue.requeue(batch);
    }
  }

  private async sendBatch(events: TrackerEvent[]): Promise<void> {
    const payload = JSON.stringify(events.length === 1 ? events[0] : { events });
    const url = events.length === 1 ? this.config.apiUrl : `${this.config.apiUrl}/batch`;

    if (typeof navigator.sendBeacon === 'function' && events.length === 1) {
      const blob = new Blob([payload], { type: 'application/json' });
      const sent = navigator.sendBeacon(url, blob);
      if (!sent) throw new Error('sendBeacon returned false');
      return;
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  }

  destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
    if (this.clickHandler) {
      document.removeEventListener('click', this.clickHandler);
      this.clickHandler = null;
    }
    this.initialized = false;
  }

  private log(level: 'info' | 'warn' | 'debug' | 'error', message: string): void {
    if (!this.config.debug && level === 'debug') return;
    console[level](`[Analytics] ${message}`);
  }
}
