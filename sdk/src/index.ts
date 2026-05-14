import { Tracker } from './tracker';
import { TrackerConfig } from './types';

export { Tracker } from './tracker';
export { EventQueue } from './queue';
export { getOrCreateSessionId } from './session';
export type { TrackerConfig, TrackerEvent, EventType } from './types';

// Singleton for script tag usage
const tracker = new Tracker();

export const analytics = {
  init: (config: TrackerConfig) => tracker.init(config),
  track: (type: string, extra?: Record<string, unknown>) =>
    tracker.track(type as never, extra as never),
  trackPageView: () => tracker.trackPageView(),
  destroy: () => tracker.destroy(),
};

// Auto-attach to window in browser environments
if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).analytics = analytics;
}
