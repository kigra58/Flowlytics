import { Tracker } from '../src/tracker';
import { EventQueue } from '../src/queue';
import { getOrCreateSessionId } from '../src/session';

// Mock fetch globally
global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

const mockConfig = {
  apiUrl: 'http://localhost:5000/api/events',
  batchIntervalMs: 99999,
  debug: false,
};

describe('EventQueue', () => {
  let queue: EventQueue;

  beforeEach(() => {
    localStorage.clear();
    queue = new EventQueue();
  });

  it('enqueues and flushes events', () => {
    const event = { session_id: 'abc', event_type: 'page_view' as const, page_url: 'http://a.com', timestamp: new Date().toISOString(), metadata: { viewport: { width: 1920, height: 1080 }, browser: 'Chrome', device_type: 'desktop', user_agent: 'UA' } };
    queue.enqueue(event);
    expect(queue.size()).toBe(1);
    const flushed = queue.flush();
    expect(flushed.length).toBe(1);
    expect(flushed[0].event.event_type).toBe('page_view');
    expect(queue.size()).toBe(0);
  });

  it('requeues failed events with incremented retries', () => {
    const event = { session_id: 'abc', event_type: 'click' as const, page_url: 'http://a.com', timestamp: new Date().toISOString(), metadata: { viewport: { width: 1920, height: 1080 }, browser: 'Chrome', device_type: 'desktop', user_agent: 'UA' } };
    queue.enqueue(event);
    const batch = queue.flush();
    queue.requeue(batch);
    const flushed = queue.flush();
    expect(flushed[0].retries).toBe(1);
  });
});

describe('Session', () => {
  beforeEach(() => localStorage.clear());

  it('returns consistent session ID within TTL', () => {
    const id1 = getOrCreateSessionId();
    const id2 = getOrCreateSessionId();
    expect(id1).toBe(id2);
  });

  it('generates new session after TTL expires', () => {
    const id1 = getOrCreateSessionId(0);
    const id2 = getOrCreateSessionId(0);
    expect(id1).not.toBe(id2);
  });
});

describe('Tracker', () => {
  let tracker: Tracker;

  beforeEach(() => {
    localStorage.clear();
    (fetch as jest.Mock).mockClear();
    tracker = new Tracker();
  });

  afterEach(() => {
    tracker.destroy();
  });

  it('initializes without errors', () => {
    expect(() => tracker.init(mockConfig)).not.toThrow();
  });

  it('does not track before init', () => {
    const tracker2 = new Tracker();
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    tracker2.track('click');
    consoleSpy.mockRestore();
    // No crash expected
  });

  it('tracks a page_view on init', () => {
    tracker.init(mockConfig);
    // page_view should be enqueued
    expect(tracker['queue'].size()).toBeGreaterThanOrEqual(1);
  });

  it('prevents double initialization', () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    tracker.init(mockConfig);
    tracker.init(mockConfig);
    consoleSpy.mockRestore();
  });
});
