import { TrackerEvent, QueuedEvent } from './types';

const QUEUE_KEY = '_analytics_queue';
const MAX_QUEUE_SIZE = 200;
const MAX_RETRIES = 3;

export class EventQueue {
  private inMemoryQueue: QueuedEvent[] = [];

  enqueue(event: TrackerEvent): void {
    const item: QueuedEvent = { event, retries: 0, enqueuedAt: Date.now() };

    try {
      const stored = this.loadFromStorage();
      if (stored.length < MAX_QUEUE_SIZE) {
        stored.push(item);
        this.saveToStorage(stored);
      }
    } catch {
      if (this.inMemoryQueue.length < MAX_QUEUE_SIZE) {
        this.inMemoryQueue.push(item);
      }
    }
  }

  flush(): QueuedEvent[] {
    try {
      const items = this.loadFromStorage();
      this.saveToStorage([]);
      return items;
    } catch {
      const items = [...this.inMemoryQueue];
      this.inMemoryQueue = [];
      return items;
    }
  }

  requeue(items: QueuedEvent[]): void {
    const retryable = items
      .filter((i) => i.retries < MAX_RETRIES)
      .map((i) => ({ ...i, retries: i.retries + 1 }));

    try {
      const stored = this.loadFromStorage();
      this.saveToStorage([...retryable, ...stored].slice(0, MAX_QUEUE_SIZE));
    } catch {
      this.inMemoryQueue = [...retryable, ...this.inMemoryQueue].slice(0, MAX_QUEUE_SIZE);
    }
  }

  size(): number {
    try {
      return this.loadFromStorage().length;
    } catch {
      return this.inMemoryQueue.length;
    }
  }

  private loadFromStorage(): QueuedEvent[] {
    const raw = localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as QueuedEvent[];
    } catch {
      return [];
    }
  }

  private saveToStorage(items: QueuedEvent[]): void {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  }
}
