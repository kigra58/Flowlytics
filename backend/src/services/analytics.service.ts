import { eventRepository } from '../repositories/event.repository';
import { AnalyticsSummary, TopPage, EventBreakdown } from '../types';

export class AnalyticsService {
  async getSummary(): Promise<AnalyticsSummary> {
    const raw = await eventRepository.getAnalyticsSummary();
    const totalEvents = raw?.totalEvents?.[0]?.count ?? 0;
    const totalSessions = raw?.totalSessions?.[0]?.count ?? 0;
    const uniquePages = raw?.uniquePages?.[0]?.count ?? 0;
    const topEventType = raw?.topEventType?.[0]?._id ?? 'N/A';

    return {
      totalEvents,
      totalSessions,
      avgEventsPerSession: totalSessions > 0 ? Math.round(totalEvents / totalSessions) : 0,
      topEventType,
      uniquePages,
    };
  }

  async getTopPages(limit = 10): Promise<TopPage[]> {
    return eventRepository.getTopPages(limit);
  }

  async getEventBreakdown(): Promise<EventBreakdown[]> {
    return eventRepository.getEventBreakdown();
  }
}

export const analyticsService = new AnalyticsService();
